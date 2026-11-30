import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Receipt,
  Download,
  Building2,
  CheckCircle2,
  Clock,
  ArrowRight,
  Printer,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function CustomerInvoicesPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/api/auth/logout");
  }

  const invoices = await prisma.invoice.findMany({
    where: { customerId: user.id },
    include: {
      job: {
        include: { storeLocation: true },
      },
      provider: true,
    },
    orderBy: { issuedAt: "desc" },
  });

  const totalPaid = invoices
    .filter((i) => i.status === "PAID")
    .reduce((sum, i) => sum + i.totalAmount, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Commercial Tax Invoices
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Official itemized invoices and tax receipts for completed facility work orders.
          </p>
        </div>

        <div className="bg-white px-4 py-2.5 rounded-xl border border-slate-200 shadow-2xs text-right">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
            Total Paid Spend
          </span>
          <span className="text-lg font-extrabold text-slate-900">
            ${totalPaid.toFixed(2)}
          </span>
        </div>
      </div>

      {invoices.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-xs">
          <Receipt className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-800">No Invoices Yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
            Commercial tax invoices will be issued automatically when contractors complete work orders.
          </p>
          <Link
            href="/customer/jobs"
            className="inline-flex items-center gap-2 bg-slate-900 text-white font-semibold text-xs px-4 py-2 rounded-xl"
          >
            <span>View Active Jobs</span>
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="divide-y divide-slate-100">
            {invoices.map((inv) => {
              return (
                <div
                  key={inv.id}
                  className="p-5 sm:p-6 hover:bg-slate-50/70 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-900 bg-slate-100 px-2.5 py-0.5 rounded">
                        #{inv.invoiceNumber}
                      </span>
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          inv.status === "PAID"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {inv.status}
                      </span>
                      <span className="text-xs text-slate-500">
                        Issued{" "}
                        {new Date(inv.issuedAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                    </div>

                    <h3 className="font-bold text-slate-900 text-sm">
                      {inv.job.title}
                    </h3>

                    <div className="text-xs text-slate-500 flex flex-wrap items-center gap-3">
                      <span>Provider: <strong>{inv.provider.companyName}</strong></span>
                      <span>•</span>
                      <span>Branch: {inv.job.storeLocation?.name || "Main Location"}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100 justify-between md:justify-end">
                    <div className="text-right">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">
                        Amount Due
                      </span>
                      <span className="text-lg font-extrabold text-slate-900">
                        ${inv.totalAmount.toFixed(2)}
                      </span>
                    </div>

                    <Link
                      href={`/customer/invoices/${inv.id}`}
                      className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs py-2 px-3.5 rounded-xl transition-all shadow-2xs"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>View & Print</span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
