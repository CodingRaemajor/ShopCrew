import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const trade = searchParams.get("trade");
    const emergencyOnly = searchParams.get("emergency") === "true";
    const verifiedOnly = searchParams.get("verified") === "true";

    const where: any = {};
    if (emergencyOnly) {
      where.emergencyAvailable = true;
    }

    if (verifiedOnly) {
      where.isVerified = true;
    }

    if (trade && trade !== "ALL") {
      where.trades = {
        some: {
          tradeCategory: trade,
        },
      };
    }

    const providers = await prisma.serviceProviderProfile.findMany({
      where,
      include: {
        trades: true,
        technicians: true,
        reviews: {
          take: 3,
          orderBy: { createdAt: "desc" },
          include: {
            customer: {
              select: { name: true, storeProfile: { select: { companyName: true } } },
            },
          },
        },
      },
      orderBy: { rating: "desc" },
    });

    return NextResponse.json({ providers });
  } catch (error: any) {
    console.error("Get providers error:", error);
    return NextResponse.json(
      { error: "Failed to fetch service providers." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const data = await request.json();
    const {
      companyName,
      licenseNumber,
      insuranceCarrier,
      emergencyAvailable,
      serviceRadiusMiles,
      bio,
      trades,
      technicians,
      isVerified,
      verificationStatus,
      verificationDocUrl,
      verificationDocName,
      documentType,
      hasNoDocuments,
    } = data;

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      include: { providerProfile: true },
    });

    if (!user?.providerProfile) {
      return NextResponse.json({ error: "Provider profile not found." }, { status: 404 });
    }

    const profileId = user.providerProfile.id;

    const updatedProfile = await prisma.$transaction(async (tx) => {
      // 1. Update basic profile fields
      const p = await tx.serviceProviderProfile.update({
        where: { id: profileId },
        data: {
          companyName: companyName !== undefined ? companyName : undefined,
          licenseNumber: licenseNumber !== undefined ? licenseNumber : undefined,
          insuranceCarrier: insuranceCarrier !== undefined ? insuranceCarrier : undefined,
          emergencyAvailable: emergencyAvailable !== undefined ? emergencyAvailable : undefined,
          serviceRadiusMiles: serviceRadiusMiles !== undefined ? parseInt(serviceRadiusMiles) : undefined,
          bio: bio !== undefined ? bio : undefined,
          isVerified: isVerified !== undefined ? isVerified : undefined,
          verificationStatus: verificationStatus !== undefined ? verificationStatus : undefined,
          verificationDocUrl: verificationDocUrl !== undefined ? verificationDocUrl : undefined,
          verificationDocName: verificationDocName !== undefined ? verificationDocName : undefined,
          documentType: documentType !== undefined ? documentType : undefined,
          hasNoDocuments: hasNoDocuments !== undefined ? hasNoDocuments : undefined,
        },
      });

      // 2. If trades provided, synchronize trades
      if (Array.isArray(trades)) {
        await tx.providerTrade.deleteMany({
          where: { providerId: profileId },
        });

        await tx.providerTrade.createMany({
          data: trades.map((t: string) => ({
            providerId: profileId,
            tradeCategory: t,
            hourlyRate: 135,
          })),
        });
      }

      // 3. If new technician provided, add technician
      if (data.newTechnician) {
        await tx.technician.create({
          data: {
            providerId: profileId,
            name: data.newTechnician.name,
            phone: data.newTechnician.phone,
            email: data.newTechnician.email || null,
            tradeSpecialty: data.newTechnician.tradeSpecialty || "General Service Tech",
            status: "ACTIVE",
          },
        });
      }

      return p;
    });

    const fullProfile = await prisma.serviceProviderProfile.findUnique({
      where: { id: profileId },
      include: {
        trades: true,
        technicians: true,
      },
    });

    return NextResponse.json({ success: true, profile: fullProfile });
  } catch (error: any) {
    console.error("Update provider error:", error);
    return NextResponse.json(
      { error: "Failed to update profile." },
      { status: 500 }
    );
  }
}
