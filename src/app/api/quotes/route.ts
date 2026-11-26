import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Unauthorized. Must be logged in as a service business owner." },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      include: { providerProfile: true },
    });

    if (!user?.providerProfile) {
      return NextResponse.json(
        { error: "Provider profile not found for this account." },
        { status: 400 }
      );
    }

    const data = await request.json();
    const { jobId, laborCost, partsEstimate, earliestEta, warrantyNotes, notes } = data;

    if (!jobId || laborCost === undefined || partsEstimate === undefined || !earliestEta) {
      return NextResponse.json(
        { error: "Job ID, labor cost, parts estimate, and earliest ETA are required." },
        { status: 400 }
      );
    }

    const job = await prisma.job.findUnique({
      where: { id: jobId },
    });

    if (!job) {
      return NextResponse.json({ error: "Job not found." }, { status: 404 });
    }

    if (job.status !== "OPEN" && job.status !== "QUOTED") {
      return NextResponse.json(
        { error: `Cannot submit quote for job with status ${job.status}.` },
        { status: 400 }
      );
    }

    const labor = parseFloat(laborCost);
    const parts = parseFloat(partsEstimate);
    const totalAmount = labor + parts;

    // Create quote and update job status to QUOTED if currently OPEN
    const quote = await prisma.$transaction(async (tx) => {
      const createdQuote = await tx.quote.create({
        data: {
          jobId,
          providerId: user.providerProfile!.id,
          laborCost: labor,
          partsEstimate: parts,
          totalAmount,
          earliestEta,
          warrantyNotes: warrantyNotes || "Standard 30-day commercial guarantee.",
          notes: notes || null,
          status: "PENDING",
        },
        include: {
          provider: true,
        },
      });

      if (job.status === "OPEN") {
        await tx.job.update({
          where: { id: jobId },
          data: { status: "QUOTED" },
        });
      }

      return createdQuote;
    });

    return NextResponse.json({ success: true, quote }, { status: 201 });
  } catch (error: any) {
    console.error("Submit quote error:", error);
    return NextResponse.json(
      { error: "Failed to submit quote." },
      { status: 500 }
    );
  }
}
