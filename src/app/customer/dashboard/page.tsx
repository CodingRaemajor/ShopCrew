import Link from "next/link";
import { redirect } from "next/navigation";
import {
  PlusCircle,
  Briefcase,
  AlertTriangle,
  Clock,
  CheckCircle,
  DollarSign,
  ArrowRight,
  ShieldAlert,
  Building2,
  FileText,
  Store,
  MapPin,
  Flame,
  CheckCircle2,
  Receipt,
  ChevronRight,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function CustomerDashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/api/auth/logout");
  }

  // Fetch customer's jobs, quotes, and completed invoices
  const jobs = await prisma.job.findMany({
    where: { customerId: user.id },
    include: {
      storeLocation: true,
      quotes: {
        include: { provider: true },
      },
      invoice: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const openJobs = jobs.filter((j) => j.status === "OPEN");
  const quotedJobs = jobs.filter((j) => j.status === "QUOTED");
  const activeJobs = jobs.filter((j) => ["SCHEDULED", "IN_PROGRESS"].includes(j.status));
  const completedJobs = jobs.filter((j) => j.status === "COMPLETED");

  const totalQuotesReceived = jobs.reduce((sum, j) => sum + j.quotes.length, 0);

  // Total completed spend from invoices
  const paidInvoices = await prisma.invoice.findMany({
    where: {
      customerId: user.id,
      status: "PAID",
    },
  });
  const totalSpend = paidInvoices.reduce((sum, inv) => sum + inv.totalAmount, 0);

  const locationsCount = user.storeProfile?.locations?.length || 1;

  return (
    <div className="space-y-8 font-sans">
      {/* Facilities Operations Banner */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/90 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800 mb-1.5">
            <Store className="w-4 h-4 text-emerald-600" />
            <span>{user.storeProfile?.companyName || "Commercial Store Dashboard"}</span>
            <span className="text-slate-300">•</span>
            <span className="text-slate-500 font-normal">Facilities Division</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Store Facilities Overview
          </h1>
          <p className="text-sm text-slate-600 mt-1 flex items-center gap-2">
            <span>Managing {locationsCount} retail {locationsCount === 1 ? "branch" : "branches"} in {user.storeProfile?.city || "Metro Area"}.</span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[11px] border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              All Systems Operational
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/customer/providers"
            className="flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs px-4 py-2.5 rounded-xl transition-all border border-slate-300 shadow-xs hover:shadow"
          >
            <Store className="w-4 h-4 text-emerald-600" />
            <span>Contractors Directory</span>
          </Link>

          <Link
            href="/customer/jobs/new?urgency=EMERGENCY"
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-xs hover:shadow"
          >
            <AlertTriangle className="w-4 h-4 animate-pulse" />
            <span>Emergency Dispatch (&lt;2h)</span>
          </Link>

          <Link
            href="/customer/jobs/new"
            className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-xs hover:shadow"
          >
            <PlusCircle className="w-4 h-4 text-emerald-400" />
            <span>New Work Order</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider">Open Requests</span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 font-mono">
            {openJobs.length}
          </div>
          <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
            <span>Awaiting contractor quotes</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider">Bids to Review</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 font-mono">
            {quotedJobs.length}
          </div>
          <div className="text-xs text-amber-700 font-semibold mt-1">
            {totalQuotesReceived} total bids across requests
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider">Active Dispatches</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
              <CheckCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-emerald-600 font-mono">
            {activeJobs.length}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Technicians scheduled or on-site
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider">Completed Spend</span>
            <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center font-bold">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 font-mono">
            ${totalSpend.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {completedJobs.length} completed work orders
          </div>
        </div>
      </div>

      {/* Equipment Preventive Health Banner */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-800 shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-slate-900 text-sm">
                Equipment Registry & Preventive Health
              </span>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                Active Tracking
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Monitor rooftop HVAC units, walk-in coolers, and grease interceptors to prevent costly emergency breakdowns.
            </p>
          </div>
        </div>

        <Link
          href="/customer/facilities"
          className="shrink-0 flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all"
        >
          <span>View Facility Assets</span>
          <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
        </Link>
      </div>

      {/* Quick Launch Emergency Presets */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 rounded-2xl p-6 text-white border border-slate-800 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
              <Flame className="w-4 h-4 text-amber-400" />
              <span>Priority Commercial Dispatch Presets</span>
            </div>
            <h3 className="text-base font-bold text-white mt-1">
              Common Retail Facility Emergencies
            </h3>
          </div>
          <span className="text-xs text-slate-400">Direct alert to 24/7 on-call technicians</span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Link
            href="/customer/jobs/new?urgency=EMERGENCY&trade=HVAC+%26+Refrigeration&title=Refrigeration+Walk-in+Cooler+Outage"
            className="p-3.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 transition-all text-left flex items-start justify-between group"
          >
            <div>
              <div className="text-xs font-bold text-white group-hover:text-emerald-400 transition-colors">
                Walk-In Cooler Outage
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">Refrigeration &lt; 2h SLA</div>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
          </Link>

          <Link
            href="/customer/jobs/new?urgency=EMERGENCY&trade=Plumbing&title=Commercial+Water+Main+or+Restroom+Overflow"
            className="p-3.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 transition-all text-left flex items-start justify-between group"
          >
            <div>
              <div className="text-xs font-bold text-white group-hover:text-emerald-400 transition-colors">
                Plumbing / Restroom Overflow
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">Water shutoff & drain rooter</div>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
          </Link>

          <Link
            href="/customer/jobs/new?urgency=EMERGENCY&trade=Electrical&title=Commercial+Panel+Trip+or+Power+Loss"
            className="p-3.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 transition-all text-left flex items-start justify-between group"
          >
            <div>
              <div className="text-xs font-bold text-white group-hover:text-emerald-400 transition-colors">
                Electrical Circuit Failure
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">3-Phase & breaker repair</div>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
          </Link>

          <Link
            href="/customer/jobs/new?urgency=URGENT&trade=Doors+%26+Security+Hardware&title=Front+Store+Entrance+or+Gate+Malfunction"
            className="p-3.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 transition-all text-left flex items-start justify-between group"
          >
            <div>
              <div className="text-xs font-bold text-white group-hover:text-emerald-400 transition-colors">
                Roll-up Gate / Front Door
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">Security lock & operator</div>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
          </Link>
        </div>
      </div>

      {/* Active Work Orders Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">
              Active Facility Work Orders
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Live status, quotes received, and dispatch tracking across your stores.
            </p>
          </div>

          <Link
            href="/customer/jobs"
            className="text-xs font-bold text-slate-700 hover:text-slate-900 flex items-center gap-1"
          >
            <span>View All ({jobs.length})</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {jobs.length === 0 ? (
          <div className="p-12 text-center">
            <Briefcase className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-slate-800">No work orders posted yet</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Post your first commercial work order to receive side-by-side contractor quotes.
            </p>
            <Link
              href="/customer/jobs/new"
              className="mt-4 inline-flex items-center gap-2 bg-slate-900 text-white font-bold text-xs px-4 py-2 rounded-xl"
            >
              <PlusCircle className="w-4 h-4 text-emerald-400" />
              <span>Post Work Order</span>
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 text-slate-600 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Work Order</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Trade</th>
                  <th className="py-3 px-4">Urgency</th>
                  <th className="py-3 px-4">Status & Bids</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {jobs.slice(0, 8).map((job) => {
                  const quotesCount = job.quotes.length;
                  const acceptedQuote = job.quotes.find((q: any) => q.status === "ACCEPTED");

                  return (
                    <tr key={job.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-4 px-4 font-medium text-slate-900">
                        <Link
                          href={`/customer/jobs/${job.id}`}
                          className="font-bold hover:text-emerald-700 block text-sm"
                        >
                          {job.title}
                        </Link>
                        <span className="font-mono text-[11px] text-slate-400">
                          #{job.id.substring(0, 8)}
                        </span>
                      </td>

                      <td className="py-4 px-4 text-slate-600">
                        <div className="font-semibold text-slate-800">
                          {job.storeLocation?.name || "Flagship Store"}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {job.storeLocation?.city || "Metro City"}
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 text-slate-800 text-[11px] font-semibold border border-slate-200/80">
                          {job.tradeCategory}
                        </span>
                      </td>

                      <td className="py-4 px-4">
                        {job.urgency === "EMERGENCY" ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 text-[11px] font-bold border border-red-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
                            Emergency (&lt;2h)
                          </span>
                        ) : job.urgency === "URGENT" ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[11px] font-bold border border-amber-200">
                            Urgent (&lt;24h)
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-medium">
                            Standard
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-4">
                        {job.status === "OPEN" ? (
                          <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-blue-500" />
                            <span className="font-semibold text-slate-700">Open for bids</span>
                            <span className="text-[10px] text-slate-400">({quotesCount} bids)</span>
                          </div>
                        ) : job.status === "QUOTED" ? (
                          <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-amber-500" />
                            <span className="font-bold text-amber-700">{quotesCount} Bids Ready</span>
                          </div>
                        ) : job.status === "SCHEDULED" ? (
                          <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            <span className="font-semibold text-emerald-700">
                              Dispatched: {acceptedQuote?.provider.companyName || "Contractor"}
                            </span>
                          </div>
                        ) : job.status === "COMPLETED" ? (
                          <div className="flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span className="font-semibold text-slate-700">Completed</span>
                          </div>
                        ) : (
                          <span className="text-slate-500">{job.status}</span>
                        )}
                      </td>

                      <td className="py-4 px-4 text-right">
                        <Link
                          href={`/customer/jobs/${job.id}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-slate-800 transition-colors"
                        >
                          <span>Manage</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
