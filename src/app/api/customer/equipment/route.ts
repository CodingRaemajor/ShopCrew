import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== "CUSTOMER") {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const storeProfile = await prisma.storeProfile.findUnique({
      where: { userId: session.userId },
      include: {
        locations: {
          include: {
            equipment: {
              orderBy: { healthScore: "asc" }, // Show items needing attention first
            },
          },
        },
      },
    });

    if (!storeProfile) {
      return NextResponse.json({ error: "Store profile not found." }, { status: 404 });
    }

    const allEquipment = storeProfile.locations.flatMap((loc) => loc.equipment);
    const totalEquipment = allEquipment.length;
    const healthyCount = allEquipment.filter((e) => e.healthScore >= 80).length;
    const attentionCount = allEquipment.filter((e) => e.healthScore < 80 && e.healthScore >= 50).length;
    const criticalCount = allEquipment.filter((e) => e.healthScore < 50).length;
    const avgHealthScore = totalEquipment > 0
      ? Math.round(allEquipment.reduce((acc, e) => acc + e.healthScore, 0) / totalEquipment)
      : 100;

    return NextResponse.json({
      storeProfile: {
        companyName: storeProfile.companyName,
        storeType: storeProfile.storeType,
        approvalThreshold: storeProfile.approvalThreshold,
      },
      locations: storeProfile.locations,
      stats: {
        totalEquipment,
        avgHealthScore,
        healthyCount,
        attentionCount,
        criticalCount,
      },
    });
  } catch (error: any) {
    console.error("Get equipment error:", error);
    return NextResponse.json(
      { error: "Failed to load facility equipment." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "CUSTOMER") {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = await request.json();
    const {
      storeLocationId,
      name,
      category,
      modelNumber,
      serialNumber,
      installYear,
      healthScore,
      notes,
    } = body;

    if (!storeLocationId || !name || !category) {
      return NextResponse.json(
        { error: "storeLocationId, name, and category are required." },
        { status: 400 }
      );
    }

    // Verify location belongs to customer
    const location = await prisma.storeLocation.findFirst({
      where: {
        id: storeLocationId,
        storeProfile: { userId: session.userId },
      },
    });

    if (!location) {
      return NextResponse.json(
        { error: "Store location not found or forbidden." },
        { status: 403 }
      );
    }

    const equipment = await prisma.equipment.create({
      data: {
        storeLocationId,
        name: name.trim(),
        category,
        modelNumber: modelNumber ? String(modelNumber).trim() : null,
        serialNumber: serialNumber ? String(serialNumber).trim() : null,
        installYear: parseInt(installYear) || new Date().getFullYear(),
        healthScore: parseInt(healthScore) || 85,
        lastServicedAt: new Date(),
        nextServiceDue: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // Default 90 days
        notes: notes ? String(notes).trim() : null,
      },
    });

    return NextResponse.json({ success: true, equipment });
  } catch (error: any) {
    console.error("Create equipment error:", error);
    return NextResponse.json(
      { error: "Failed to add equipment asset." },
      { status: 500 }
    );
  }
}
