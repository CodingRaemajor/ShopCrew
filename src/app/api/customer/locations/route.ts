import { canadianPostalCode } from "@/lib/postalCode";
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

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      include: {
        storeProfile: {
          include: { locations: true },
        },
      },
    });

    return NextResponse.json({
      storeProfile: user?.storeProfile,
      locations: user?.storeProfile?.locations || [],
    });
  } catch (error: any) {
    console.error("Get locations error:", error);
    return NextResponse.json(
      { error: "Failed to fetch locations." },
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

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      include: { storeProfile: true },
    });

    if (!user?.storeProfile) {
      return NextResponse.json({ error: "Store profile not found." }, { status: 404 });
    }

    const data = await request.json();
    const { name, address, city, state, zipCode, contactPerson, contactPhone, accessNotes } = data;

    if (!name || !address || !city) {
      return NextResponse.json(
        { error: "Branch name, address, and city are required." },
        { status: 400 }
      );
    }

    const postal = canadianPostalCode(zipCode);
    if (!postal) {
      return NextResponse.json({ error: "Enter a valid Canadian postal code." }, { status: 400 });
    }
    const location = await prisma.storeLocation.create({
      data: {
        storeProfileId: user.storeProfile.id,
        name,
        address,
        city,
        state: state || "SK",
        zipCode: postal,
        contactPerson: contactPerson || session.name,
        contactPhone: contactPhone || user.phone || "(555) 000-0000",
        accessNotes: accessNotes || null,
      },
    });

    return NextResponse.json({ success: true, location }, { status: 201 });
  } catch (error: any) {
    console.error("Create location error:", error);
    return NextResponse.json(
      { error: "Failed to add store location." },
      { status: 500 }
    );
  }
}
