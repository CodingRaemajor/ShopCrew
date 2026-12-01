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
  UploadCloud,
  FileCheck,
  FileText,
  AlertCircle,
  ExternalLink,
  Info,
  Check,
  AlertTriangle,
} from "lucide-react";
import { TRADE_CATEGORIES } from "@/lib/constants";

const DOCUMENT_TYPES = [
  "Saskatchewan Trade License (TSASK / Red Seal Plumbing, HVAC, Electrical)",
  "Certificate of Insurance (COI - Commercial General Liability $2M+)",
  "WCB Saskatchewan Clearance Certificate",
  "City of Regina Commercial Contractor / Business License",
  "SK Halocarbon / Ozone Depleting Substances Certification",
];

export default function AdminServicesPage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState("");

  // Form Fields
  const [companyName, setCompanyName] = useState("");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [insuranceCarrier, setInsuranceCarrier] = useState("");
  const [emergencyAvailable, setEmergencyAvailable] = useState(true);
  const [serviceRadiusMiles, setServiceRadiusMiles] = useState(35);
  const [bio, setBio] = useState("");
  const [selectedTrades, setSelectedTrades] = useState<string[]>([]);

  // Verification State
  const [docType, setDocType] = useState(DOCUMENT_TYPES[0]);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [newDocUrl, setNewDocUrl] = useState<string | null>(null);
  const [newDocName, setNewDocName] = useState<string | null>(null);
  const [docUploadSuccess, setDocUploadSuccess] = useState(false);
  const [docUploadError, setDocUploadError] = useState("");
  const [showDocUploadForm, setShowDocUploadForm] = useState(false);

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

  const handleDocFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setDocUploadError("");
    setUploadingDoc(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed.");

      setNewDocUrl(data.url);
      setNewDocName(file.name);
    } catch (err: any) {
      setDocUploadError(err.message || "Failed to upload document.");
    } finally {
      setUploadingDoc(false);
    }
  };

  const handleApplyVerification = async () => {
    if (!newDocUrl) return;
    setUploadingDoc(true);
    setDocUploadError("");

    try {
      const res = await fetch("/api/providers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isVerified: true,
          verificationStatus: "VERIFIED",
          verificationDocUrl: newDocUrl,
          verificationDocName: newDocName,
          documentType: docType,
          hasNoDocuments: false,
        }),
      });

      if (!res.ok) throw new Error("Failed to update verification status.");

      setDocUploadSuccess(true);
      setShowDocUploadForm(false);
      setNewDocUrl(null);
      setNewDocName(null);
      await loadProfile();
      setTimeout(() => setDocUploadSuccess(false), 4000);
    } catch (err: any) {
      setDocUploadError(err.message || "Could not apply verification.");
    } finally {
      setUploadingDoc(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveSuccess(false);
    setSaveError("");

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
      setSaveError(err.message || "Failed to save changes.");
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

  const isVerified = Boolean(profile?.isVerified);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Top Banner */}
      <div>
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400 mb-1">
          <Wrench className="w-4 h-4" />
          <span>Contractor Hub • Operations Profile</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Contractor Profile & Trade Specialties Setup
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Manage your verified credentials, trade specialties, emergency radius, and dispatched technician roster.
        </p>
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Contractor profile and trade offerings updated successfully! Demand intelligence recalibrated.</span>
        </div>
      )}

      {saveError && (
        <div className="p-4 rounded-xl bg-red-950/60 border border-red-500/50 text-red-200 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{saveError}</span>
          </div>
          <button
            type="button"
            onClick={() => setSaveError("")}
            className="text-xs text-red-400 hover:text-white"
          >
            ✕
          </button>
        </div>
      )}

      {docUploadSuccess && (
        <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-400 text-emerald-300 text-xs flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>Congratulations! Your credentials have been registered and your Verified Contractor trust badge is now active!</span>
        </div>
      )}

      {/* 1. CONTRACTOR VERIFICATION & CREDENTIALS CARD */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                isVerified
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                  : "bg-amber-500/20 text-amber-400 border border-amber-500/40"
              }`}
            >
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white">
                  Contractor Verification Status
                </h2>
                {isVerified ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300 bg-emerald-950/80 border border-emerald-500/50 px-2.5 py-0.5 rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Verified Contractor</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-300 bg-amber-950/80 border border-amber-500/50 px-2.5 py-0.5 rounded-full">
                    <Info className="w-3.5 h-3.5 text-amber-400" />
                    <span>Unverified (Small Business)</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {isVerified
                  ? "Your credentials are verified. The green trust badge is visible to all store customers."
                  : "Small or independent contractors can operate unverified. Upload credentials to unlock the trust badge."}
              </p>
            </div>
          </div>

          {!isVerified && !showDocUploadForm && (
            <button
              type="button"
              onClick={() => setShowDocUploadForm(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all shrink-0"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Upload Credentials & Get Verified</span>
            </button>
          )}

          {isVerified && (
            <button
              type="button"
              onClick={() => setShowDocUploadForm(!showDocUploadForm)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-colors shrink-0"
            >
              <span>{showDocUploadForm ? "Close Form" : "Update Document"}</span>
            </button>
          )}
        </div>

        {/* Current Document Details if Verified */}
        {isVerified && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-slate-950/60 rounded-xl border border-slate-800/80 text-xs">
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-bold">Credential Type</span>
              <span className="font-semibold text-slate-200">{profile.documentType || "Trade License / COI"}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-bold">Document On File</span>
              <span className="font-semibold text-emerald-400 truncate block">
                {profile.verificationDocName || "Master_Trade_Certificate.pdf"}
              </span>
            </div>
            <div className="flex items-center sm:justify-end">
              {profile.verificationDocUrl && (
                <a
                  href={profile.verificationDocUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-semibold underline text-xs"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>View Document</span>
                </a>
              )}
            </div>
          </div>
        )}

        {/* Upload Form Box */}
        {showDocUploadForm && (
          <div className="p-5 bg-slate-950/80 rounded-xl border border-emerald-500/40 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Submit Official Certificate or Insurance COI
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Document Classification
              </label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                {DOCUMENT_TYPES.map((dt) => (
                  <option key={dt} value={dt}>
                    {dt}
                  </option>
                ))}
              </select>
            </div>

            {/* Dropzone */}
            {!newDocUrl ? (
              <div className="relative border-2 border-dashed border-slate-700 hover:border-emerald-500 rounded-xl p-5 text-center transition-colors bg-slate-900/60">
                <input
                  type="file"
                  accept=".pdf,image/jpeg,image/png,image/webp"
                  onChange={handleDocFileUpload}
                  disabled={uploadingDoc}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="flex flex-col items-center justify-center">
                  {uploadingDoc ? (
                    <>
                      <Loader2 className="w-7 h-7 text-emerald-400 animate-spin mb-2" />
                      <span className="text-xs font-semibold text-slate-300">Uploading certificate file...</span>
                    </>
                  ) : (
                    <>
                      <UploadCloud className="w-7 h-7 text-slate-400 mb-2" />
                      <span className="text-xs font-bold text-white">Click or drag certificate here</span>
                      <span className="text-[11px] text-slate-400 mt-0.5">PDF or image scan (Max 10MB)</span>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-3 bg-emerald-950/60 rounded-xl border border-emerald-500/50 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="font-bold text-white truncate">{newDocName}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setNewDocUrl(null);
                    setNewDocName(null);
                  }}
                  className="text-slate-400 hover:text-red-400 text-xs underline"
                >
                  Change file
                </button>
              </div>
            )}

            {docUploadError && (
              <div className="p-2.5 rounded-lg bg-red-950/50 text-red-300 border border-red-800 text-xs flex items-center gap-2">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{docUploadError}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowDocUploadForm(false)}
                className="px-3 py-1.5 rounded-lg text-slate-400 hover:text-white text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApplyVerification}
                disabled={!newDocUrl || uploadingDoc}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md disabled:opacity-40 transition-all"
              >
                {uploadingDoc ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <ShieldCheck className="w-3.5 h-3.5" />
                )}
                <span>Confirm & Activate Verified Status</span>
              </button>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSaveProfile} className="space-y-8">
        {/* Trade Categories Toggle Matrix */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 sm:p-8 space-y-4">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Wrench className="w-4 h-4 text-emerald-400" />
              <span>Commercial Trade Specialties (8 Platform Categories)</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Toggle the categories your company is equipped and staffed to service for commercial customers.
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
            <Clock className="w-4 h-4 text-emerald-400" />
            <span>Coverage Radius & 24/7 Emergency Dispatch</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 flex items-center justify-between">
              <div>
                <span className="font-bold text-white text-xs block">
                  24/7 Emergency On-Call
                </span>
                <span className="text-[11px] text-slate-400">
                  Receive priority dispatches for refrigeration or flood failures
                </span>
              </div>
              <input
                type="checkbox"
                checked={emergencyAvailable}
                onChange={(e) => setEmergencyAvailable(e.target.checked)}
                className="w-5 h-5 accent-emerald-500 rounded cursor-pointer"
              />
            </div>

            <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-bold text-white">Service Radius:</span>
                <span className="font-mono text-emerald-400 font-bold">{serviceRadiusMiles} Miles</span>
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

        {/* Business Credentials Details */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 sm:p-8 space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Sliders className="w-4 h-4 text-emerald-400" />
            <span>Contractor Public Profile & Credentials</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Company Name</label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Trade License #</label>
              <input
                type="text"
                value={licenseNumber}
                onChange={(e) => setLicenseNumber(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-slate-400 font-semibold mb-1">Insurance Carrier & Policy</label>
              <input
                type="text"
                value={insuranceCarrier}
                onChange={(e) => setInsuranceCarrier(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-slate-400 font-semibold mb-1">Company Bio / Service Overview</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white"
              />
            </div>
          </div>
        </div>

        {/* Technician Roster */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-400" />
              <span>Technician Fleet Roster</span>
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
                <span>Updating Contractor Profile...</span>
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
