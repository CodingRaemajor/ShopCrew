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
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Receipt,
  Clock,
  Layers,
  Database,
  Terminal,
} from "lucide-react";

const REQUIRED_PASSCODE = "4239";

export default function DevAdminPage() {
  const [passcode, setPasscode] = useState("");
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [error, setError] = useState("");
  const [loadingRole, setLoadingRole] = useState<"customer" | "admin" | null>(null);
  const [currentSession, setCurrentSession] = useState<any>(null);
  const [checkingSession, setCheckingSession] = useState(false);

  // Check persistent unlock in current browser tab session
  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = sessionStorage.getItem("tradebridge_dev_auth");
      if (stored === REQUIRED_PASSCODE) {
        setIsUnlocked(true);
        fetchSession();
      }
    }
  }, []);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (passcode.trim() === REQUIRED_PASSCODE) {
      setIsUnlocked(true);
      if (typeof window !== "undefined") {
        sessionStorage.setItem("tradebridge_dev_auth", REQUIRED_PASSCODE);
      }
      fetchSession();
    } else {
      setError("Invalid passcode. Please enter the correct 4-digit code.");
    }
  };

  const handleLock = () => {
    setIsUnlocked(false);
    setPasscode("");
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("tradebridge_dev_auth");
    }
  };

  const fetchSession = async () => {
    setCheckingSession(true);
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      setCurrentSession(data.user || null);
    } catch {
      setCurrentSession(null);
    } finally {
      setCheckingSession(false);
    }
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

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    fetchSession();
  };

  // PASSCODE LOCK SCREEN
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
              Restricted administrative environment for 1-click live demo testing, database state inspection, and role switching.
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
                    placeholder="Enter passcode (4239)"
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
                <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                <span>TradeBridge Command</span>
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

  // UNLOCKED DEVELOPER COMMAND CENTER
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-white pb-16">
      {/* Top Header Bar */}
      <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center font-mono font-bold text-sm">
                /dev
              </div>
              <div>
                <div className="font-extrabold text-white text-base tracking-tight flex items-center gap-2">
                  <span>TradeBridge Developer & Demo Center</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-[10px] uppercase tracking-wider border border-emerald-500/30">
                    PIN: 4239 Active
                  </span>
                </div>
                <div className="text-[11px] text-slate-400">
                  Private Evaluation Hub • Production Software Shielded from Demo Banners
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/"
                target="_blank"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 transition-colors"
              >
                <span>Live Public Site</span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
              </Link>

              <button
                onClick={handleLock}
                className="px-3 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-300 text-xs font-semibold border border-red-500/30 transition-colors flex items-center gap-1.5"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Lock Gateway</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Dev Console Content */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 flex-1">
        {/* Active Session Status Ribbon */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-slate-300">
              <KeyRound className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Current Browser Session State
              </div>
              <div className="text-sm font-semibold text-white mt-0.5 flex items-center gap-2">
                {checkingSession ? (
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-400" />
                    Checking cookie session...
                  </span>
                ) : currentSession ? (
                  <>
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>
                      Logged in as <strong className="text-emerald-400">{currentSession.name}</strong> ({currentSession.role === "CUSTOMER" ? "Store Customer" : "Contractor Admin"})
                    </span>
                    <span className="text-xs text-slate-400 font-mono">[{currentSession.email}]</span>
                  </>
                ) : (
                  <span className="text-slate-400">No active login session (Guest / Clean State)</span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchSession}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh Status</span>
            </button>
            {currentSession && (
              <button
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-lg bg-red-950/60 hover:bg-red-900/60 text-red-300 text-xs font-semibold border border-red-800/80 flex items-center gap-1.5 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Clear Session / Log Out</span>
              </button>
            )}
          </div>
        </div>

        {/* 1-CLICK INSTANT DEMO LAUNCHERS */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-extrabold text-white">1-Click Live Role Launchers</h2>
            <span className="text-xs text-slate-400 font-normal ml-2">
              (Bypasses credentials, sets signed session cookie, and enters portal)
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Customer Portal Launcher */}
            <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/40 border border-slate-800 hover:border-emerald-500/50 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                    <Store className="w-6 h-6" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-bold border border-emerald-500/30">
                    Role: Store Customer
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white mb-1">
                  Metro Retail Group (Flagship Store #104)
                </h3>
                <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                  Demo account for a multi-location commercial store owner. Has pre-seeded active refrigeration work orders, side-by-side bids, equipment health tracker, and Net-30 invoices.
                </p>

                <div className="space-y-1.5 text-xs text-slate-300 font-mono bg-slate-950/80 p-3 rounded-xl border border-slate-800 mb-6">
                  <div>Email: <span className="text-emerald-400">customer@metroretail.com</span></div>
                  <div>Password: <span className="text-slate-400">password123</span></div>
                  <div className="text-[11px] text-slate-500 font-sans pt-1">
                    Locations: Downtown Flagship, West Town Store • Active Spend: $14,200
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => handle1ClickLogin("customer")}
                  disabled={loadingRole !== null}
                  className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
                >
                  {loadingRole === "customer" ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Authenticating as Customer...</span>
                    </>
                  ) : (
                    <>
                      <span>Launch Customer Portal (1-Click)</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <div className="grid grid-cols-2 gap-2 text-[11px] text-center">
                  <Link
                    href="/customer/jobs/new"
                    className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
                  >
                    Post Work Order
                  </Link>
                  <Link
                    href="/customer/facilities"
                    className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
                  >
                    Facilities Tracker
                  </Link>
                </div>
              </div>
            </div>

            {/* Contractor Hub Launcher */}
            <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950/40 border border-slate-800 hover:border-teal-500/50 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-teal-500/20 border border-teal-500/30 flex items-center justify-center text-teal-400">
                    <Wrench className="w-6 h-6" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-teal-500/10 text-teal-400 text-xs font-bold border border-teal-500/30">
                    Role: Contractor Admin
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white mb-1">
                  Apex Commercial Mechanical & Trades
                </h3>
                <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                  Demo account for a verified commercial trade contractor. Features real-time Demand Center, local commercial leads board, itemized quoting engine, technician fleet dispatch, and COI verification.
                </p>

                <div className="space-y-1.5 text-xs text-slate-300 font-mono bg-slate-950/80 p-3 rounded-xl border border-slate-800 mb-6">
                  <div>Email: <span className="text-teal-400">admin@apexservice.com</span></div>
                  <div>Password: <span className="text-slate-400">password123</span></div>
                  <div className="text-[11px] text-slate-500 font-sans pt-1">
                    Status: Verified Contractor (IL-HVAC-99482) • 24/7 On-Call • 8 Techs
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => handle1ClickLogin("admin")}
                  disabled={loadingRole !== null}
                  className="w-full py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm border border-slate-600 flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
                >
                  {loadingRole === "admin" ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Authenticating as Contractor...</span>
                    </>
                  ) : (
                    <>
                      <span>Launch Contractor Hub (1-Click)</span>
                      <ArrowRight className="w-4 h-4 text-emerald-400" />
                    </>
                  )}
                </button>

                <div className="grid grid-cols-2 gap-2 text-[11px] text-center">
                  <Link
                    href="/admin/leads"
                    className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
                  >
                    Leads Board
                  </Link>
                  <Link
                    href="/admin/dashboard"
                    className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
                  >
                    Demand Center
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* REGISTRATION & ONBOARDING TESTING */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800">
          <h3 className="text-base font-bold text-white mb-2 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-emerald-400" />
            <span>Interactive Onboarding Flows (Real Sign Up)</span>
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            Test the real public onboarding forms as a prospective customer or contractor:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link
              href="/register?role=customer"
              className="p-4 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition-colors group"
            >
              <div className="font-bold text-sm text-white group-hover:text-emerald-400 flex items-center justify-between">
                <span>Register Store Customer</span>
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400" />
              </div>
              <div className="text-xs text-slate-400 mt-1">
                Multi-location store setup, loading dock codes, corporate billing info.
              </div>
            </Link>

            <Link
              href="/register?role=admin"
              className="p-4 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition-colors group"
            >
              <div className="font-bold text-sm text-white group-hover:text-teal-400 flex items-center justify-between">
                <span>Register Commercial Contractor</span>
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-teal-400" />
              </div>
              <div className="text-xs text-slate-400 mt-1">
                Two verification options: Upload Certificate (Verified) OR Small Business / No Docs (Unverified).
              </div>
            </Link>
          </div>
        </div>

        {/* SYSTEM STATUS & ENVIRONMENT HEALTH */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800">
          <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
            <Database className="w-4 h-4 text-blue-400" />
            <span>Environment Architecture & Verification Badges</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-slate-400 mb-1">Database Engine</div>
              <div className="font-bold text-white flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>SQLite (Vercel Serverless /tmp)</span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-slate-400 mb-1">Session Security</div>
              <div className="font-bold text-white flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Jose JWT (HS256 HttpOnly)</span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-slate-400 mb-1">Commercial Assistant</div>
              <div className="font-bold text-white flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>100% Zero-API Local Engine</span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-slate-400 mb-1">Crawler Protection</div>
              <div className="font-bold text-white flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>/dev Disallowed in Robots.txt</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
