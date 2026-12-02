import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

import { invoiceDetails, invoiceOwner } from "@/lib/jobAccess";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
    const invoice = await prisma.invoice.findFirst({
      where: { id: params.id, ...invoiceOwner(session) }, include: invoiceDetails,
    });

    if (!invoice) {
      return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
    }

    return NextResponse.json({ invoice });
  } catch (error: any) {
    console.error("Get invoice detail error:", error);
    return NextResponse.json(
      { error: "Failed to fetch invoice details." },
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
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { status } = await request.json();

    if (session.role !== "ADMIN" || status !== "PAID") {
      return NextResponse.json({ error: "Only the issuer can record settlement." }, { status: 403 });
    }
    const updated = await prisma.invoice.updateMany({
      where: { id: params.id, ...invoiceOwner(session), status: "ISSUED" },
      data: { status: "PAID", paidAt: new Date() },
    });
    if (!updated.count) return NextResponse.json({ error: "Invoice unavailable." }, { status: 409 });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Update invoice error:", error);
    return NextResponse.json(
      { error: "Failed to update invoice." },
      { status: 500 }
    );
  }
}
