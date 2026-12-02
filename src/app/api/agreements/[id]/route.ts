import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    const agreement = await prisma.serviceAgreement.findFirst({
      where: { id: params.id, ...(session.role === "CUSTOMER" ? { customerId: session.userId } : { provider: { userId: session.userId } }) },
      include: {
        provider: true,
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
        job: true,
      },
    });

    if (!agreement) {
      return NextResponse.json(
        { error: "Service agreement not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ agreement });
  } catch (error: any) {
    console.error("Get agreement error:", error);
    return NextResponse.json(
      { error: "Failed to fetch service agreement." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    const agreement = await prisma.serviceAgreement.findFirst({
      where: { id: params.id, ...(session.role === "CUSTOMER" ? { customerId: session.userId } : { provider: { userId: session.userId } }) },
      include: {
        provider: true,
        customer: { select: { name: true, email: true } },
      },
    });

    if (!agreement) {
      return NextResponse.json(
        { error: "Service agreement not found." },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { action, signedByName } = body;

    if (action === "ACCEPT") {
      // Must be customer
      if (session.role !== "CUSTOMER" || agreement.customerId !== session.userId) {
        return NextResponse.json(
          { error: "Only the designated store customer can sign this agreement." },
          { status: 403 }
        );
      }

      if (!signedByName || typeof signedByName !== "string" || signedByName.trim().length < 2) {
        return NextResponse.json(
          { error: "Please enter your full legal name to sign the agreement." },
          { status: 400 }
        );
      }

      const now = new Date();
      const oneYearLater = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);

      const updated = await prisma.serviceAgreement.update({
        where: { id: params.id },
        data: {
          status: "ACTIVE",
          signedByName: signedByName.trim(),
          acceptedAt: now,
          startsAt: now,
          expiresAt: oneYearLater,
        },
        include: {
          provider: true,
          customer: { select: { name: true, email: true } },
          storeLocation: true,
        },
      });

      // Post comment on linked job if exists
      if (agreement.jobId) {
        try {
          await prisma.jobComment.create({
            data: {
              jobId: agreement.jobId,
              authorId: session.userId,
              authorName: session.name || "Store Owner",
              authorRole: "CUSTOMER",
              content: `✅ CONTRACT ACTIVATED: We have reviewed and electronically signed Annual Service Agreement ${agreement.agreementNumber} (${agreement.title}). Recurring preventive maintenance is now officially active!`,
            },
          });
        } catch (commentErr) {
          console.warn("Could not post agreement comment:", commentErr);
        }
      }

      return NextResponse.json({ agreement: updated });
    }

    if (action === "DECLINE") {
      if (session.role !== "CUSTOMER" || agreement.customerId !== session.userId) {
        return NextResponse.json(
          { error: "Only the designated store customer can decline this agreement." },
          { status: 403 }
        );
      }

      const updated = await prisma.serviceAgreement.update({
        where: { id: params.id },
        data: {
          status: "DECLINED",
        },
      });

      return NextResponse.json({ agreement: updated });
    }

    if (action === "CANCEL") {
      // Either customer or provider can cancel an active contract
      const updated = await prisma.serviceAgreement.update({
        where: { id: params.id },
        data: {
          status: "CANCELLED",
        },
      });

      return NextResponse.json({ agreement: updated });
    }

    return NextResponse.json(
      { error: "Invalid action. Supported: ACCEPT, DECLINE, CANCEL" },
      { status: 400 }
    );
  } catch (error: any) {
    console.error("Update agreement error:", error);
    const rawMsg = error?.message || "";
    let friendlyError = "Failed to update service agreement.";
    if (rawMsg.includes("readonly database")) {
      friendlyError = "The server database is currently in read-only mode. Please push the latest deployment or connect a production database.";
    } else if (rawMsg) {
      friendlyError = rawMsg;
    }
    return NextResponse.json(
      { error: friendlyError },
      { status: 500 }
    );
  }
}
