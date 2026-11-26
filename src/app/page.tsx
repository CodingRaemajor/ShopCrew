import Link from "next/link";
import {
  Building2,
  Wrench,
  ShieldCheck,
  Zap,
  Clock,
  ArrowRight,
  CheckCircle2,
  Flame,
  FileCheck2,
  Users2,
  PhoneCall,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";
import PublicNav from "@/components/navigation/PublicNav";
import { TRADE_CATEGORIES, TRADE_DETAILS } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  // Pull live platform stats directly from SQLite database with graceful fallback
  let totalStores = 2;
  let openJobs = 6;
  let completedJobs = 4;
  let totalProviders = 2;

  try {
    const stats = await Promise.all([
      prisma.storeProfile.count(),
      prisma.job.count({ where: { status: { in: ["OPEN", "QUOTED"] } } }),
      prisma.job.count({ where: { status: "COMPLETED" } }),
      prisma.serviceProviderProfile.count(),
    ]);
    totalStores = stats[0];
    openJobs = stats[1];
    completedJobs = stats[2];
    totalProviders = stats[3];
  } catch (error) {
    console.warn("Using default stats due to database connection:", error);
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PublicNav />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 bg-gradient-to-b from-white via-slate-50 to-slate-100 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold uppercase tracking-wider mb-6">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Verified B2B Commercial Services Marketplace
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Commercial Trades on Demand for{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-700">
                Retail & Facilities
              </span>
            </h1>
            <p className="mt-5 text-lg sm:text-xl text-slate-600 leading-relaxed">
              Connect your retail stores, restaurants, and commercial properties with vetted local
              plumbers, HVAC technicians, master electricians, and maintenance companies.
            </p>

            {/* Dual CTA Buttons */}
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/register?role=customer"
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-base shadow-lg shadow-slate-900/10 flex items-center justify-center gap-2 transition-all hover:-translate-y-0.5"
              >
                <span>For Store Owners: Post a Job</span>
                <ArrowRight className="w-4 h-4 text-emerald-400" />
              </Link>
              <Link
                href="/register?role=admin"
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-900 font-semibold text-base border border-slate-300 shadow-sm flex items-center justify-center gap-2 transition-all hover:-translate-y-0.5"
              >
                <span>For Contractors: View Demand</span>
                <ArrowUpRight className="w-4 h-4 text-slate-500" />
              </Link>
            </div>

            {/* Quick Demo Accounts Banner */}
            <div className="mt-8 pt-6 border-t border-slate-200/80 inline-flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-slate-700">Instant Testing:</span>
              <span>Evaluate live portal with 1-click demo logins on</span>
              <Link
                href="/login"
                className="font-bold text-emerald-700 hover:text-emerald-800 underline underline-offset-2"
              >
                Login Screen →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Live Platform Stats Ribbon */}
      <section id="stats" className="bg-slate-900 text-white py-10 border-y border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-emerald-400">
                {totalStores}
              </div>
              <div className="text-xs sm:text-sm font-medium text-slate-400 mt-1 uppercase tracking-wider">
                Active Store Brands
              </div>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-white">
                {openJobs}
              </div>
              <div className="text-xs sm:text-sm font-medium text-slate-400 mt-1 uppercase tracking-wider">
                Open Commercial Requests
              </div>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-emerald-400">
                {totalProviders}
              </div>
              <div className="text-xs sm:text-sm font-medium text-slate-400 mt-1 uppercase tracking-wider">
                Verified Service Contractors
              </div>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-white">
                8
              </div>
              <div className="text-xs sm:text-sm font-medium text-slate-400 mt-1 uppercase tracking-wider">
                Commercial Trade Categories
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dual-Path Value Proposition */}
      <section className="py-16 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Designed for Commercial Operations
          </h2>
          <p className="mt-3 text-slate-600 text-base">
            Whether managing 5 retail store branches or running a commercial mechanical fleet,
            TradeBridge delivers transparency and velocity.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
          {/* Path 1: Store & Business Owners */}
          <div
            id="for-stores"
            className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 mb-6">
                <Building2 className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900">
                For Retail & Store Owners
              </h3>
              <p className="mt-2 text-slate-600 text-sm leading-relaxed">
                Skip calling around when equipment breaks down. Post an emergency or scheduled work
                order with commercial access notes and compare quotes side-by-side.
              </p>

              <ul className="mt-6 space-y-3.5 text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Emergency Dispatch (&lt; 4 Hours):</strong> Direct alert to 24/7 on-call
                    technicians for water leaks, refrigeration failures, and power outages.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Side-by-Side Quote Comparison:</strong> Inspect labor rates, parts
                    estimates, ETA, and warranty coverage before booking.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Multi-Location Management:</strong> Manage all store branches with
                    specific loading dock, alarm code, and manager access instructions.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Commercial Tax Invoices:</strong> Itemized invoices ready for accounts
                    payable and tax deductions.
                  </span>
                </li>
              </ul>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100">
              <Link
                href="/register?role=customer"
                className="w-full inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold py-3 px-4 rounded-xl text-sm transition-all"
              >
                <span>Register Store Account</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Path 2: Commercial Service Businesses */}
          <div
            id="for-contractors"
            className="bg-slate-900 text-white rounded-2xl p-8 border border-slate-800 shadow-md flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-6">
                <Wrench className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-white">
                For Service Business Owners
              </h3>
              <p className="mt-2 text-slate-300 text-sm leading-relaxed">
                Gain predictable commercial service revenue. Access verified work orders from local
                retailers, dispatch technicians, and track real-time customer demand.
              </p>

              <ul className="mt-6 space-y-3.5 text-sm text-slate-300">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Live Customer Demand Intelligence:</strong> Real-time count of active
                    retail customers seeking your exact trade specialties in your radius.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Direct Leads Matching:</strong> Filter work orders matching your trades
                    with commercial access instructions and equipment photos.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>One-Click Commercial Invoicing:</strong> Auto-generate itemized tax
                    invoices from quotes upon job completion.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Transparent Commercial Terms:</strong> Zero hidden lead fees; keep your
                    crew booked with steady facilities accounts.
                  </span>
                </li>
              </ul>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-800">
              <Link
                href="/register?role=admin"
                className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3 px-4 rounded-xl text-sm transition-all"
              >
                <span>Register Commercial Contractor</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Trade Categories Grid */}
      <section id="trades" className="py-16 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">
              Full Spectrum Coverage
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
              8 Verified Commercial Trade Categories
            </h2>
            <p className="mt-2 text-slate-600 text-sm">
              All commercial providers are verified for trade licensing, safety compliance, and general
              liability insurance.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TRADE_CATEGORIES.map((cat) => {
              const details = TRADE_DETAILS[cat];
              return (
                <div
                  key={cat}
                  className="bg-slate-50 rounded-xl p-5 border border-slate-200/90 hover:border-emerald-500/40 hover:bg-emerald-50/20 transition-all flex flex-col justify-between"
                >
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">{cat}</h3>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                      {details.description}
                    </p>
                    <div className="mt-3">
                      <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                        Common Work:
                      </span>
                      <ul className="text-xs text-slate-700 space-y-1">
                        {details.commonIssues.slice(0, 3).map((issue, i) => (
                          <li key={i} className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                            <span>{issue}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-200/60 flex items-center justify-between text-xs">
                    <span className="text-slate-500">Avg Commercial Rate:</span>
                    <span className="font-bold text-slate-900">
                      ${details.avgHourlyRate}/hr
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-slate-900 text-slate-400 py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-white tracking-tight">TradeBridge Commercial</span>
              <p className="text-xs text-slate-400">Production B2B Services Marketplace</p>
            </div>
          </div>

          <div className="flex items-center gap-6 text-sm">
            <Link href="/login" className="hover:text-white transition-colors">
              Log In
            </Link>
            <Link href="/register?role=customer" className="hover:text-white transition-colors">
              Store Sign Up
            </Link>
            <Link href="/register?role=admin" className="hover:text-white transition-colors">
              Contractor Sign Up
            </Link>
          </div>

          <div className="text-xs text-slate-400">
            © 2026 TradeBridge Commercial Inc. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
