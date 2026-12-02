"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Wrench,
  AlertTriangle,
  Upload,
  Building2,
  Clock,
  DollarSign,
  ArrowRight,
  Loader2,
  ShieldCheck,
  X,
  FileImage,
  Info,
} from "lucide-react";
import { TRADE_CATEGORIES, TRADE_DETAILS, URGENCY_LEVELS } from "@/lib/constants";

function NewJobForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [title, setTitle] = useState("");
  const [tradeCategory, setTradeCategory] = useState<string>(TRADE_CATEGORIES[0]);
  const [urgency, setUrgency] = useState<string>("STANDARD");
  const [storeLocationId, setStoreLocationId] = useState("");
  const [locations, setLocations] = useState<any[]>([]);
  const [description, setDescription] = useState("");
  const [preferredTimeWindow, setPreferredTimeWindow] = useState("");
  const [budgetMin, setBudgetMin] = useState("");
  const [budgetMax, setBudgetMax] = useState("");
  const [accessNotes, setAccessNotes] = useState("");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [targetProviderId, setTargetProviderId] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  // Read prefilled query parameters (e.g. from Assistant walkthrough or Cost Estimator)
  useEffect(() => {
    const cat = searchParams.get("category") || searchParams.get("trade");
    if (cat) {
      const match = TRADE_CATEGORIES.find(
        (t) => t.toLowerCase() === cat.toLowerCase()
      );
      if (match) {
        setTradeCategory(match);
      }
    }

    const prefilledTitle = searchParams.get("title");
    if (prefilledTitle) {
      setTitle(prefilledTitle);
    }

    const urg = searchParams.get("urgency")?.toUpperCase();
    if (urg && ["EMERGENCY", "URGENT", "STANDARD"].includes(urg)) {
      setUrgency(urg);
    }

    const providerId = searchParams.get("providerId");
    if (providerId) {
      setTargetProviderId(providerId);
    }
  }, [searchParams]);

  const repeatId = searchParams.get("repeat");
  const [preparing, setPreparing] = useState(true);
  const [previousProvider, setPreviousProvider] = useState("");
  // Fetch customer locations
  useEffect(() => {
    let active = true;
    setPreparing(true);
    async function prepare() {
      try {
        const [locationsRes, jobRes] = await Promise.all([
          fetch("/api/customer/locations"),
          repeatId ? fetch("/api/jobs/" + encodeURIComponent(repeatId)) : null,
        ]);
        if (!locationsRes.ok || (jobRes && !jobRes.ok)) throw new Error("Could not load booking details.");
        const { locations } = await locationsRes.json();
        const prior = jobRes ? (await jobRes.json()).job : null;
        if (!active) return;
        setLocations(locations);
        const branch = prior ? locations.find((location: { id: string }) => location.id === prior.storeLocationId) : locations[0];
        setStoreLocationId(branch?.id || "");
        setAccessNotes((branch && prior?.accessNotes) || branch?.accessNotes || "");
        if (prior?.status === "COMPLETED") {
          setTitle(prior.title);
          setTradeCategory(prior.tradeCategory);
          setDescription(prior.description);
          const provider = prior.quotes.find((q: { status: string }) => q.status === "ACCEPTED")?.provider;
          setTargetProviderId(provider?.id || null);
          setPreviousProvider(provider?.companyName || "");
        }
      } catch {
        if (active) setError("Booking details could not be loaded. Review the fields before submitting.");
      } finally {
        if (active) setPreparing(false);
      }
    }
    prepare();
    return () => { active = false; };
  }, [repeatId]);

  const handleLocationChange = (locId: string) => {
    setStoreLocationId(locId);
    setAccessNotes(locations.find(location => location.id === locId)?.accessNotes || "");
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to upload photo.");
      }

      setPhotoUrl(data.url);
    } catch (err: any) {
      setError(err.message || "Failed to upload file.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          tradeCategory,
          urgency,
          storeLocationId,
          description,
          preferredTimeWindow,
          budgetMin: budgetMin ? parseFloat(budgetMin) : null,
          budgetMax: budgetMax ? parseFloat(budgetMax) : null,
          accessNotes,
          photoUrl,
          targetProviderId,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create commercial job post.");
      }

      router.push(`/customer/jobs/${data.job.id}`);
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Failed to submit request.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Top Banner */}
      <div>
        <Link
          href="/customer/dashboard"
          className="text-xs font-semibold text-slate-500 hover:text-slate-800 mb-2 inline-block"
        >
          ← Back to Dashboard
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Post a Commercial Service Request
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Provide your store details and commercial specifications to receive competitive bids from
          licensed local contractors.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {preparing ? <p role="status">Loading branch and booking details…</p> : null}
      {previousProvider && targetProviderId && <p>Inviting {previousProvider} · <button type="button" className="underline" onClick={() => setTargetProviderId(null)}>Open to other contractors</button></p>}
      <form hidden={preparing} onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-8">
        {/* Section 1: Urgency & Trade */}
        <div className="space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            1. Trade Category & Response Urgency
          </h2>

          {/* Urgency Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Select Response Urgency *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {URGENCY_LEVELS.map((lvl) => {
                const isSelected = urgency === lvl.id;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => setUrgency(lvl.id)}
                    className={`p-3.5 rounded-xl border text-left transition-all ${
                      isSelected
                        ? "bg-slate-900 text-white border-slate-900 shadow-sm ring-2 ring-emerald-500/20"
                        : "bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200"
                    }`}
                  >
                    <div className="font-bold text-xs flex items-center justify-between mb-1">
                      <span>{lvl.label}</span>
                      {lvl.id === "EMERGENCY" && (
                        <span className="text-red-400 font-mono text-[10px]">DISPATCH</span>
                      )}
                    </div>
                    <p
                      className={`text-[11px] leading-relaxed ${
                        isSelected ? "text-slate-300" : "text-slate-500"
                      }`}
                    >
                      {lvl.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Trade Category Dropdown */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Commercial Trade Specialty *
              </label>
              <select
                value={tradeCategory}
                onChange={(e) => setTradeCategory(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              >
                {TRADE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Store Location / Branch *
              </label>
              <select
                required={locations.length > 0}
                value={storeLocationId}
                onChange={(e) => handleLocationChange(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              >
                {!storeLocationId && <option value="">Choose branch</option>}
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name} ({loc.address}, {loc.city})
                  </option>
                ))}
              </select>
              <div className="text-right mt-1">
                <Link
                  href="/customer/settings"
                  className="text-[11px] font-semibold text-emerald-700 hover:underline"
                >
                  + Add or edit store branches
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Issue Details */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            2. Problem Title & Equipment Description
          </h2>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Job Title / Brief Summary *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Walk-in dairy cooler temperature alarm (48°F)"
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Detailed Issue Description *
            </label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe equipment symptoms, error codes, model numbers, when it started, and operational impact..."
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Preferred Time Window
              </label>
              <input
                type="text"
                value={preferredTimeWindow}
                onChange={(e) => setPreferredTimeWindow(e.target.value)}
                placeholder="e.g. Before 11 AM or ASAP"
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Target Budget Min ($)
              </label>
              <input
                type="number"
                value={budgetMin}
                onChange={(e) => setBudgetMin(e.target.value)}
                placeholder="e.g. 400"
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Target Budget Max ($)
              </label>
              <input
                type="number"
                value={budgetMax}
                onChange={(e) => setBudgetMax(e.target.value)}
                placeholder="e.g. 1200"
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Commercial Access & Photo Attachments */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            3. Commercial Site Access & Photos
          </h2>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Commercial Access Notes & Site Instructions
            </label>
            <textarea
              rows={2}
              value={accessNotes}
              onChange={(e) => setAccessNotes(e.target.value)}
              placeholder="e.g. Loading dock bay 2, freight elevator code #4491, roof access ladder in rear warehouse, store manager Sarah Jenkins (555-234-5678)"
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Clear access notes allow contractors to arrive with the right equipment and security clearances.
            </p>
          </div>

          {/* Photo Upload Handler */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Attach Issue or Equipment Plate Photo
            </label>

            {photoUrl ? (
              <div className="relative inline-block border border-slate-200 rounded-xl overflow-hidden bg-slate-50 p-2">
                <img
                  src={photoUrl}
                  alt="Job issue attachment"
                  className="w-48 h-32 object-cover rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => setPhotoUrl(null)}
                  className="absolute top-3 right-3 bg-slate-900/80 hover:bg-slate-900 text-white p-1 rounded-full text-xs transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="border-2 border-dashed border-slate-300 hover:border-emerald-500/60 rounded-xl p-6 text-center bg-slate-50/60 transition-colors">
                <input
                  type="file"
                  id="job-photo"
                  accept="image/png, image/jpeg, image/webp"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <label
                  htmlFor="job-photo"
                  className="cursor-pointer flex flex-col items-center justify-center gap-1.5"
                >
                  <Upload className="w-6 h-6 text-slate-400" />
                  <span className="text-xs font-semibold text-slate-700">
                    {uploading ? "Uploading to local storage..." : "Click to upload equipment photo"}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    PNG, JPEG, or WEBP up to 10MB
                  </span>
                </label>
              </div>
            )}
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <Link
            href="/customer/jobs"
            className="text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={preparing || loading || uploading}
            className="flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm px-6 py-3 rounded-xl transition-all shadow-md disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Publishing Request...</span>
              </>
            ) : (
              <>
                <span>Publish Commercial Work Order</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function NewJobPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-slate-500">Loading form...</div>}>
      <NewJobForm />
    </Suspense>
  );
}
