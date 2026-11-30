"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Briefcase,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Send,
  Building2,
  FileText,
  Star,
  ShieldCheck,
  Check,
  X,
  Loader2,
  Receipt,
  MessageSquare,
  Lock,
  ArrowRight,
} from "lucide-react";

export default function JobDetailPage() {
  const params = useParams();
  const router = useRouter();
  const jobId = params.id as string;

  const [job, setJob] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Quoting & Actions state
  const [acceptingQuoteId, setAcceptingQuoteId] = useState<string | null>(null);
  const [confirmingQuote, setConfirmingQuote] = useState<any | null>(null);
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");
  const [signingOff, setSigningOff] = useState(false);
  const [showSignOffConfirm, setShowSignOffConfirm] = useState(false);

  // Comment thread state
  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentError, setCommentError] = useState("");

  // Review submission state
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState("");

  const fetchJob = async () => {
    try {
      const res = await fetch(`/api/jobs/${jobId}`);
      if (!res.ok) {
        throw new Error("Failed to load job details.");
      }
      const data = await res.json();
      setJob(data.job);
    } catch (err: any) {
      setError(err.message || "Could not fetch job.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJob();
  }, [jobId]);

  const handleOpenAcceptModal = (quote: any) => {
    setActionError("");
    setConfirmingQuote(quote);
  };

  const executeAcceptQuote = async (quoteId: string) => {
    setAcceptingQuoteId(quoteId);
    setActionError("");
    try {
      const res = await fetch(`/api/quotes/${quoteId}/accept`, {
        method: "POST",
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to accept quote.");
      }

      setActionSuccess("Quote accepted successfully! Contractor dispatch scheduled.");
      setConfirmingQuote(null);
      await fetchJob();
      setTimeout(() => setActionSuccess(""), 5000);
    } catch (err: any) {
      setActionError(err.message || "Failed to accept quote.");
    } finally {
      setAcceptingQuoteId(null);
    }
  };

  const handleSendComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setSubmittingComment(true);
    setCommentError("");
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId,
          content: commentText.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to post message.");
      }

      setCommentText("");
      await fetchJob();
    } catch (err: any) {
      setCommentError(err.message || "Failed to post message.");
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDigitalSignOff = async () => {
    setSigningOff(true);
    setActionError("");
    try {
      const res = await fetch(`/api/jobs/${jobId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerSignOff: true }),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || "Failed to sign off work.");
      }
      setActionSuccess("Work completion approved & escrow payment released to contractor!");
      setShowSignOffConfirm(false);
      await fetchJob();
    } catch (err: any) {
      setActionError(err.message || "Failed to sign off work.");
    } finally {
      setSigningOff(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;

    setSubmittingReview(true);
    setReviewError("");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId,
          rating,
          comment: reviewComment.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit review.");
      }

      await fetchJob();
    } catch (err: any) {
      setReviewError(err.message || "Failed to submit review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600 mb-3" />
        <p className="text-sm font-semibold text-slate-600">Loading work order details...</p>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center max-w-lg mx-auto">
        <AlertTriangle className="w-8 h-8 text-red-600 mx-auto mb-2" />
        <h2 className="text-base font-bold text-red-900">Work Order Not Found</h2>
        <p className="text-xs text-red-700 mt-1 mb-4">{error || "This job may have been removed."}</p>
        <Link
          href="/customer/jobs"
          className="inline-block bg-slate-900 text-white text-xs font-semibold px-4 py-2 rounded-lg"
        >
          Return to Jobs List
        </Link>
      </div>
    );
  }

  const steps = ["OPEN", "QUOTED", "SCHEDULED", "IN_PROGRESS", "COMPLETED"];
  const currentStepIndex = steps.indexOf(job.status);

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header & Status Progression */}
      <div>
        <Link
          href="/customer/jobs"
          className="text-xs font-semibold text-slate-500 hover:text-slate-800 mb-2 inline-block"
        >
          ← Back to All Jobs
        </Link>

        {actionSuccess && (
          <div className="mb-4 p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-semibold flex items-center gap-2 shadow-xs animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{actionSuccess}</span>
          </div>
        )}

        {actionError && !confirmingQuote && (
          <div className="mb-4 p-4 rounded-xl bg-red-50 border border-red-300 text-red-900 text-xs font-semibold flex items-center gap-2 shadow-xs animate-in fade-in">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{actionError}</span>
          </div>
        )}

        {/* $5,000 Guarantee & Commercial Escrow Status Header */}
        <div className="mb-4 bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950 rounded-2xl p-4 border border-emerald-500/30 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-white text-xs sm:text-sm">
                  $5,000 TradeBridge Peace of Mind Guarantee Active
                </span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded-full font-bold">
                  Escrow Protected
                </span>
              </div>
              <p className="text-[11px] text-slate-300 mt-0.5">
                {job.escrowStatus === "RELEASED"
                  ? "Escrow payment has been officially released to contractor following customer sign-off."
                  : job.escrowStatus === "HELD"
                  ? `$${(job.escrowAmount || 0).toFixed(2)} held safely in TradeBridge Escrow. Contractor is paid only after you inspect & approve the work.`
                  : "Authorized quote amount will be secured in escrow upon contractor award. Zero contractor default risk."}
              </p>
            </div>
          </div>

          <div className="shrink-0 flex items-center gap-2 text-xs font-mono">
            <span className="text-slate-400">Escrow:</span>
            <span
              className={`px-2.5 py-1 rounded-lg font-bold text-xs uppercase tracking-wider ${
                job.escrowStatus === "RELEASED"
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                  : job.escrowStatus === "HELD"
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                  : "bg-slate-800 text-slate-400 border border-slate-700"
              }`}
            >
              {job.escrowStatus || "PENDING"}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-900 text-white">
                  {job.status.replace("_", " ")}
                </span>
                <span
                  className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                    job.urgency === "EMERGENCY"
                      ? "bg-red-100 text-red-800 border border-red-200"
                      : "bg-blue-100 text-blue-800 border border-blue-200"
                  }`}
                >
                  {job.urgency}
                </span>
                <span className="text-xs font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                  {job.tradeCategory}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                {job.title}
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Store Location:{" "}
                <strong className="text-slate-800">
                  {job.storeLocation?.name || "Main Branch"}
                </strong>{" "}
                ({job.storeLocation?.address}, {job.storeLocation?.city})
              </p>
            </div>

            {/* Quick Invoice Link if Completed */}
            {job.invoice && (
              <div className="shrink-0">
                <Link
                  href={`/customer/invoices/${job.invoice.id}`}
                  className="flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition-colors"
                >
                  <Receipt className="w-4 h-4" />
                  <span>View Commercial Invoice (${job.invoice.totalAmount.toFixed(2)})</span>
                </Link>
              </div>
            )}
          </div>

          {/* Annual Service Agreement Proposal Highlight */}
          {job.agreement && (
            <div className="my-4 p-4 rounded-xl bg-gradient-to-r from-amber-50 to-emerald-50 border border-amber-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs animate-pop-in">
              <div className="flex items-start sm:items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-800 shrink-0 mt-0.5 sm:mt-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-amber-950">
                      Annual PM Agreement ({job.agreement.agreementNumber})
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        job.agreement.status === "ACTIVE"
                          ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                          : "bg-amber-200 text-amber-900 border border-amber-300"
                      }`}
                    >
                      {job.agreement.status === "ACTIVE"
                        ? "Active PM Plan"
                        : "Action Required: Sign Proposal"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {job.agreement.title} — $
                    {job.agreement.recurringAmount.toFixed(2)} /{" "}
                    {job.agreement.billingCadence.toLowerCase()} ($
                    {job.agreement.annualTotal?.toLocaleString()}/yr)
                  </p>
                </div>
              </div>

              <Link
                href="/customer/agreements"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-xs transition-colors shrink-0"
              >
                <span>
                  {job.agreement.status === "ACTIVE"
                    ? "View Active Contract"
                    : "Review & Sign Proposal →"}
                </span>
              </Link>
            </div>
          )}

          {/* Lifecycle Progress Bar */}
          <div className="pt-6">
            <div className="flex items-center justify-between relative">
              <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-100 -translate-y-1/2 z-0" />
              <div
                className="absolute top-1/2 left-0 h-1 bg-emerald-500 -translate-y-1/2 z-0 transition-all duration-500"
                style={{
                  width: `${
                    currentStepIndex >= 0
                      ? (currentStepIndex / (steps.length - 1)) * 100
                      : 0
                  }%`,
                }}
              />

              {steps.map((step, idx) => {
                const isPassed = currentStepIndex >= idx;
                const isCurrent = currentStepIndex === idx;

                return (
                  <div key={step} className="relative z-10 flex flex-col items-center">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                        isCurrent
                          ? "bg-slate-900 text-white ring-4 ring-emerald-500/20"
                          : isPassed
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-200 text-slate-500"
                      }`}
                    >
                      {isPassed ? <Check className="w-4 h-4" /> : idx + 1}
                    </div>
                    <span
                      className={`text-[10px] mt-1.5 font-bold uppercase tracking-wider ${
                        isCurrent
                          ? "text-slate-900"
                          : isPassed
                          ? "text-emerald-700"
                          : "text-slate-400"
                      }`}
                    >
                      {step.replace("_", " ")}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Commercial Work Completion Inspection & Sign-off Card */}
      {job.status === "COMPLETED" && (
        <div className="bg-white rounded-2xl border-2 border-emerald-500/40 shadow-md p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6 text-emerald-700" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-base sm:text-lg">
                  Commercial Work Completion & Escrow Sign-off
                </h3>
                <p className="text-xs text-slate-500">
                  Inspect contractor completion notes and release escrow funds.
                </p>
              </div>
            </div>

            {job.customerSignOff ? (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-900 font-bold text-xs">
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                <span>Work Approved • Escrow Settled</span>
              </div>
            ) : (
              <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                Inspection & Sign-off Pending
              </span>
            )}
          </div>

          {/* Contractor Diagnostics Report */}
          {job.completionNotes && (
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-xs space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                Contractor Diagnostic Scope & Compliance Sign-off:
              </span>
              <p className="text-slate-800 leading-relaxed font-medium text-xs">{job.completionNotes}</p>
            </div>
          )}

          {/* Before & After Photo Comparison */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
              <span className="text-[10px] uppercase font-bold text-slate-500 block mb-1.5">
                Initial Work Order Photo (Issue):
              </span>
              <img
                src={job.photoUrl || job.beforePhotoUrl || "/uploads/demo-grease-before.jpg"}
                alt="Initial condition"
                className="w-full h-40 object-cover rounded-lg border border-slate-200"
              />
            </div>
            <div className="bg-emerald-50/50 p-3 rounded-xl border border-emerald-200">
              <span className="text-[10px] uppercase font-bold text-emerald-800 block mb-1.5">
                Completed Code-Compliant Work:
              </span>
              <img
                src={job.completionPhotoUrl || "/uploads/demo-grease-after.jpg"}
                alt="Completed work"
                className="w-full h-40 object-cover rounded-lg border border-emerald-300"
              />
            </div>
          </div>

          {/* Digital Sign-off & Escrow Release Action */}
          {!job.customerSignOff && (
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 bg-emerald-50/80 p-5 rounded-xl border border-emerald-300">
              <div className="text-xs text-emerald-950">
                <p className="font-extrabold text-sm">Release Escrow Payment to Contractor</p>
                <p className="text-emerald-800 text-xs mt-0.5">
                  Confirming satisfaction authorizes release of ${(job.escrowAmount || 0).toFixed(2)} from TradeBridge Escrow. Backed by the $5,000 Quality Guarantee.
                </p>
              </div>

              {showSignOffConfirm ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDigitalSignOff}
                    disabled={signingOff}
                    className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-md transition-all disabled:opacity-50 flex items-center gap-1.5"
                  >
                    {signingOff ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                    <span>{signingOff ? "Releasing Escrow..." : "Confirm & Release Escrow"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSignOffConfirm(false)}
                    className="px-3 py-2 rounded-xl text-slate-600 hover:text-slate-800 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowSignOffConfirm(true)}
                  className="px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs shadow-md flex items-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                  <Check className="w-4 h-4" />
                  <span>Approve Inspection & Release Escrow</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Side-by-Side Quote Comparison View */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <span>Itemized Commercial Quotes</span>
              <span className="text-xs bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded-full border border-emerald-200/60">
                {job.quotes.length} Submitted
              </span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Review side-by-side labor costs, parts estimates, ETA, and warranty terms.
            </p>
          </div>
        </div>

        {job.quotes.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
            <Clock className="w-8 h-8 text-slate-400 mx-auto mb-2 animate-pulse" />
            <h3 className="text-sm font-semibold text-slate-800">Awaiting Contractor Quotes</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
              Local contractors in your area have been notified. Typical commercial quotes arrive
              within 15 to 45 minutes for emergency requests.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {job.quotes.map((quote: any) => {
              const isAccepted = quote.status === "ACCEPTED";
              const isDeclined = quote.status === "DECLINED";

              return (
                <div
                  key={quote.id}
                  className={`rounded-2xl border p-5 flex flex-col justify-between transition-all ${
                    isAccepted
                      ? "bg-emerald-50/40 border-emerald-500 ring-2 ring-emerald-500/20 shadow-sm"
                      : isDeclined
                      ? "bg-slate-50/50 border-slate-200 opacity-60"
                      : "bg-white border-slate-200 hover:border-slate-300 shadow-xs"
                  }`}
                >
                  <div className="space-y-4">
                    {/* Contractor Header */}
                    <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h3 className="font-bold text-slate-900 text-sm">
                            {quote.provider.companyName}
                          </h3>
                          {quote.provider.isVerified ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded-full">
                              <ShieldCheck className="w-3 h-3 text-emerald-600 shrink-0" />
                              <span>Verified</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-500 bg-slate-100 border border-slate-200 px-1.5 py-0.2 rounded-full">
                              <span>Unverified</span>
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-semibold mt-0.5">
                          <Star className="w-3.5 h-3.5 fill-emerald-600 text-emerald-600" />
                          <span>{quote.provider.rating}</span>
                          <span className="text-slate-400 font-normal">
                            ({quote.provider.totalReviews} reviews)
                          </span>
                        </div>
                      </div>

                      {isAccepted ? (
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-600 text-white px-2 py-0.5 rounded-full">
                          Accepted
                        </span>
                      ) : isDeclined ? (
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full">
                          Declined
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                          Pending
                        </span>
                      )}
                    </div>

                    {/* Total Amount Callout */}
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Total Estimate
                      </span>
                      <div className="text-2xl font-extrabold text-slate-900">
                        ${quote.totalAmount.toFixed(2)}
                      </div>
                      {quote.totalAmount > 500 && (
                        <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-indigo-800 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-md">
                          <span>👔 Corporate Owner Approval (&gt;$500 Limit)</span>
                        </div>
                      )}
                    </div>

                    {/* Itemized Breakdown Table */}
                    <div className="bg-slate-50 rounded-xl p-3 text-xs space-y-1.5 border border-slate-100">
                      <div className="flex justify-between text-slate-600">
                        <span>Labor Estimate:</span>
                        <span className="font-semibold text-slate-900">
                          ${quote.laborCost.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>Parts & Materials:</span>
                        <span className="font-semibold text-slate-900">
                          ${quote.partsEstimate.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    {/* ETA & Warranty */}
                    <div className="space-y-2 text-xs">
                      <div>
                        <span className="font-semibold text-slate-700 block">Earliest ETA:</span>
                        <span className="text-emerald-800 font-medium">{quote.earliestEta}</span>
                      </div>

                      {quote.warrantyNotes && (
                        <div>
                          <span className="font-semibold text-slate-700 block">Warranty Terms:</span>
                          <span className="text-slate-600">{quote.warrantyNotes}</span>
                        </div>
                      )}

                      {quote.notes && (
                        <div>
                          <span className="font-semibold text-slate-700 block">Diagnostic Scope:</span>
                          <span className="text-slate-600 leading-relaxed">{quote.notes}</span>
                        </div>
                      )}

                      <div className="pt-2 text-[11px] text-slate-400">
                        License: {quote.provider.licenseNumber}
                      </div>
                    </div>
                  </div>

                  {/* Accept Quote Action Button */}
                  <div className="mt-5 pt-4 border-t border-slate-100">
                    {isAccepted ? (
                      <div className="text-center py-2 text-xs font-bold text-emerald-800 flex items-center justify-center gap-1.5 bg-emerald-100/60 rounded-xl">
                        <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                        <span>Contractor Assigned</span>
                      </div>
                    ) : isDeclined ? (
                      <div className="text-center py-2 text-xs text-slate-400">
                        Quote Declined
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleOpenAcceptModal(quote)}
                        disabled={acceptingQuoteId !== null || !["OPEN", "QUOTED"].includes(job.status)}
                        className="w-full flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-all shadow-xs disabled:opacity-40"
                      >
                        {acceptingQuoteId === quote.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        )}
                        <span>Accept This Quote</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Two-Column Grid: Left: Job Specs & Commercial Access | Right: Communication Thread */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Job Details & Photos */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-5">
          <h2 className="text-base font-bold text-slate-900 pb-3 border-b border-slate-100">
            Work Order Specifications
          </h2>

          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Issue Description
            </span>
            <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
              {job.description}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="font-semibold text-slate-500 block">Preferred Time:</span>
              <span className="font-medium text-slate-800">
                {job.preferredTimeWindow || "Standard Schedule"}
              </span>
            </div>
            <div>
              <span className="font-semibold text-slate-500 block">Budget Range:</span>
              <span className="font-medium text-slate-800">
                {job.budgetMin || job.budgetMax
                  ? `$${job.budgetMin || 0} - $${job.budgetMax || 0}`
                  : "Not specified"}
              </span>
            </div>
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Commercial Access Instructions
            </span>
            <div className="p-3 bg-amber-50/60 border border-amber-200/80 rounded-xl text-xs text-amber-950 font-medium leading-relaxed">
              {job.accessNotes || "No special access restrictions reported."}
            </div>
          </div>

          {job.photoUrl && (
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                Attached Photo / Equipment Plate
              </span>
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50 p-2">
                <img
                  src={job.photoUrl}
                  alt="Job issue photo"
                  className="w-full max-h-64 object-contain rounded-lg"
                />
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Direct Messaging Thread */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 flex flex-col justify-between h-full min-h-[420px]">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-emerald-600" />
                <span>Job Message Thread</span>
              </h2>
              <span className="text-[11px] text-slate-400">
                Direct with Contractor Dispatch
              </span>
            </div>

            {/* Comment List */}
            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
              {(job.comments || []).length === 0 ? (
                <div className="text-center py-10 text-xs text-slate-400">
                  No messages yet. Send a note to the assigned service provider.
                </div>
              ) : (
                (job.comments || []).map((comment: any) => (
                  <div
                    key={comment.id}
                    className={`p-3 rounded-xl text-xs ${
                      comment.authorRole === "CUSTOMER"
                        ? "bg-slate-900 text-white ml-6"
                        : "bg-slate-100 text-slate-800 mr-6"
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold text-[10px] opacity-75 mb-1">
                      <span>{comment.authorName}</span>
                      <span>
                        {new Date(comment.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <p className="leading-relaxed">{comment.content}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          {commentError && (
            <div className="mt-2 text-xs text-red-600 bg-red-50 p-2 rounded-lg border border-red-200">
              {commentError}
            </div>
          )}

          {/* Comment Input */}
          <form onSubmit={handleSendComment} className="pt-4 border-t border-slate-100 mt-4 flex gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Post update or question for contractor..."
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
            <button
              type="submit"
              disabled={submittingComment || !commentText.trim()}
              className="bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-2 rounded-xl text-xs font-semibold disabled:opacity-40 flex items-center gap-1 transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>

      {/* Post-Completion Review & Star Rating Form */}
      {job.status === "COMPLETED" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
            <h2 className="text-base font-bold text-slate-900">
              Commercial Service Quality Review
            </h2>
          </div>

          {job.review ? (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-xs space-y-2">
              <div className="flex items-center gap-2">
                <span className="font-bold text-emerald-900">Your Rating:</span>
                <span className="flex text-amber-500">
                  {"★".repeat(job.review.rating)}
                  {"☆".repeat(5 - job.review.rating)}
                </span>
              </div>
              <p className="text-slate-700 italic leading-relaxed">&ldquo;{job.review.comment}&rdquo;</p>
              {job.review.response && (
                <div className="pt-2 border-t border-emerald-200/80 text-emerald-900">
                  <strong>Contractor Response:</strong> {job.review.response}
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmitReview} className="space-y-4">
              {reviewError && (
                <div className="text-xs text-red-600 bg-red-50 p-2 rounded-lg border border-red-200">
                  {reviewError}
                </div>
              )}

              <p className="text-xs text-slate-600">
                How did the contractor perform on safety, timeliness, and workmanship?
              </p>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Star Rating (1 to 5)
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`text-2xl transition-transform hover:scale-110 ${
                        star <= rating ? "text-amber-400" : "text-slate-300"
                      }`}
                    >
                      ★
                    </button>
                  ))}
                  <span className="text-xs font-bold text-slate-700 ml-2">
                    {rating} out of 5 Stars
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Review Comment *
                </label>
                <textarea
                  required
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="e.g. Excellent commercial service. Technician arrived on time, completed the work safely, and cleaned up the site."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>

              <button
                type="submit"
                disabled={submittingReview || !reviewComment.trim()}
                className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition-all disabled:opacity-40 shadow-xs"
              >
                {submittingReview ? "Submitting Review..." : "Submit Review"}
              </button>
            </form>
          )}
        </div>
      )}

      {/* Modern In-App Confirmation Modal (Replaces browser window.confirm) */}
      {confirmingQuote && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-5 animate-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-6 h-6 text-emerald-600" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-lg leading-tight">
                    Accept Contractor Quote?
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Review quote terms before locking in technician dispatch.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setConfirmingQuote(null);
                  setActionError("");
                }}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {actionError && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2.5 animate-in fade-in">
                <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{actionError}</span>
              </div>
            )}

            {/* Contractor Summary Card */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-3 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <div>
                  <div className="font-bold text-slate-900 text-sm">
                    {confirmingQuote.provider?.companyName}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    License: {confirmingQuote.provider?.licenseNumber}
                  </div>
                </div>
                {confirmingQuote.provider?.isVerified ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded-full">
                    <ShieldCheck className="w-3 h-3 text-emerald-600" />
                    <span>Verified</span>
                  </span>
                ) : (
                  <span className="text-[11px] text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full">
                    Unverified
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Estimate</span>
                  <span className="text-2xl font-extrabold text-slate-900">
                    ${confirmingQuote.totalAmount.toFixed(2)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Earliest Arrival ETA</span>
                  <span className="text-xs font-bold text-emerald-800 mt-1 block">
                    {confirmingQuote.earliestEta}
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200/60 flex flex-wrap justify-between text-slate-600 text-[11px] gap-2">
                <span>Labor: ${confirmingQuote.laborCost.toFixed(2)}</span>
                <span>Parts: ${confirmingQuote.partsEstimate.toFixed(2)}</span>
                <span>Warranty: {confirmingQuote.warrantyNotes || "Standard Guarantee"}</span>
              </div>
            </div>

            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900">
              <p className="leading-relaxed text-[11px]">
                ⚡ <strong>Automated Schedule & Dispatch:</strong> Accepting this quote will lock in the contractor, reserve the technician, and politely decline other competing bids automatically.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setConfirmingQuote(null);
                  setActionError("");
                }}
                disabled={acceptingQuoteId !== null}
                className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold text-xs transition-colors"
              >
                Nevermind, Go Back
              </button>

              <button
                type="button"
                onClick={() => executeAcceptQuote(confirmingQuote.id)}
                disabled={acceptingQuoteId !== null}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all disabled:opacity-50"
              >
                {acceptingQuoteId !== null ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Scheduling Dispatch...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Confirm & Accept Quote</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
