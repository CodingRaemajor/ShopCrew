import { NextResponse } from "next/server";
import { canadianPostalCode } from "@/lib/postalCode";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signToken, COOKIE_NAME } from "@/lib/auth/session";

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const { email, password, name, phone, role } = data;

    if (!email || !password || !name || !role) {
      return NextResponse.json(
        { error: "Missing required registration fields." },
        { status: 400 }
      );
    }

    if (role !== "CUSTOMER" && role !== "ADMIN") {
      return NextResponse.json({ error: "Invalid role specified." }, { status: 400 });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    let newUser;

    if (role === "CUSTOMER") {
      const { companyName, storeType, address, city, state, locationName } = data;
      const zipCode = canadianPostalCode(data.zipCode);
      if (!zipCode) return NextResponse.json({ error: "Enter a valid Canadian postal code." }, { status: 400 });

      newUser = await prisma.user.create({
        data: {
          email: email.toLowerCase().trim(),
          passwordHash,
          role,
          name,
          phone: phone || null,
          storeProfile: {
            create: {
              companyName: companyName || `${name}'s Commercial Business`,
              storeType: storeType || "Retail / Convenience",
              address: address || "100 Main St",
              city: city || "Regina",
              state: state || "SK",
              zipCode: zipCode || "",
              phone: phone || "(555) 000-0000",
              locations: {
                create: [
                  {
                    name: locationName || "Primary Store Location",
                    address: address || "100 Main St",
                    city: city || "Regina",
                    state: state || "SK",
                    zipCode: zipCode || "",
                    contactPerson: name,
                    contactPhone: phone || "(555) 000-0000",
                    accessNotes: "Standard commercial entrance",
                  },
                ],
              },
            },
          },
        },
      });
    } else {
      // ADMIN / Contractor
      const {
        companyName,
        licenseNumber,
        insuranceCarrier,
        city,
        state,
        zipCode,
        trades,
        emergencyAvailable,
        serviceRadiusMiles,
        hasNoDocuments,
        verificationDocUrl,
        verificationDocName,
        documentType,
      } = data;

      const selectedTrades = Array.isArray(trades) && trades.length > 0 ? trades : ["Plumbing"];

      // Verification logic:
      // If contractor explicitly chose "no documents" (small business) -> unverified
      // If contractor uploaded a document / certificate -> verified
      const isVerified = !hasNoDocuments && Boolean(verificationDocUrl);
      const verificationStatus = isVerified
        ? "VERIFIED"
        : "UNVERIFIED";

      newUser = await prisma.user.create({
        data: {
          email: email.toLowerCase().trim(),
          passwordHash,
          role,
          name,
          phone: phone || null,
          providerProfile: {
            create: {
              companyName: companyName || `${name}'s Commercial Trades`,
              licenseNumber: licenseNumber || (isVerified ? "LIC-COMMERCIAL-VERIFIED" : "UNVERIFIED-INDEPENDENT"),
              insuranceCarrier: insuranceCarrier || (isVerified ? "Commercial General Liability ($1M)" : "Standard Business Operations"),
              city: city || "Regina",
              state: state || "SK",
              zipCode: zipCode || "",
              emergencyAvailable: emergencyAvailable !== undefined ? emergencyAvailable : true,
              serviceRadiusMiles: serviceRadiusMiles ? parseInt(serviceRadiusMiles) : 35,
              isVerified,
              verificationStatus,
              verificationDocUrl: verificationDocUrl || null,
              verificationDocName: verificationDocName || null,
              documentType: documentType || (isVerified ? "Commercial Trade Credential" : null),
              hasNoDocuments: Boolean(hasNoDocuments),
              trades: {
                create: selectedTrades.map((t: string) => ({
                  tradeCategory: t,
                  hourlyRate: 125,
                })),
              },
            },
          },
        },
      });
    }

    const token = await signToken({
      userId: newUser.id,
      email: newUser.email,
      role: newUser.role as "CUSTOMER" | "ADMIN",
      name: newUser.name,
    });

    const response = NextResponse.json({
      success: true,
      user: {
        id: newUser.id,
        email: newUser.email,
        role: newUser.role,
        name: newUser.name,
      },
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
  } catch (error: any) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Internal server error during registration." },
      { status: 500 }
    );
  }
}
