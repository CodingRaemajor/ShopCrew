import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const invoice = await prisma.invoice.findUnique({
      where: { id: params.id },
      include: {
        job: {
          include: {
            storeLocation: true,
          },
        },
        provider: true,
        customer: {
          include: {
            storeProfile: true,
          },
        },
      },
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

    const updatedInvoice = await prisma.invoice.update({
      where: { id: params.id },
      data: {
        status,
        paidAt: status === "PAID" ? new Date() : undefined,
      },
      include: {
        job: true,
      },
    });

    return NextResponse.json({ success: true, invoice: updatedInvoice });
  } catch (error: any) {
    console.error("Update invoice error:", error);
    return NextResponse.json(
      { error: "Failed to update invoice." },
      { status: 500 }
    );
  }
}
