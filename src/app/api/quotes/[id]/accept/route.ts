import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

import { arrivalWindow, arrivalLabel } from "@/lib/arrival";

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
      select: { id: true, earliestEta: true, totalAmount: true, providerId: true, jobId: true, job: { select: { customerId: true } } },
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

    const result = await prisma.$transaction(async tx => {
      const window = arrivalWindow(quote.earliestEta);
      if (window && window.until <= new Date()) {
        return await tx.quote.count({ where: { id: quote.id, status: "ACCEPTED" } }) > 0;
      }
      const award = await tx.job.updateMany({
        where: { id: quote.jobId, customerId: session.userId, status: { in: ["OPEN", "QUOTED"] },
          quotes: { some: { id: quote.id, status: "PENDING" } },
          OR: [{ targetProviderId: null }, { targetProviderId: quote.providerId }],
        },
        data: { status: "SCHEDULED", scheduledDate: window?.from ?? null,
          escrowStatus: "HELD", escrowAmount: quote.totalAmount },
      });
      if (!award.count) {
        return await tx.quote.count({ where: { id: quote.id, status: "ACCEPTED" } }) > 0;
      }
      const accepted = await tx.quote.updateMany({
        where: { id: quote.id, status: "PENDING" }, data: { status: "ACCEPTED" },
      });
      if (!accepted.count) throw new Error("QUOTE_REVISED");
      await tx.quote.updateMany({ where: { jobId: quote.jobId, id: { not: quote.id } }, data: { status: "DECLINED" } });
      await tx.jobComment.create({ data: {
        jobId: quote.jobId, authorId: session.userId, authorName: session.name, authorRole: "CUSTOMER",
        content: "Quote accepted. Contractor arrival: " + arrivalLabel(quote.earliestEta),
      } });
      return true;
    });
    return result ? NextResponse.json({ success: true }) :
      NextResponse.json({ error: "This quote is no longer available. Refresh to see the current booking." }, { status: 409 });
  } catch (error) {
    if (error instanceof Error && error.message === "QUOTE_REVISED") {
      return NextResponse.json({ error: "The contractor revised this quote. Review the latest bid." }, { status: 409 });
    }
    console.error("Accept quote error:", error);
    return NextResponse.json(
      { error: "Failed to accept quote." },
      { status: 500 }
    );
  }
}
