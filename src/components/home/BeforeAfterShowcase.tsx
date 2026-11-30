"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Building2,
  DollarSign,
  Clock,
  ArrowRight,
  Sparkles,
} from "lucide-react";

interface CaseStudy {
  id: string;
  trade: string;
  title: string;
  facility: string;
  contractor: string;
  contractorBadge: string;
  turnaroundTime: string;
  lossPrevented: string;
  before: {
    state: string;
    description: string;
    codeRisk: string;
    temperatureOrPressure?: string;
  };
  after: {
    state: string;
    description: string;
    codeCompliance: string;
    temperatureOrPressure?: string;
  };
  keyQuote: string;
}

const CASE_STUDIES: CaseStudy[] = [
  {
    id: "refrigeration",
    trade: "HVAC & Commercial Refrigeration",
    title: "Walk-In Blast Cooler Compressor Short-Cycling & Perishable Protection",
    facility: "Metro Retail Group • Downtown Flagship Store",
    contractor: "Apex Commercial Mechanical & Trades",
    contractorBadge: "Verified Master Mechanical (IL-HVAC-99482)",
    turnaroundTime: "42 Minutes From Dispatch To On-Site",
    lossPrevented: "$12,400 In Perishable Cold Storage Inventory",
    before: {
      state: "Thermal Overload & Frozen Evaporator Coils",
      description:
        "Condenser fan motor seized from lint blockage. Box temperature rose from -5°F to 39°F with inventory at risk of spoilage.",
      codeRisk: "Critical FDA & City Health Dept Cold-Holding Temperature Violation",
      temperatureOrPressure: "Box Temp: 39.4°F (Rising)",
    },
    after: {
      state: "Hydro-Chemical Coil Flush & Dual Capacitor Upgrade",
      description:
        "Tech Carlos Mendes cleared obstructed airflow, replaced burnt contactor & dual run capacitor, and reset thermal safety cutout.",
      codeCompliance: "Certified Compliant at -4.2°F with Digital Logbook Tag",
      temperatureOrPressure: "Box Temp: -4.2°F (Stabilized)",
    },
    keyQuote:
      "Apex arrived in 35 minutes on a Friday evening. Their digital quote was $580.00 with zero hidden emergency markups. Saved our entire dairy inventory.",
  },
  {
    id: "plumbing",
    trade: "Commercial Plumbing & Jetting",
    title: "Retail Strip Mall Main Sewer Line Hydro-Jet & Optical Camera Certification",
    facility: "West End Shopping Center • 8 Retail Tenants",
    contractor: "Apex Commercial Mechanical & Trades",
    contractorBadge: "Master Plumber Bonded (IL-PLUMB-33821)",
    turnaroundTime: "55 Minutes Emergency Dispatch",
    lossPrevented: "Prevented Mall Forced Health Closure & Tenant Escrow Penalties",
    before: {
      state: "Grease & Tree Root Intrusion in 4-Inch Lateral",
      description:
        "Main sewer line backed up 45 feet down the lateral. Waste water backing into common tenant restrooms.",
      codeRisk: "Immediate City Sanitation Closure & Environmental Protection Agency Warning",
      temperatureOrPressure: "Line Blockage: 95% Occluded",
    },
    after: {
      state: "4,000 PSI High-Pressure Hydro-Jet & 360° Optical Video Scope",
      description:
        "Scoured grease scale and milled root intrusion. Delivered full USB optical sewer inspection video for commercial lease documentation.",
      codeCompliance: "100% Free-Flowing Lateral Certified with 90-Day Warranty",
      temperatureOrPressure: "Line Blockage: 0% (Fully Cleared)",
    },
    keyQuote:
      "Other plumbers gave us vague verbal estimates of $2,000+. TradeBridge gave us an itemized $650 quote with a live jetter truck on-site in under an hour.",
  },
  {
    id: "electrical",
    trade: "Commercial Electrical Distribution",
    title: "480V 3-Phase Main Distribution Subpanel Code Rectification",
    facility: "Midtown Express Mart • Convenience & Fuel",
    contractor: "Apex Commercial Mechanical & Trades",
    contractorBadge: "Licensed Master Electrician",
    turnaroundTime: "Scheduled Pre-Opening Dispatch (7:00 AM)",
    lossPrevented: "Eliminated Fire Life-Safety Hazard & Avoided POS Downtime",
    before: {
      state: "Tandem Commercial Breakers Overheating at 154°F",
      description:
        "Loose busbar connection caused electrical arcing and buzzing in stockroom panel. Breakers 14, 16, and 18 hot to the touch.",
      codeRisk: "National Electrical Code (NEC Article 408) Arc-Flash Hazard",
      temperatureOrPressure: "Terminal Temp: 154.2°F (Critical)",
    },
    after: {
      state: "Re-Torqued Busbars & Installed Square-D Tandem Breakers",
      description:
        "Scanned panel with FLIR infrared thermal imager, replaced degraded breakers, and balanced 3-phase circuits across phases A, B, and C.",
      codeCompliance: "Passes NFPA 70E Standard for Electrical Safety in the Workplace",
      temperatureOrPressure: "Terminal Temp: 76.8°F (Ambient)",
    },
    keyQuote:
      "Tech Derek had all replacement Square-D breakers on his truck. Done by 8:30 AM before customer foot traffic began. Outstanding professionalism.",
  },
];

