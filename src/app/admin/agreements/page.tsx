"use client";

import { useState, useEffect } from "react";
import {
  ShieldCheck,
  TrendingUp,
  Plus,
  Calendar,
  Building2,
  DollarSign,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  ChevronDown,
  ChevronUp,
  X,
  Sparkles,
} from "lucide-react";

const TEMPLATES: Record<
  string,
  { title: string; trade: string; cadence: string; price: number; scope: string }
> = {
  hvac: {
    title: "Quarterly Commercial HVAC & Air Quality PM Agreement",
    trade: "HVAC & Commercial Refrigeration",
    cadence: "QUARTERLY",
    price: 420,
    scope: `• Quarterly commercial air filter replacement (MERV-13 media)
• Blower belt inspection, tension adjustment, and pulley alignment
• Condenser & evaporator coil chemical cleaning and fin straightening
• Refrigerant charge subcooling/superheat diagnostic check
• Walk-in cooler & freezer defrost timer calibration and gasket inspection
• Priority < 2-hour emergency dispatch guarantee with 15% repair discount`,
  },
  plumbing: {
    title: "Quarterly Grease Interceptor Pumping & Annual Backflow Testing",
    trade: "Plumbing",
    cadence: "QUARTERLY",
    price: 375,
    scope: `• Full vacuum evacuation of commercial kitchen grease trap interceptors
• Regulatory waste disposal manifest documentation for health department
• Annual certified RPZ backflow preventer testing & municipal compliance filing
• High-pressure hydro-jetting of main kitchen drain lines
• Guaranteed emergency leak response within 90 minutes`,
  },
  electrical: {
    title: "Semi-Annual Commercial Electrical & Emergency Lighting PM",
    trade: "Commercial Electrical",
    cadence: "SEMI_ANNUAL",
    price: 490,
    scope: `• Infrared thermographic panel inspection to identify hot breakers & loose lugs
• Emergency battery backup exit sign 90-minute burn testing per OSHA/NFPA
• GFCI breaker trip testing across all wet commercial areas
• Exterior building signage & parking lot photocell/timer calibration
• Priority after-hours electrical dispatch with zero surge multiplier`,
  },
  maintenance: {
    title: "Monthly Storefront & Hardware Preventive Maintenance",
    trade: "Carpentry & Maintenance",
    cadence: "MONTHLY",
    price: 250,
    scope: `• Monthly inspection & adjustment of commercial storefront door closers & pivots
• Restroom plumbing fixtures, flushometers, and auto-sensors servicing
• Acoustic ceiling tile replacements & shelf anchoring safety audits
• Touch-up paint and corner guard repairs in high-traffic customer zones
• Same-day handyman dispatch guarantee for open work orders`,
  },
};

