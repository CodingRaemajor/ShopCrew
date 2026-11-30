"use client";

import { useState, useEffect } from "react";
import {
  Users,
  Store,
  MapPin,
  Briefcase,
  DollarSign,
  Phone,
  Mail,
  Loader2,
  Building2,
} from "lucide-react";

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCustomers() {
      try {
        const res = await fetch("/api/admin/customers");
        if (res.ok) {
          const data = await res.json();
          setCustomers(data.customers || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchCustomers();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
      </div>
    );
  }

  const totalClients = customers.length;
  const totalLTV = customers.reduce((sum, c) => sum + c.lifetimeValue, 0);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Commercial Customers Directory
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Retail stores, restaurant chains, and commercial business customers in your regional market.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-right">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Direct Customer Spend
            </span>
            <span className="text-base font-extrabold text-emerald-400">
              ${totalLTV.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>

      {/* Customers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {customers.map((cust) => (
          <div
            key={cust.id}
            className="bg-slate-900 rounded-2xl border border-slate-800 p-6 space-y-4 hover:border-slate-700 transition-all shadow-md flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-white text-base">
                    {cust.companyName}
                  </h3>
                  <span className="text-xs text-emerald-400 font-semibold block">
                    {cust.storeType}
                  </span>
                </div>

                <span className="text-xs font-mono font-bold text-white bg-slate-800 px-2.5 py-1 rounded-lg">
                  {cust.locationsCount} {cust.locationsCount === 1 ? "Location" : "Locations"}
                </span>
              </div>

              <div className="text-xs text-slate-400 space-y-1">
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span>{cust.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span>Facility Contact: <strong className="text-slate-300">{cust.name}</strong></span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span>{cust.phone || "(555) 234-5678"}</span>
                </div>
              </div>

              {cust.latestJob && (
                <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/80 text-xs">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block mb-0.5">
                    Recent Work Order Request:
                  </span>
                  <div className="font-medium text-slate-200">{cust.latestJob.title}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Category: {cust.latestJob.tradeCategory} • Status: {cust.latestJob.status}
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-xs">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">
                  Work Orders Won
                </span>
                <span className="font-bold text-white text-sm">
                  {cust.jobsWithYourCompany} of {cust.totalJobsRequested} requested
                </span>
              </div>

              <div className="text-right">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">
                  Lifetime Value
                </span>
                <span className="font-extrabold text-emerald-400 text-sm">
                  ${cust.lifetimeValue.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
