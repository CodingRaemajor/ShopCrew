import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session || session.role !== "CUSTOMER") {
      return NextResponse.json(
        { error: "Unauthorized. Must be logged in as a store customer." },
        { status: 401 }
      );
    }

    const quote = await prisma.quote.findUnique({
      where: { id: params.id },
      include: {
        job: true,
      },
    });

    if (!quote) {
      return NextResponse.json({ error: "Quote not found." }, { status: 404 });
    }

    if (quote.job.customerId !== session.userId) {
      return NextResponse.json(
        { error: "Forbidden. You do not own this job." },
        { status: 403 }
      );
    }

    if (quote.job.status !== "OPEN" && quote.job.status !== "QUOTED") {
      return NextResponse.json(
        { error: `Job has already progressed to ${quote.job.status}.` },
        { status: 400 }
      );
    }

    // Atomically accept this quote, decline competing quotes, and schedule job
    const result = await prisma.$transaction(async (tx) => {
      // 1. Accept target quote
      const acceptedQuote = await tx.quote.update({
        where: { id: params.id },
        data: { status: "ACCEPTED" },
      });

      // 2. Decline other quotes for this job
      await tx.quote.updateMany({
        where: {
          jobId: quote.jobId,
          id: { not: params.id },
        },
        data: { status: "DECLINED" },
      });

      // 3. Update job status to SCHEDULED
      const scheduledDate = new Date(Date.now() + 24 * 60 * 60 * 1000); // Default to tomorrow or earliest ETA
      const updatedJob = await tx.job.update({
        where: { id: quote.jobId },
        data: {
          status: "SCHEDULED",
          scheduledDate,
        },
        include: {
          storeLocation: true,
          quotes: {
            include: { provider: true },
          },
        },
      });

      // 4. Add system confirmation comment in the thread
      await tx.jobComment.create({
        data: {
          jobId: quote.jobId,
          authorId: session.userId,
          authorName: session.name || "Store Owner",
          authorRole: "CUSTOMER",
          content: `Accepted quote from service provider ($${quote.totalAmount.toFixed(2)} - ${quote.earliestEta}). Job scheduled!`,
        },
      });

      return { acceptedQuote, updatedJob };
    });

    return NextResponse.json({ success: true, ...result });
  } catch (error: any) {
    console.error("Accept quote error:", error);
    return NextResponse.json(
      { error: "Failed to accept quote." },
      { status: 500 }
    );
  }
}
