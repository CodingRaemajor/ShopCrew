import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "CUSTOMER") {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { jobId, rating, comment } = await request.json();

    if (!jobId || !rating || !comment?.trim()) {
      return NextResponse.json(
        { error: "Job ID, star rating (1-5), and review text are required." },
        { status: 400 }
      );
    }

    const job = await prisma.job.findUnique({
      where: { id: jobId },
      include: {
        quotes: {
          where: { status: "ACCEPTED" },
        },
        review: true,
      },
    });

    if (!job) {
      return NextResponse.json({ error: "Job not found." }, { status: 404 });
    }

    if (job.customerId !== session.userId) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    if (job.review) {
      return NextResponse.json(
        { error: "A review has already been submitted for this job." },
        { status: 400 }
      );
    }

    const acceptedQuote = job.quotes[0];
    if (!acceptedQuote) {
      return NextResponse.json(
        { error: "No accepted quote found for this job." },
        { status: 400 }
      );
    }

    const review = await prisma.$transaction(async (tx) => {
      const createdReview = await tx.review.create({
        data: {
          jobId,
          providerId: acceptedQuote.providerId,
          customerId: session.userId,
          rating: parseInt(rating),
          comment: comment.trim(),
        },
      });

      // Recalculate provider average rating
      const allProviderReviews = await tx.review.findMany({
        where: { providerId: acceptedQuote.providerId },
      });

      const avgRating =
        allProviderReviews.reduce((sum, r) => sum + r.rating, 0) /
        allProviderReviews.length;

      await tx.serviceProviderProfile.update({
        where: { id: acceptedQuote.providerId },
        data: {
          rating: Math.round(avgRating * 10) / 10,
          totalReviews: allProviderReviews.length,
        },
      });

      return createdReview;
    });

    return NextResponse.json({ success: true, review }, { status: 201 });
  } catch (error: any) {
    console.error("Create review error:", error);
    return NextResponse.json(
      { error: "Failed to submit review." },
      { status: 500 }
    );
  }
}
