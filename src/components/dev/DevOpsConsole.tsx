"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Database,
  ShieldCheck,
  Users2,
  RefreshCw,
  Loader2,
  CheckCircle2,
  Clock,
  ShieldAlert,
  ExternalLink,
  Store,
  Wrench,
  ArrowRight,
} from "lucide-react";

interface DevOpsCounts {
  users: number;
  stores: number;
  locations: number;
  equipment: number;
  providers: number;
  jobs: number;
  quotes: number;
  invoices: number;
  agreements: number;
  reviews: number;
}

interface DevUserItem {
  id: string;
  email: string;
  name: string;
  role: "CUSTOMER" | "ADMIN";
  storeProfile: {
    companyName: string;
    storeType: string;
    city: string;
    state: string;
  } | null;
  providerProfile: {
    id: string;
    companyName: string;
    isVerified: boolean;
    verificationStatus: string;
    city: string;
    state: string;
  } | null;
}

interface DevProviderItem {
  id: string;
  companyName: string;
  licenseNumber: string;
  insuranceCarrier: string;
  city: string;
  state: string;
  isVerified: boolean;
  verificationStatus: string;
  verificationDocUrl: string | null;
  verificationDocName: string | null;
  documentType: string | null;
  hasNoDocuments: boolean;
  user: {
    name: string;
    email: string;
  };
  trades: { tradeCategory: string }[];
  _count: {
    technicians: number;
    quotes: number;
  };
}

interface DevJobItem {
  id: string;
  title: string;
  tradeCategory: string;
  urgency: string;
  status: string;
  escrowStatus: string;
  escrowAmount: number | null;
  storeLocation: { name: string; city: string } | null;
  _count: { quotes: number };
}

interface DevOpsData {
  counts: DevOpsCounts;
  users: DevUserItem[];
  providers: DevProviderItem[];
  recentJobs: DevJobItem[];
}

