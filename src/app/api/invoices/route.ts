import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const where: any = {};
    if (session.role === "CUSTOMER") {
      where.customerId = session.userId;
    } else {
      const user = await prisma.user.findUnique({
        where: { id: session.userId },
        include: { providerProfile: true },
      });
      if (user?.providerProfile) {
        where.providerId = user.providerProfile.id;
      }
    }

    const invoices = await prisma.invoice.findMany({
      where,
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
      orderBy: { issuedAt: "desc" },
    });

    return NextResponse.json({ invoices });
  } catch (error: any) {
    console.error("Get invoices error:", error);
    return NextResponse.json(
      { error: "Failed to fetch invoices." },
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
      return NextResponse.json({ error: "Provider profile not found." }, { status: 400 });
    }

    const data = await request.json();
    const { jobId, laborTotal, partsTotal, taxRate = 0.08, lineItems } = data;

    if (!jobId || laborTotal === undefined || partsTotal === undefined) {
      return NextResponse.json(
        { error: "Job ID, labor total, and parts total are required." },
        { status: 400 }
      );
    }

    const job = await prisma.job.findUnique({
      where: { id: jobId },
      include: { invoice: true },
    });

    if (!job) {
      return NextResponse.json({ error: "Job not found." }, { status: 404 });
    }

    if (job.invoice) {
      return NextResponse.json(
        { error: "An invoice has already been generated for this job." },
        { status: 400 }
      );
    }

    const labor = parseFloat(laborTotal);
    const parts = parseFloat(partsTotal);
    const subtotal = labor + parts;
    const tax = Math.round(subtotal * parseFloat(taxRate) * 100) / 100;
    const totalAmount = Math.round((subtotal + tax) * 100) / 100;

    const invoiceNumber = `INV-${new Date().getFullYear()}-${Math.floor(
      10000 + Math.random() * 90000
    )}`;

    const items =
      Array.isArray(lineItems) && lineItems.length > 0
        ? lineItems
        : [
            { description: "Commercial Labor & Diagnostic Service", amount: labor, type: "LABOR" },
            { description: "Parts, Hardware & Materials", amount: parts, type: "PARTS" },
          ];

    // Atomically create invoice and mark job as COMPLETED if not already
    const invoice = await prisma.$transaction(async (tx) => {
      const createdInvoice = await tx.invoice.create({
        data: {
          invoiceNumber,
          jobId,
          providerId: user.providerProfile!.id,
          customerId: job.customerId,
          laborTotal: labor,
          partsTotal: parts,
          taxRate: parseFloat(taxRate),
          taxAmount: tax,
          totalAmount,
          status: "ISSUED",
          lineItemsJson: JSON.stringify(items),
          issuedAt: new Date(),
        },
        include: {
          job: true,
          provider: true,
        },
      });

      if (job.status !== "COMPLETED") {
        await tx.job.update({
          where: { id: jobId },
          data: {
            status: "COMPLETED",
            completedAt: new Date(),
          },
        });
      }

      await tx.jobComment.create({
        data: {
          jobId,
          authorId: session.userId,
          authorName: session.name || "Contractor Dispatch",
          authorRole: "ADMIN",
          content: `Commercial Invoice #${invoiceNumber} issued for $${totalAmount.toFixed(
            2
          )}. Work order marked complete.`,
        },
      });

      return createdInvoice;
    });

    return NextResponse.json({ success: true, invoice }, { status: 201 });
  } catch (error: any) {
    console.error("Create invoice error:", error);
    return NextResponse.json(
      { error: "Failed to generate invoice." },
      { status: 500 }
    );
  }
}
