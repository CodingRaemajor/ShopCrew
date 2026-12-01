import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isDevAuthorized } from "@/lib/auth/devAuth";
import { COOKIE_NAME, signToken } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

const ALLOWED_VERIFICATION_STATUSES = ["VERIFIED", "PENDING", "UNVERIFIED"] as const;
type VerificationStatus = (typeof ALLOWED_VERIFICATION_STATUSES)[number];

export async function GET() {
  if (!(await isDevAuthorized())) {
    return NextResponse.json({ error: "Developer authorization required." }, { status: 401 });
  }

  try {
    const [
      usersCount,
      storesCount,
      locationsCount,
      equipmentCount,
      providersCount,
      jobsCount,
      quotesCount,
      invoicesCount,
      agreementsCount,
      reviewsCount,
      users,
      providers,
      recentJobs,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.storeProfile.count(),
      prisma.storeLocation.count(),
      prisma.equipment.count(),
      prisma.serviceProviderProfile.count(),
      prisma.job.count(),
      prisma.quote.count(),
      prisma.invoice.count(),
      prisma.serviceAgreement.count(),
      prisma.review.count(),
      prisma.user.findMany({
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          createdAt: true,
          storeProfile: {
            select: {
              companyName: true,
              storeType: true,
              city: true,
              state: true,
            },
          },
          providerProfile: {
            select: {
              id: true,
              companyName: true,
              isVerified: true,
              verificationStatus: true,
              city: true,
              state: true,
            },
          },
        },
      }),
      prisma.serviceProviderProfile.findMany({
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          companyName: true,
          licenseNumber: true,
          insuranceCarrier: true,
          city: true,
          state: true,
          isVerified: true,
          verificationStatus: true,
          verificationDocUrl: true,
          verificationDocName: true,
          documentType: true,
          hasNoDocuments: true,
          user: {
            select: {
              name: true,
              email: true,
            },
          },
          trades: {
            select: {
              tradeCategory: true,
            },
          },
          _count: {
            select: {
              technicians: true,
              quotes: true,
            },
          },
        },
      }),
      prisma.job.findMany({
        take: 10,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          title: true,
          tradeCategory: true,
          urgency: true,
          status: true,
          escrowStatus: true,
          escrowAmount: true,
          createdAt: true,
          storeLocation: {
            select: {
              name: true,
              city: true,
            },
          },
          _count: {
            select: {
              quotes: true,
            },
          },
        },
      }),
    ]);

    return NextResponse.json({
      counts: {
        users: usersCount,
        stores: storesCount,
        locations: locationsCount,
        equipment: equipmentCount,
        providers: providersCount,
        jobs: jobsCount,
        quotes: quotesCount,
        invoices: invoicesCount,
        agreements: agreementsCount,
        reviews: reviewsCount,
      },
      users,
      providers,
      recentJobs,
    });
  } catch (error) {
    console.error("Dev ops GET error:", error);
    return NextResponse.json({ error: "Failed to load developer ops data." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!(await isDevAuthorized())) {
    return NextResponse.json({ error: "Developer authorization required." }, { status: 401 });
  }

  try {
    const body = await request.json();

    if (body.action === "set_verification") {
      const { providerId, status } = body as {
        providerId?: string;
        status?: VerificationStatus;
      };

      if (!providerId || !status || !ALLOWED_VERIFICATION_STATUSES.includes(status)) {
        return NextResponse.json(
          { error: "Valid providerId and status (VERIFIED, PENDING, UNVERIFIED) are required." },
          { status: 400 }
        );
      }

      const updated = await prisma.serviceProviderProfile.update({
        where: { id: providerId },
        data: {
          verificationStatus: status,
          isVerified: status === "VERIFIED",
        },
        select: {
          id: true,
          companyName: true,
          isVerified: true,
          verificationStatus: true,
        },
      });

      return NextResponse.json({ success: true, provider: updated });
    }

    if (body.action === "impersonate") {
      const { userId } = body as { userId?: string };
      if (!userId) {
        return NextResponse.json({ error: "userId is required." }, { status: 400 });
      }

      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          role: true,
          name: true,
        },
      });

      if (!user) {
        return NextResponse.json({ error: "User not found." }, { status: 404 });
      }

      const token = await signToken({
        userId: user.id,
        email: user.email,
        role: user.role as "CUSTOMER" | "ADMIN",
        name: user.name,
      });

      const redirectTo = user.role === "ADMIN" ? "/admin/dashboard" : "/customer/dashboard";
      const response = NextResponse.json({
        success: true,
        redirectTo,
        user,
      });

      response.cookies.set({
        name: COOKIE_NAME,
        value: token,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });

      return response;
    }

    return NextResponse.json({ error: "Unsupported dev ops action." }, { status: 400 });
  } catch (error) {
    console.error("Dev ops POST error:", error);
    return NextResponse.json({ error: "Failed to execute developer ops action." }, { status: 500 });
  }
}
