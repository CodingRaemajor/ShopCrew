"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ShieldAlert,
  ShieldCheck,
  Lock,
  KeyRound,
  Store,
  Wrench,
  Loader2,
  ArrowRight,
  Sparkles,
  ExternalLink,
  LogOut,
  Building2,
  Clock,
  Receipt,
  Award,
  ArrowUpRight,
  MapPin,
  AlertTriangle,
  FileCheck2,
  DollarSign,
  ChevronRight,
  Sliders,
  Users2,
  PhoneCall,
  Check,
  CheckCircle2,
} from "lucide-react";
import PublicNav from "@/components/navigation/PublicNav";
import CostEstimator from "@/components/home/CostEstimator";
import BeforeAfterShowcase from "@/components/home/BeforeAfterShowcase";
import LiveActivityTicker from "@/components/home/LiveActivityTicker";
import LiveDispatchCommand from "@/components/home/LiveDispatchCommand";
import DevOpsConsole from "@/components/dev/DevOpsConsole";
import { TRADE_CATEGORIES, TRADE_DETAILS } from "@/lib/constants";

export default function DevSoftwarePage() {
  const [passcode, setPasscode] = useState("");
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [showOpsConsole, setShowOpsConsole] = useState(true);
  const [error, setError] = useState("");
  const [loadingRole, setLoadingRole] = useState<"customer" | "admin" | null>(null);

  // Check persistent server-side HttpOnly dev session on mount
  useEffect(() => {
    fetch("/api/dev/auth")
      .then((res) => (res.ok ? res.json() : { unlocked: false }))
      .then((data) => {
        setIsUnlocked(Boolean(data.unlocked));
      })
      .catch(() => {
        setIsUnlocked(false);
      })
      .finally(() => {
        setCheckingAuth(false);
      });
  }, []);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch("/api/dev/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid passcode. Please enter the correct authorization code.");
        return;
      }
      setIsUnlocked(true);
      setPasscode("");
    } catch {
      setError("Failed to verify developer passcode.");
    }
  };

  const handleLock = async () => {
    await fetch("/api/dev/auth", { method: "DELETE" }).catch(() => {});
    setIsUnlocked(false);
    setPasscode("");
  };

  const handle1ClickLogin = async (role: "customer" | "admin") => {
    setLoadingRole(role);
    setError("");

    const credentials =
      role === "customer"
        ? { email: "customer@metroretail.com", password: "password123" }
        : { email: "admin@apexservice.com", password: "password123" };

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Authentication failed.");
      }

      if (role === "customer") {
        window.location.href = "/customer/dashboard";
      } else {
        window.location.href = "/admin/dashboard";
      }
    } catch (err: any) {
      setError(err.message || "Failed to launch demo account.");
      setLoadingRole(null);
    }
  };

  // LOADING AUTH STATE
  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-300 flex items-center justify-center gap-2 text-xs font-mono">
        <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
        <span>Checking Developer Gateway session...</span>
      </div>
    );
  }

  // PASSCODE LOCK SCREEN (PASSWORD IS KEPT SECRET / NOT DISPLAYED)
  if (!isUnlocked) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center px-4 py-12 font-sans selection:bg-emerald-500 selection:text-white">
        <div className="w-full max-w-md">
          {/* Logo Badge */}
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-4 shadow-lg shadow-emerald-500/5">
              <KeyRound className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              Developer & Evaluation Gateway
            </h1>
            <p className="text-xs text-slate-400 mt-2 max-w-xs">
              Restricted administrative environment for 1-click live demo testing, database inspection, and role switching.
            </p>
          </div>

          {/* Passcode Card */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur-md">
            <form onSubmit={handleUnlock} className="space-y-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                  Enter Admin Passcode
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    maxLength={10}
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="Enter passcode"
                    autoFocus
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 text-center tracking-widest text-lg font-mono font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                  />
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0 text-red-400" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <span>Unlock Developer Hub</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-slate-800 flex items-center justify-between text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>TradeBridge Secure Gateway</span>
              </span>
              <Link href="/" className="hover:text-slate-300 transition-colors flex items-center gap-1">
                <span>Public Site</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // UNLOCKED: EXACT SAME SOFTWARE, BUT WITH LIVE DEMOS ENABLED
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-emerald-500 selection:text-white">
      {/* Top Sticky Developer Command Ribbon */}
      <div className="sticky top-0 z-50 bg-slate-950 text-white border-b border-slate-800 px-4 py-2.5 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-[10px] uppercase tracking-wider border border-emerald-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Dev Mode Active
            </span>
            <span className="hidden sm:inline text-slate-300 font-medium">
              Live Demo Environment Enabled (Main Software is Production-Clean)
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => handle1ClickLogin("customer")}
              disabled={loadingRole !== null}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {loadingRole === "customer" ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Store className="w-3.5 h-3.5" />
              )}
              <span>1-Click Customer Demo</span>
            </button>

            <button
              type="button"
              onClick={() => handle1ClickLogin("admin")}
              disabled={loadingRole !== null}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {loadingRole === "admin" ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Wrench className="w-3.5 h-3.5 text-emerald-400" />
              )}
              <span>1-Click Contractor Demo</span>
            </button>

            <button
              type="button"
              onClick={() => setShowOpsConsole((prev) => !prev)}
              className={`px-3 py-1.5 rounded-lg font-bold text-xs border transition-colors flex items-center gap-1.5 cursor-pointer ${
                showOpsConsole
                  ? "bg-emerald-950 text-emerald-300 border-emerald-700"
                  : "bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700"
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>{showOpsConsole ? "Hide Ops Console" : "Platform Ops Console"}</span>
            </button>

            <button
              type="button"
              onClick={handleLock}
              className="px-2.5 py-1.5 rounded-lg bg-red-950/60 hover:bg-red-900/60 text-red-300 font-semibold text-xs border border-red-800/80 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Lock className="w-3 h-3" />
              <span>Lock</span>
            </button>
          </div>
        </div>
      </div>

      {/* Collapsible Platform Ops & Database Console */}
      {showOpsConsole && <DevOpsConsole />}

      {/* Navigation Header with Live Demo Dropdown Enabled */}
      <PublicNav isDev={true} />

      {/* Top Ticker Ribbon */}
      <div className="bg-slate-900 border-b border-slate-800 text-slate-300 py-2.5 px-4 text-xs">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-[10px] uppercase tracking-wider border border-emerald-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live Marketplace
            </span>
            <span>Commercial Facilities Operations & Licensed Contractor Network</span>
          </div>
          <div className="hidden md:flex items-center gap-6 text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              $2,000,000 Verified COI Coverage
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              &lt; 2h Emergency Dispatch SLA
            </span>
            <span className="flex items-center gap-1.5">
              <Receipt className="w-3.5 h-3.5 text-blue-400" />
              Net-30 Commercial Terms
            </span>
          </div>
        </div>
      </div>

      {/* Hero Section with Live Demo Access Bar Enabled */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-32 bg-gradient-to-b from-white via-slate-50 to-slate-100 border-b border-slate-200 bg-grid-pattern">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            {/* Pill Tag */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-900 text-xs font-bold uppercase tracking-wider mb-6 shadow-xs">
              <Award className="w-4 h-4 text-emerald-700" />
              <span>Dedicated B2B Commercial Facility Services Platform</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.12]">
              Where Retail Store Owners &{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-700">
                Verified Trade Contractors
              </span>{" "}
              Do Business
            </h1>

            <p className="mt-6 text-lg sm:text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed">
              Eliminate emergency phone tag and uncertain pricing. Post commercial work orders,
              compare itemized bids from verified local trades side-by-side, and automate Net-30
              invoicing for all your retail store locations.
            </p>

            {/* Primary Action Buttons */}
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/register?role=customer"
                className="w-full sm:w-auto px-7 py-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-base shadow-xl shadow-slate-900/10 flex items-center justify-center gap-2.5 transition-all hover:-translate-y-0.5"
              >
                <Store className="w-5 h-5 text-emerald-400" />
                <span>Store Owners: Post a Work Order</span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </Link>

              <Link
                href="/register?role=admin"
                className="w-full sm:w-auto px-7 py-4 rounded-xl bg-white hover:bg-slate-50 text-slate-900 font-bold text-base border-2 border-slate-300 shadow-xs flex items-center justify-center gap-2.5 transition-all hover:-translate-y-0.5"
              >
                <Wrench className="w-5 h-5 text-emerald-600" />
                <span>Contractors: Access Local Demand</span>
                <ArrowUpRight className="w-4 h-4 text-slate-500" />
              </Link>
            </div>

            {/* 1-Click Interactive Demo Testing Bar (ACTIVE IN /DEV) */}
            <div className="mt-8 pt-5 border-t border-slate-200/80 inline-flex flex-wrap items-center justify-center gap-3 text-xs text-slate-600">
              <span className="font-bold text-slate-900 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Live Demo Mode:
              </span>
              <span>Test the live software instantly with pre-seeded commercial accounts on the</span>
              <Link
                href="/login?dev=true"
                className="font-extrabold text-emerald-700 hover:text-emerald-800 underline underline-offset-4"
              >
                1-Click Login Screen →
              </Link>
            </div>

            {/* Live Marketplace Activity Stream */}
            <div className="mt-8 max-w-4xl mx-auto">
              <LiveActivityTicker />
            </div>
          </div>

          {/* INTERACTIVE LIVE DISPATCH SIMULATOR */}
          <div className="mt-14 max-w-5xl mx-auto">
            <LiveDispatchCommand />
          </div>
        </div>
      </section>

      {/* Interactive Commercial Cost Estimator */}
      <section className="py-20 bg-slate-900 border-b border-slate-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <CostEstimator />
        </div>
      </section>

      {/* Before & After Commercial Showcase */}
      <section className="py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <BeforeAfterShowcase />
        </div>
      </section>

      {/* Commercial Trades Grid */}
      <section id="trades" className="py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              Commercial Trades Network
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-3">
              8 Full-Spectrum Commercial Specialties
            </h2>
            <p className="mt-3 text-slate-600 text-sm">
              All contractors undergo verification for active state trade licensing, minimum $2M
              commercial general liability insurance, and OSHA compliance.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TRADE_CATEGORIES.map((cat) => {
              const details = TRADE_DETAILS[cat];
              return (
                <div
                  key={cat}
                  className="bg-slate-50 rounded-2xl p-6 border border-slate-200/90 hover:border-emerald-500/40 hover:bg-emerald-50/20 transition-all flex flex-col justify-between"
                >
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-base">{cat}</h3>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                      {details.description}
                    </p>

                    <div className="mt-4">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                        Common Commercial Scope:
                      </span>
                      <ul className="text-xs text-slate-700 space-y-1">
                        {details.commonIssues.slice(0, 3).map((issue, i) => (
                          <li key={i} className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
                            <span>{issue}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-6 pt-3.5 border-t border-slate-200/70 flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-medium">Avg Regina Rate:</span>
                    <span className="font-mono font-bold text-slate-900">
                      ${details.avgHourlyRate} CAD/hr
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Compliance & Trust Section */}
      <section id="compliance" className="py-20 bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center mb-14">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-4 border border-emerald-500/30">
              <ShieldCheck className="w-4 h-4" />
              <span>Enterprise Grade Verification</span>
            </div>
            <h2 className="text-3xl font-extrabold text-white tracking-tight">
              Enterprise Risk & Vendor Compliance
            </h2>
            <p className="mt-4 text-slate-400 text-sm max-w-2xl mx-auto leading-relaxed">
              Every dispatched contractor is verified for $2,000,000 commercial liability insurance,
              active trade licensure, and background-checked technicians before stepping foot on your property.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-400 py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/icon.svg"
              alt="TradeBridge Logo"
              className="w-8 h-8 rounded-lg shadow-xs"
            />
            <span className="font-bold text-white text-sm">TradeBridge Commercial (Dev Demo Active)</span>
          </div>
          <div className="text-xs text-slate-500">
            © 2026 TradeBridge Commercial Technologies. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
