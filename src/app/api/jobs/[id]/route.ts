import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const job = await prisma.job.findUnique({
      where: { id: params.id },
      include: {
        storeLocation: true,
        customer: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            storeProfile: {
              include: { locations: true },
            },
          },
        },
        targetProvider: true,
        quotes: {
          include: {
            provider: true,
          },
          orderBy: { createdAt: "asc" },
        },
        comments: {
          orderBy: { createdAt: "asc" },
        },
        invoice: true,
        review: true,
        agreement: true,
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
    const { status, scheduledDate, completedAt, accessNotes, description, title } = data;

    const existingJob = await prisma.job.findUnique({
      where: { id: params.id },
    });

    if (!existingJob) {
      return NextResponse.json({ error: "Job not found." }, { status: 404 });
    }

    const updateData: any = {};
    if (status) updateData.status = status;
    if (scheduledDate) updateData.scheduledDate = new Date(scheduledDate);
    if (completedAt) updateData.completedAt = new Date(completedAt);
    if (accessNotes !== undefined) updateData.accessNotes = accessNotes;
    if (description) updateData.description = description;
    if (title) updateData.title = title;

    if (status === "COMPLETED" && !completedAt) {
      updateData.completedAt = new Date();
    }

    const updatedJob = await prisma.job.update({
      where: { id: params.id },
      data: updateData,
      include: {
        storeLocation: true,
        quotes: {
          include: { provider: true },
        },
      },
    });

    return NextResponse.json({ success: true, job: updatedJob });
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

    const job = await prisma.job.findUnique({
      where: { id: params.id },
    });

    if (!job) {
      return NextResponse.json({ error: "Job not found." }, { status: 404 });
    }

    if (job.customerId !== session.userId) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    // Cancel job
    const updatedJob = await prisma.job.update({
      where: { id: params.id },
      data: { status: "CANCELLED" },
    });

    return NextResponse.json({ success: true, job: updatedJob });
  } catch (error: any) {
    console.error("Cancel job error:", error);
    return NextResponse.json(
      { error: "Failed to cancel job." },
      { status: 500 }
    );
  }
}
