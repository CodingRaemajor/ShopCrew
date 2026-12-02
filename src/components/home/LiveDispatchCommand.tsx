"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  MapPin,
  FileCheck2,
  Check,
  ShieldCheck,
  Truck,
  Clock,
  Lock,
  CheckCircle2,
  RotateCcw,
  Receipt,
  Sparkles,
  ArrowRight,
  Radio,
} from "lucide-react";

interface SimQuote {
  id: string;
  contractor: string;
  badge: string;
  rating: string;
  reviews: number;
  etaMinutes: number;
  etaLabel: string;
  labor: number;
  parts: number;
  warranty: string;
  recommended?: boolean;
  techName: string;
  corridor: string;
}

interface SimScenario {
  id: string;
  woNumber: string;
  urgencyLabel: string;
  title: string;
  location: string;
  trade: string;
  budget: string;
  access: string;
  managerNote: string;
  quotes: [SimQuote, SimQuote];
}

const SCENARIOS: SimScenario[] = [
  {
    id: "freezer",
    woNumber: "#WO-1042",
    urgencyLabel: "Emergency (< 2h SLA)",
    title: "Walk-In Blast Freezer Compressor Tripping",
    location: "Metro Retail • Downtown Regina (Cornwall St)",
    trade: "HVAC & Refrigeration",
    budget: "$450 - $750 CAD",
    access: "Rear Dock 2 • Keycard at desk",
    managerNote:
      "Box temp rose from -20°C to +3°C. Perishable inventory at risk. Immediate technician dispatch required.",
    quotes: [
      {
        id: "q-apex-hvac",
        contractor: "Apex Commercial Mechanical",
        badge: "COI & TSASK Verified",
        rating: "4.9",
        reviews: 48,
        etaMinutes: 28,
        etaLabel: "28 Minutes",
        labor: 350,
        parts: 230,
        warranty: "90-day parts & labor guarantee",
        recommended: true,
        techName: "Carlos Mendes (Red Seal HVAC/R)",
        corridor: "Victoria Ave → Cornwall St",
      },
      {
        id: "q-prairie-cold",
        contractor: "Prairie Cold Storage & HVAC",
        badge: "COI Verified",
        rating: "4.8",
        reviews: 32,
        etaMinutes: 55,
        etaLabel: "55 Minutes",
        labor: 400,
        parts: 240,
        warranty: "60-day workmanship warranty",
        techName: "Liam Kowalski (Commercial Tech)",
        corridor: "Ring Rd → Dewdney Ave",
      },
    ],
  },
  {
    id: "sewer",
    woNumber: "#WO-1048",
    urgencyLabel: "Emergency (< 2h SLA)",
    title: "Main Sewer Lateral Backup in Strip Mall",
    location: "Harbour Landing Retail Centre • Store #208",
    trade: "Plumbing",
    budget: "$500 - $850 CAD",
    access: "Alleyway cleanout hatch • Gate #4491",
    managerNote:
      "Public restrooms backing up during lunch rush. 4,000 PSI hydro-jetter truck + camera scope requested.",
    quotes: [
      {
        id: "q-queen-plumb",
        contractor: "Queen City Commercial Plumbing",
        badge: "Red Seal & $2M COI",
        rating: "4.9",
        reviews: 61,
        etaMinutes: 35,
        etaLabel: "35 Minutes",
        labor: 420,
        parts: 210,
        warranty: "90-day clear-flow warranty",
        recommended: true,
        techName: "Devon Sawatzky (Red Seal Plumber)",
        corridor: "Lewvan Dr → Gordon Rd",
      },
      {
        id: "q-regina-drain",
        contractor: "Wascana Mechanical & Drain",
        badge: "COI Verified",
        rating: "4.7",
        reviews: 27,
        etaMinutes: 65,
        etaLabel: "65 Minutes",
        labor: 460,
        parts: 225,
        warranty: "30-day line warranty",
        techName: "Tyler Baptiste (Jetter Unit #4)",
        corridor: "Albert St S → Harbour Landing",
      },
    ],
  },
  {
    id: "electrical",
    woNumber: "#WO-1053",
    urgencyLabel: "Urgent (Same-Day)",
    title: "480V 3-Phase Distribution Breaker Overheating",
    location: "Warehouse District • Dewdney Ave East",
    trade: "Electrical",
    budget: "$550 - $900 CAD",
    access: "East loading bay • Mech room key at counter",
    managerNote:
      "Stockroom subpanel buzzing and breaker #14 hot (68°C). Need FLIR thermal scan & replacement before close.",
    quotes: [
      {
        id: "q-grid-elec",
        contractor: "306 Commercial Electrical",
        badge: "TSASK Master & COI",
        rating: "5.0",
        reviews: 39,
        etaMinutes: 40,
        etaLabel: "40 Minutes",
        labor: 390,
        parts: 260,
        warranty: "1-year breaker & torque guarantee",
        recommended: true,
        techName: "Derek Friesen (TSASK Master)",
        corridor: "Winnipeg St → Dewdney Ave",
      },
      {
        id: "q-apex-elec",
        contractor: "Apex Commercial Mechanical",
        badge: "COI & TSASK Verified",
        rating: "4.9",
        reviews: 48,
        etaMinutes: 70,
        etaLabel: "70 Minutes",
        labor: 430,
        parts: 255,
        warranty: "90-day commercial guarantee",
        techName: "Marcus Vance (Journeyperson)",
        corridor: "Ross Ave → Warehouse District",
      },
    ],
  },
];

