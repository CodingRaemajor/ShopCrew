"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Wrench,
  Clock,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  DollarSign,
  AlertTriangle,
  Zap,
  CheckCircle2,
  Lock,
  Flame,
} from "lucide-react";

interface IssueOption {
  id: string;
  label: string;
  description: string;
  laborMin: number;
  laborMax: number;
  partsMin: number;
  partsMax: number;
  eta: string;
  urgency: "EMERGENCY" | "URGENT" | "STANDARD";
  recommendedLicense: string;
  scopeHighlights: string[];
}

interface TradeConfig {
  trade: string;
  icon: any;
  accentColor: string;
  issues: IssueOption[];
}

const TRADE_CONFIGS: TradeConfig[] = [
  {
    trade: "HVAC & Refrigeration",
    icon: Zap,
    accentColor: "from-blue-600 to-cyan-600",
    issues: [
      {
        id: "walkin-cooler",
        label: "Walk-in Cooler / Freezer Warm (Compressor Tripping)",
        description: "Box temperature rising, compressor short-cycling or thermal overload tripping.",
        laborMin: 320,
        laborMax: 480,
        partsMin: 180,
        partsMax: 320,
        eta: "30 - 45 Minutes (Emergency Tech)",
        urgency: "EMERGENCY",
        recommendedLicense: "Red Seal Refrigeration / SK Halocarbon Cert",
        scopeHighlights: [
          "Refrigerant leak pinpoint electronic sniff test",
          "Compressor dual run capacitor & contactor replacement",
          "Evaporator defrost heater element inspection",
        ],
      },
      {
        id: "rooftop-rtu",
        label: "5-Ton Commercial Rooftop RTU Not Cooling",
        description: "Store sales floor warm, blower running but supply air is lukewarm.",
        laborMin: 280,
        laborMax: 420,
        partsMin: 120,
        partsMax: 240,
        eta: "Within 60 Minutes",
        urgency: "URGENT",
        recommendedLicense: "Commercial HVAC Master Contractor",
        scopeHighlights: [
          "Economizer actuator & damper calibration",
          "Condenser coil chemical pressure wash",
          "Supply/return static air pressure test",
        ],
      },
      {
        id: "ice-machine",
        label: "Commercial Ice Machine Frozen / Harvest Cycle Failure",
        description: "Evaporator plate iced over solid; water curtain switch not sensing harvest.",
        laborMin: 220,
        laborMax: 350,
        partsMin: 90,
        partsMax: 180,
        eta: "Same-Day Dispatch",
        urgency: "STANDARD",
        recommendedLicense: "Commercial Refrigeration Tech",
        scopeHighlights: [
          "Hot gas bypass solenoid valve inspection",
          "Food-grade acid descaling cleanout",
          "Water inlet pressure regulating valve adjustment",
        ],
      },
    ],
  },
  {
    trade: "Plumbing",
    icon: Wrench,
    accentColor: "from-emerald-600 to-teal-700",
    issues: [
      {
        id: "sewer-lateral",
        label: "Main Sewer Lateral Backed Up / Store Drains Gurgling",
        description: "Restroom toilets overflowing into public corridor; immediate hydro-jetting required.",
        laborMin: 450,
        laborMax: 650,
        partsMin: 100,
        partsMax: 250,
        eta: "30 - 45 Minutes (Jetter Truck Dispatched)",
        urgency: "EMERGENCY",
        recommendedLicense: "Red Seal Journeyperson Plumber (SK Licensed)",
        scopeHighlights: [
          "4,000 PSI high-pressure hydro-jet root removal",
          "360° optical sewer video camera inspection",
          "Restroom sanitation disinfectant flush",
        ],
      },
      {
        id: "grease-trap",
        label: "Grease Interceptor Overflow / Odor Health Warning",
        description: "2,000–4,000 L exterior interceptor full; kitchen three-compartment sink backing up.",
        laborMin: 420,
        laborMax: 620,
        partsMin: 180,
        partsMax: 380,
        eta: "Within 2 Hours",
        urgency: "URGENT",
        recommendedLicense: "Certified Commercial Plumbing & Disposal",
        scopeHighlights: [
          "Vacuum tanker full pump-out with disposal manifest",
          "Internal baffle plate inspection & scraper clean",
          "Inlet/outlet flow compliance tagging",
        ],
      },
      {
        id: "backflow-preventer",
        label: "Annual Backflow Preventer Test & City Recertification",
        description: "Annual backflow test required by City of Regina Water & Sewer compliance.",
        laborMin: 220,
        laborMax: 340,
        partsMin: 60,
        partsMax: 130,
        eta: "Next-Day Scheduled",
        urgency: "STANDARD",
        recommendedLicense: "SaskWater / City of Regina Certified Backflow Tester",
        scopeHighlights: [
          "Digital differential pressure gauge verification",
          "Internal check valve disc replacement if required",
          "Certified municipal test report submission",
        ],
      },
    ],
  },
  {
    trade: "Electrical",
    icon: Zap,
    accentColor: "from-amber-600 to-orange-600",
    issues: [
      {
        id: "panel-buzzing",
        label: "480V 3-Phase Main Distribution Panel Buzzing / Hot Breaker",
        description: "Breaker hot to the touch (>135°F), thermal humming, store register circuit drop.",
        laborMin: 380,
        laborMax: 550,
        partsMin: 180,
        partsMax: 320,
        eta: "35 - 50 Minutes (Emergency Electrician)",
        urgency: "EMERGENCY",
        recommendedLicense: "Red Seal Electrician (TSASK Licensed)",
        scopeHighlights: [
          "FLIR thermal imaging infrared hotspot scan",
          "Tandem commercial circuit breaker replacement",
          "Busbar torque verification to manufacturer specs",
        ],
      },
      {
        id: "storefront-lighting",
        label: "Parking Lot & Storefront LED Poles Dark",
        description: "Photo-eye sensor failure or contactor coil burned out; customers in the dark.",
        laborMin: 260,
        laborMax: 400,
        partsMin: 90,
        partsMax: 210,
        eta: "Within 3 Hours",
        urgency: "URGENT",
        recommendedLicense: "TSASK Licensed Commercial Electrical Contractor",
        scopeHighlights: [
          "Bucket truck pole fixture circuit test",
          "Digital astronomical timeclock / photocell repair",
          "Lightning surge arrestor replacement",
        ],
      },
    ],
  },
  {
    trade: "Locks & Security",
    icon: Lock,
    accentColor: "from-purple-600 to-indigo-600",
    issues: [
      {
        id: "panic-door",
        label: "Emergency Fire Exit Door Crash Bar Jammed Open",
        description: "Von Duprin crash bar will not latch; building insecure and failing life-safety code.",
        laborMin: 220,
        laborMax: 340,
        partsMin: 120,
        partsMax: 220,
        eta: "Within 45 Minutes",
        urgency: "EMERGENCY",
        recommendedLicense: "Commercial Architectural Hardware Certified",
        scopeHighlights: [
          "Internal dogging cam & rod replacement",
          "Hydraulic door closer sweep speed adjustment",
          "Fire life-safety latching compliance sign-off",
        ],
      },
      {
        id: "sliding-door",
        label: "Storefront Automatic Sliding Sensor Door Off Track",
        description: "Customer entrance door hanging crooked; motor drive belt jammed.",
        laborMin: 260,
        laborMax: 390,
        partsMin: 140,
        partsMax: 260,
        eta: "Within 90 Minutes",
        urgency: "URGENT",
        recommendedLicense: "AAADM Certified Commercial Tech",
        scopeHighlights: [
          "Precision hanger roller wheel realignment",
          "Motion sensor optical radar recalibration",
          "Emergency breakaway egress test",
        ],
      },
    ],
  },
];

