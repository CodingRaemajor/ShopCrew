"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Building2,
  Lock,
  Mail,
  ArrowRight,
  ShieldAlert,
  Sparkles,
  Store,
  Wrench,
  Loader2,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Receipt,
} from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState<"customer" | "admin" | null>(null);
  const [activeUser, setActiveUser] = useState<any>(null);

  useEffect(() => {
    const demoParam = searchParams.get("demo");
    if (demoParam === "customer" || demoParam === "admin") {
      handleDemoLogin(demoParam);
      return;
    }

    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.user) {
          setActiveUser(data.user);
        }
      })
      .catch(() => {});
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Authentication failed.");
      }

      const role = data.user.role;
      if (callbackUrl) {
        window.location.href = callbackUrl;
      } else if (role === "CUSTOMER") {
        window.location.href = "/customer/dashboard";
      } else {
        window.location.href = "/admin/dashboard";
      }
    } catch (err: any) {
      setError(err.message || "Failed to log in.");
      setLoading(false);
    }
  };

  const handleDemoLogin = async (role: "customer" | "admin") => {
    setError("");
    setDemoLoading(role);

    const demoCredentials =
      role === "customer"
        ? { email: "customer@metroretail.com", password: "password123" }
        : { email: "admin@apexservice.com", password: "password123" };

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(demoCredentials),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Demo authentication failed.");
      }

      if (role === "customer") {
        window.location.href = "/customer/dashboard";
      } else {
        window.location.href = "/admin/dashboard";
      }
    } catch (err: any) {
      setError(err.message || "Failed to log in with demo account.");
      setDemoLoading(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Existing Active Session Banner */}
      {activeUser && (
        <div className="p-4 rounded-xl bg-blue-50/80 border border-blue-200 text-xs text-blue-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div>
            <div className="font-bold flex items-center gap-1.5 text-blue-900">
              <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
              <span>Signed in as {activeUser.name}</span>
            </div>
            <div className="text-[11px] text-blue-700 mt-0.5">
              {activeUser.role === "CUSTOMER" ? "Store Customer Portal" : "Contractor Hub"} • {activeUser.email}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href={activeUser.role === "CUSTOMER" ? "/customer/dashboard" : "/admin/dashboard"}
              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs inline-flex items-center gap-1 shadow-xs transition-colors"
            >
              <span>Go to Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <a
              href="/api/auth/logout"
              className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-blue-200 text-slate-700 font-semibold text-xs transition-colors"
            >
              Sign Out
            </a>
          </div>
        </div>
      )}

      {/* 1-Click Interactive Evaluation Banner */}
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-emerald-50 via-slate-50 to-teal-50 border border-emerald-200/90 shadow-2xs">
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800 mb-2">
          <Sparkles className="w-4 h-4 text-emerald-600" />
          <span>Instant 1-Click Role Testing</span>
        </div>
        <p className="text-xs text-slate-600 mb-4 leading-relaxed">
          Select a role to immediately enter the live operational portal with pre-seeded jobs,
          quotes, and commercial facilities:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleDemoLogin("customer")}
            disabled={demoLoading !== null}
            className="flex items-center justify-start gap-2.5 p-3 rounded-xl bg-white hover:bg-emerald-50 border border-emerald-300 text-slate-900 font-bold text-xs transition-all shadow-xs disabled:opacity-50 text-left group"
          >
            <div className="w-7 h-7 rounded-lg bg-emerald-700 text-white flex items-center justify-center shrink-0">
              {demoLoading === "customer" ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Store className="w-4 h-4" />
              )}
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900 group-hover:text-emerald-800">
                Customer Portal
              </div>
              <div className="text-[10px] text-slate-500 font-normal">Metro Retail (Store Owner)</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleDemoLogin("admin")}
            disabled={demoLoading !== null}
            className="flex items-center justify-start gap-2.5 p-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white font-bold text-xs transition-all shadow-xs disabled:opacity-50 text-left group"
          >
            <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
              {demoLoading === "admin" ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Wrench className="w-4 h-4" />
              )}
            </div>
            <div>
              <div className="text-xs font-bold text-white group-hover:text-emerald-400">
                Contractor Hub
              </div>
              <div className="text-[10px] text-slate-400 font-normal">Apex Mechanical (Verified)</div>
            </div>
          </button>
        </div>
      </div>

      <div className="relative my-4">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-200" />
        </div>
        <div className="relative flex justify-center text-[11px] uppercase">
          <span className="bg-white px-3 text-slate-400 font-bold tracking-wider">
            Or sign in with work credentials
          </span>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2.5">
          <ShieldAlert className="w-4 h-4 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label
            htmlFor="email"
            className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
          >
            Corporate Email
          </label>
          <div className="relative rounded-xl">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Mail className="w-4 h-4" />
            </div>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="facilities@retailgroup.com"
              className="block w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all font-medium"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="password"
              className="block text-xs font-bold text-slate-700 uppercase tracking-wider"
            >
              Password
            </label>
          </div>
          <div className="relative rounded-xl">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Lock className="w-4 h-4" />
            </div>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="block w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all font-medium"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || demoLoading !== null}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm transition-all shadow-md disabled:opacity-50 mt-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
              <span>Verifying credentials...</span>
            </>
          ) : (
            <>
              <span>Sign In to Portal</span>
              <ArrowRight className="w-4 h-4 text-emerald-400" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl w-full mx-auto grid lg:grid-cols-12 gap-8 items-center">
        {/* Left Brand & Value Prop Pane */}
        <div className="lg:col-span-6 space-y-6">
          <Link href="/" className="inline-flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-emerald-400 font-bold shadow-md group-hover:bg-slate-800 transition-colors">
              <Building2 className="w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-2xl text-slate-900 tracking-tight leading-tight">
                TradeBridge
              </span>
              <span className="text-[10px] font-bold tracking-wider uppercase text-emerald-700">
                Commercial Marketplace
              </span>
            </div>
          </Link>

          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Commercial Facility Management & Contractor Dispatch
            </h1>
            <p className="mt-3 text-slate-600 text-sm leading-relaxed">
              Log work orders across your store branches, review side-by-side contractor bids,
              dispatch 24/7 emergency technicians, and manage Net-30 tax invoicing.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex items-start gap-2.5 text-xs text-slate-700 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>Verified Master Trade Licensing & $2M Minimum COI Insurance</span>
            </div>
            <div className="flex items-start gap-2.5 text-xs text-slate-700 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>Guaranteed &lt; 2-hour emergency dispatch response window</span>
            </div>
            <div className="flex items-start gap-2.5 text-xs text-slate-700 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>Multi-location branch roster with manager loading dock access codes</span>
            </div>
          </div>

          {/* Testimonial Box */}
          <div className="p-4 rounded-xl bg-white border border-slate-200/90 shadow-2xs">
            <p className="text-xs text-slate-600 italic leading-relaxed">
              &ldquo;TradeBridge eliminated our emergency dispatch headaches. We manage 14 supermarket
              locations and cut refrigeration downtime by over 60%.&rdquo;
            </p>
            <div className="mt-2 text-[11px] font-bold text-slate-800">
              — Sarah Jenkins, Facilities Director, Metro Retail Group
            </div>
          </div>
        </div>

        {/* Right Form Card */}
        <div className="lg:col-span-6 bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xl">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              Sign In to Commercial Portal
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              New business?{" "}
              <Link
                href="/register"
                className="font-bold text-emerald-700 hover:text-emerald-800 underline underline-offset-2"
              >
                Register your store or contractor company
              </Link>
            </p>
          </div>

          <Suspense
            fallback={
              <div className="p-8 text-center text-xs text-slate-400">Loading portal login...</div>
            }
          >
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
