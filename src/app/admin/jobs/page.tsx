"use client";

import { useState, useEffect } from "react";
import { arrivalLabel } from "@/lib/arrival";
import Link from "next/link";
import {
  Clock,
  CheckCircle2,
  AlertTriangle,
  Receipt,
  MessageSquare,
  Send,
  Loader2,
  Building2,
  DollarSign,
  X,
  FileCheck2,
  Play,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Lock,
} from "lucide-react";

export default function AdminJobsPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Status transition state
  const [updatingJobId, setUpdatingJobId] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");

  // Invoice Generation Modal State
  const [invoiceJob, setInvoiceJob] = useState<any>(null);
  const [laborTotal, setLaborTotal] = useState("");
  const [partsTotal, setPartsTotal] = useState("");
  const [lineItemDesc, setLineItemDesc] = useState("Commercial Service & Code Rectification");
  const [generatingInvoice, setGeneratingInvoice] = useState(false);
  const [invoiceSuccess, setInvoiceSuccess] = useState("");
  const [invoiceError, setInvoiceError] = useState("");

  // PM Agreement Proposal Modal State
  const [agrJob, setAgrJob] = useState<any>(null);
  const [agrTitle, setAgrTitle] = useState("");
  const [agrCadence, setAgrCadence] = useState("QUARTERLY");
  const [agrPrice, setAgrPrice] = useState("375");
  const [agrScope, setAgrScope] = useState("");
  const [agrPriority, setAgrPriority] = useState(true);
  const [proposingAgr, setProposingAgr] = useState(false);
  const [agrSuccessMsg, setAgrSuccessMsg] = useState("");
  const [agrErrorMsg, setAgrErrorMsg] = useState("");

  // Job Comment Thread State
  const [activeCommentJobId, setActiveCommentJobId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentError, setCommentError] = useState("");

  const [threadId, setThreadId] = useState<string | null>(null);
  const [thread, setThread] = useState<{ id: string; authorName: string; authorRole: string; createdAt: string; content: string }[]>([]);
  const [uploading, setUploading] = useState(false);
  useEffect(() => {
    if (!loading && window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, [loading]);

  async function loadThread(jobId: string) {
    const response = await fetch("/api/jobs/" + jobId);
    if (!response.ok) throw new Error("Could not load this thread.");
    const { job } = await response.json();
    setThread(job.comments);
    setThreadId(jobId);
  }

  async function uploadPhoto(jobId: string, file?: File) {
    if (!file) return;
    setUploading(true);
    setActionError("");
    try {
      const form = new FormData();
      form.append("file", file);
      const upload = await fetch("/api/upload", { method: "POST", body: form });
      if (!upload.ok) throw new Error("Photo upload failed.");
      const { url } = await upload.json();
      const saved = await fetch("/api/jobs/" + jobId, {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ completionPhotoUrl: url }),
      });
      if (!saved.ok) throw new Error("Could not attach the photo to this job.");
      await loadJobs();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Photo upload failed.");
    } finally {
      setUploading(false);
    }
  }

  const loadJobs = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/jobs?queue=dispatch");
      if (res.ok) {
        const data = await res.json();
        setJobs(data.jobs);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const handleStatusUpdate = async (jobId: string, nextStatus: string) => {
    setUpdatingJobId(jobId);
    setActionError("");
    try {
      const res = await fetch(`/api/jobs/${jobId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (!res.ok) throw new Error("Failed to update status.");
      await loadJobs();
    } catch (err: any) {
      setActionError(err.message || "Failed to update status.");
    } finally {
      setUpdatingJobId(null);
    }
  };

  const openInvoiceModal = (job: any) => {
    setInvoiceJob(job);
    const acceptedQuote = job.quotes?.find((q: any) => q.status === "ACCEPTED");
    setLaborTotal(acceptedQuote ? String(acceptedQuote.laborCost) : "450");
    setPartsTotal(acceptedQuote ? String(acceptedQuote.partsEstimate) : "200");
    setInvoiceSuccess("");
    setInvoiceError("");
  };

  const handleGenerateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoiceJob) return;

    setGeneratingInvoice(true);
    setInvoiceError("");
    try {
      const res = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId: invoiceJob.id,
          laborTotal: parseFloat(laborTotal) || 0,
          partsTotal: parseFloat(partsTotal) || 0,
          taxRate: 0.11,
          lineItems: [
            {
              description: lineItemDesc,
              amount: parseFloat(laborTotal) || 0,
              type: "LABOR",
            },
            {
              description: "Commercial Replacement Hardware & Materials",
              amount: parseFloat(partsTotal) || 0,
              type: "PARTS",
            },
          ],
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate invoice.");

      setInvoiceSuccess(`Commercial Invoice #${data.invoice.invoiceNumber} generated!`);
      setTimeout(() => {
        setInvoiceJob(null);
        loadJobs();
      }, 400);
    } catch (err: any) {
      setInvoiceError(err.message || "Failed to create invoice.");
    } finally {
      setGeneratingInvoice(false);
    }
  };

  const openAgreementModal = (job: any) => {
    setAgrJob(job);
    setAgrSuccessMsg("");
    setAgrErrorMsg("");

    const trade = job.tradeCategory || "";
    if (trade === "Plumbing") {
      setAgrTitle(`Quarterly Grease Trap Pumping & Backflow Testing Agreement`);
      setAgrCadence("QUARTERLY");
      setAgrPrice("375");
      setAgrScope(
        `• Full vacuum evacuation of commercial kitchen grease trap interceptors\n• Waste manifest compliance documentation\n• Annual certified RPZ backflow preventer inspection & filing\n• Priority <2-hour commercial emergency dispatch guarantee`
      );
    } else if (trade.includes("HVAC")) {
      setAgrTitle(`Comprehensive Commercial HVAC & Refrigeration PM Agreement`);
      setAgrCadence("QUARTERLY");
      setAgrPrice("420");
      setAgrScope(
        `• Quarterly MERV-13 high-capacity commercial filter replacements\n• Blower belt tensioning, motor amp verification, and bearing lubrication\n• Condenser coil chemical cleaning and refrigerant charge diagnostic\n• Walk-in cooler & freezer defrost cycle calibration`
      );
    } else if (trade.includes("Electrical") || trade.includes("Signage")) {
      setAgrTitle(`Semi-Annual Commercial Electrical & Emergency Lighting PM`);
      setAgrCadence("SEMI_ANNUAL");
      setAgrPrice("490");
      setAgrScope(
        `• Infrared thermographic panel inspection for hot spots\n• 90-minute battery backup emergency exit sign compliance burn test\n• GFCI breaker testing and outdoor photocell calibration`
      );
    } else {
      setAgrTitle(`Commercial Preventive Maintenance Agreement`);
      setAgrCadence("QUARTERLY");
      setAgrPrice("350");
      setAgrScope(
        `• Scheduled quarterly preventive maintenance inspection & servicing\n• Routine commercial hardware adjustment & safety audit\n• Priority emergency dispatch SLA and 15% repair discount`
      );
    }
  };

  const handleProposeAgreement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agrJob) return;

    setProposingAgr(true);
    setAgrErrorMsg("");

    try {
      const res = await fetch("/api/agreements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId: agrJob.id,
          customerId: agrJob.customerId,
          storeLocationId: agrJob.storeLocationId,
          title: agrTitle,
          tradeCategory: agrJob.tradeCategory,
          billingCadence: agrCadence,
          recurringAmount: parseFloat(agrPrice),
          scopeOfWork: agrScope,
          priorityResponseGuarantee: agrPriority,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to propose service agreement.");
      }

      setAgrSuccessMsg(
        `Service Agreement ${data.agreement.agreementNumber} proposed successfully!`
      );
      setTimeout(() => {
        setAgrJob(null);
        loadJobs();
      }, 500);
    } catch (err: any) {
      setAgrErrorMsg(err.message || "Failed to propose agreement.");
    } finally {
      setProposingAgr(false);
    }
  };

  const handleSendComment = async (jobId: string) => {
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

      if (!res.ok) throw new Error("Failed to send comment.");

      setCommentText("");
      await loadThread(jobId);
    } catch (err: any) {
      setCommentError(err.message || "Failed to post comment.");
    } finally {
      setSubmittingComment(false);
    }
  };

  const invoiceSubtotal = (parseFloat(laborTotal) || 0) + (parseFloat(partsTotal) || 0);
  const invoiceTax = Math.round(invoiceSubtotal * 0.11 * 100) / 100;
  const invoiceTotal = invoiceSubtotal + invoiceTax;

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="pb-2 border-b border-slate-800">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Active Jobs & Dispatch Manager
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Manage technician dispatch, communicate with store customers, and generate commercial invoices.
        </p>
      </div>

      {actionError && (
        <div className="p-4 rounded-xl bg-red-950/60 border border-red-500/50 text-red-200 text-xs font-semibold flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{actionError}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionError("")}
            className="text-xs text-red-400 hover:text-white"
          >
            ✕
          </button>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
        </div>
      ) : jobs.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center">
          <Clock className="w-12 h-12 text-slate-700 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-white">No active jobs in dispatch</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1 mb-4">
            Jobs will appear here once customers accept your quotes.
          </p>
          <Link
            href="/admin/leads"
            className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2 px-4 rounded-xl shadow-xs"
          >
            <span>Browse Open Leads</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {jobs.map((job) => {
            const acceptedQuote = job.quotes?.find((q: any) => q.status === "ACCEPTED");

            return (
              <div
                key={job.id} id={job.id}
                className="bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow-md space-y-5"
              >
                {/* Header & Status Progression Actions */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          job.status === "SCHEDULED"
                            ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                            : job.status === "IN_PROGRESS"
                            ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                            : "bg-slate-800 text-slate-400 border border-slate-700"
                        }`}
                      >
                        {job.status.replace("_", " ")}
                      </span>
                      <span className="text-xs font-semibold text-slate-400">
                        {job.tradeCategory}
                      </span>
                      {acceptedQuote && (
                        <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-900/60">
                          Won @ ${acceptedQuote.totalAmount.toFixed(2)}
                        </span>
                      )}
                    </div>

                    <h2 className="text-lg font-bold text-white tracking-tight">
                      {job.title}
                    </h2>

                    <p className="text-sm text-emerald-300">{arrivalLabel(acceptedQuote?.earliestEta)}</p>
                    <div className="flex flex-wrap gap-3 text-xs">
                      <span>Store: <strong className="text-slate-200">{job.customer?.storeProfile?.companyName || "Store Owner"}</strong></span>
                      <span>•</span>
                      <span>Location: {job.storeLocation?.name || "Main Branch"} ({job.storeLocation?.address})</span>
                      <span>•</span>
                      <span>Contact: {job.customer?.name} ({job.customer?.phone || "555-0000"})</span>
                    </div>
                  </div>

                  {/* Lifecycle Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    {job.status === "SCHEDULED" && (
                      <button
                        onClick={() => handleStatusUpdate(job.id, "IN_PROGRESS")}
                        disabled={updatingJobId === job.id}
                        className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2 px-3.5 rounded-xl transition-all shadow-xs disabled:opacity-40"
                      >
                        <Play className="w-3.5 h-3.5 fill-white" />
                        <span>Mark In Progress (Tech On-Site)</span>
                      </button>
                    )}

                    {job.status === "IN_PROGRESS" && (
                      <label className="block text-xs font-semibold">
                        {job.completionPhotoUrl ? "Replace completion photo" : "Upload completion photo"}
                        <input type="file" disabled={uploading} accept="image/png,image/jpeg,image/webp,image/gif" className="block mt-1" onChange={e => uploadPhoto(job.id, e.target.files?.[0])} />
                      </label>
                    )}
                    {(job.status === "IN_PROGRESS" || (job.status === "COMPLETED" && !job.invoice)) && (
                      <button
                        onClick={() => openInvoiceModal(job)}
                        className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2 px-3.5 rounded-xl transition-all shadow-xs"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                        <span>Complete & Generate Invoice</span>
                      </button>
                    )}

                    {job.status === "COMPLETED" && (
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 bg-emerald-950/40 px-3 py-1.5 rounded-xl border border-emerald-500/30">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          <span>{job.invoice ? "Completed and invoiced" : "Completed · invoice pending"}</span>
                        </div>

                        {job.agreement ? (
                          <Link
                            href="/admin/agreements"
                            className="flex items-center gap-1.5 text-xs font-bold text-teal-300 bg-teal-950/60 hover:bg-teal-900/60 px-3 py-1.5 rounded-xl border border-teal-500/40 transition-all"
                          >
                            <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
                            <span>PM Agreement ({job.agreement.status})</span>
                          </Link>
                        ) : (
                          <button
                            onClick={() => openAgreementModal(job)}
                            className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs py-2 px-3.5 rounded-xl transition-all shadow-xs hover:scale-[1.02] active:scale-[0.98]"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-slate-950" />
                            <span>Propose Annual PM Agreement</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Description & Access Notes */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800 space-y-1">
                    <span className="font-semibold text-slate-400 block">Problem Scope:</span>
                    <p className="text-slate-300 leading-relaxed">{job.description}</p>
                  </div>

                  <div className="bg-amber-950/20 p-3.5 rounded-xl border border-amber-900/40 space-y-1">
                    <span className="font-semibold text-amber-300 block">Commercial Access Instructions:</span>
                    <p className="text-amber-200/90 leading-relaxed">
                      {job.accessNotes || "No specific gate/loading dock codes reported."}
                    </p>
                  </div>
                </div>

                {/* Direct Job Comment Thread */}
                <div className="pt-2 border-t border-slate-800/80">
                  <button type="button" className="text-sm font-semibold underline mb-3" aria-expanded={threadId === job.id}
                    onClick={() => {
                      setCommentText("");
                      if (threadId === job.id) setThreadId(null);
                      else loadThread(job.id).catch(() => setActionError("Could not load this thread."));
                    }}>Messages with store manager</button>
                  {threadId === job.id && <>
                  {thread.length > 0 && (
                    <div className="space-y-2 mb-3 max-h-40 overflow-y-auto pr-1">
                      {thread.map((c) => (
                        <div
                          key={c.id}
                          className={`p-2.5 rounded-xl text-xs ${
                            c.authorRole === "ADMIN"
                              ? "bg-emerald-950/30 text-emerald-200 ml-6 border border-emerald-900/40"
                              : "bg-slate-950 text-slate-300 mr-6 border border-slate-800"
                          }`}
                        >
                          <div className="flex items-center justify-between font-bold text-[10px] opacity-75 mb-0.5">
                            <span>{c.authorName}</span>
                            <span>
                              {new Date(c.createdAt).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>
                          <p>{c.content}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={activeCommentJobId === job.id ? commentText : ""}
                      onFocus={() => {
                        setActiveCommentJobId(job.id);
                        setCommentError("");
                      }}
                      onChange={(e) => {
                        setActiveCommentJobId(job.id);
                        setCommentText(e.target.value);
                      }}
                      placeholder="Send update to store manager (e.g. 'Tech Carlos has arrived at back dock')..."
                      className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={() => handleSendComment(job.id)}
                      disabled={submittingComment || activeCommentJobId !== job.id || !commentText.trim()}
                      className="bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs px-3.5 py-2 rounded-xl transition-colors disabled:opacity-40"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {commentError && activeCommentJobId === job.id && (
                    <p className="text-[11px] text-red-400 mt-1 font-medium">{commentError}</p>
                  )}
                  </>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Commercial Invoice Modal */}
      {invoiceJob && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 animate-backdrop">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 sm:p-8 space-y-6 text-white shadow-2xl animate-pop-in">
            <div className="flex items-start justify-between pb-4 border-b border-slate-800">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Generate Commercial Invoice
                </span>
                <h3 className="text-base font-bold text-white mt-1">
                  {invoiceJob.title}
                </h3>
              </div>
              <button
                onClick={() => setInvoiceJob(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {invoiceSuccess ? (
              <div className="p-6 bg-emerald-950/40 border border-emerald-500/40 rounded-xl text-center space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                <h4 className="text-sm font-bold text-white">{invoiceSuccess}</h4>
                <p className="text-xs text-slate-400">
                  The commercial invoice is now accessible in the store customer&apos;s billing portal.
                </p>
              </div>
            ) : (
              <form onSubmit={handleGenerateInvoice} className="space-y-4">
                {invoiceError && (
                  <div className="p-3 rounded-lg bg-red-950/60 border border-red-500/50 text-red-200 text-xs font-semibold">
                    {invoiceError}
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Final Labor Total ($) *
                    </label>
                    <input
                      type="number"
                      required
                      value={laborTotal}
                      onChange={(e) => setLaborTotal(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Final Parts & Hardware ($) *
                    </label>
                    <input
                      type="number"
                      required
                      value={partsTotal}
                      onChange={(e) => setPartsTotal(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Itemized Description
                  </label>
                  <input
                    type="text"
                    value={lineItemDesc}
                    onChange={(e) => setLineItemDesc(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                {/* Calculation Summary */}
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs space-y-1.5">
                  <div className="flex justify-between text-slate-400">
                    <span>Subtotal:</span>
                    <span className="font-semibold text-white">${invoiceSubtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>GST (5%) + SK PST (6%) (11%):</span>
                    <span className="font-semibold text-white">${invoiceTax.toFixed(2)}</span>
                  </div>
                  <div className="pt-2 border-t border-slate-800 flex justify-between text-sm font-bold text-white">
                    <span>Total Commercial Invoice:</span>
                    <span className="text-emerald-400 font-extrabold">${invoiceTotal.toFixed(2)}</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setInvoiceJob(null)}
                    className="text-xs font-semibold text-slate-400 hover:text-white"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={generatingInvoice}
                    className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2.5 px-5 rounded-xl shadow-md transition-all disabled:opacity-40"
                  >
                    {generatingInvoice ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Generating...</span>
                      </>
                    ) : (
                      <>
                        <Receipt className="w-3.5 h-3.5" />
                        <span>Generate & Mark Completed</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Propose Annual Service Agreement Modal */}
      {agrJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-backdrop overflow-y-auto">
          <div className="relative w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden my-8 animate-pop-in text-white">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-950/60">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-base">
                    Propose Annual Service Agreement
                  </h3>
                  <p className="text-xs text-slate-400">
                    Client: {agrJob.customer?.storeProfile?.companyName || agrJob.customer?.name}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setAgrJob(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {agrSuccessMsg ? (
              <div className="p-8 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                <h4 className="text-base font-bold text-white">{agrSuccessMsg}</h4>
                <p className="text-xs text-slate-400">
                  The store customer will see this agreement proposal in their dashboard with full scope, terms, and digital signature capabilities.
                </p>
              </div>
            ) : (
              <form onSubmit={handleProposeAgreement} className="p-5 space-y-4">
                {agrErrorMsg && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{agrErrorMsg}</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Agreement Title *
                  </label>
                  <input
                    type="text"
                    value={agrTitle}
                    onChange={(e) => setAgrTitle(e.target.value)}
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      Billing Cadence *
                    </label>
                    <select
                      value={agrCadence}
                      onChange={(e) => setAgrCadence(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="MONTHLY">Monthly (12x/year)</option>
                      <option value="QUARTERLY">Quarterly (4x/year)</option>
                      <option value="SEMI_ANNUAL">Semi-Annual (2x/year)</option>
                      <option value="ANNUAL">Annual (1x/year)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      Rate per Cycle ($) *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="1"
                      value={agrPrice}
                      onChange={(e) => setAgrPrice(e.target.value)}
                      required
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* Scope */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Checklist & Scope of Preventive Maintenance *
                  </label>
                  <textarea
                    rows={4}
                    value={agrScope}
                    onChange={(e) => setAgrScope(e.target.value)}
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono leading-relaxed"
                  />
                </div>

                {/* Priority SLA checkbox */}
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="slaCheck"
                    checked={agrPriority}
                    onChange={(e) => setAgrPriority(e.target.checked)}
                    className="rounded border-slate-700 bg-slate-950 text-emerald-500 focus:ring-0"
                  />
                  <label htmlFor="slaCheck" className="text-xs text-slate-300 font-medium cursor-pointer">
                    Include &lt; 2-Hour Guaranteed Emergency Dispatch SLA & 15% repair discount
                  </label>
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setAgrJob(null)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={proposingAgr}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 disabled:opacity-40"
                  >
                    {proposingAgr ? "Submitting..." : "Send Proposal to Store Owner"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
