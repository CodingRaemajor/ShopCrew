import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Briefcase,
  PlusCircle,
  Filter,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Receipt,
  ShieldCheck,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function CustomerJobsPage({
  searchParams,
}: {
  searchParams: { status?: string };
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/api/auth/logout");
  }

  const currentStatus = searchParams.status?.toUpperCase() || "ALL";

  const where: any = { customerId: user.id };
  if (currentStatus !== "ALL") {
    where.status = currentStatus;
  }

  const jobs = await prisma.job.findMany({
    where,
    include: {
      storeLocation: true,
      quotes: {
        include: { provider: true },
      },
      invoice: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const statuses = [
    { id: "ALL", label: "All Requests" },
    { id: "OPEN", label: "Open" },
    { id: "QUOTED", label: "Quoted" },
    { id: "SCHEDULED", label: "Scheduled" },
    { id: "IN_PROGRESS", label: "In Progress" },
    { id: "COMPLETED", label: "Completed" },
    { id: "CANCELLED", label: "Cancelled" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Commercial Work Orders
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Track, review quotes, and manage service requests across all your store locations.
          </p>
        </div>

        <Link
          href="/customer/jobs/new"
          className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm px-4 py-2.5 rounded-xl transition-all shadow-sm"
        >
          <PlusCircle className="w-4 h-4 text-emerald-400" />
          <span>Post a Job</span>
        </Link>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
        {statuses.map((s) => {
          const isActive = currentStatus === s.id;
          return (
            <Link
              key={s.id}
              href={s.id === "ALL" ? "/customer/jobs" : `/customer/jobs?status=${s.id}`}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                isActive
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200"
              }`}
            >
              {s.label}
            </Link>
          );
        })}
      </div>

      {/* Jobs List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {jobs.length === 0 ? (
          <div className="p-12 text-center">
            <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-slate-800">
              No jobs matching &ldquo;{currentStatus}&rdquo;
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
              Try switching your filter or create a new commercial service request.
            </p>
            <Link
              href="/customer/jobs/new"
              className="inline-flex items-center gap-2 bg-slate-900 text-white font-semibold text-xs px-4 py-2 rounded-xl"
            >
              <PlusCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span>Post a New Job</span>
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {jobs.map((job) => {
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
                  className="p-5 sm:p-6 hover:bg-slate-50/70 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-2 flex-1">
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
                      <span className="text-xs font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                        {job.tradeCategory}
                      </span>
                    </div>

                    <Link
                      href={`/customer/jobs/${job.id}`}
                      className="font-bold text-slate-900 hover:text-emerald-700 text-base block"
                    >
                      {job.title}
                    </Link>

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {job.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 pt-1">
                      <span>📍 {job.storeLocation?.name || "Main Branch"}</span>
                      <span>•</span>
                      <span>
                        Posted{" "}
                        {new Date(job.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>

                      {job.quotes.length > 0 && (
                        <>
                          <span>•</span>
                          <span className="font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/80 inline-flex items-center gap-1">
                            {job.quotes.some((q) => q.provider?.isVerified) && (
                              <ShieldCheck className="w-3 h-3 text-emerald-600" />
                            )}
                            <span>
                              {job.quotes.length} {job.quotes.length === 1 ? "quote" : "quotes"} received
                            </span>
                          </span>
                        </>
                      )}

                      {job.invoice && (
                        <>
                          <span>•</span>
                          <span className="font-semibold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">
                            Invoice #{job.invoice.invoiceNumber} (${job.invoice.totalAmount.toFixed(2)})
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
                    <Link
                      href={`/customer/jobs/${job.id}`}
                      className="w-full md:w-auto text-center px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-all flex items-center justify-center gap-1.5 shadow-2xs"
                    >
                      <span>
                        {job.status === "QUOTED"
                          ? "Compare Quotes"
                          : job.status === "COMPLETED"
                          ? "View Invoice & Review"
                          : "Manage Job"}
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
