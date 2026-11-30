"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Building2,
  Wrench,
  ShieldCheck,
  AlertTriangle,
  PlusCircle,
  Clock,
  CheckCircle2,
  Calendar,
  Zap,
  ArrowRight,
  Sliders,
  DollarSign,
  Loader2,
  X,
  Sparkles,
} from "lucide-react";

export default function CustomerFacilitiesPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedLocationId, setSelectedLocationId] = useState<string>("ALL");
  const [showAddModal, setShowAddModal] = useState(false);

  // Add Equipment Form State
  const [equipmentName, setEquipmentName] = useState("");
  const [category, setCategory] = useState("HVAC & Refrigeration");
  const [storeLocationId, setStoreLocationId] = useState("");
  const [modelNumber, setModelNumber] = useState("");
  const [serialNumber, setSerialNumber] = useState("");
  const [installYear, setInstallYear] = useState("2019");
  const [healthScore, setHealthScore] = useState("85");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/customer/equipment");
      if (res.ok) {
        const json = await res.json();
        setData(json);
        if (json.locations?.length > 0 && !storeLocationId) {
          setStoreLocationId(json.locations[0].id);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddEquipment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!equipmentName.trim() || !storeLocationId) {
      setFormError("Please enter an equipment name and select a store branch.");
      return;
    }

    setSubmitting(true);
    setFormError("");
    try {
      const res = await fetch("/api/customer/equipment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeLocationId,
          name: equipmentName.trim(),
          category,
          modelNumber,
          serialNumber,
          installYear,
          healthScore,
          notes,
        }),
      });

      const resData = await res.json();
      if (!res.ok) throw new Error(resData.error || "Failed to add equipment.");

      setSuccessMsg(`Asset "${equipmentName}" registered into facilities tracking!`);
      setShowAddModal(false);
      setEquipmentName("");
      setModelNumber("");
      setSerialNumber("");
      setNotes("");
      await loadData();
      setTimeout(() => setSuccessMsg(""), 4000);
    } catch (err: any) {
      setFormError(err.message || "Failed to add equipment.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[40vh]">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600 mb-3" />
        <p className="text-xs font-semibold text-slate-500">Loading facility assets & health scores...</p>
      </div>
    );
  }

  const locations = data?.locations || [];
  const stats = data?.stats || {
    totalEquipment: 0,
    avgHealthScore: 100,
    healthyCount: 0,
    attentionCount: 0,
    criticalCount: 0,
  };
  const approvalThreshold = data?.storeProfile?.approvalThreshold || 500;

  // Filter equipment by location
  const allEquipmentList: any[] = [];
  locations.forEach((loc: any) => {
    (loc.equipment || []).forEach((eq: any) => {
      allEquipmentList.push({ ...eq, locationName: loc.name, locationAddress: loc.address });
    });
  });

  const filteredEquipment = selectedLocationId === "ALL"
    ? allEquipmentList
    : allEquipmentList.filter((e) => e.storeLocationId === selectedLocationId);

  const getHealthBadge = (score: number) => {
    if (score >= 80) {
      return {
        label: "Optimal Health",
        bg: "bg-emerald-50 text-emerald-800 border-emerald-200",
        barColor: "bg-emerald-600",
      };
    }
    if (score >= 50) {
      return {
        label: "Service Recommended",
        bg: "bg-amber-50 text-amber-800 border-amber-200",
        barColor: "bg-amber-500",
      };
    }
    return {
      label: "Critical Condition",
      bg: "bg-red-50 text-red-800 border-red-200",
      barColor: "bg-red-500",
    };
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-bold uppercase tracking-wider mb-2 border border-emerald-200">
            <Building2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Multi-Location Facility Asset Health</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Equipment Registry & Preventive Health
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Track commercial equipment age, health scores, and automate pre-opening preventive maintenance dispatches.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="shrink-0 flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition-colors self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4 text-emerald-400" />
          <span>Add Equipment Asset</span>
        </button>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-semibold flex items-center gap-2 shadow-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* KPI & Approval Policy Header Ribbon */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-bold uppercase text-slate-400 block tracking-wider">
            Overall Asset Health
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">{stats.avgHealthScore}%</span>
            <span className="text-xs font-bold text-emerald-700">Good</span>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className={`h-full ${stats.avgHealthScore >= 80 ? "bg-emerald-600" : "bg-amber-500"}`}
              style={{ width: `${stats.avgHealthScore}%` }}
            />
          </div>
        </div>

        {/* KPI 2 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-bold uppercase text-slate-400 block tracking-wider">
            Monitored Equipment
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">{stats.totalEquipment}</span>
            <span className="text-xs text-slate-500">Commercial Units</span>
          </div>
          <span className="text-[11px] text-slate-400 mt-2 block">
            Across {locations.length} store branches
          </span>
        </div>

        {/* KPI 3 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-bold uppercase text-slate-400 block tracking-wider">
            PM Service Due
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-amber-600">{stats.attentionCount}</span>
            <span className="text-xs font-bold text-amber-800">Need Service</span>
          </div>
          <span className="text-[11px] text-slate-400 mt-2 block">
            Preventative maintenance alert
          </span>
        </div>

        {/* KPI 4: Enterprise Spend Approval Threshold */}
        <div className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white p-5 rounded-2xl border border-indigo-800 shadow-xs">
          <span className="text-[10px] font-bold uppercase text-indigo-300 block tracking-wider">
            Corporate Spend Limit
          </span>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-2xl font-black text-white">${approvalThreshold.toFixed(0)}</span>
            <span className="text-xs text-indigo-200 font-semibold">Store Mgr Limit</span>
          </div>
          <p className="text-[10px] text-indigo-200/80 mt-1.5 leading-tight">
            Quotes over ${approvalThreshold.toFixed(0)} require Corporate Facility Sign-off.
          </p>
        </div>
      </div>

      {/* Multi-Store Location Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedLocationId("ALL")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              selectedLocationId === "ALL"
                ? "bg-slate-900 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            All Store Branches ({allEquipmentList.length})
          </button>

          {locations.map((loc: any) => (
            <button
              key={loc.id}
              type="button"
              onClick={() => setSelectedLocationId(loc.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedLocationId === loc.id
                  ? "bg-slate-900 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              {loc.name} ({loc.equipment?.length || 0})
            </button>
          ))}
        </div>

        <Link
          href="/customer/settings"
          className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 pr-2"
        >
          <span>Manage Locations →</span>
        </Link>
      </div>

      {/* Equipment Asset Cards Grid */}
      {filteredEquipment.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No equipment registered yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
            Register your store HVAC rooftop units, walk-in coolers, grease interceptors, and electrical distribution panels.
          </p>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
          >
            Register First Commercial Unit
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEquipment.map((eq) => {
            const badge = getHealthBadge(eq.healthScore);
            return (
              <div
                key={eq.id}
                className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between shadow-xs hover:border-slate-300 transition-all space-y-4"
              >
                <div>
                  {/* Category & Status */}
                  <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {eq.category}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badge.bg}`}>
                      {badge.label}
                    </span>
                  </div>

                  {/* Title & Location */}
                  <h3 className="font-extrabold text-base text-slate-900 mt-2.5 leading-snug">
                    {eq.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{eq.locationName}</span>
                  </p>

                  {/* Visual Health Gauge */}
                  <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-slate-600">Equipment Health:</span>
                      <strong className="text-slate-900 font-mono text-sm">{eq.healthScore}%</strong>
                    </div>
                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div className={`h-full ${badge.barColor}`} style={{ width: `${eq.healthScore}%` }} />
                    </div>
                  </div>

                  {/* Technical Specs & Dates */}
                  <div className="mt-3.5 space-y-1.5 text-xs text-slate-600">
                    {eq.modelNumber && (
                      <div className="flex justify-between">
                        <span className="text-slate-400">Model / Serial:</span>
                        <span className="font-mono text-slate-800 text-[11px] truncate max-w-[160px]">
                          {eq.modelNumber}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-slate-400">Installed:</span>
                      <span className="font-semibold text-slate-800">{eq.installYear}</span>
                    </div>
                    {eq.lastServicedAt && (
                      <div className="flex justify-between">
                        <span className="text-slate-400">Last Serviced:</span>
                        <span className="text-slate-800">
                          {new Date(eq.lastServicedAt).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" })}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Diagnostic Notes */}
                  {eq.notes && (
                    <div className="mt-3 p-2.5 bg-slate-50 rounded-lg border border-slate-100 text-[11px] text-slate-600">
                      <strong className="text-slate-800 block mb-0.5">Technician Log:</strong>
                      {eq.notes}
                    </div>
                  )}
                </div>

                {/* 1-Click Preventive Action Button */}
                <div className="pt-4 border-t border-slate-100">
                  <Link
                    href={`/customer/jobs/new?trade=${encodeURIComponent(eq.category)}&title=${encodeURIComponent(`Routine Maintenance & Diagnostic - ${eq.name}`)}`}
                    className={`w-full flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl text-xs font-bold transition-all shadow-xs ${
                      eq.healthScore < 80
                        ? "bg-amber-600 hover:bg-amber-700 text-white"
                        : "bg-slate-900 hover:bg-slate-800 text-white"
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>{eq.healthScore < 80 ? "⚡ Dispatch Preventive Service" : "Request Routine Inspection"}</span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Equipment Asset Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 sm:p-8 space-y-5 shadow-2xl border border-slate-200 animate-in zoom-in-95">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Register Commercial Equipment</h3>
                <p className="text-xs text-slate-500">Log an equipment asset for health tracking & maintenance.</p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs rounded-xl font-medium">
                {formError}
              </div>
            )}

            <form onSubmit={handleAddEquipment} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Equipment / Asset Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Carrier 5-Ton Rooftop RTU #2 or Walk-In Cooler"
                  value={equipmentName}
                  onChange={(e) => setEquipmentName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Store Location *
                  </label>
                  <select
                    value={storeLocationId}
                    onChange={(e) => setStoreLocationId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                  >
                    {locations.map((loc: any) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Trade Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                  >
                    <option value="HVAC & Refrigeration">HVAC & Refrigeration</option>
                    <option value="Plumbing">Plumbing & Grease</option>
                    <option value="Electrical">Commercial Electrical</option>
                    <option value="Locks & Security">Doors & Security</option>
                    <option value="Commercial Roofing">Commercial Roofing</option>
                    <option value="Fire Safety">Fire Protection</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Model Number
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 48FC-D06-A2A5"
                    value={modelNumber}
                    onChange={(e) => setModelNumber(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Install Year
                  </label>
                  <input
                    type="number"
                    value={installYear}
                    onChange={(e) => setInstallYear(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Initial Health Score ({healthScore}%)
                </label>
                <input
                  type="range"
                  min="20"
                  max="100"
                  value={healthScore}
                  onChange={(e) => setHealthScore(e.target.value)}
                  className="w-full accent-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Service Notes / Operational Observations
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Recently inspected, replaced belt, refrigerant pressure nominal."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs disabled:opacity-50"
                >
                  {submitting ? "Saving Asset..." : "Register Equipment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
