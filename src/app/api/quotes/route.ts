import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

import { arrivalWindow } from "@/lib/arrival";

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

    const window = arrivalWindow(earliestEta);
    if (!window || window.from <= new Date()) {
      return NextResponse.json({ error: "Choose a future arrival window." }, { status: 400 });
    }
    const labor = parseFloat(laborCost);
    const parts = parseFloat(partsEstimate);
    const totalAmount = labor + parts;

    if (![labor, parts].every(n => Number.isFinite(n) && n >= 0)) {
      return NextResponse.json({ error: "Quote amounts must be nonnegative numbers." }, { status: 400 });
    }
    const providerId = user.providerProfile.id;
    const quote = await prisma.$transaction(async (tx) => {
      const eligible = await tx.job.updateMany({
        where: { id: jobId, status: { in: ["OPEN", "QUOTED"] },
          OR: [{ targetProviderId: null }, { targetProviderId: providerId }],
        }, data: { status: "QUOTED" },
      });
      if (!eligible.count) return null;
      await tx.quote.updateMany({ where: { jobId, providerId, status: "PENDING" }, data: { status: "DECLINED" } });
      const createdQuote = await tx.quote.create({
        data: {
          jobId,
          providerId,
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

      return createdQuote;
    });

    if (!quote) return NextResponse.json({ error: "This job is no longer accepting quotes." }, { status: 409 });
    return NextResponse.json({ success: true, quote }, { status: 201 });
  } catch (error: any) {
    console.error("Submit quote error:", error);
    return NextResponse.json(
      { error: "Failed to submit quote." },
      { status: 500 }
    );
  }
}
