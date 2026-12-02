"use client";

import { useState, useEffect } from "react";
import { JobActions } from "@/components/JobActions";
import Link from "next/link";
import {
  TrendingUp,
  Users,
  AlertTriangle,
  Inbox,
  DollarSign,
  ArrowRight,
  ShieldAlert,
  Wrench,
  CheckCircle2,
  Sparkles,
  BarChart3,
  Loader2,
  ExternalLink,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

export default function AdminDashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDemand() {
      try {
        const res = await fetch("/api/admin/demand");
        if (!res.ok) throw new Error("Failed to load demand intelligence.");
        const json = await res.json();
        setData(json);
      } catch (err: any) {
        setError(err.message || "Failed to load data.");
      } finally {
        setLoading(false);
      }
    }
    loadDemand();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-400 mb-3" />
        <p className="text-sm font-semibold text-slate-400">
          Aggregating customer demand & market intelligence...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 bg-red-950/30 border border-red-800 rounded-2xl text-center max-w-lg mx-auto">
        <AlertTriangle className="w-8 h-8 text-red-400 mx-auto mb-2" />
        <h2 className="text-base font-bold text-red-200">Intelligence Feed Error</h2>
        <p className="text-xs text-red-400 mt-1">{error || "Failed to load metrics."}</p>
      </div>
    );
  }

  const { primaryMetrics, conversionFunnel, allTradesBreakdown, trendData, providerTrades, contractor } =
    data;

  return (
    <div className="space-y-8">
      <JobActions actions={data.actions} />
      {/* Verification Status Alert Banner */}
      {contractor && !contractor.isVerified && (
        <div className="p-4 sm:p-5 rounded-2xl bg-amber-950/40 border border-amber-500/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/40 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-white">Unverified Contractor Profile</span>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-900/60 text-amber-300 border border-amber-600/60 px-2 py-0.5 rounded-full">
                  Small / Independent
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                You can quote and complete jobs immediately. Upload your state trade license, master certificate, or COI to earn the Verified Contractor trust badge.
              </p>
            </div>
          </div>

          <Link
            href="/admin/services"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all shrink-0"
          >
            <span>Upload Document & Get Verified →</span>
          </Link>
        </div>
      )}

      {contractor && contractor.isVerified && (
        <div className="p-3.5 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-white">Verified Contractor Active</span>
              <span className="text-slate-400 text-[11px] ml-2">
                Credential: <strong className="text-emerald-400">{contractor.documentType || "Trade License / COI"}</strong>
              </span>
            </div>
          </div>

          <Link
            href="/admin/services"
            className="text-emerald-400 hover:text-emerald-300 font-semibold text-xs flex items-center gap-1"
          >
            <span>Manage Credentials</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400 mb-1">
            <TrendingUp className="w-4 h-4" />
            <span>Market Demand & Customer Intelligence Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Commercial Opportunity Dashboard
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Real-time store facility demand across your registered commercial trade specialties:{" "}
            <span className="text-emerald-400 font-semibold">{providerTrades.join(", ")}</span>.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/leads"
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm px-4 py-2.5 rounded-xl transition-all shadow-md"
          >
            <Inbox className="w-4 h-4" />
            <span>Browse {primaryMetrics.openJobsMatchingCount} Open Leads</span>
          </Link>
        </div>
      </div>

      {/* PRIMARY METRIC HIGHLIGHT: How many customers currently need this business's services */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/40 rounded-2xl border-2 border-emerald-500/30 p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400 mb-3">
            <Sparkles className="w-4 h-4" />
            <span>Primary Market Demand Metric</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
            <div className="lg:col-span-2 space-y-2">
              <div className="flex items-baseline gap-3">
                <span className="text-5xl sm:text-6xl font-black text-white tracking-tight">
                  {primaryMetrics.activeCustomersSeekingMyTradesCount}
                </span>
                <span className="text-lg sm:text-xl font-bold text-emerald-300">
                  Store Owners Need Your Services Right Now
                </span>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
                There are currently{" "}
                <strong className="text-white">
                  {primaryMetrics.openJobsMatchingCount} open commercial requests
                </strong>{" "}
                from {primaryMetrics.activeCustomersSeekingMyTradesCount} distinct retail and
                facility managers seeking your registered trade capabilities in your local service area.
              </p>
            </div>

            {/* Emergency Demand Counter */}
            <div className="bg-slate-950/80 rounded-xl p-5 border border-red-500/30 text-center">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-red-400 mb-1">
                <AlertTriangle className="w-4 h-4" />
                <span>Immediate Emergency Demand</span>
              </div>
              <div className="text-4xl font-extrabold text-red-400 mt-1">
                {primaryMetrics.immediateEmergencyDemandCount}
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                High-priority &lt; 4h requests awaiting dispatch
              </p>
            </div>
          </div>

          {/* Breakdown per offered trade */}
          <div className="mt-6 pt-6 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {primaryMetrics.tradeSpecificBreakdown.map((tb: any) => (
              <div
                key={tb.tradeCategory}
                className="bg-slate-800/60 rounded-xl p-3.5 border border-slate-700/60 flex items-center justify-between"
              >
                <div>
                  <span className="font-bold text-white text-xs block">
                    {tb.tradeCategory}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {tb.distinctCustomersCount} store customers
                  </span>
                </div>
                <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/20">
                  {tb.openJobsCount} Open {tb.openJobsCount === 1 ? "Job" : "Jobs"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Conversion Funnel Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-slate-900 rounded-2xl p-5 border border-slate-800">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
            Matching Leads Available
          </span>
          <div className="text-3xl font-extrabold text-white">
            {conversionFunnel.matchingLeads}
          </div>
          <span className="text-xs text-slate-500 mt-1 block">In your service radius</span>
        </div>

        <div className="bg-slate-900 rounded-2xl p-5 border border-slate-800">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
            Quotes Submitted
          </span>
          <div className="text-3xl font-extrabold text-white">
            {conversionFunnel.quotesSent}
          </div>
          <span className="text-xs text-slate-500 mt-1 block">Active & historical bids</span>
        </div>

        <div className="bg-slate-900 rounded-2xl p-5 border border-slate-800">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
            Jobs Awarded & Won
          </span>
          <div className="text-3xl font-extrabold text-emerald-400">
            {conversionFunnel.jobsWon}
          </div>
          <span className="text-xs text-emerald-400/80 mt-1 block font-medium">
            {conversionFunnel.winRate}% quote win rate
          </span>
        </div>

        <div className="bg-slate-900 rounded-2xl p-5 border border-slate-800">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
            Completed Revenue
          </span>
          <div className="text-3xl font-extrabold text-white">
            ${conversionFunnel.completedRevenue.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </div>
          <span className="text-xs text-slate-500 mt-1 block">Via commercial invoicing</span>
        </div>
      </div>

      {/* Recharts: 30-Day Customer Demand Trend */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 sm:p-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-emerald-400" />
              <span>30-Day Customer Request Volume Trend</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Daily customer work orders across all categories vs. your offered trades
            </p>
          </div>
        </div>

        <div className="h-72 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorMyTrades" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorEmerg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={11} tickLine={false} allowDecimals={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0f172a",
                  borderColor: "#334155",
                  borderRadius: "0.75rem",
                  color: "#fff",
                  fontSize: "12px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "10px" }} />
              <Area
                type="monotone"
                dataKey="totalRequests"
                name="All Commercial Requests"
                stroke="#3b82f6"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorTotal)"
              />
              <Area
                type="monotone"
                dataKey="myTradesRequests"
                name="Your Trades Demand"
                stroke="#10b981"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorMyTrades)"
              />
              <Area
                type="monotone"
                dataKey="emergencyRequests"
                name="Emergency Requests"
                stroke="#ef4444"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorEmerg)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Complete Trade Demand Breakdown Table */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-md">
        <div className="p-6 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-white">
              Platform-Wide Trade Demand Breakdown
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Compare customer volume across all 8 commercial trade categories to identify service expansion opportunities.
            </p>
          </div>

          <Link
            href="/admin/services"
            className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 shrink-0"
          >
            <span>Manage Offered Trades</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider bg-slate-950/60">
                <th className="py-3.5 px-6">Trade Category</th>
                <th className="py-3.5 px-4 text-center">Customers Seeking</th>
                <th className="py-3.5 px-4 text-center">Open Jobs</th>
                <th className="py-3.5 px-4 text-right">Avg Commercial Budget</th>
                <th className="py-3.5 px-6 text-center">Your Offering Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {allTradesBreakdown.map((row: any) => {
                return (
                  <tr
                    key={row.tradeCategory}
                    className={`hover:bg-slate-800/40 transition-colors ${
                      row.isOffered ? "bg-emerald-950/10" : ""
                    }`}
                  >
                    <td className="py-3.5 px-6 font-bold text-white flex items-center gap-2">
                      <span>{row.tradeCategory}</span>
                      {row.isOffered && (
                        <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-bold border border-emerald-500/30">
                          Active
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-center font-bold text-white">
                      {row.distinctCustomersCount} store {row.distinctCustomersCount === 1 ? "owner" : "owners"}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <span className="font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                        {row.openJobsCount} open
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-200">
                      ${row.averageBudget.toLocaleString()}
                    </td>

                    <td className="py-3.5 px-6 text-center">
                      {row.isOffered ? (
                        <span className="text-emerald-400 font-semibold inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Offered</span>
                        </span>
                      ) : (
                        <Link
                          href="/admin/services"
                          className="text-xs text-slate-400 hover:text-emerald-400 underline underline-offset-2"
                        >
                          + Enable Service
                        </Link>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