export default function AdminAgreementsPage() {
  const [user, setUser] = useState<any>(null);
  const [agreements, setAgreements] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"ALL" | "ACTIVE" | "PROPOSED">("ALL");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Proposal Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formCustomer, setFormCustomer] = useState("");
  const [formLocation, setFormLocation] = useState("");
  const [formTitle, setFormTitle] = useState("");
  const [formTrade, setFormTrade] = useState("HVAC & Commercial Refrigeration");
  const [formCadence, setFormCadence] = useState("QUARTERLY");
  const [formPrice, setFormPrice] = useState("420");
  const [formScope, setFormScope] = useState("");
  const [formPriority, setFormPriority] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const fetchData = async () => {
    try {
      const [authRes, agrRes, custRes] = await Promise.all([
        fetch("/api/auth/me"),
        fetch("/api/agreements"),
        fetch("/api/admin/demand"),
      ]);

      const authData = await authRes.json();
      const agrData = await agrRes.json();
      const custData = await custRes.json();

      if (authData.user) setUser(authData.user);
      if (agrData.agreements) setAgreements(agrData.agreements);
      if (custData.customers) setCustomers(custData.customers);
    } catch (err) {
      console.error("Failed loading agreements:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const applyTemplate = (key: string) => {
    const t = TEMPLATES[key];
    if (!t) return;
    setFormTitle(t.title);
    setFormTrade(t.trade);
    setFormCadence(t.cadence);
    setFormPrice(t.price.toString());
    setFormScope(t.scope);
  };

  const handleCreateProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCustomer || !formTitle || !formPrice || !formScope) {
      setErrorMsg("Please fill in all required fields.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/agreements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: formCustomer,
          storeLocationId: formLocation || undefined,
          title: formTitle,
          tradeCategory: formTrade,
          billingCadence: formCadence,
          recurringAmount: parseFloat(formPrice),
          scopeOfWork: formScope,
          priorityResponseGuarantee: formPriority,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create agreement proposal");
      }

      setIsModalOpen(false);
      // Reset form
      setFormTitle("");
      setFormPrice("420");
      setFormScope("");
      // Refresh list
      await fetchData();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // ARR Calculations
  const activeAgreements = agreements.filter((a) => a.status === "ACTIVE");
  const proposedAgreements = agreements.filter((a) => a.status === "PROPOSED");
  const totalActiveArr = activeAgreements.reduce(
    (sum, a) => sum + (a.annualTotal || 0),
    0
  );
  const potentialArr = proposedAgreements.reduce(
    (sum, a) => sum + (a.annualTotal || 0),
    0
  );

  const filteredAgreements = agreements.filter((a) => {
    if (filter === "ACTIVE") return a.status === "ACTIVE";
    if (filter === "PROPOSED") return a.status === "PROPOSED";
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs tracking-wider uppercase mb-1">
              <ShieldCheck className="w-4 h-4" />
              <span>Recurring Maintenance Engine</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Annual Service Agreements (ARR)
            </h1>
            <p className="text-slate-400 text-sm mt-1 max-w-2xl">
              Convert one-off repair calls into high-margin recurring preventive maintenance
              contracts with commercial retail stores.
            </p>
          </div>

          <button
            onClick={() => {
              if (customers.length > 0 && !formCustomer) {
                setFormCustomer(customers[0].id);
              }
              applyTemplate("hvac");
              setIsModalOpen(true);
            }}
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" />
            <span>Propose New PM Agreement</span>
          </button>
        </div>

        {/* Metrics Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-slate-900 border border-emerald-500/30 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl pointer-events-none" />
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                Active Contract ARR
              </span>
              <DollarSign className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-3xl font-black text-white">
              ${totalActiveArr.toLocaleString(undefined, { minimumFractionDigits: 0 })}
              <span className="text-xs text-slate-400 font-medium ml-1">/yr</span>
            </p>
            <p className="text-xs text-emerald-400/80 mt-1 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{activeAgreements.length} active recurring contracts</span>
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                In-Review Proposals
              </span>
              <Clock className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-3xl font-black text-white">
              ${potentialArr.toLocaleString(undefined, { minimumFractionDigits: 0 })}
              <span className="text-xs text-slate-400 font-medium ml-1">potential ARR</span>
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {proposedAgreements.length} pending client signature
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-400">
                Priority Dispatch SLA
              </span>
              <ShieldCheck className="w-4 h-4 text-teal-400" />
            </div>
            <p className="text-3xl font-black text-white">&lt; 2-Hour</p>
            <p className="text-xs text-slate-400 mt-1">
              Guaranteed response time for contract stores
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
                Average Value
              </span>
              <TrendingUp className="w-4 h-4 text-blue-400" />
            </div>
            <p className="text-3xl font-black text-white">
              $
              {agreements.length > 0
                ? Math.round(
                    (totalActiveArr + potentialArr) / agreements.length
                  ).toLocaleString()
                : "0"}
              <span className="text-xs text-slate-400 font-medium ml-1">/yr avg</span>
            </p>
            <p className="text-xs text-slate-400 mt-1">Per commercial client location</p>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 mb-4">
          <button
            onClick={() => setFilter("ALL")}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              filter === "ALL"
                ? "bg-slate-800 text-white border border-slate-700 shadow-xs"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            All Agreements ({agreements.length})
          </button>
          <button
            onClick={() => setFilter("ACTIVE")}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              filter === "ACTIVE"
                ? "bg-emerald-950 text-emerald-300 border border-emerald-800/80 shadow-xs"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Active Contracts ({activeAgreements.length})
          </button>
          <button
            onClick={() => setFilter("PROPOSED")}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              filter === "PROPOSED"
                ? "bg-amber-950 text-amber-300 border border-amber-800/80 shadow-xs"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Pending Proposals ({proposedAgreements.length})
          </button>
        </div>

        {/* Agreements List */}
        {loading ? (
          <div className="p-12 text-center text-slate-400 bg-slate-900 rounded-2xl border border-slate-800">
            <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm font-semibold">Loading service agreements...</p>
          </div>
        ) : filteredAgreements.length === 0 ? (
          <div className="p-12 text-center bg-slate-900/60 rounded-2xl border border-slate-800">
            <ShieldCheck className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <h3 className="text-base font-bold text-white mb-1">No agreements found</h3>
            <p className="text-slate-400 text-sm max-w-md mx-auto mb-4">
              Propose an annual preventive maintenance agreement to any store client to start
              building steady recurring monthly or quarterly revenue.
            </p>
            <button
              onClick={() => {
                applyTemplate("hvac");
                setIsModalOpen(true);
              }}
              className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs"
            >
              Propose First PM Agreement
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredAgreements.map((agr) => {
              const isExpanded = expandedId === agr.id;
              const isActive = agr.status === "ACTIVE";

              return (
                <div
                  key={agr.id}
                  className={`rounded-2xl border transition-all ${
                    isActive
                      ? "bg-slate-900/90 border-emerald-500/40 hover:border-emerald-500/70"
                      : "bg-slate-900/70 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    {/* Left: Info */}
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-400 bg-slate-800 px-2.5 py-0.5 rounded-md border border-slate-700">
                          {agr.agreementNumber}
                        </span>
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                            isActive
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                              : agr.status === "PROPOSED"
                              ? "bg-amber-500/10 text-amber-400 border border-amber-500/30"
                              : "bg-slate-800 text-slate-400"
                          }`}
                        >
                          {isActive ? "● Active PM Contract" : "⏳ Pending Signature"}
                        </span>
                        <span className="text-xs text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded-md">
                          {agr.tradeCategory}
                        </span>
                      </div>

                      <div>
                        <h3 className="text-lg font-bold text-white hover:text-emerald-300 transition-colors">
                          {agr.title}
                        </h3>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400 mt-1">
                          <span className="flex items-center gap-1.5 text-slate-300 font-medium">
                            <Building2 className="w-3.5 h-3.5 text-emerald-400" />
                            <span>
                              {agr.customer?.storeProfile?.companyName || agr.customer?.name}
                            </span>
                          </span>
                          {agr.storeLocation && (
                            <span className="text-slate-400">
                              📍 {agr.storeLocation.name} ({agr.storeLocation.city})
                            </span>
                          )}
                          {agr.job && (
                            <span className="text-slate-400">
                              Linked Job: <span className="text-slate-300 font-medium">{agr.job.title}</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right: Pricing & Expand */}
                    <div className="flex items-center justify-between lg:justify-end gap-6 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-800">
                      <div className="text-left lg:text-right">
                        <div className="text-2xl font-black text-white">
                          ${agr.recurringAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          <span className="text-xs text-slate-400 font-semibold ml-1">
                            /{agr.billingCadence.toLowerCase().replace("_", "-")}
                          </span>
                        </div>
                        <div className="text-xs text-emerald-400 font-bold flex items-center lg:justify-end gap-1">
                          <TrendingUp className="w-3.5 h-3.5" />
                          <span>${agr.annualTotal?.toLocaleString()} / year ARR</span>
                        </div>
                      </div>

                      <button
                        onClick={() => setExpandedId(isExpanded ? null : agr.id)}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 font-medium transition-all"
                      >
                        <span>{isExpanded ? "Hide Details" : "Review Terms"}</span>
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Expandable Contract Terms & Scope */}
                  {isExpanded && (
                    <div className="p-5 pt-0 border-t border-slate-800/80 bg-slate-900/40">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                            <FileText className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Scope of Maintenance Work</span>
                          </h4>
                          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800/80 text-xs text-slate-300 whitespace-pre-line leading-relaxed font-mono">
                            {agr.scopeOfWork}
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div>
                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                              Contract Guarantees & SLAs
                            </h4>
                            <div className="space-y-2">
                              {agr.priorityResponseGuarantee && (
                                <div className="flex items-start gap-2 text-xs p-2.5 rounded-xl bg-emerald-950/40 border border-emerald-800/50 text-emerald-300">
                                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                                  <div>
                                    <span className="font-bold">Guaranteed Emergency Dispatch:</span>
                                    <span className="ml-1 text-emerald-200/90">
                                      Under 2-hour priority on-site arrival guarantee and 15% discount
                                      on unscheduled emergency labor.
                                    </span>
                                  </div>
                                </div>
                              )}
                              <div className="flex items-start gap-2 text-xs p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-300">
                                <Calendar className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                                <div>
                                  <span className="font-bold">Term:</span>
                                  <span className="ml-1 text-slate-400">
                                    12-month recurring contract.
                                    {agr.startsAt && (
                                      <>
                                        {" "}Active since{" "}
                                        <span className="text-slate-200">
                                          {new Date(agr.startsAt).toLocaleDateString()}
                                        </span>{" "}
                                        until{" "}
                                        <span className="text-slate-200">
                                          {new Date(agr.expiresAt).toLocaleDateString()}
                                        </span>
                                      </>
                                    )}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Digital Signature Audit */}
                          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1">
                            <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">
                              Legal Execution Status
                            </span>
                            {isActive ? (
                              <div className="text-emerald-400 font-medium flex items-center gap-1.5">
                                <CheckCircle2 className="w-4 h-4" />
                                <span>
                                  Electronically signed by{" "}
                                  <strong className="text-white">{agr.signedByName}</strong> on{" "}
                                  {new Date(agr.acceptedAt).toLocaleDateString()}
                                </span>
                              </div>
                            ) : (
                              <div className="text-amber-400 font-medium flex items-center gap-1.5">
                                <Clock className="w-4 h-4" />
                                <span>
                                  Sent to {agr.customer?.name} ({agr.customer?.email}) on{" "}
                                  {new Date(agr.proposedAt).toLocaleDateString()} — awaiting signature
                                </span>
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

      {/* Propose Service Agreement Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-backdrop overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden my-8 animate-pop-in">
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
                    Send a customized preventive maintenance contract to a store owner.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Templates Picker */}
            <div className="p-5 pb-0">
              <label className="block text-xs font-bold uppercase tracking-wider text-emerald-400 mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>One-Click PM Templates</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => applyTemplate("hvac")}
                  className="p-2 rounded-xl bg-slate-800/80 hover:bg-emerald-950/50 hover:border-emerald-500/50 border border-slate-700/80 text-left transition-all text-xs"
                >
                  <p className="font-bold text-white">HVAC & Chillers</p>
                  <p className="text-[10px] text-emerald-400 font-semibold">$420 / qtr</p>
                </button>
                <button
                  type="button"
                  onClick={() => applyTemplate("plumbing")}
                  className="p-2 rounded-xl bg-slate-800/80 hover:bg-emerald-950/50 hover:border-emerald-500/50 border border-slate-700/80 text-left transition-all text-xs"
                >
                  <p className="font-bold text-white">Grease & Backflow</p>
                  <p className="text-[10px] text-emerald-400 font-semibold">$375 / qtr</p>
                </button>
                <button
                  type="button"
                  onClick={() => applyTemplate("electrical")}
                  className="p-2 rounded-xl bg-slate-800/80 hover:bg-emerald-950/50 hover:border-emerald-500/50 border border-slate-700/80 text-left transition-all text-xs"
                >
                  <p className="font-bold text-white">Electric & Signs</p>
                  <p className="text-[10px] text-emerald-400 font-semibold">$490 / semiannual</p>
                </button>
                <button
                  type="button"
                  onClick={() => applyTemplate("maintenance")}
                  className="p-2 rounded-xl bg-slate-800/80 hover:bg-emerald-950/50 hover:border-emerald-500/50 border border-slate-700/80 text-left transition-all text-xs"
                >
                  <p className="font-bold text-white">Store Hardware</p>
                  <p className="text-[10px] text-emerald-400 font-semibold">$250 / mo</p>
                </button>
              </div>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleCreateProposal} className="p-5 space-y-4">
              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Client Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    Target Commercial Client *
                  </label>
                  <select
                    value={formCustomer}
                    onChange={(e) => setFormCustomer(e.target.value)}
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="">Select a commercial customer</option>
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.storeProfile?.companyName || c.name} ({c.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    Trade Category *
                  </label>
                  <select
                    value={formTrade}
                    onChange={(e) => setFormTrade(e.target.value)}
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="HVAC & Commercial Refrigeration">
                      HVAC & Commercial Refrigeration
                    </option>
                    <option value="Plumbing">Plumbing</option>
                    <option value="Commercial Electrical">Commercial Electrical</option>
                    <option value="Carpentry & Maintenance">Carpentry & Maintenance</option>
                    <option value="Commercial Cleaning">Commercial Cleaning</option>
                    <option value="Pest Control">Pest Control</option>
                    <option value="Locks & Security">Locks & Security</option>
                    <option value="Signage & Commercial Lighting">
                      Signage & Commercial Lighting
                    </option>
                  </select>
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Agreement Title *
                </label>
                <input
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g., Quarterly Grease Trap Pumping & Backflow Inspection"
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Cadence & Pricing */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    Billing Cadence *
                  </label>
                  <select
                    value={formCadence}
                    onChange={(e) => setFormCadence(e.target.value)}
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="MONTHLY">Monthly (12x/year)</option>
                    <option value="QUARTERLY">Quarterly (4x/year)</option>
                    <option value="SEMI_ANNUAL">Semi-Annual (2x/year)</option>
                    <option value="ANNUAL">Annual (1x/year)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    Rate per Cycle ($) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1.5">
                    Total Contract Value (ARR)
                  </label>
                  <div className="w-full bg-slate-950/60 border border-emerald-500/30 rounded-xl px-3 py-2 text-xs text-emerald-400 font-black">
                    $
                    {(
                      parseFloat(formPrice || "0") *
                      (formCadence === "MONTHLY"
                        ? 12
                        : formCadence === "QUARTERLY"
                        ? 4
                        : formCadence === "SEMI_ANNUAL"
                        ? 2
                        : 1)
                    ).toLocaleString(undefined, { minimumFractionDigits: 2 })}{" "}
                    / yr
                  </div>
                </div>
              </div>

              {/* Scope of Work */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Checklist & Scope of Preventive Maintenance *
                </label>
                <textarea
                  rows={4}
                  value={formScope}
                  onChange={(e) => setFormScope(e.target.value)}
                  placeholder="Itemize the exact checklist of tasks covered in each maintenance visit..."
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono leading-relaxed"
                />
              </div>

              {/* Guarantee Checkbox */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="priorityGuarantee"
                  checked={formPriority}
                  onChange={(e) => setFormPriority(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-950 text-emerald-500 focus:ring-0"
                />
                <label
                  htmlFor="priorityGuarantee"
                  className="text-xs text-slate-300 font-medium cursor-pointer"
                >
                  Include &lt; 2-Hour Guaranteed Priority Commercial Emergency Dispatch SLA & 15% discount
                </label>
              </div>

              {/* Form Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 disabled:opacity-50"
                >
                  {submitting ? "Sending Proposal..." : "Send Proposal to Store Owner"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
