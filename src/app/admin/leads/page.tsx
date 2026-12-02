"use client";

import { useState, useEffect } from "react";
import {
  Inbox,
  Filter,
  AlertTriangle,
  Clock,
  DollarSign,
  Send,
  Building2,
  CheckCircle2,
  X,
  Loader2,
  MapPin,
  ShieldCheck,
  FileText,
} from "lucide-react";
import { TRADE_CATEGORIES } from "@/lib/constants";

export default function AdminLeadsPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [queue, setQueue] = useState<"leads" | "invitations">("leads");
  const [filterMyTrades, setFilterMyTrades] = useState(true);
  const [urgencyFilter, setUrgencyFilter] = useState("ALL");
  const [tradeFilter, setTradeFilter] = useState("ALL");

  // Quote Submission Modal State
  const [selectedJobForQuote, setSelectedJobForQuote] = useState<any>(null);
  const [laborCost, setLaborCost] = useState("");
  const [partsEstimate, setPartsEstimate] = useState("");
  const [arrivalStart, setArrivalStart] = useState("");
  const [arrivalEnd, setArrivalEnd] = useState("");
  const [warrantyNotes, setWarrantyNotes] = useState("90-day commercial parts and labor guarantee.");
  const [notes, setNotes] = useState("");
  const [submittingQuote, setSubmittingQuote] = useState(false);
  const [quoteSuccess, setQuoteSuccess] = useState("");
  const [quoteError, setQuoteError] = useState("");

  const loadLeads = async () => {
    try {
      setLoading(true);
      const url = `/api/jobs?queue=${queue}&${filterMyTrades ? "adminTradesOnly=true" : ""}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setJobs(data.jobs || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeads();
  }, [filterMyTrades, queue]);

  const openQuoteModal = (job: any) => {
    setSelectedJobForQuote(job);
    setLaborCost(job.budgetMin ? String(job.budgetMin * 0.6) : "350");
    setPartsEstimate(job.budgetMin ? String(job.budgetMin * 0.4) : "150");
    setArrivalStart("");
    setArrivalEnd("");
    setNotes(
      `Includes on-site diagnostic, commercial code compliance inspection, and repairs for ${job.tradeCategory}.`
    );
    setQuoteSuccess("");
    setQuoteError("");
  };

  const handleQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJobForQuote) return;

    setSubmittingQuote(true);
    setQuoteError("");
    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId: selectedJobForQuote.id,
          laborCost: parseFloat(laborCost) || 0,
          partsEstimate: parseFloat(partsEstimate) || 0,
          earliestEta: [arrivalStart, arrivalEnd].map(time => new Date(time + ":00-06:00").toISOString()).join("/"),
          warrantyNotes,
          notes,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to submit quote.");
      }

      setQuoteSuccess("Itemized quote submitted successfully!");
      setTimeout(() => {
        setSelectedJobForQuote(null);
        loadLeads();
      }, 400);
    } catch (err: any) {
      setQuoteError(err.message || "Failed to submit quote.");
    } finally {
      setSubmittingQuote(false);
    }
  };

  // Filter jobs locally
  const filteredJobs = jobs.filter((job) => {
    if (urgencyFilter !== "ALL" && job.urgency !== urgencyFilter) return false;
    if (tradeFilter !== "ALL" && job.tradeCategory !== tradeFilter) return false;
    return true;
  });

  const quoteTotal = (parseFloat(laborCost) || 0) + (parseFloat(partsEstimate) || 0);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Customer Leads & Work Orders
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Real-time commercial requests and work orders from commercial customers and store owners.
          </p>
        </div>

        {/* Toggle My Trades vs All Platform Trades */}
        <div hidden={queue !== "leads"} className={queue !== "leads" ? "hidden" : "flex items-center gap-2 p-1 bg-slate-900 border border-slate-800 rounded-xl"}>
          <button
            type="button"
            onClick={() => setFilterMyTrades(true)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              filterMyTrades
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-slate-400 hover:text-white"
            }`}
          >
            My Trades Only
          </button>
          <button
            type="button"
            onClick={() => setFilterMyTrades(false)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              !filterMyTrades
                ? "bg-slate-800 text-white shadow-xs"
                : "text-slate-400 hover:text-white"
            }`}
          >
            All Platform Trades
          </button>
        </div>
      </div>

      <nav aria-label="Lead queues" className="flex gap-4 text-sm font-semibold">
        <button aria-pressed={queue === "leads"} onClick={() => setQueue("leads")} className={queue === "leads" ? "text-emerald-400 underline" : ""}>Open leads</button>
        <button aria-pressed={queue === "invitations"} onClick={() => setQueue("invitations")} className={queue === "invitations" ? "text-emerald-400 underline" : ""}>Direct invitations</button>
        <a href="/admin/jobs">Won work →</a>
      </nav>
      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2 pb-2 text-xs">
        <span className="font-bold uppercase tracking-wider text-slate-500 mr-2">Filter:</span>

        <button
          onClick={() => setUrgencyFilter("ALL")}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
            urgencyFilter === "ALL"
              ? "bg-slate-800 text-white"
              : "bg-slate-900 text-slate-400 border border-slate-800 hover:text-white"
          }`}
        >
          All Urgencies
        </button>

        <button
          onClick={() => setUrgencyFilter("EMERGENCY")}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center gap-1.5 ${
            urgencyFilter === "EMERGENCY"
              ? "bg-red-600 text-white shadow-xs"
              : "bg-slate-900 text-red-400 border border-red-900/40 hover:bg-red-950/20"
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Emergency Only (&lt;4h)</span>
        </button>

        <button
          onClick={() => setUrgencyFilter("URGENT")}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
            urgencyFilter === "URGENT"
              ? "bg-amber-600 text-white"
              : "bg-slate-900 text-amber-400 border border-amber-900/40"
          }`}
        >
          Urgent Same-Day
        </button>

        <button
          onClick={() => setUrgencyFilter("STANDARD")}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
            urgencyFilter === "STANDARD"
              ? "bg-blue-600 text-white"
              : "bg-slate-900 text-blue-400 border border-blue-900/40"
          }`}
        >
          Standard Scheduled
        </button>
      </div>

      {/* Leads Feed */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center">
          <Inbox className="w-12 h-12 text-slate-700 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-white">No active leads match criteria</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
            Try toggling to &quot;All Platform Trades&quot; or clearing urgency filters to view more customer work orders.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredJobs.map((job) => {
            const isQuoted = job.status === "QUOTED";
            const isOpen = job.status === "OPEN";

            return (
              <div
                key={job.id}
                className="bg-slate-900 rounded-2xl border border-slate-800 hover:border-slate-700 p-6 shadow-md transition-all space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          job.urgency === "EMERGENCY"
                            ? "bg-red-500/20 text-red-400 border border-red-500/30"
                            : job.urgency === "URGENT"
                            ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                            : "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                        }`}
                      >
                        {job.urgency}
                      </span>
                      <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded border border-emerald-500/20">
                        {job.tradeCategory}
                      </span>
                      <span className="text-xs text-slate-400">
                        Posted {new Date(job.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <h2 className="text-lg font-bold text-white tracking-tight">
                      {job.title}
                    </h2>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                      <span>
                        Store: <strong className="text-slate-200">{job.customer?.storeProfile?.companyName || "Retail Store"}</strong>
                      </span>
                      <span>•</span>
                      <span>
                        Branch: <strong>{job.storeLocation?.name || "Main Branch"}</strong> ({job.storeLocation?.city}, {job.storeLocation?.state})
                      </span>
                    </div>
                  </div>

                  {/* Budget & Quote CTA */}
                  <div className="flex flex-col sm:items-end gap-2 shrink-0">
                    <div className="text-right">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">
                        Customer Target Budget
                      </span>
                      <span className="text-lg font-extrabold text-emerald-400">
                        {job.budgetMin || job.budgetMax
                          ? `$${job.budgetMin || 0} - $${job.budgetMax || 0}`
                          : "Flexible / Open"}
                      </span>
                    </div>

                    <button
                      onClick={() => openQuoteModal(job)}
                      className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2 px-4 rounded-xl transition-all shadow-sm"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{job.quotes.some((quote: { status: string }) => quote.status === "PENDING") ? "Revise your submitted quote" : "Submit itemized quote"}</span>
                    </button>
                  </div>
                </div>

                {/* Description */}
                <p className="text-xs text-slate-300 bg-slate-950/60 p-3.5 rounded-xl border border-slate-800 leading-relaxed">
                  {job.description}
                </p>

                {job.preferredTimeWindow && <p className="text-sm">Requested arrival · {job.preferredTimeWindow}</p>}
                {/* Photo Attachment if present */}
                {job.photoUrl && (
                  <div className="flex items-center gap-3 pt-2">
                    <img
                      src={job.photoUrl}
                      alt="Equipment photo"
                      className="w-20 h-14 object-cover rounded-lg border border-slate-700"
                    />
                    <span className="text-xs text-slate-400">
                      Equipment plate photo attached by customer
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Submit Itemized Quote Modal */}
      {selectedJobForQuote && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 animate-backdrop">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6 text-white shadow-2xl animate-pop-in">
            <div className="flex items-start justify-between pb-4 border-b border-slate-800">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Submit Itemized Commercial Quote
                </span>
                <h3 className="text-base font-bold text-white mt-1">
                  {selectedJobForQuote.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedJobForQuote(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {quoteSuccess ? (
              <div className="p-6 bg-emerald-950/40 border border-emerald-500/40 rounded-xl text-center space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                <h4 className="text-sm font-bold text-white">{quoteSuccess}</h4>
                <p className="text-xs text-slate-400">
                  The store manager can now compare your bid and confirm dispatch.
                </p>
              </div>
            ) : (
              <form onSubmit={handleQuoteSubmit} className="space-y-4">
                {quoteError && (
                  <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/50 text-red-200 text-xs font-semibold">
                    {quoteError}
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Labor Cost ($) *
                    </label>
                    <input
                      type="number"
                      required
                      value={laborCost}
                      onChange={(e) => setLaborCost(e.target.value)}
                      placeholder="e.g. 450"
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Parts & Materials Estimate ($) *
                    </label>
                    <input
                      type="number"
                      required
                      value={partsEstimate}
                      onChange={(e) => setPartsEstimate(e.target.value)}
                      placeholder="e.g. 200"
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* Total Preview */}
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400">Total Quote Amount:</span>
                  <span className="text-lg font-black text-emerald-400">
                    ${quoteTotal.toFixed(2)}
                  </span>
                </div>

                <div>
                  <fieldset className="grid gap-2">
                    <legend className="text-xs font-semibold">Arrival window (Regina time)</legend>
                    <label>From <input type="datetime-local" required value={arrivalStart} onChange={e => setArrivalStart(e.target.value)} className="bg-slate-950 p-2" /></label>
                    <label>Until <input type="datetime-local" required min={arrivalStart} value={arrivalEnd} onChange={e => setArrivalEnd(e.target.value)} className="bg-slate-950 p-2" /></label>
                  </fieldset>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Warranty Terms
                  </label>
                  <input
                    type="text"
                    value={warrantyNotes}
                    onChange={(e) => setWarrantyNotes(e.target.value)}
                    placeholder="e.g. 90-day parts and labor commercial warranty"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Diagnostic Scope & Contractor Notes
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Specify diagnostic tests, replacement part brands, or required equipment..."
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setSelectedJobForQuote(null)}
                    className="text-xs font-semibold text-slate-400 hover:text-white"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={submittingQuote}
                    className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2.5 px-5 rounded-xl shadow-md transition-all disabled:opacity-40"
                  >
                    {submittingQuote ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Submitting Bid...</span>
                      </>
                    ) : (
                      <>
                        <span>Confirm & Send Quote</span>
                        <Send className="w-3.5 h-3.5" />
                      </>
                    )}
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