export default function BeforeAfterShowcase() {
  const [activeTab, setActiveTab] = useState(0);
  const currentCase = CASE_STUDIES[activeTab];

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
      {/* Header */}
      <div className="p-6 sm:p-8 border-b border-slate-100 bg-slate-50/60 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold uppercase tracking-wider mb-2">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Proven Commercial Case Studies</span>
          </div>
          <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Before & After: Commercial Facility Transformations
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Real emergency and routine commercial repairs managed through TradeBridge with digital sign-offs.
          </p>
        </div>

        {/* Tab Pills */}
        <div className="flex flex-wrap gap-2">
          {CASE_STUDIES.map((c, i) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setActiveTab(i)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === i
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
              }`}
            >
              {c.trade.split("&")[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Case Header Details */}
      <div className="p-6 sm:p-8 bg-slate-900 text-white">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] uppercase font-bold text-emerald-400 tracking-wider">
              {currentCase.trade}
            </span>
            <h4 className="text-lg sm:text-xl font-extrabold text-white mt-1">
              {currentCase.title}
            </h4>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 mt-2">
              <span className="flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-slate-400" />
                {currentCase.facility}
              </span>
              <span>•</span>
              <span className="text-emerald-400 font-semibold">{currentCase.contractor}</span>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                {currentCase.contractorBadge}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
            <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 block uppercase">Response Speed</span>
              <strong className="text-white">{currentCase.turnaroundTime}</strong>
            </div>
            <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 block uppercase">Inventory / Loss Protected</span>
              <strong className="text-emerald-400">{currentCase.lossPrevented}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Side-by-Side Comparison Grid */}
      <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200 p-6 sm:p-8 gap-6 sm:gap-8 bg-slate-50/40">
        {/* BEFORE SIDE */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-red-800 text-xs font-extrabold uppercase tracking-wider border border-red-200">
              <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
              <span>Before Dispatch (Active Failure)</span>
            </span>
            {currentCase.before.temperatureOrPressure && (
              <span className="text-xs font-mono font-bold text-red-600 bg-red-50 px-2.5 py-1 rounded-lg border border-red-200">
                {currentCase.before.temperatureOrPressure}
              </span>
            )}
          </div>

          <h5 className="font-extrabold text-base text-slate-900">
            {currentCase.before.state}
          </h5>

          <p className="text-xs text-slate-600 leading-relaxed bg-white p-4 rounded-xl border border-slate-200">
            {currentCase.before.description}
          </p>

          <div className="p-3 bg-red-50/80 rounded-xl border border-red-200 text-xs text-red-900 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <div>
              <strong className="block text-[11px] uppercase font-bold">Risk to Business:</strong>
              <span>{currentCase.before.codeRisk}</span>
            </div>
          </div>
        </div>

        {/* AFTER SIDE */}
        <div className="space-y-4 pt-6 md:pt-0">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-extrabold uppercase tracking-wider border border-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
              <span>After Repair (Certified Sign-off)</span>
            </span>
            {currentCase.after.temperatureOrPressure && (
              <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-300">
                {currentCase.after.temperatureOrPressure}
              </span>
            )}
          </div>

          <h5 className="font-extrabold text-base text-slate-900">
            {currentCase.after.state}
          </h5>

          <p className="text-xs text-slate-600 leading-relaxed bg-white p-4 rounded-xl border border-slate-200">
            {currentCase.after.description}
          </p>

          <div className="p-3 bg-emerald-50/80 rounded-xl border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <strong className="block text-[11px] uppercase font-bold">Compliance Status:</strong>
              <span>{currentCase.after.codeCompliance}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quote Testimonial Footer */}
      <div className="p-6 bg-slate-950 text-slate-300 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-3">
          <span className="text-2xl">“</span>
          <p className="italic text-slate-300 max-w-2xl">{currentCase.keyQuote}</p>
        </div>

        <Link
          href="/register?role=customer"
          className="shrink-0 inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2.5 rounded-xl shadow transition-colors"
        >
          <span>Post Your Work Order</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
