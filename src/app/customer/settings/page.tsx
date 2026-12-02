"use client";

import { useState, useEffect } from "react";
import {
  Store,
  MapPin,
  PlusCircle,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Phone,
  Shield,
  Loader2,
} from "lucide-react";

export default function CustomerSettingsPage() {
  const [profile, setProfile] = useState<any>(null);
  const [locations, setLocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // New Location Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Regina");
  const [state, setState] = useState("SK");
  const [zipCode, setZipCode] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [accessNotes, setAccessNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const loadData = async () => {
    try {
      const res = await fetch("/api/customer/locations");
      if (res.ok) {
        const data = await res.json();
        setProfile(data.storeProfile);
        setLocations(data.locations || []);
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

  const handleAddLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccessMsg("");
    setErrorMsg("");

    try {
      const res = await fetch("/api/customer/locations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          address,
          city,
          state,
          zipCode,
          contactPerson,
          contactPhone,
          accessNotes,
        }),
      });

      if (!res.ok) {
        const failure = await res.json();
        throw new Error(failure.error || "Failed to add location.");
      }

      setName("");
      setAddress("");
      setContactPerson("");
      setContactPhone("");
      setAccessNotes("");
      setShowAddForm(false);
      setSuccessMsg("New store branch location added successfully!");
      await loadData();
    } catch (err: any) {
      setErrorMsg(err.message || "Error adding branch.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Store Profile & Multi-Location Manager
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Manage your retail facilities, store branches, and site access instructions for contractors.
        </p>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMsg("")}
            className="text-xs text-red-600 hover:text-red-900 font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {/* Corporate Profile Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900 pb-3 border-b border-slate-100 flex items-center gap-2">
          <Building2 className="w-4 h-4 text-emerald-600" />
          <span>Corporate Store Details</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <span className="font-semibold text-slate-400 uppercase tracking-wider block mb-0.5">
              Company Name
            </span>
            <span className="font-bold text-slate-900 text-sm">
              {profile?.companyName || "Metro Retail Group"}
            </span>
          </div>

          <div>
            <span className="font-semibold text-slate-400 uppercase tracking-wider block mb-0.5">
              Property Category
            </span>
            <span className="font-bold text-slate-900 text-sm">
              {profile?.storeType || "Retail / Convenience"}
            </span>
          </div>

          <div>
            <span className="font-semibold text-slate-400 uppercase tracking-wider block mb-0.5">
              Tax ID / EIN
            </span>
            <span className="font-bold text-slate-900 text-sm">
              {profile?.taxId || "XX-9876543"}
            </span>
          </div>
        </div>
      </div>

      {/* Store Branch Locations */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-600" />
              <span>Registered Store Locations ({locations.length})</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Branches available when selecting job service locations
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAddForm(!showAddForm)}
            className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs py-2 px-3.5 rounded-xl transition-all shadow-xs"
          >
            <PlusCircle className="w-3.5 h-3.5 text-emerald-400" />
            <span>{showAddForm ? "Close Form" : "Add New Branch"}</span>
          </button>
        </div>

        {/* Add Location Form */}
        {showAddForm && (
          <form
            onSubmit={handleAddLocation}
            className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4 animate-in fade-in duration-200"
          >
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              New Store Branch Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Branch Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Northside Express Mart"
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Street Address *
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="920 N Michigan Ave"
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Province</label>
                  <input
                    type="text"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Postal code</label>
                  <input
                    type="text"
                    required autoComplete="postal-code" placeholder="S4P 0A1"
                    value={zipCode}
                    onChange={(e) => setZipCode(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    On-Site Contact Person
                  </label>
                  <input
                    type="text"
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                    placeholder="Store Manager Name"
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Direct Phone
                  </label>
                  <input
                    type="text"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="(555) 000-0000"
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Recurring Commercial Access Instructions
                </label>
                <textarea
                  rows={2}
                  value={accessNotes}
                  onChange={(e) => setAccessNotes(e.target.value)}
                  placeholder="e.g. Back delivery gate code #2281, loading bay 1, keycard required after 8 PM"
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition-all shadow-xs"
            >
              {submitting ? "Saving Branch..." : "Save Store Branch"}
            </button>
          </form>
        )}

        {/* Existing Locations Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {locations.map((loc) => (
            <div
              key={loc.id}
              className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-slate-300 transition-all space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">{loc.name}</h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {loc.address}, {loc.city}, {loc.state} {loc.zipCode}
                  </p>
                </div>
                <span className="text-[10px] uppercase font-bold text-slate-400 bg-white px-2 py-0.5 rounded border border-slate-200">
                  Active Branch
                </span>
              </div>

              <div className="text-xs text-slate-600 space-y-1">
                <div>
                  Manager / Contact: <strong>{loc.contactPerson}</strong> ({loc.contactPhone})
                </div>
                {loc.accessNotes && (
                  <div className="p-2.5 bg-white rounded-lg border border-slate-200/60 text-[11px] text-slate-700 mt-2">
                    <span className="font-semibold text-slate-900 block">Access Notes:</span>
                    {loc.accessNotes}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
