"use client";

import { useState, useEffect } from "react";
import {
  ShieldCheck,
  CheckCircle2,
  Clock,
  Building2,
  Calendar,
  DollarSign,
  AlertCircle,
  FileText,
  ChevronDown,
  ChevronUp,
  Printer,
  X,
  Sparkles,
} from "lucide-react";

export default function CustomerAgreementsPage() {
  const [user, setUser] = useState<any>(null);
  const [agreements, setAgreements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Signing state
  const [signingId, setSigningId] = useState<string | null>(null);
  const [signatureName, setSignatureName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmDeclineId, setConfirmDeclineId] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  const fetchData = async () => {
    try {
      const [authRes, agrRes] = await Promise.all([
        fetch("/api/auth/me"),
        fetch("/api/agreements"),
      ]);

      const authData = await authRes.json();
      const agrData = await agrRes.json();

      if (authData.user) {
        setUser(authData.user);
        if (!signatureName && authData.user.name) {
          setSignatureName(authData.user.name);
        }
      }
      if (agrData.agreements) {
        setAgreements(agrData.agreements);
        // Auto-expand any pending proposal
        const firstPending = agrData.agreements.find(
          (a: any) => a.status === "PROPOSED"
        );
        if (firstPending) {
          setExpandedId(firstPending.id);
        }
      }
    } catch (err) {
      console.error("Failed loading agreements:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSignAgreement = async (agreementId: string) => {
    if (!signatureName || signatureName.trim().length < 2) {
      setActionError("Please type your full legal name to electronically sign.");
      return;
    }

    setIsSubmitting(true);
    setActionError("");
    setActionSuccess("");

    try {
      const res = await fetch(`/api/agreements/${agreementId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "ACCEPT",
          signedByName: signatureName.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to sign agreement.");
      }

      setActionSuccess("Agreement signed & activated successfully!");
      setSigningId(null);
      await fetchData();
    } catch (err: any) {
      setActionError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeclineAgreement = async (agreementId: string) => {
    setIsSubmitting(true);
    setActionError("");
    setConfirmDeclineId(null);

    try {
      const res = await fetch(`/api/agreements/${agreementId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "DECLINE" }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to decline agreement.");
      }

      setSigningId(null);
      await fetchData();
    } catch (err: any) {
      setActionError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeAgreements = agreements.filter((a) => a.status === "ACTIVE");
  const pendingAgreements = agreements.filter((a) => a.status === "PROPOSED");

  return (
    <div className="space-y-6">
      {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2 text-emerald-700 font-semibold text-xs tracking-wider uppercase mb-1">
              <ShieldCheck className="w-4 h-4" />
              <span>Preventive Maintenance & SLAs</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Commercial Service Agreements
            </h1>
            <p className="text-slate-600 text-sm mt-1 max-w-2xl">
              Lock in scheduled preventive maintenance visits, priority emergency dispatch
              SLAs, and discounted parts & labor across your store locations.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold text-xs transition-all shadow-2xs"
            >
              <Printer className="w-4 h-4" />
              <span>Print Contracts</span>
            </button>
          </div>
        </div>

        {/* Global Notifications */}
        {actionSuccess && (
          <div className="mt-4 p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-semibold flex items-center justify-between animate-pop-in">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{actionSuccess}</span>
            </div>
            <button
              onClick={() => setActionSuccess("")}
              className="text-emerald-700 hover:text-emerald-900"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Top KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-emerald-200 shadow-2xs relative overflow-hidden">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Active PM Plans
              </span>
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
            </div>
            <p className="text-3xl font-black text-slate-900">
              {activeAgreements.length}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Active commercial preventive maintenance programs
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-amber-200 shadow-2xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
                Pending Your Signature
              </span>
              <Clock className="w-5 h-5 text-amber-600" />
            </div>
            <p className="text-3xl font-black text-slate-900">
              {pendingAgreements.length}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Contractor proposals ready for electronic review & sign
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-teal-200 shadow-2xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                Guaranteed Emergency SLA
              </span>
              <Sparkles className="w-5 h-5 text-teal-600" />
            </div>
            <p className="text-3xl font-black text-slate-900">&lt; 2-Hour</p>
            <p className="text-xs text-slate-500 mt-1">
              Priority arrival guarantee for participating facilities
            </p>
          </div>
        </div>

        {/* Agreements List */}
        {loading ? (
          <div className="p-12 text-center text-slate-500 bg-white rounded-2xl border border-slate-200 shadow-2xs">
            <div className="w-8 h-8 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm font-semibold">Loading service agreements...</p>
          </div>
        ) : agreements.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 shadow-2xs">
            <ShieldCheck className="w-12 h-12 text-slate-400 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-900 mb-1">
              No service agreements yet
            </h3>
            <p className="text-slate-500 text-sm max-w-md mx-auto mb-4">
              When a verified contractor completes work for your store or provides a regular
              maintenance quote, they can submit an Annual Service Agreement for your review.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {agreements.map((agr) => {
              const isExpanded = expandedId === agr.id;
              const isPending = agr.status === "PROPOSED";
              const isActive = agr.status === "ACTIVE";

              return (
                <div
                  key={agr.id}
                  className={`rounded-2xl border transition-all ${
                    isPending
                      ? "bg-amber-50/40 border-amber-300 shadow-md ring-1 ring-amber-300"
                      : isActive
                      ? "bg-white border-emerald-200 shadow-2xs"
                      : "bg-white border-slate-200"
                  }`}
                >
                  {/* Top Bar / Card Header */}
                  <div className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-md border border-slate-200">
                          {agr.agreementNumber}
                        </span>

                        {isPending ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-amber-500 text-slate-950 uppercase tracking-wider animate-pulse shadow-xs">
                            <Clock className="w-3.5 h-3.5" />
                            <span>Action Required: Sign Proposal</span>
                          </span>
                        ) : isActive ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 uppercase tracking-wider">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Active PM Agreement</span>
                          </span>
                        ) : (
                          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-500 uppercase">
                            {agr.status}
                          </span>
                        )}

                        <span className="text-xs text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                          {agr.tradeCategory}
                        </span>
                      </div>

                      <div>
                        <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                          {agr.title}
                        </h2>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 mt-1">
                          <span className="font-semibold text-slate-800 flex items-center gap-1">
                            <Building2 className="w-3.5 h-3.5 text-emerald-700" />
                            <span>Contractor: {agr.provider?.companyName}</span>
                          </span>
                          {agr.provider?.licenseNumber && (
                            <span>Lic #{agr.provider.licenseNumber}</span>
                          )}
                          {agr.storeLocation && (
                            <span className="text-slate-500">
                              Covered Location: <strong>{agr.storeLocation.name}</strong> ({agr.storeLocation.address})
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Price and CTA */}
                    <div className="flex items-center justify-between lg:justify-end gap-6 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-200">
                      <div className="text-left lg:text-right">
                        <div className="text-2xl font-black text-slate-900">
                          ${agr.recurringAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          <span className="text-xs text-slate-500 font-semibold ml-1">
                            /{agr.billingCadence.toLowerCase().replace("_", "-")}
                          </span>
                        </div>
                        <div className="text-xs text-emerald-700 font-semibold">
                          ${agr.annualTotal?.toLocaleString()} / year total
                        </div>
                      </div>

                      <button
                        onClick={() => setExpandedId(isExpanded ? null : agr.id)}
                        className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                          isPending
                            ? "bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-xs"
                            : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                        }`}
                      >
                        <span>{isExpanded ? "Close Contract" : isPending ? "Review & Sign" : "View Contract"}</span>
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Expanded Contract Terms & Digital Signature */}
                  {isExpanded && (
                    <div className="p-5 sm:p-6 pt-0 border-t border-slate-200/80 bg-slate-50/60 rounded-b-2xl">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                        {/* Scope */}
                        <div>
                          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                            <FileText className="w-4 h-4 text-emerald-700" />
                            <span>Included Preventive Maintenance Scope</span>
                          </h3>
                          <div className="bg-white p-4 rounded-xl border border-slate-200 text-xs text-slate-700 whitespace-pre-line leading-relaxed font-mono">
                            {agr.scopeOfWork}
                          </div>
                        </div>

                        {/* SLAs & Term */}
                        <div className="space-y-4">
                          <div>
                            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                              Contract Guarantees & SLA
                            </h3>
                            <div className="space-y-2">
                              {agr.priorityResponseGuarantee && (
                                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-start gap-2.5">
                                  <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                                  <div>
                                    <span className="font-bold">Priority Emergency Dispatch SLA:</span>
                                    <p className="text-emerald-800 mt-0.5">
                                      Under 2-hour commercial emergency dispatch guarantee and 15% discount
                                      on unscheduled repairs.
                                    </p>
                                  </div>
                                </div>
                              )}

                              <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-700 flex items-start gap-2.5">
                                <Calendar className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                                <div>
                                  <span className="font-bold">Term Duration:</span>
                                  <p className="text-slate-600 mt-0.5">
                                    12-Month Renewable Commercial Agreement.
                                    {agr.startsAt && (
                                      <>
                                        {" "}Active from{" "}
                                        <strong>{new Date(agr.startsAt).toLocaleDateString()}</strong> to{" "}
                                        <strong>{new Date(agr.expiresAt).toLocaleDateString()}</strong>.
                                      </>
                                    )}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Digital Signature / Execution Box */}
                          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                              Electronic Signature & Execution
                            </h3>

                            {isActive ? (
                              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1">
                                <div className="flex items-center gap-1.5 font-bold">
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                  <span>Digitally Executed & Legally Active</span>
                                </div>
                                <p className="text-emerald-800">
                                  Signed by: <strong>{agr.signedByName}</strong> on{" "}
                                  {new Date(agr.acceptedAt).toLocaleDateString()} at{" "}
                                  {new Date(agr.acceptedAt).toLocaleTimeString([], {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </p>
                              </div>
                            ) : isPending ? (
                              <div className="space-y-3">
                                {actionError && (
                                  <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-1.5">
                                    <AlertCircle className="w-4 h-4 shrink-0" />
                                    <span>{actionError}</span>
                                  </div>
                                )}

                                <p className="text-xs text-slate-600 leading-relaxed">
                                  By typing your full legal name below, you confirm that you are an
                                  authorized representative for this business facility and accept the
                                  recurring preventive maintenance scope and billing schedule.
                                </p>

                                <div>
                                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                                    Authorized Representative Full Legal Name *
                                  </label>
                                  <input
                                    type="text"
                                    value={signatureName}
                                    onChange={(e) => setSignatureName(e.target.value)}
                                    placeholder="e.g., Sarah Jenkins, General Manager"
                                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                                  />
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                                  {confirmDeclineId === agr.id ? (
                                    <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-xl">
                                      <span className="text-xs text-rose-800 font-semibold">Decline proposal?</span>
                                      <button
                                        type="button"
                                        onClick={() => handleDeclineAgreement(agr.id)}
                                        disabled={isSubmitting}
                                        className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors disabled:opacity-50"
                                      >
                                        Yes, Decline
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeclineId(null)}
                                        className="px-2 py-1 rounded-lg text-slate-500 hover:text-slate-800 text-xs font-medium"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeclineId(agr.id)}
                                      disabled={isSubmitting}
                                      className="px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
                                    >
                                      Decline Proposal
                                    </button>
                                  )}

                                  <button
                                    type="button"
                                    onClick={() => handleSignAgreement(agr.id)}
                                    disabled={isSubmitting}
                                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs shadow-md shadow-emerald-700/20 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40"
                                  >
                                    <ShieldCheck className="w-4 h-4" />
                                    <span>
                                      {isSubmitting
                                        ? "Executing Contract..."
                                        : "Accept & Electronically Sign Agreement"}
                                    </span>
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="text-xs text-slate-500">
                                Status: <strong>{agr.status}</strong>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
    </div>
  );
}