export default function DevOpsConsole() {
  const [activeTab, setActiveTab] = useState<"db" | "verification" | "accounts">("db");
  const [data, setData] = useState<DevOpsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingProviderId, setUpdatingProviderId] = useState<string | null>(null);
  const [impersonatingUserId, setImpersonatingUserId] = useState<string | null>(null);

  const loadOpsData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/dev/ops");
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Failed to load platform ops data.");
      }
      setData(json as DevOpsData);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load platform ops data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOpsData();
  }, [loadOpsData]);

  const handleSetVerification = async (
    providerId: string,
    status: "VERIFIED" | "PENDING" | "UNVERIFIED"
  ) => {
    setUpdatingProviderId(providerId);
    setError("");
    try {
      const res = await fetch("/api/dev/ops", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "set_verification", providerId, status }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Failed to update verification status.");
      }
      await loadOpsData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Verification update failed.");
    } finally {
      setUpdatingProviderId(null);
    }
  };

  const handleImpersonate = async (userId: string) => {
    setImpersonatingUserId(userId);
    setError("");
    try {
      const res = await fetch("/api/dev/ops", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "impersonate", userId }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Failed to switch account.");
      }
      window.location.href = json.redirectTo || "/";
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to switch account.");
      setImpersonatingUserId(null);
    }
  };

  const countCards = data
    ? [
        { label: "Users", value: data.counts.users },
        { label: "Stores", value: data.counts.stores },
        { label: "Locations", value: data.counts.locations },
        { label: "Equipment", value: data.counts.equipment },
        { label: "Contractors", value: data.counts.providers },
        { label: "Work Orders", value: data.counts.jobs },
        { label: "Quotes", value: data.counts.quotes },
        { label: "Invoices", value: data.counts.invoices },
        { label: "PM Plans", value: data.counts.agreements },
        { label: "Reviews", value: data.counts.reviews },
      ]
    : [];

  return (
    <section className="bg-slate-900 border-b border-slate-800 text-slate-100 py-6 px-4">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Console Header + Tabs */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <Database className="w-4 h-4 text-emerald-400" />
              <span>SaskCrew Platform Ops &amp; Database Console</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Live SQLite inspection, contractor verification approval queue, and multi-account session switching.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("db")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeTab === "db"
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-950 text-slate-300 border border-slate-800 hover:bg-slate-800"
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>DB &amp; Jobs</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("verification")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeTab === "verification"
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-950 text-slate-300 border border-slate-800 hover:bg-slate-800"
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Verification Queue ({data?.providers.length ?? 0})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("accounts")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeTab === "accounts"
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-950 text-slate-300 border border-slate-800 hover:bg-slate-800"
              }`}
            >
              <Users2 className="w-3.5 h-3.5" />
              <span>Account Switcher ({data?.users.length ?? 0})</span>
            </button>

            <button
              type="button"
              onClick={loadOpsData}
              disabled={loading}
              className="px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-semibold flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading && !data ? (
          <div className="py-10 flex items-center justify-center gap-2 text-xs text-slate-400">
            <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
            <span>Loading live database metrics...</span>
          </div>
        ) : data ? (
          <>
            {/* Tab 1: DB Overview & Recent Jobs */}
            {activeTab === "db" && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2.5">
                  {countCards.map((item) => (
                    <div
                      key={item.label}
                      className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-center"
                    >
                      <div className="text-lg font-extrabold font-mono text-emerald-400">
                        {item.value}
                      </div>
                      <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mt-0.5">
                        {item.label}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-slate-800 text-xs font-bold text-slate-300 uppercase tracking-wider">
                    Recent Work Orders in SQLite
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-900/70 text-slate-400 text-[10px] uppercase tracking-wider">
                        <tr>
                          <th className="py-2.5 px-4">Work Order</th>
                          <th className="py-2.5 px-4">Trade</th>
                          <th className="py-2.5 px-4">Location</th>
                          <th className="py-2.5 px-4">Status</th>
                          <th className="py-2.5 px-4">Escrow</th>
                          <th className="py-2.5 px-4 text-right">Quotes</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/80">
                        {data.recentJobs.map((job) => (
                          <tr key={job.id} className="hover:bg-slate-900/40">
                            <td className="py-2.5 px-4 font-semibold text-white">
                              {job.title}
                            </td>
                            <td className="py-2.5 px-4 text-slate-300">{job.tradeCategory}</td>
                            <td className="py-2.5 px-4 text-slate-400">
                              {job.storeLocation
                                ? `${job.storeLocation.name} (${job.storeLocation.city})`
                                : "—"}
                            </td>
                            <td className="py-2.5 px-4">
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-200 border border-slate-700">
                                {job.status}
                              </span>
                            </td>
                            <td className="py-2.5 px-4 text-slate-300 font-mono text-[11px]">
                              {job.escrowStatus}
                              {job.escrowAmount ? ` ($${job.escrowAmount.toFixed(0)})` : ""}
                            </td>
                            <td className="py-2.5 px-4 text-right font-mono text-emerald-400 font-bold">
                              {job._count.quotes}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: Contractor Verification Queue */}
            {activeTab === "verification" && (
              <div className="grid md:grid-cols-2 gap-3">
                {data.providers.map((prov) => (
                  <div
                    key={prov.id}
                    className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-bold text-sm text-white">{prov.companyName}</h3>
                          <p className="text-[11px] text-slate-400">
                            {prov.user.name} • {prov.user.email} • {prov.city}, {prov.state}
                          </p>
                        </div>

                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            prov.verificationStatus === "VERIFIED"
                              ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                              : prov.verificationStatus === "PENDING"
                              ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                              : "bg-slate-800 text-slate-300 border-slate-700"
                          }`}
                        >
                          {prov.verificationStatus === "VERIFIED" ? (
                            <CheckCircle2 className="w-3 h-3" />
                          ) : (
                            <Clock className="w-3 h-3" />
                          )}
                          <span>{prov.verificationStatus}</span>
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-400 space-y-0.5 pt-1">
                        <div>
                          License: <span className="text-slate-200 font-mono">{prov.licenseNumber}</span> • Insurance:{" "}
                          <span className="text-slate-200">{prov.insuranceCarrier}</span>
                        </div>
                        <div>
                          Trades:{" "}
                          <span className="text-emerald-400">
                            {prov.trades.map((t) => t.tradeCategory).join(", ") || "None"}
                          </span>{" "}
                          • Techs: {prov._count.technicians} • Quotes: {prov._count.quotes}
                        </div>
                        {prov.verificationDocUrl && (
                          <div className="pt-1">
                            <a
                              href={prov.verificationDocUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-emerald-400 hover:underline font-medium"
                            >
                              <span>
                                View Uploaded Doc ({prov.verificationDocName || prov.documentType || "Document"})
                              </span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center gap-2">
                      {(["VERIFIED", "PENDING", "UNVERIFIED"] as const).map((status) => (
                        <button
                          key={status}
                          type="button"
                          disabled={
                            updatingProviderId === prov.id || prov.verificationStatus === status
                          }
                          onClick={() => handleSetVerification(prov.id, status)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-40 ${
                            prov.verificationStatus === status
                              ? "bg-emerald-600 text-white"
                              : "bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700"
                          }`}
                        >
                          {updatingProviderId === prov.id ? "..." : `Set ${status}`}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Tab 3: Multi-Account Switcher */}
            {activeTab === "accounts" && (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {data.users.map((user) => (
                  <div
                    key={user.id}
                    className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            user.role === "ADMIN"
                              ? "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                              : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                          }`}
                        >
                          {user.role === "ADMIN" ? (
                            <Wrench className="w-3 h-3" />
                          ) : (
                            <Store className="w-3 h-3" />
                          )}
                          <span>{user.role === "ADMIN" ? "Contractor" : "Store Owner"}</span>
                        </span>

                        {user.providerProfile && (
                          <span className="text-[10px] font-mono text-slate-400">
                            {user.providerProfile.verificationStatus}
                          </span>
                        )}
                      </div>

                      <div className="mt-2 font-bold text-sm text-white">
                        {user.storeProfile?.companyName ||
                          user.providerProfile?.companyName ||
                          user.name}
                      </div>
                      <div className="text-xs text-slate-400">
                        {user.name} • <span className="font-mono">{user.email}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={impersonatingUserId !== null}
                      onClick={() => handleImpersonate(user.id)}
                      className="w-full py-2 px-3 rounded-lg bg-slate-800 hover:bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {impersonatingUserId === user.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <>
                          <span>Switch to Account</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : null}
      </div>
    </section>
  );
}
