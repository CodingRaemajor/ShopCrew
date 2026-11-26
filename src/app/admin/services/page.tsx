"use client";

import { useState, useEffect } from "react";
import {
  Wrench,
  Sliders,
  ShieldCheck,
  CheckCircle2,
  Users,
  PlusCircle,
  MapPin,
  Clock,
  Loader2,
  Save,
} from "lucide-react";
import { TRADE_CATEGORIES } from "@/lib/constants";

export default function AdminServicesPage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Form Fields
  const [companyName, setCompanyName] = useState("");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [insuranceCarrier, setInsuranceCarrier] = useState("");
  const [emergencyAvailable, setEmergencyAvailable] = useState(true);
  const [serviceRadiusMiles, setServiceRadiusMiles] = useState(35);
  const [bio, setBio] = useState("");
  const [selectedTrades, setSelectedTrades] = useState<string[]>([]);

  // Add Technician Form State
  const [techName, setTechName] = useState("");
  const [techPhone, setTechPhone] = useState("");
  const [techSpecialty, setTechSpecialty] = useState("");

  const loadProfile = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        const p = data.user?.providerProfile;
        if (p) {
          setProfile(p);
          setCompanyName(p.companyName || "");
          setLicenseNumber(p.licenseNumber || "");
          setInsuranceCarrier(p.insuranceCarrier || "");
          setEmergencyAvailable(p.emergencyAvailable);
          setServiceRadiusMiles(p.serviceRadiusMiles || 35);
          setBio(p.bio || "");
          setSelectedTrades(p.trades?.map((t: any) => t.tradeCategory) || []);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const toggleTrade = (trade: string) => {
    if (selectedTrades.includes(trade)) {
      if (selectedTrades.length > 1) {
        setSelectedTrades(selectedTrades.filter((t) => t !== trade));
      }
    } else {
      setSelectedTrades([...selectedTrades, trade]);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveSuccess(false);

    try {
      const payload: any = {
        companyName,
        licenseNumber,
        insuranceCarrier,
        emergencyAvailable,
        serviceRadiusMiles,
        bio,
        trades: selectedTrades,
      };

      if (techName.trim() && techPhone.trim()) {
        payload.newTechnician = {
          name: techName.trim(),
          phone: techPhone.trim(),
          tradeSpecialty: techSpecialty.trim() || "Commercial Technician",
        };
      }

      const res = await fetch("/api/providers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to update profile.");

      setTechName("");
      setTechPhone("");
      setTechSpecialty("");
      setSaveSuccess(true);
      await loadProfile();
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      alert(err.message || "Failed to save changes.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Top Banner */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Business Profile & Commercial Services Setup
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Select offered trade categories to automatically filter incoming customer work orders and update market demand tracking.
        </p>
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Services profile and trade offerings updated successfully! Demand intelligence recalibrated.</span>
        </div>
      )}

      <form onSubmit={handleSaveProfile} className="space-y-8">
        {/* Trade Categories Toggle Matrix */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 sm:p-8 space-y-4">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Wrench className="w-4 h-4 text-emerald-400" />
              <span>Commercial Trade Specialties (8 Platform Categories)</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Toggle the categories your company is licensed and insured to perform.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {TRADE_CATEGORIES.map((trade) => {
              const isChecked = selectedTrades.includes(trade);
              return (
                <button
                  key={trade}
                  type="button"
                  onClick={() => toggleTrade(trade)}
                  className={`p-3.5 rounded-xl border text-left transition-all flex items-center justify-between ${
                    isChecked
                      ? "bg-emerald-950/30 border-emerald-500/60 text-white shadow-xs"
                      : "bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-5 h-5 rounded flex items-center justify-center border text-xs ${
                        isChecked
                          ? "bg-emerald-600 border-emerald-500 text-white font-bold"
                          : "border-slate-700 bg-slate-900"
                      }`}
                    >
                      {isChecked && <CheckCircle2 className="w-3.5 h-3.5" />}
                    </div>
                    <span className="font-bold text-xs">{trade}</span>
                  </div>

                  <span className="text-[10px] font-mono font-semibold opacity-60">
                    {isChecked ? "ACTIVE" : "INACTIVE"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dispatch Coverage & Emergency Availability */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 sm:p-8 space-y-6">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Sliders className="w-4 h-4 text-emerald-400" />
            <span>Emergency Dispatch & Operational Coverage</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="flex items-center gap-3 cursor-pointer p-3.5 bg-slate-950/60 rounded-xl border border-slate-800">
                <input
                  type="checkbox"
                  checked={emergencyAvailable}
                  onChange={(e) => setEmergencyAvailable(e.target.checked)}
                  className="w-4 h-4 text-emerald-500 rounded focus:ring-emerald-400"
                />
                <div>
                  <span className="text-xs font-bold text-white block">
                    24/7 Emergency Dispatch Availability
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Enables high-priority &lt; 4h emergency alert badges
                  </span>
                </div>
              </label>
            </div>

            <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800 space-y-2">
              <div className="flex justify-between text-xs font-bold text-white">
                <span>Service Radius</span>
                <span className="text-emerald-400">{serviceRadiusMiles} Miles</span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                step={5}
                value={serviceRadiusMiles}
                onChange={(e) => setServiceRadiusMiles(parseInt(e.target.value))}
                className="w-full accent-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Credentials & Company Info */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 sm:p-8 space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Commercial Licensing & Insurance</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">
                Company Name
              </label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">
                Master Trade License #
              </label>
              <input
                type="text"
                value={licenseNumber}
                onChange={(e) => setLicenseNumber(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-300 mb-1">
                Commercial General Liability Insurance Policy
              </label>
              <input
                type="text"
                value={insuranceCarrier}
                onChange={(e) => setInsuranceCarrier(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-300 mb-1">
                Company Bio / Capabilities Statement
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white"
              />
            </div>
          </div>
        </div>

        {/* Technician Roster */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-400" />
              <span>Technician Roster</span>
            </h2>
            <span className="text-xs text-slate-400">
              {profile?.technicians?.length || 0} Registered Techs
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {profile?.technicians?.map((tech: any) => (
              <div
                key={tech.id}
                className="p-3.5 bg-slate-950/70 border border-slate-800 rounded-xl text-xs space-y-1"
              >
                <div className="font-bold text-white text-sm">{tech.name}</div>
                <div className="text-emerald-400 font-medium">{tech.tradeSpecialty}</div>
                <div className="text-slate-400">{tech.phone}</div>
                <span className="inline-block text-[10px] uppercase font-bold text-emerald-300 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-900/60 mt-1">
                  {tech.status}
                </span>
              </div>
            ))}
          </div>

          {/* Add Technician Sub-Form */}
          <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
              + Add New Technician to Fleet
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <input
                type="text"
                value={techName}
                onChange={(e) => setTechName(e.target.value)}
                placeholder="Tech Full Name"
                className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white"
              />
              <input
                type="text"
                value={techPhone}
                onChange={(e) => setTechPhone(e.target.value)}
                placeholder="Tech Mobile Phone"
                className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white"
              />
              <input
                type="text"
                value={techSpecialty}
                onChange={(e) => setTechSpecialty(e.target.value)}
                placeholder="Specialty (e.g. Master Plumber)"
                className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white"
              />
            </div>
          </div>
        </div>

        {/* Save CTA */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm px-6 py-3 rounded-xl transition-all shadow-md disabled:opacity-40"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Updating Services Profile...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Profile & Offered Trades</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
