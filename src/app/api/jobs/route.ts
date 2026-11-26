import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const tradeCategory = searchParams.get("tradeCategory");
    const urgency = searchParams.get("urgency");
    const customerOnly = searchParams.get("customerOnly") === "true";
    const adminTradesOnly = searchParams.get("adminTradesOnly") === "true";

    const session = await getSession();

    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (tradeCategory) {
      where.tradeCategory = tradeCategory;
    }

    if (urgency) {
      where.urgency = urgency;
    }

    if (customerOnly && session?.userId) {
      where.customerId = session.userId;
    }

    if (adminTradesOnly && session?.userId) {
      const adminUser = await prisma.user.findUnique({
        where: { id: session.userId },
        include: {
          providerProfile: {
            include: { trades: true },
          },
        },
      });

      if (adminUser?.providerProfile?.trades) {
        const trades = adminUser.providerProfile.trades.map((t) => t.tradeCategory);
        where.tradeCategory = { in: trades };
      }
    }

    const jobs = await prisma.job.findMany({
      where,
      include: {
        storeLocation: true,
        customer: {
          select: {
            name: true,
            email: true,
            phone: true,
            storeProfile: true,
          },
        },
        quotes: {
          include: {
            provider: true,
          },
        },
        comments: {
          orderBy: { createdAt: "asc" },
        },
        invoice: true,
        review: true,
        agreement: true,
      },
      orderBy: { createdAt: "desc" },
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
      include: {
        storeLocation: true,
        customer: {
          include: { storeProfile: true },
        },
      },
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
