import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

import { participant } from "@/lib/jobAccess";
import type { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const tradeCategory = searchParams.get("tradeCategory");
    const urgency = searchParams.get("urgency");
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
    const filters: Prisma.JobWhereInput = {
      status: status || undefined, tradeCategory: tradeCategory || undefined, urgency: urgency || undefined,
    };
    const queue = searchParams.get("queue");
    if (session.role === "ADMIN" && queue !== "dispatch") {
      const provider = await prisma.serviceProviderProfile.findUnique({
        where: { userId: session.userId }, select: { id: true, trades: { select: { tradeCategory: true } } },
      });
      if (!provider) return NextResponse.json({ jobs: [] });
      const invitations = queue === "invitations";
      const matchTrades = !invitations && searchParams.get("adminTradesOnly") === "true";
      const jobs = await prisma.job.findMany({
        where: { AND: [filters, { status: { in: ["OPEN", "QUOTED"] },
          targetProviderId: invitations ? provider.id : null,
          tradeCategory: matchTrades ? { in: provider.trades.map(t => t.tradeCategory) } : undefined,
        }] },
        select: {
          id: true, title: true, tradeCategory: true, urgency: true, status: true, description: true,
          createdAt: true, budgetMin: true, budgetMax: true, preferredTimeWindow: true, photoUrl: true,
          storeLocation: { select: { name: true, city: true, state: true } },
          customer: { select: { storeProfile: { select: { companyName: true } } } },
          quotes: { where: { providerId: provider.id }, select: { id: true, status: true } },
        },
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json({ jobs });
    }
    const dispatch = session.role === "ADMIN";
    const jobs = await prisma.job.findMany({
      where: { AND: [filters, participant(session), dispatch ? { status: { in: ["SCHEDULED", "IN_PROGRESS", "COMPLETED"] } } : {}] },
      select: {
        id: true, title: true, tradeCategory: true, urgency: true, status: true, description: true,
        accessNotes: true, customerId: true, storeLocationId: true, customerSignOff: true,
        scheduledDate: true, completedAt: true, createdAt: true, completionPhotoUrl: true,
        storeLocation: { select: { name: true, address: true } },
        customer: { select: { name: true, phone: true, storeProfile: { select: { companyName: true } } } },
        quotes: { where: dispatch ? { provider: { userId: session.userId }, status: "ACCEPTED" } : {},
          select: { id: true, status: true, laborCost: true, partsEstimate: true, totalAmount: true, earliestEta: true } },
        invoice: { select: { id: true } }, agreement: { select: { status: true } },
      },
      orderBy: [{ completedAt: { sort: "asc", nulls: "first" } }, { scheduledDate: { sort: "asc", nulls: "last" } }, { createdAt: "desc" }],
    });
    return NextResponse.json({ jobs });
  } catch (error: any) {
    console.error("Get jobs error:", error);
    return NextResponse.json(
      { error: "Failed to fetch jobs." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "CUSTOMER") {
      return NextResponse.json(
        { error: "Unauthorized. Must be logged in as a store customer." },
        { status: 401 }
      );
    }

    const data = await request.json();
    const {
      title,
      tradeCategory,
      urgency,
      storeLocationId,
      description,
      preferredTimeWindow,
      budgetMin,
      budgetMax,
      accessNotes,
      photoUrl,
      targetProviderId,
    } = data;

    if (!title || !tradeCategory || !urgency || !description) {
      return NextResponse.json(
        { error: "Title, trade category, urgency, and description are required." },
        { status: 400 }
      );
    }

    // If storeLocationId not provided, select user's first store location
    let locationId = storeLocationId;
    if (!locationId) {
      const user = await prisma.user.findUnique({
        where: { id: session.userId },
        include: {
          storeProfile: {
            include: { locations: true },
          },
        },
      });
      locationId = user?.storeProfile?.locations[0]?.id || null;
    }

    if (locationId && !await prisma.storeLocation.count({ where: { id: locationId, storeProfile: { userId: session.userId } } })) {
      return NextResponse.json({ error: "Choose one of your branches." }, { status: 400 });
    }
    const job = await prisma.job.create({
      data: {
        title,
        tradeCategory,
        urgency,
        status: "OPEN",
        customerId: session.userId,
        storeLocationId: locationId,
        targetProviderId: targetProviderId || null,
        description,
        preferredTimeWindow: preferredTimeWindow || null,
        budgetMin: budgetMin ? parseFloat(budgetMin) : null,
        budgetMax: budgetMax ? parseFloat(budgetMax) : null,
        accessNotes: accessNotes || null,
        photoUrl: photoUrl || null,
      },
      select: { id: true },
    });

    return NextResponse.json({ success: true, job }, { status: 201 });
  } catch (error: any) {
    console.error("Create job error:", error);
    return NextResponse.json(
      { error: "Failed to create commercial service request." },
      { status: 500 }
    );
  }
}
