import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

import { participant } from "@/lib/jobAccess";

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { jobId, content } = await request.json();

    if (!jobId || !content?.trim()) {
      return NextResponse.json(
        { error: "Job ID and message content are required." },
        { status: 400 }
      );
    }

    const job = await prisma.job.findFirst({
      where: { id: jobId, ...participant(session) }, select: { id: true },
    });

    if (!job) {
      return NextResponse.json({ error: "Job not found." }, { status: 404 });
    }

    const comment = await prisma.jobComment.create({
      data: {
        jobId,
        authorId: session.userId,
        authorName: session.name || (session.role === "CUSTOMER" ? "Store Owner" : "Contractor"),
        authorRole: session.role,
        content: content.trim(),
      },
    });

    return NextResponse.json({ success: true, comment }, { status: 201 });
  } catch (error: any) {
    console.error("Create comment error:", error);
    return NextResponse.json(
      { error: "Failed to post message." },
      { status: 500 }
    );
  }
}