export default function CostEstimator() {
  const [selectedTradeIndex, setSelectedTradeIndex] = useState(0);
  const [selectedIssueIndex, setSelectedIssueIndex] = useState(0);

  const activeTrade = TRADE_CONFIGS[selectedTradeIndex];
  const activeIssue = activeTrade.issues[selectedIssueIndex] || activeTrade.issues[0];

  const totalMin = activeIssue.laborMin + activeIssue.partsMin;
  const totalMax = activeIssue.laborMax + activeIssue.partsMax;
  const avgEstimate = Math.round((totalMin + totalMax) / 2);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-2xl text-white">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-[11px] font-bold uppercase tracking-wider border border-emerald-500/30 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Instant Commercial Cost & ETA Calculator</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            Regina & Southern SK Fair-Market Benchmark (CAD)
          </h3>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Calculate typical Regina commercial labor rates (CAD), parts estimates, and guaranteed technician arrival SLA.
          </p>
        </div>

        <div className="hidden lg:flex items-center gap-2 bg-slate-950 px-4 py-2 rounded-2xl border border-slate-800 text-xs">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
          <div>
            <span className="font-bold text-white block">Verified Quality Assurance</span>
            <span className="text-[11px] text-slate-400">Contractor warranty & photo sign-off</span>
          </div>
        </div>
      </div>

      {/* Trade Category Selector Pills */}
      <div className="mt-6">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
          1. Select Commercial Trade Category
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {TRADE_CONFIGS.map((config, index) => {
            const isSelected = index === selectedTradeIndex;
            const Icon = config.icon;
            return (
              <button
                key={config.trade}
                type="button"
                onClick={() => {
                  setSelectedTradeIndex(index);
                  setSelectedIssueIndex(0);
                }}
                className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-bold transition-all text-left border ${
                  isSelected
                    ? "bg-emerald-600 text-white border-emerald-500 shadow-md shadow-emerald-900/40"
                    : "bg-slate-950/80 text-slate-300 border-slate-800 hover:bg-slate-800/80 hover:text-white"
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isSelected ? "text-white" : "text-emerald-400"}`} />
                <span className="truncate">{config.trade}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Specific Problem Selector */}
      <div className="mt-6">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
          2. Select Common Commercial Issue
        </label>
        <div className="space-y-2">
          {activeTrade.issues.map((issue, index) => {
            const isSelected = index === selectedIssueIndex;
            return (
              <button
                key={issue.id}
                type="button"
                onClick={() => setSelectedIssueIndex(index)}
                className={`w-full flex items-start justify-between gap-3 p-3.5 rounded-xl text-left border transition-all ${
                  isSelected
                    ? "bg-slate-800 border-emerald-500 text-white shadow-xs ring-1 ring-emerald-500/50"
                    : "bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-900"
                }`}
              >
                <div className="space-y-0.5">
                  <div className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                    <span>{issue.label}</span>
                    {issue.urgency === "EMERGENCY" && (
                      <span className="text-[10px] uppercase font-extrabold px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/30">
                        Emergency
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400">{issue.description}</p>
                </div>

                <div className="shrink-0 text-right font-mono">
                  <span className="text-xs text-slate-400 block">Est. Range (CAD)</span>
                  <span className="text-sm font-bold text-emerald-400">
                    ${issue.laborMin + issue.partsMin} - ${issue.laborMax + issue.partsMax}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Benchmark Results Card */}
      <div className="mt-8 bg-slate-950 rounded-2xl border border-slate-800 p-5 sm:p-6 grid lg:grid-cols-12 gap-6 items-center">
        {/* Left: Total Estimated Price Callout */}
        <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-slate-800 pb-5 lg:pb-0 lg:pr-6">
          <span className="text-xs uppercase font-bold text-slate-400 tracking-wider block">
            Regina Commercial Benchmark (CAD)
          </span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-black text-white">
              ${totalMin} - ${totalMax}
            </span>
            <span className="text-xs text-slate-400 font-semibold">CAD (Avg: ${avgEstimate})</span>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-400 bg-slate-900/80 p-2.5 rounded-xl border border-slate-800/80">
            <div>
              <span className="block text-[10px] uppercase font-bold text-slate-500">Labor Estimate:</span>
              <strong className="text-white">${activeIssue.laborMin} - ${activeIssue.laborMax}</strong>
            </div>
            <div>
              <span className="block text-[10px] uppercase font-bold text-slate-500">Parts & Materials:</span>
              <strong className="text-white">${activeIssue.partsMin} - ${activeIssue.partsMax}</strong>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-1.5 text-xs text-emerald-400 font-semibold">
            <Clock className="w-4 h-4 shrink-0" />
            <span>Guaranteed Arrival: {activeIssue.eta}</span>
          </div>
        </div>

        {/* Right: Technical Scope & 1-Click Dispatch Action */}
        <div className="lg:col-span-7 space-y-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Recommended Contractor Qualification:
            </span>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300 bg-emerald-950/60 px-3 py-1 rounded-lg border border-emerald-800/60">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>{activeIssue.recommendedLicense}</span>
            </div>
          </div>

          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Verified Commercial Scope of Work:
            </span>
            <ul className="grid sm:grid-cols-2 gap-1.5 text-xs text-slate-300">
              {activeIssue.scopeHighlights.map((highlight, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
            <Link
              href={`/customer/jobs/new?trade=${encodeURIComponent(activeTrade.trade)}&title=${encodeURIComponent(activeIssue.label)}`}
              className="w-full sm:w-auto flex-1 flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm shadow-lg shadow-emerald-900/40 transition-all hover:scale-[1.01] active:scale-[0.99]"
            >
              <span>Get 3 Verified Bids in 30 Mins</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/login"
              className="w-full sm:w-auto px-4 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-semibold border border-slate-800 text-center transition-colors"
            >
              Explore With Demo Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
