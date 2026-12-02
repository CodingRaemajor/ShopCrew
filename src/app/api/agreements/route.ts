import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    const where: any = {};
    if (status) {
      where.status = status;
    }

    if (session.role === "CUSTOMER") {
      where.customerId = session.userId;
    } else if (session.role === "ADMIN") {
      const user = await prisma.user.findUnique({
        where: { id: session.userId },
        include: { providerProfile: true },
      });
      if (!user?.providerProfile) {
        return NextResponse.json({ agreements: [] });
      }
      where.providerId = user.providerProfile.id;
    }

    const agreements = await prisma.serviceAgreement.findMany({
      where,
      include: {
        provider: {
          select: {
            id: true,
            companyName: true,
            licenseNumber: true,
            emergencyAvailable: true,
            rating: true,
            user: {
              select: {
                name: true,
                phone: true,
                email: true,
              },
            },
          },
        },
        customer: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            storeProfile: true,
          },
        },
        storeLocation: true,
        job: {
          select: {
            id: true,
            title: true,
            tradeCategory: true,
            status: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ agreements });
  } catch (error: any) {
    console.error("Get agreements error:", error);
    return NextResponse.json(
      { error: "Failed to fetch service agreements." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Unauthorized. Must be a service business owner." },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      include: { providerProfile: true },
    });

    if (!user?.providerProfile) {
      return NextResponse.json(
        { error: "Service provider profile not found." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const {
      jobId,
      customerId,
      storeLocationId,
      title,
      tradeCategory,
      billingCadence,
      recurringAmount,
      scopeOfWork,
      priorityResponseGuarantee = true,
    } = body;

    if (!title || !tradeCategory || !billingCadence || !recurringAmount || !scopeOfWork || !customerId) {
      return NextResponse.json(
        { error: "Missing required agreement parameters." },
        { status: 400 }
      );
    }

    const parsedRecurring = parseFloat(recurringAmount);
    if (isNaN(parsedRecurring) || parsedRecurring <= 0) {
      return NextResponse.json(
        { error: "Recurring amount must be a positive number." },
        { status: 400 }
      );
    }

    if (jobId && !await prisma.job.count({ where: {
      id: jobId, customerId, storeLocationId: storeLocationId || null, status: "COMPLETED",
      quotes: { some: { providerId: user.providerProfile.id, status: "ACCEPTED" } },
    } })) return NextResponse.json({ error: "Work order unavailable." }, { status: 403 });
    if (storeLocationId && !await prisma.storeLocation.count({ where: { id: storeLocationId, storeProfile: { userId: customerId } } })) {
      return NextResponse.json({ error: "Branch unavailable." }, { status: 400 });
    }
    let multiplier = 1;
    switch (billingCadence) {
      case "MONTHLY":
        multiplier = 12;
        break;
      case "QUARTERLY":
        multiplier = 4;
        break;
      case "SEMI_ANNUAL":
        multiplier = 2;
        break;
      case "ANNUAL":
        multiplier = 1;
        break;
      default:
        multiplier = 4;
    }

    const annualTotal = parsedRecurring * multiplier;
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const agreementNumber = `AGR-${new Date().getFullYear()}-${randomSuffix}`;

    const agreement = await prisma.serviceAgreement.create({
      data: {
        agreementNumber,
        jobId: jobId || null,
        providerId: user.providerProfile.id,
        customerId,
        storeLocationId: storeLocationId || null,
        title,
        tradeCategory,
        billingCadence,
        recurringAmount: parsedRecurring,
        annualTotal,
        scopeOfWork,
        priorityResponseGuarantee: Boolean(priorityResponseGuarantee),
        status: "PROPOSED",
      },
      include: {
        provider: true,
        customer: {
          select: {
            name: true,
            email: true,
            storeProfile: true,
          },
        },
        storeLocation: true,
        job: true,
      },
    });

    // If linked to a job, append a notification message thread entry
    if (jobId) {
      try {
        await prisma.jobComment.create({
          data: {
            jobId,
            authorId: session.userId,
            authorName: user.providerProfile.companyName,
            authorRole: "ADMIN",
            content: `📄 PROPOSAL: We've submitted an Annual Preventive Maintenance Agreement ("${title}" at $${parsedRecurring.toFixed(
              2
            )}/${billingCadence.toLowerCase()}) with guaranteed priority dispatch. Review & sign in your Agreements dashboard.`,
          },
        });
      } catch (commentErr) {
        console.warn("Could not post agreement comment notification:", commentErr);
      }
    }

    return NextResponse.json({ agreement }, { status: 201 });
  } catch (error: any) {
    console.error("Create agreement error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to create service agreement." },
      { status: 500 }
    );
  }
}