type DispatchStage = "BIDDING" | "EN_ROUTE" | "ON_SITE" | "SIGNED_OFF";

export default function LiveDispatchCommand() {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [awardedQuoteId, setAwardedQuoteId] = useState<string | null>(null);
  const [stage, setStage] = useState<DispatchStage>("BIDDING");
  const [progress, setProgress] = useState(0);

  const scenario = SCENARIOS[scenarioIdx];
  const awardedQuote = scenario.quotes.find((q) => q.id === awardedQuoteId) || null;

  // Live dispatch telemetry progression once a quote is awarded
  useEffect(() => {
    if (stage !== "EN_ROUTE" && stage !== "ON_SITE") return;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (stage === "EN_ROUTE") {
          if (prev >= 100) {
            setStage("ON_SITE");
            return 100;
          }
          return Math.min(100, prev + 8);
        }
        return prev;
      });
    }, 350);

    return () => clearInterval(timer);
  }, [stage]);

  const handleSelectScenario = (index: number) => {
    setScenarioIdx(index);
    setAwardedQuoteId(null);
    setStage("BIDDING");
    setProgress(0);
  };

  const handleAwardQuote = (quoteId: string) => {
    setAwardedQuoteId(quoteId);
    setStage("EN_ROUTE");
    setProgress(12);
  };

  const handleCompleteSignOff = () => {
    setStage("SIGNED_OFF");
    setProgress(100);
  };

  const handleReset = () => {
    setAwardedQuoteId(null);
    setStage("BIDDING");
    setProgress(0);
  };

  const awardedTotal = awardedQuote ? awardedQuote.labor + awardedQuote.parts : 0;
  const skTax = Math.round(awardedTotal * 0.11 * 100) / 100;
  const grandTotal = Math.round((awardedTotal + skTax) * 100) / 100;
  const remainingMins = awardedQuote
    ? Math.max(1, Math.round(awardedQuote.etaMinutes * (1 - progress / 100)))
    : 0;

  return (
    <div className="rounded-2xl border border-slate-300/80 bg-slate-900 shadow-2xl overflow-hidden text-left transition-all duration-300 hover:shadow-[0_24px_70px_rgba(16,185,129,0.16)]">
      {/* Window Title Bar + Live Scenario Switcher */}
      <div className="px-4 py-3 bg-slate-950 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500/80" />
          <div className="w-3 h-3 rounded-full bg-amber-500/80" />
          <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
          <span className="ml-2 font-mono text-xs text-slate-300 font-semibold">
            TradeBridge Command • {scenario.woNumber} Interactive Dispatch
          </span>
        </div>

        {/* Scenario Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {SCENARIOS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectScenario(idx)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                idx === scenarioIdx
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "bg-slate-900 text-slate-400 hover:text-white border border-slate-800"
              }`}
            >
              {item.trade === "HVAC & Refrigeration"
                ? "Freezer Crisis"
                : item.trade === "Plumbing"
                ? "Sewer Jetting"
                : "480V Panel"}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-emerald-400">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>
            {stage === "BIDDING"
              ? "LIVE BIDS READY"
              : stage === "EN_ROUTE"
              ? "TECH EN ROUTE"
              : stage === "ON_SITE"
              ? "ON-SITE REPAIR"
              : "ESCROW RELEASED"}
          </span>
        </div>
      </div>

      {/* Simulation Content Body */}
      <div className="p-6 grid lg:grid-cols-12 gap-6 bg-slate-900 text-white">
        {/* Left: Store Owner Request Card */}
        <div className="lg:col-span-5 space-y-4 bg-slate-950/75 p-5 rounded-xl border border-slate-800 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/30 text-[11px] font-bold uppercase tracking-wider flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" />
                {scenario.urgencyLabel}
              </span>
              <span className="font-mono text-xs text-slate-400">{scenario.woNumber}</span>
            </div>

            <div>
              <h4 className="font-bold text-base text-white">{scenario.title}</h4>
              <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{scenario.location}</span>
              </p>
            </div>

            <div className="p-3 bg-slate-900/80 rounded-lg border border-slate-800/80 text-xs space-y-2">
              <div className="flex justify-between text-slate-400">
                <span>Trade Category:</span>
                <span className="font-semibold text-emerald-400">{scenario.trade}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Target Budget:</span>
                <span className="font-semibold text-white">{scenario.budget}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Access Protocols:</span>
                <span className="font-medium text-slate-200">{scenario.access}</span>
              </div>
            </div>

            <div className="text-[11px] text-slate-400 bg-slate-900/40 p-2.5 rounded border border-slate-800">
              <strong className="text-slate-300">Manager Note:</strong> {scenario.managerNote}
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-800/80">
            <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              Interactive Sandbox: Click a bid to dispatch
            </span>
            {stage !== "BIDDING" && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 text-slate-300 hover:text-white font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Right: Bids OR Live Dispatch Radar */}
        <div className="lg:col-span-7 space-y-4">
          {stage === "BIDDING" ? (
            <>
              <div className="flex items-center justify-between pb-1">
                <h5 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <FileCheck2 className="w-4 h-4 text-emerald-400" />
                  <span>Received Commercial Bids (Click to Test Dispatch)</span>
                </h5>
                <span className="text-[11px] text-emerald-400 font-semibold">
                  2 Verified Contractors Quoted
                </span>
              </div>

              {scenario.quotes.map((quote) => {
                const total = quote.labor + quote.parts;
                return (
                  <div
                    key={quote.id}
                    className={`bg-slate-950 p-4 rounded-xl transition-all relative ${
                      quote.recommended
                        ? "border-2 border-emerald-500/70 shadow-lg"
                        : "border border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    {quote.recommended && (
                      <div className="absolute -top-2.5 right-4 px-2 py-0.5 rounded-full bg-emerald-600 text-white font-bold text-[10px] uppercase tracking-wider shadow">
                        Recommended Match
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="font-bold text-sm text-white flex flex-wrap items-center gap-2">
                          <span>{quote.contractor}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            {quote.badge}
                          </span>
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5 flex flex-wrap items-center gap-2">
                          <span>
                            ⭐ {quote.rating} ({quote.reviews} Reviews)
                          </span>
                          <span>•</span>
                          <span className="text-emerald-400 font-medium">
                            ETA: {quote.etaLabel}
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-xl font-extrabold text-white">
                          ${total.toFixed(2)} <span className="text-xs font-semibold text-slate-400">CAD</span>
                        </div>
                        <div className="text-[11px] text-slate-400">
                          ${quote.labor} Labor + ${quote.parts} Parts
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-slate-400 text-[11px]">
                        Warranty: {quote.warranty}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleAwardQuote(quote.id)}
                        className={`px-3.5 py-1.5 rounded-lg font-bold text-xs shadow transition-all flex items-center gap-1.5 cursor-pointer ${
                          quote.recommended
                            ? "bg-emerald-600 hover:bg-emerald-500 text-white"
                            : "bg-slate-800 hover:bg-emerald-600 text-slate-100 border border-slate-700"
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Award &amp; Dispatch Tech</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </>
          ) : (
            awardedQuote && (
              <div className="bg-slate-950 rounded-xl border-2 border-emerald-500/70 p-5 space-y-4 animate-pop-in">
                {/* Live Telemetry Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                      <Radio className="w-3.5 h-3.5 animate-pulse" />
                      <span>
                        {stage === "EN_ROUTE"
                          ? "Atomic Award Complete • Competing Bid Auto-Declined"
                          : stage === "ON_SITE"
                          ? "Technician Arrived • Work In Progress"
                          : "Customer Digital Sign-Off Complete"}
                      </span>
                    </div>
                    <h5 className="text-base font-extrabold text-white mt-0.5">
                      {awardedQuote.contractor}
                    </h5>
                  </div>

                  <div className="px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-xs font-mono text-emerald-300 flex items-center gap-1.5">
                    {stage === "SIGNED_OFF" ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>ESCROW RELEASED</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5 text-amber-400" />
                        <span>ESCROW HELD: ${awardedTotal.toFixed(2)} CAD</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Route & Live ETA Progress */}
                <div className="bg-slate-900/90 rounded-xl p-4 border border-slate-800 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 text-slate-200 font-semibold">
                      <Truck className="w-4 h-4 text-emerald-400" />
                      <span>{awardedQuote.techName}</span>
                    </div>
                    <div className="font-mono text-emerald-400 font-bold flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>
                        {stage === "EN_ROUTE"
                          ? `Live ETA: ${remainingMins} min (${awardedQuote.corridor})`
                          : stage === "ON_SITE"
                          ? "On-Site • Photo Verification Ready"
                          : "Job Completed & Verified"}
                      </span>
                    </div>
                  </div>

                  {/* Progress Track */}
                  <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-300 rounded-full"
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-3 text-[10px] font-mono text-slate-400">
                    <span className="text-emerald-400 font-bold">1. Quote Awarded</span>
                    <span
                      className={`text-center ${
                        stage === "ON_SITE" || stage === "SIGNED_OFF"
                          ? "text-emerald-400 font-bold"
                          : ""
                      }`}
                    >
                      2. Tech Arrived
                    </span>
                    <span
                      className={`text-right ${
                        stage === "SIGNED_OFF" ? "text-emerald-400 font-bold" : ""
                      }`}
                    >
                      3. Sign-Off &amp; Invoice
                    </span>
                  </div>
                </div>

                {/* Action / Net-30 SK Tax Invoice Preview */}
                {stage !== "SIGNED_OFF" ? (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
                    <div className="text-xs text-slate-300">
                      {stage === "EN_ROUTE"
                        ? "Technician is navigating Regina corridor. You can skip ahead to simulate inspection sign-off:"
                        : "Repair complete! Inspect before/after photos and release TradeBridge Escrow:"}
                    </div>
                    <button
                      type="button"
                      onClick={handleCompleteSignOff}
                      className="shrink-0 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Simulate Digital Sign-Off</span>
                    </button>
                  </div>
                ) : (
                  <div className="bg-emerald-950/35 border border-emerald-500/40 rounded-xl p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                        <Receipt className="w-4 h-4 text-emerald-400" />
                        <span>Auto-Generated Net-30 Saskatchewan Tax Invoice</span>
                      </div>
                      <span className="font-mono text-[11px] text-slate-300">
                        Subtotal ${awardedTotal.toFixed(2)} + 11% GST/PST (${skTax.toFixed(2)}) ={" "}
                        <strong className="text-white">${grandTotal.toFixed(2)} CAD</strong>
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="text-[11px] text-slate-400">
                        Ready to run this workflow with real accounts and SQLite persistence?
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleReset}
                          className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-semibold border border-slate-700 cursor-pointer"
                        >
                          Try Another Bid
                        </button>
                        <Link
                          href="/login?dev=true"
                          className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1"
                        >
                          <span>Launch Live Portal</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          )}
        </div>
      </div>

      {/* Bottom Simulation Status Bar */}
      <div className="px-5 py-3 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400 font-mono">
        <div className="flex items-center gap-3">
          <span>SLA Guarantee: Active</span>
          <span>•</span>
          <span>Net-30 SK GST/PST Ready</span>
        </div>
        <div className="text-emerald-400 font-sans font-medium flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4" />
          <span>TradeBridge Verified Commercial Protocol</span>
        </div>
      </div>
    </div>
  );
}
