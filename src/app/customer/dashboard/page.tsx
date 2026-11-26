import Link from "next/link";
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
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function CustomerDashboardPage() {
  const user = await getCurrentUser();
  if (!user) return null;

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
    <div className="space-y-8">
      {/* Welcome Banner & Action CTAs */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800 mb-1">
            <Store className="w-4 h-4 text-emerald-600" />
            <span>{user.storeProfile?.companyName || "Commercial Store Dashboard"}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Facilities Overview
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Managing {locationsCount} store {locationsCount === 1 ? "branch" : "branches"} in{" "}
            {user.storeProfile?.city || "Metro Area"}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/customer/jobs/new?urgency=EMERGENCY"
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-semibold text-sm px-4 py-2.5 rounded-xl transition-all shadow-sm"
          >
            <AlertTriangle className="w-4 h-4" />
            <span>Emergency Request (&lt;4h)</span>
          </Link>

          <Link
            href="/customer/jobs/new"
            className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm px-4 py-2.5 rounded-xl transition-all shadow-sm"
          >
            <PlusCircle className="w-4 h-4 text-emerald-400" />
            <span>Post a New Job</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider">Open Requests</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {openJobs.length}
          </div>
          <p className="text-xs text-slate-500 mt-1">Awaiting initial quotes</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider">Quotes Received</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {quotedJobs.length}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {totalQuotesReceived} total contractor bids
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider">Active & Scheduled</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {activeJobs.length}
          </div>
          <p className="text-xs text-slate-500 mt-1">Technicians dispatched</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider">Completed Spend</span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            ${totalSpend.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Across {completedJobs.length} completed jobs
          </p>
        </div>
      </div>

      {/* Live Status Tracker for Recent Requests */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Live Status Tracker</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Recent service requests across your store locations
            </p>
          </div>
          <Link
            href="/customer/jobs"
            className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
          >
            <span>View All ({jobs.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {jobs.length === 0 ? (
          <div className="p-12 text-center">
            <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-slate-800">No work orders yet</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
              Need emergency repairs or scheduled maintenance? Create your first commercial service request.
            </p>
            <Link
              href="/customer/jobs/new"
              className="inline-flex items-center gap-2 bg-slate-900 text-white font-semibold text-xs px-4 py-2 rounded-xl"
            >
              <PlusCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span>Post Your First Job</span>
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {jobs.slice(0, 5).map((job) => {
              const statusColors: Record<string, string> = {
                OPEN: "bg-blue-50 text-blue-700 border-blue-200",
                QUOTED: "bg-amber-50 text-amber-700 border-amber-200",
                SCHEDULED: "bg-purple-50 text-purple-700 border-purple-200",
                IN_PROGRESS: "bg-emerald-50 text-emerald-700 border-emerald-200",
                COMPLETED: "bg-slate-100 text-slate-700 border-slate-200",
                CANCELLED: "bg-red-50 text-red-700 border-red-200",
              };

              const urgencyBadge: Record<string, string> = {
                EMERGENCY: "bg-red-100 text-red-800 font-bold",
                URGENT: "bg-amber-100 text-amber-800 font-semibold",
                STANDARD: "bg-slate-100 text-slate-700",
              };

              return (
                <div
                  key={job.id}
                  className="p-5 hover:bg-slate-50/70 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full font-bold border ${
                          statusColors[job.status] || "bg-slate-100"
                        }`}
                      >
                        {job.status.replace("_", " ")}
                      </span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full ${
                          urgencyBadge[job.urgency] || "bg-slate-100"
                        }`}
                      >
                        {job.urgency}
                      </span>
                      <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                        {job.tradeCategory}
                      </span>
                    </div>

                    <Link
                      href={`/customer/jobs/${job.id}`}
                      className="font-bold text-slate-900 hover:text-emerald-700 text-sm block"
                    >
                      {job.title}
                    </Link>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span>📍 {job.storeLocation?.name || "Main Store Location"}</span>
                      <span>•</span>
                      <span>
                        Posted{" "}
                        {new Date(job.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                      {job.quotes.length > 0 && (
                        <>
                          <span>•</span>
                          <span className="font-semibold text-emerald-700">
                            {job.quotes.length} {job.quotes.length === 1 ? "quote" : "quotes"} available
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <Link
                      href={`/customer/jobs/${job.id}`}
                      className="px-3.5 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors flex items-center gap-1.5"
                    >
                      <span>
                        {job.status === "QUOTED"
                          ? "Compare Quotes"
                          : job.status === "COMPLETED"
                          ? "View Invoice"
                          : "Job Details"}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
