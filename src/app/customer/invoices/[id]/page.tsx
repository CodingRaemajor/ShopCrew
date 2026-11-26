"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  Printer,
  Building2,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  Loader2,
  ShieldCheck,
} from "lucide-react";

export default function InvoiceDetailPage() {
  const params = useParams();
  const invoiceId = params.id as string;

  const [invoice, setInvoice] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadInvoice() {
      try {
        const res = await fetch(`/api/invoices/${invoiceId}`);
        if (!res.ok) throw new Error("Invoice not found.");
        const data = await res.json();
        setInvoice(data.invoice);
      } catch (err: any) {
        setError(err.message || "Failed to load invoice.");
      } finally {
        setLoading(false);
      }
    }
    loadInvoice();
  }, [invoiceId]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600 mb-3" />
        <p className="text-sm font-semibold text-slate-600">Generating invoice document...</p>
      </div>
    );
  }

  if (error || !invoice) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center max-w-md mx-auto">
        <AlertTriangle className="w-8 h-8 text-red-600 mx-auto mb-2" />
        <h2 className="text-base font-bold text-red-900">Invoice Error</h2>
        <p className="text-xs text-red-700 mt-1 mb-4">{error || "Could not retrieve invoice."}</p>
        <Link
          href="/customer/invoices"
          className="inline-block bg-slate-900 text-white text-xs font-semibold px-4 py-2 rounded-lg"
        >
          Back to Invoices
        </Link>
      </div>
    );
  }

  const lineItems: Array<{ description: string; amount: number; type: string }> = (() => {
    try {
      return JSON.parse(invoice.lineItemsJson);
    } catch {
      return [
        { description: "Commercial Labor", amount: invoice.laborTotal, type: "LABOR" },
        { description: "Parts & Materials", amount: invoice.partsTotal, type: "PARTS" },
      ];
    }
  })();

  const subtotal = invoice.laborTotal + invoice.partsTotal;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top action bar (hidden during print) */}
      <div className="flex items-center justify-between print:hidden">
        <Link
          href="/customer/invoices"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Invoices</span>
        </Link>

        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-sm transition-colors"
        >
          <Printer className="w-4 h-4" />
          <span>Print / Save as PDF</span>
        </button>
      </div>

      {/* Printable Invoice Container */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-8 sm:p-12 print:border-none print:shadow-none print:p-0">
        {/* Invoice Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 pb-8 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center text-white">
                <Building2 className="w-4 h-4" />
              </div>
              <span className="font-bold text-slate-900 text-lg">TradeBridge Commercial</span>
            </div>
            <p className="text-xs text-slate-500">Commercial Services Billing Gateway</p>
          </div>

          <div className="text-left sm:text-right">
            <span className="text-2xl font-black text-slate-900 block tracking-tight">
              COMMERCIAL INVOICE
            </span>
            <span className="font-mono text-sm font-bold text-slate-700 block mt-1">
              #{invoice.invoiceNumber}
            </span>
            <div className="mt-2 text-xs text-slate-500 space-y-0.5">
              <div>
                Issued Date:{" "}
                <strong className="text-slate-800">
                  {new Date(invoice.issuedAt).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </strong>
              </div>
              <div>
                Status:{" "}
                <span
                  className={`font-bold uppercase tracking-wider ${
                    invoice.status === "PAID" ? "text-emerald-700" : "text-amber-700"
                  }`}
                >
                  {invoice.status}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Billed From & Billed To */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 py-8 border-b border-slate-200 text-xs">
          <div>
            <span className="font-bold uppercase tracking-wider text-slate-400 block mb-2">
              Service Contractor (Vendor)
            </span>
            <div className="font-bold text-slate-900 text-sm">{invoice.provider.companyName}</div>
            <p className="text-slate-600 mt-1">
              License #: {invoice.provider.licenseNumber}
            </p>
            <p className="text-slate-600">
              Insurance: {invoice.provider.insuranceCarrier}
            </p>
            <p className="text-slate-600">
              {invoice.provider.city}, {invoice.provider.state} {invoice.provider.zipCode}
            </p>
          </div>

          <div>
            <span className="font-bold uppercase tracking-wider text-slate-400 block mb-2">
              Billed To (Commercial Client)
            </span>
            <div className="font-bold text-slate-900 text-sm">
              {invoice.customer.storeProfile?.companyName || invoice.customer.name}
            </div>
            <p className="text-slate-600 mt-1">
              Store Branch: <strong>{invoice.job.storeLocation?.name || "Main Location"}</strong>
            </p>
            <p className="text-slate-600">
              {invoice.job.storeLocation?.address || invoice.customer.storeProfile?.address},{" "}
              {invoice.job.storeLocation?.city || invoice.customer.storeProfile?.city},{" "}
              {invoice.job.storeLocation?.state || invoice.customer.storeProfile?.state}
            </p>
            <p className="text-slate-600">
              Tax ID: {invoice.customer.storeProfile?.taxId || "N/A"}
            </p>
          </div>
        </div>

        {/* Job Reference */}
        <div className="py-6 border-b border-slate-200">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
            Work Order Reference
          </span>
          <h2 className="text-base font-bold text-slate-900">{invoice.job.title}</h2>
          <p className="text-xs text-slate-600 mt-1">
            Category: <strong>{invoice.job.tradeCategory}</strong> • Work Order ID: {invoice.job.id}
          </p>
        </div>

        {/* Itemized Line Items Table */}
        <div className="py-6">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-300 text-slate-500 font-bold uppercase tracking-wider">
                <th className="py-3 pr-4">Description</th>
                <th className="py-3 px-4 w-28">Type</th>
                <th className="py-3 pl-4 text-right w-32">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {lineItems.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50">
                  <td className="py-3 pr-4 font-medium text-slate-800">
                    {item.description}
                  </td>
                  <td className="py-3 px-4 text-slate-500 uppercase tracking-wider font-semibold text-[10px]">
                    {item.type}
                  </td>
                  <td className="py-3 pl-4 text-right font-bold text-slate-900">
                    ${Number(item.amount).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Summary Totals */}
        <div className="pt-6 border-t border-slate-200 flex justify-end">
          <div className="w-full sm:w-72 space-y-2 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Labor Total:</span>
              <span className="font-semibold text-slate-900">
                ${invoice.laborTotal.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Parts & Materials:</span>
              <span className="font-semibold text-slate-900">
                ${invoice.partsTotal.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Subtotal:</span>
              <span className="font-semibold text-slate-900">
                ${subtotal.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>State & Municipal Tax ({(invoice.taxRate * 100).toFixed(1)}%):</span>
              <span className="font-semibold text-slate-900">
                ${invoice.taxAmount.toFixed(2)}
              </span>
            </div>

            <div className="pt-2 border-t border-slate-300 flex justify-between text-base font-extrabold text-slate-900">
              <span>Total Invoice:</span>
              <span className="text-emerald-700 font-black">
                ${invoice.totalAmount.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Footer Notes */}
        <div className="mt-12 pt-6 border-t border-slate-200 text-[11px] text-slate-400 text-center">
          TradeBridge Commercial Marketplace Services • Electronic Record • Retain for Corporate Tax & Accounting Audits
        </div>
      </div>
    </div>
  );
}
