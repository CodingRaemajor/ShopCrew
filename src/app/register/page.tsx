"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Building2,
  Wrench,
  Store,
  CheckCircle2,
  ShieldCheck,
  ShieldAlert,
  ArrowRight,
  Loader2,
  UploadCloud,
  FileCheck,
  FileText,
  AlertCircle,
  X,
  Sparkles,
  Info,
} from "lucide-react";
import { TRADE_CATEGORIES, STORE_TYPES } from "@/lib/constants";

const DOCUMENT_TYPES = [
  "Saskatchewan Trade License (TSASK / Red Seal Plumbing, HVAC, Electrical)",
  "Certificate of Insurance (COI - Commercial General Liability $2M+)",
  "WCB Saskatchewan Clearance Certificate",
  "City of Regina Commercial Contractor / Business License",
  "SK Halocarbon / Ozone Depleting Substances Certification",
];

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [role, setRole] = useState<"CUSTOMER" | "ADMIN">("CUSTOMER");

  useEffect(() => {
    const roleParam = searchParams.get("role")?.toUpperCase();
    if (roleParam === "ADMIN") {
      setRole("ADMIN");
    } else {
      setRole("CUSTOMER");
    }
  }, [searchParams]);

  // Common fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");

  // Customer specific
  const [companyName, setCompanyName] = useState("");
  const [storeType, setStoreType] = useState<string>(STORE_TYPES[0]);
  const [locationName, setLocationName] = useState("Flagship Store Location");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Regina");
  const [state, setState] = useState("SK");
  const [zipCode, setZipCode] = useState("");

  // Contractor specific
  const [licenseNumber, setLicenseNumber] = useState("");
  const [insuranceCarrier, setInsuranceCarrier] = useState("");
  const [selectedTrades, setSelectedTrades] = useState<string[]>([
    "Plumbing",
    "HVAC & Refrigeration",
  ]);
  const [emergencyAvailable, setEmergencyAvailable] = useState(true);
  const [serviceRadiusMiles, setServiceRadiusMiles] = useState(35);

  // Verification & Document Upload State
  const [verificationChoice, setVerificationChoice] = useState<"upload" | "no_documents">("upload");
  const [documentType, setDocumentType] = useState(DOCUMENT_TYPES[0]);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [uploadedDocUrl, setUploadedDocUrl] = useState<string | null>(null);
  const [uploadedDocName, setUploadedDocName] = useState<string | null>(null);
  const [uploadDocSize, setUploadDocSize] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const toggleTrade = (trade: string) => {
    if (selectedTrades.includes(trade)) {
      if (selectedTrades.length > 1) {
        setSelectedTrades(selectedTrades.filter((t) => t !== trade));
      }
    } else {
      setSelectedTrades([...selectedTrades, trade]);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError("");
    setUploadingDoc(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "File upload failed.");
      }

      setUploadedDocUrl(data.url);
      setUploadedDocName(file.name);
      setUploadDocSize(file.size);
    } catch (err: any) {
      setUploadError(err.message || "Could not upload document.");
    } finally {
      setUploadingDoc(false);
    }
  };

  const removeUploadedDoc = () => {
    setUploadedDocUrl(null);
    setUploadedDocName(null);
    setUploadDocSize(null);
    setUploadError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const payload: any = {
        name,
        email,
        password,
        phone,
        role,
        companyName,
        address,
        city,
        state,
        zipCode,
      };

      if (role === "CUSTOMER") {
        payload.storeType = storeType;
        payload.locationName = locationName;
      } else {
        // Contractor role
        const hasNoDocs = verificationChoice === "no_documents";
        payload.hasNoDocuments = hasNoDocs;

        if (hasNoDocs) {
          payload.licenseNumber = licenseNumber.trim() || "UNVERIFIED-INDEPENDENT";
          payload.insuranceCarrier = insuranceCarrier.trim() || "Standard Small Business Operations";
          payload.verificationDocUrl = null;
          payload.verificationDocName = null;
          payload.documentType = null;
        } else {
          if (!uploadedDocUrl) {
            throw new Error(
              "Please upload your license or insurance certificate to receive Verified Contractor status, or select 'I don't have documents right now' below."
            );
          }
          payload.licenseNumber = licenseNumber.trim() || "LIC-COMMERCIAL-VERIFIED";
          payload.insuranceCarrier = insuranceCarrier.trim() || "Commercial General Liability ($1M+ Policy)";
          payload.verificationDocUrl = uploadedDocUrl;
          payload.verificationDocName = uploadedDocName;
          payload.documentType = documentType;
        }

        payload.trades = selectedTrades;
        payload.emergencyAvailable = emergencyAvailable;
        payload.serviceRadiusMiles = serviceRadiusMiles;
      }

      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Registration failed.");
      }

      if (role === "CUSTOMER") {
        window.location.href = "/customer/dashboard";
      } else {
        window.location.href = "/admin/dashboard";
      }
    } catch (err: any) {
      setError(err.message || "Failed to create account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-2xl">
        <Link href="/" className="flex items-center justify-center gap-2.5 mb-4 group">
          <img
            src="/icon.svg"
            alt="TradeBridge Logo"
            className="w-10 h-10 rounded-xl shadow-md group-hover:scale-105 transition-transform"
          />
          <span className="font-extrabold text-2xl text-slate-900 tracking-tight">
            TradeBridge Commercial
          </span>
        </Link>
        <h2 className="text-center text-2xl font-bold tracking-tight text-slate-900">
          Create your commercial account
        </h2>
        <p className="mt-1 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-emerald-700 hover:text-emerald-800 underline">
            Sign in here
          </Link>
        </p>

        {/* Role Selector Tabs */}
        <div className="mt-6 grid grid-cols-2 gap-3 p-1.5 bg-slate-200/80 rounded-2xl">
          <button
            type="button"
            onClick={() => setRole("CUSTOMER")}
            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-bold transition-all ${
              role === "CUSTOMER"
                ? "bg-white text-slate-900 shadow-md"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Store className="w-4 h-4 text-emerald-600" />
            <div className="text-left">
              <div className="leading-tight">Customer</div>
              <div className="text-[10px] font-normal text-slate-500">Store / Business Owner</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setRole("ADMIN")}
            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-bold transition-all ${
              role === "ADMIN"
                ? "bg-slate-900 text-white shadow-md"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Wrench className="w-4 h-4 text-emerald-400" />
            <div className="text-left">
              <div className="leading-tight">Contractor</div>
              <div className="text-[10px] font-normal text-slate-400">Commercial Trades & Pros</div>
            </div>
          </button>
        </div>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-2xl">
        <div className="bg-white py-8 px-6 shadow-xl sm:rounded-2xl sm:px-10 border border-slate-200">
          {error && (
            <div className="mb-6 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2.5">
              <ShieldAlert className="w-4 h-4 shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>
            {/* Account Credentials */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
                <span>1. Account Credentials & Contact</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Your Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Sarah Jenkins"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Work Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(555) 000-0000"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Work Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Password *
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>
              </div>
            </div>

            {/* Role Specific Details */}
            {role === "CUSTOMER" ? (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 pt-4 border-t border-slate-100">
                  2. Customer Store & Business Profile
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Business / Store Brand Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g. Metro Retail Group"
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Store Property Type
                    </label>
                    <select
                      value={storeType}
                      onChange={(e) => setStoreType(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    >
                      {STORE_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Primary Store Location Name
                    </label>
                    <input
                      type="text"
                      value={locationName}
                      onChange={(e) => setLocationName(e.target.value)}
                      placeholder="e.g. Downtown Flagship"
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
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
                      placeholder="450 Michigan Ave"
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2 sm:col-span-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        City
                      </label>
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Province
                      </label>
                      <input
                        type="text"
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Postal code
                      </label>
                      <input
                        type="text"
                        required placeholder="S4P 0A1"
                        value={zipCode}
                        onChange={(e) => setZipCode(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 pt-4 border-t border-slate-100">
                    2. Contractor Company Operations
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Contractor Company Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="e.g. Apex Commercial Mechanical"
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        City / Base Market
                      </label>
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Metro City"
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Verification & Credential Documents Section */}
                <div className="bg-slate-50/90 rounded-2xl border border-slate-200/90 p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-900">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        <span>Contractor Verification Status</span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Choose your verification path. Verified contractors receive higher ranking and trust badges.
                      </p>
                    </div>

                    {verificationChoice === "upload" && uploadedDocUrl ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold shrink-0 border border-emerald-300">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Will be Verified</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-200 text-slate-700 text-[11px] font-bold shrink-0">
                        <span>{verificationChoice === "upload" ? "Awaiting Document" : "Unverified Status"}</span>
                      </span>
                    )}
                  </div>

                  {/* Two Options */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {/* Option 1: Upload Documents */}
                    <div
                      onClick={() => setVerificationChoice("upload")}
                      className={`cursor-pointer rounded-xl p-4 border transition-all flex flex-col justify-between ${
                        verificationChoice === "upload"
                          ? "bg-white border-emerald-500 ring-2 ring-emerald-500/20 shadow-xs"
                          : "bg-white/60 border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                            <ShieldCheck className="w-4 h-4 text-emerald-600" />
                            <span>Upload Certificate / COI</span>
                          </span>
                          <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                            Verified Badge
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 leading-relaxed">
                          Upload license certificate, COI ($1M+), or trade credential. Unlocks the green <strong>Verified Contractor</strong> badge on customer quotes.
                        </p>
                      </div>
                      <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className={`w-3.5 h-3.5 ${verificationChoice === "upload" ? "text-emerald-600" : "text-slate-300"}`} />
                        <span>{verificationChoice === "upload" ? "Selected (Verified)" : "Select this option"}</span>
                      </div>
                    </div>

                    {/* Option 2: Small Contractor / No Documents */}
                    <div
                      onClick={() => setVerificationChoice("no_documents")}
                      className={`cursor-pointer rounded-xl p-4 border transition-all flex flex-col justify-between ${
                        verificationChoice === "no_documents"
                          ? "bg-white border-amber-500 ring-2 ring-amber-500/20 shadow-xs"
                          : "bg-white/60 border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                            <Info className="w-4 h-4 text-amber-600" />
                            <span>I don't have documents right now</span>
                          </span>
                          <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                            Small / Independent
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 leading-relaxed">
                          For independent or small contractors without formal documents yet. You can still register and take jobs, but won't have a verified mark.
                        </p>
                      </div>
                      <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                        <CheckCircle2 className={`w-3.5 h-3.5 ${verificationChoice === "no_documents" ? "text-amber-600" : "text-slate-300"}`} />
                        <span>{verificationChoice === "no_documents" ? "Selected (Unverified)" : "Select this option"}</span>
                      </div>
                    </div>
                  </div>

                  {/* Document Upload Area (Visible when Choice 1 selected) */}
                  {verificationChoice === "upload" && (
                    <div className="pt-3 border-t border-slate-200/80 space-y-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Document Type
                        </label>
                        <select
                          value={documentType}
                          onChange={(e) => setDocumentType(e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                        >
                          {DOCUMENT_TYPES.map((dt) => (
                            <option key={dt} value={dt}>
                              {dt}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* File Dropzone */}
                      {!uploadedDocUrl ? (
                        <div className="relative border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-xl p-5 text-center transition-colors bg-white">
                          <input
                            type="file"
                            accept=".pdf,image/jpeg,image/png,image/webp"
                            onChange={handleFileUpload}
                            disabled={uploadingDoc}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          />
                          <div className="flex flex-col items-center justify-center">
                            {uploadingDoc ? (
                              <>
                                <Loader2 className="w-8 h-8 text-emerald-600 animate-spin mb-2" />
                                <span className="text-xs font-semibold text-slate-700">Uploading certificate...</span>
                              </>
                            ) : (
                              <>
                                <UploadCloud className="w-8 h-8 text-slate-400 mb-2 group-hover:text-emerald-600 transition-colors" />
                                <span className="text-xs font-bold text-slate-800">
                                  Click to browse or drag & drop certificate
                                </span>
                                <span className="text-[11px] text-slate-500 mt-0.5">
                                  PDF, PNG, JPG or WEBP (Max 10MB)
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="p-3.5 bg-emerald-50/80 rounded-xl border border-emerald-300 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                              <FileCheck className="w-4 h-4" />
                            </div>
                            <div className="truncate">
                              <span className="text-xs font-bold text-emerald-950 block truncate">
                                {uploadedDocName}
                              </span>
                              <span className="text-[10px] text-emerald-700">
                                {uploadDocSize ? `${Math.round(uploadDocSize / 1024)} KB` : "Uploaded"} • Ready for Verification
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={removeUploadedDoc}
                            className="p-1 rounded-lg text-slate-400 hover:text-red-600 hover:bg-white transition-colors"
                            title="Remove file"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      )}

                      {uploadError && (
                        <div className="p-2.5 rounded-lg bg-red-50 text-red-700 text-xs flex items-center gap-2">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{uploadError}</span>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            License / Registration # (Optional)
                          </label>
                          <input
                            type="text"
                            value={licenseNumber}
                            onChange={(e) => setLicenseNumber(e.target.value)}
                            placeholder="e.g. IL-HVAC-99482"
                            className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Insurance Carrier (Optional)
                          </label>
                          <input
                            type="text"
                            value={insuranceCarrier}
                            onChange={(e) => setInsuranceCarrier(e.target.value)}
                            placeholder="e.g. Travelers Commercial ($2M)"
                            className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Notice for Option 2 */}
                  {verificationChoice === "no_documents" && (
                    <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
                      <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold block">Small / Independent Contractor Notice</span>
                        <p className="text-[11px] text-amber-800 mt-0.5 leading-relaxed">
                          You will be able to quote and dispatch for work orders. Your public profile and quotes will show as standard/unverified until you upload credentials in your Contractor Hub.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Trade Category Selection */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Commercial Trade Categories You Offer (Select all that apply) *
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {TRADE_CATEGORIES.map((trade) => {
                      const isChecked = selectedTrades.includes(trade);
                      return (
                        <button
                          key={trade}
                          type="button"
                          onClick={() => toggleTrade(trade)}
                          className={`flex items-center gap-2 p-2.5 rounded-lg border text-left text-xs font-medium transition-all ${
                            isChecked
                              ? "bg-emerald-50 border-emerald-500 text-emerald-950 font-bold"
                              : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          <div
                            className={`w-4 h-4 rounded flex items-center justify-center border ${
                              isChecked
                                ? "bg-emerald-600 border-emerald-600 text-white"
                                : "border-slate-300 bg-white"
                            }`}
                          >
                            {isChecked && <CheckCircle2 className="w-3.5 h-3.5" />}
                          </div>
                          <span>{trade}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Emergency Dispatch & Radius */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={emergencyAvailable}
                      onChange={(e) => setEmergencyAvailable(e.target.checked)}
                      className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                    />
                    <span className="text-xs font-semibold text-slate-700">
                      24/7 Emergency Dispatch Available (&lt; 4h)
                    </span>
                  </label>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Dispatch Radius: {serviceRadiusMiles} Miles
                    </label>
                    <input
                      type="range"
                      min={10}
                      max={100}
                      step={5}
                      value={serviceRadiusMiles}
                      onChange={(e) => setServiceRadiusMiles(parseInt(e.target.value))}
                      className="w-full accent-emerald-600"
                    />
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || uploadingDoc}
              className={`w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl font-bold text-sm text-white transition-all shadow-md disabled:opacity-50 ${
                role === "CUSTOMER"
                  ? "bg-slate-900 hover:bg-slate-800"
                  : "bg-emerald-600 hover:bg-emerald-700"
              }`}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Creating your commercial account...</span>
                </>
              ) : (
                <>
                  <span>
                    Complete Registration as {role === "CUSTOMER" ? "Customer (Store Owner)" : "Commercial Contractor"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-500">
          Loading registration...
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
