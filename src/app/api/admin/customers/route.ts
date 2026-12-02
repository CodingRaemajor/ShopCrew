import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const adminUser = await prisma.user.findUnique({
      where: { id: session.userId },
      include: {
        providerProfile: true,
      },
    });

    if (!adminUser?.providerProfile) {
      return NextResponse.json({ error: "Provider profile not found." }, { status: 404 });
    }

    const providerId = adminUser.providerProfile.id;

    // Fetch all store owners
    const storeCustomers = await prisma.user.findMany({
      where: { role: "CUSTOMER", jobs: { some: { quotes: { some: { providerId, status: "ACCEPTED" } } } } },
      include: {
        storeProfile: {
          include: {
            locations: true,
          },
        },
        jobs: {
          where: { quotes: { some: { providerId, status: "ACCEPTED" } } },
          orderBy: { createdAt: "desc" },
          include: {
            quotes: {
              where: { providerId },
            },
            invoice: {
              where: { providerId },
            },
          },
        },
      },
    });

    const customersData = storeCustomers.map((cust) => {
      const jobsCount = cust.jobs.length;
      const jobsWithThisProvider = cust.jobs.filter((j) =>
        j.quotes.some((q) => q.providerId === providerId)
      );

      const paidInvoices = cust.jobs
        .filter((j) => j.invoice && j.invoice.providerId === providerId && j.invoice.status === "PAID")
        .map((j) => j.invoice!.totalAmount);

      const lifetimeValue = paidInvoices.reduce((sum, amt) => sum + amt, 0);

      return {
        id: cust.id,
        name: cust.name,
        email: cust.email,
        phone: cust.phone,
        companyName: cust.storeProfile?.companyName || "Store Business",
        storeType: cust.storeProfile?.storeType || "Retail",
        address: `${cust.storeProfile?.address || ""}, ${cust.storeProfile?.city || ""}, ${cust.storeProfile?.state || ""}`,
        locationsCount: cust.storeProfile?.locations?.length || 1,
        totalJobsRequested: jobsCount,
        jobsWithYourCompany: jobsWithThisProvider.length,
        lifetimeValue,
        latestJob: cust.jobs[0]
          ? {
              title: cust.jobs[0].title,
              tradeCategory: cust.jobs[0].tradeCategory,
              status: cust.jobs[0].status,
              createdAt: cust.jobs[0].createdAt,
            }
          : null,
      };
    });

    return NextResponse.json({ customers: customersData });
  } catch (error: any) {
    console.error("Get admin customers error:", error);
    return NextResponse.json(
      { error: "Failed to fetch customer directory." },
      { status: 500 }
    );
  }
}
