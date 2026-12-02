import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

import { participant, providerSummary, wonBy } from "@/lib/jobAccess";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
    const job = await prisma.job.findFirst({
      where: { id: params.id, ...participant(session) },
      include: {
        storeLocation: { select: { id: true, name: true, address: true, city: true } },
        targetProvider: { select: providerSummary },
        quotes: {
          where: session.role === "ADMIN" ? { provider: { userId: session.userId } } : {},
          include: { provider: { select: providerSummary } }, orderBy: { createdAt: "asc" },
        },
        comments: { orderBy: { createdAt: "asc" } }, invoice: { select: { id: true, totalAmount: true } },
        review: true, agreement: true,
      },
    });

    if (!job) {
      return NextResponse.json({ error: "Job not found." }, { status: 404 });
    }

    return NextResponse.json({ job });
  } catch (error: any) {
    console.error("Get job detail error:", error);
    return NextResponse.json(
      { error: "Failed to fetch job details." },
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

    const data = await request.json();
    const where = { id: params.id, ...participant(session) };
    if (session.role === "CUSTOMER" && data.customerSignOff === true) {
      const approved = await prisma.$transaction(async tx => {
        const result = await tx.job.updateMany({
          where: { ...where, status: "COMPLETED", customerSignOff: false },
          data: { customerSignOff: true, customerSignOffAt: new Date(), escrowStatus: "RELEASED" },
        });
        if (result.count) await tx.jobComment.create({ data: {
          jobId: params.id, authorId: session.userId, authorRole: session.role,
          authorName: session.name, content: "Customer inspected and approved the completed work.",
        } });
        return result.count || await tx.job.count({ where: { ...where, status: "COMPLETED", customerSignOff: true } });
      });
      if (approved) return NextResponse.json({ success: true });
    }
    if (session.role === "CUSTOMER" && data.customerSignOff === undefined &&
        [data.title, data.description, data.accessNotes].some(value => typeof value === "string")) {
      const edited = await prisma.job.updateMany({
        where: { ...where, status: { in: ["OPEN", "QUOTED"] } },
        data: {
          title: typeof data.title === "string" && data.title.trim() ? data.title.trim() : undefined,
          description: typeof data.description === "string" && data.description.trim() ? data.description.trim() : undefined,
          accessNotes: typeof data.accessNotes === "string" ? data.accessNotes : undefined,
        },
      });
      if (edited.count) return NextResponse.json({ success: true });
    }
    if (session.role === "ADMIN") {
      const start = data.status === "IN_PROGRESS";
      const complete = data.status === "COMPLETED";
      const notes = typeof data.completionNotes === "string" ? data.completionNotes : undefined;
      const photo = typeof data.completionPhotoUrl === "string" && /^\/uploads\/[\w.-]+\.(png|jpe?g|webp|gif)$/i.test(data.completionPhotoUrl);
      if (start || complete || photo || notes !== undefined) {
        const result = await prisma.job.updateMany({
          where: { id: params.id, ...wonBy(session.userId), status: start ? "SCHEDULED" : "IN_PROGRESS" },
          data: {
            status: start ? "IN_PROGRESS" : complete ? "COMPLETED" : undefined,
            completedAt: complete ? new Date() : undefined,
            completionPhotoUrl: photo ? data.completionPhotoUrl : undefined, completionNotes: notes,
          },
        });
        if (result.count) return NextResponse.json({ success: true });
      }
    }
    return NextResponse.json({ error: "This action is unavailable for this job." }, { status: 409 });
  } catch (error: any) {
    console.error("Update job error:", error);
    return NextResponse.json(
      { error: "Failed to update job." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session || session.role !== "CUSTOMER") {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const cancelled = await prisma.job.updateMany({
      where: { id: params.id, customerId: session.userId, status: { in: ["OPEN", "QUOTED"] } },
      data: { status: "CANCELLED" },
    });
    if (!cancelled.count) return NextResponse.json({ error: "Job cannot be cancelled." }, { status: 409 });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Cancel job error:", error);
    return NextResponse.json(
      { error: "Failed to cancel job." },
      { status: 500 }
    );
  }
}
