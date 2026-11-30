import Link from "next/link";
import {
  Store,
  Wrench,
  Star,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  Phone,
  CheckCircle,
  MapPin,
  Clock,
  Filter,
  CheckCircle2,
  Info,
  FileCheck,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { TRADE_CATEGORIES } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function CustomerProvidersPage({
  searchParams,
}: {
  searchParams: { trade?: string; emergency?: string; verified?: string };
}) {
  const selectedTrade = searchParams.trade || "ALL";
  const emergencyOnly = searchParams.emergency === "true";
  const verifiedOnly = searchParams.verified === "true";

  const where: any = {};
  if (emergencyOnly) {
    where.emergencyAvailable = true;
  }
  if (verifiedOnly) {
    where.isVerified = true;
  }
  if (selectedTrade !== "ALL") {
    where.trades = {
      some: { tradeCategory: selectedTrade },
    };
  }

  const [providers, totalCount, verifiedCount] = await Promise.all([
    prisma.serviceProviderProfile.findMany({
      where,
      include: {
        trades: true,
        technicians: true,
        reviews: {
          take: 2,
          orderBy: { createdAt: "desc" },
          include: {
            customer: { select: { name: true } },
          },
        },
      },
      orderBy: [{ isVerified: "desc" }, { rating: "desc" }],
    }),
    prisma.serviceProviderProfile.count(),
    prisma.serviceProviderProfile.count({ where: { isVerified: true } }),
  ]);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
            <Wrench className="w-4 h-4" />
            <span>Commercial Trades & Contractor Directory</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Commercial Contractors Directory
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Browse verified commercial contractors with validated trade certificates, or dispatch registered independent pros.
          </p>
        </div>

        <Link
          href="/customer/jobs/new"
          className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm px-4 py-2.5 rounded-xl transition-all shadow-sm shrink-0"
        >
          <span>Post an Open Work Order</span>
          <ArrowRight className="w-4 h-4 text-emerald-400" />
        </Link>
      </div>

      {/* Verification & Trust Metrics Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50 to-slate-50 border border-emerald-200/90 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="font-bold text-slate-900 block">
              Contractor Verification Protocol
            </span>
            <span className="text-slate-600 text-[11px]">
              Contractors with the green badge have uploaded state trade licenses or $1M+ COI certificates. Small contractors can register unverified.
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold text-slate-700">
          <span className="flex items-center gap-1.5">
            <span className="font-bold text-emerald-800 font-mono text-sm">{verifiedCount}</span>
            <span>Verified Contractors</span>
          </span>
          <span className="text-slate-300">•</span>
          <span className="flex items-center gap-1.5">
            <span className="font-bold text-slate-900 font-mono text-sm">{totalCount}</span>
            <span>Total Available</span>
          </span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 pb-2">
        {/* All Tab */}
        <Link
          href="/customer/providers"
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            selectedTrade === "ALL" && !emergencyOnly && !verifiedOnly
              ? "bg-slate-900 text-white shadow-xs"
              : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200"
          }`}
        >
          All Contractors
        </Link>

        {/* Verified Only Filter */}
        <Link
          href={`/customer/providers?${new URLSearchParams({
            ...(selectedTrade !== "ALL" ? { trade: selectedTrade } : {}),
            ...(emergencyOnly ? { emergency: "true" } : {}),
            ...(!verifiedOnly ? { verified: "true" } : {}),
          }).toString()}`}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
            verifiedOnly
              ? "bg-emerald-700 text-white shadow-xs"
              : "bg-white text-emerald-800 border border-emerald-300 hover:bg-emerald-50"
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>Verified Contractors Only</span>
        </Link>

        {/* Trades */}
        {TRADE_CATEGORIES.map((trade) => {
          const isActive = selectedTrade === trade;
          return (
            <Link
              key={trade}
              href={`/customer/providers?${new URLSearchParams({
                trade,
                ...(emergencyOnly ? { emergency: "true" } : {}),
                ...(verifiedOnly ? { verified: "true" } : {}),
              }).toString()}`}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                isActive
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              {trade}
            </Link>
          );
        })}

        {/* Emergency filter */}
        <Link
          href={`/customer/providers?${new URLSearchParams({
            ...(selectedTrade !== "ALL" ? { trade: selectedTrade } : {}),
            ...(!emergencyOnly ? { emergency: "true" } : {}),
            ...(verifiedOnly ? { verified: "true" } : {}),
          }).toString()}`}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
            emergencyOnly
              ? "bg-red-600 text-white shadow-xs"
              : "bg-white text-red-700 border border-red-200 hover:bg-red-50"
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>24/7 Emergency Dispatch</span>
        </Link>
      </div>

      {/* Directory Grid */}
      {providers.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200">
          <Filter className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <h3 className="font-bold text-slate-900 text-base">No contractors match your filter</h3>
          <p className="text-xs text-slate-500 mt-1 mb-4">
            Try resetting your filters or post an open work order to request custom bids.
          </p>
          <Link
            href="/customer/providers"
            className="text-xs font-bold text-emerald-700 hover:underline"
          >
            Reset all filters
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {providers.map((provider) => {
            return (
              <div
                key={provider.id}
                className={`bg-white rounded-2xl border shadow-xs p-6 flex flex-col justify-between hover:border-slate-300 transition-all ${
                  provider.isVerified
                    ? "border-emerald-200/90 ring-1 ring-emerald-500/10"
                    : "border-slate-200"
                }`}
              >
                <div className="space-y-4">
                  {/* Header & Verification Mark */}
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-slate-900 text-base">
                          {provider.companyName}
                        </h3>

                        {/* Verified Mark Badge */}
                        {provider.isVerified ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold border border-emerald-300">
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                            <span>Verified Contractor</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-medium border border-slate-200">
                            <Info className="w-3 h-3 text-slate-400" />
                            <span>Unverified (Small Business)</span>
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                        <span className="flex items-center text-amber-500 font-bold">
                          ★ {provider.rating.toFixed(1)}
                        </span>
                        <span>•</span>
                        <span>{provider.totalReviews} verified commercial reviews</span>
                      </div>
                    </div>

                    {provider.emergencyAvailable && (
                      <span className="text-[10px] font-bold uppercase tracking-wider bg-red-100 text-red-800 border border-red-200 px-2 py-0.5 rounded-full shrink-0">
                        24/7 Emergency
                      </span>
                    )}
                  </div>

                  {/* Bio / Services */}
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {provider.bio ||
                      "Licensed commercial contractor offering diagnostic, preventative, and emergency maintenance services."}
                  </p>

                  {/* Offered Trades Badges */}
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                      Offered Commercial Trades
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {provider.trades.map((t) => (
                        <span
                          key={t.id}
                          className="text-xs bg-slate-100 text-slate-800 font-semibold px-2.5 py-1 rounded-md"
                        >
                          {t.tradeCategory}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Verification Credentials Card */}
                  <div className="bg-slate-50 rounded-xl p-3 text-xs space-y-1.5 border border-slate-100 text-slate-600">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {provider.isVerified ? (
                          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <Info className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                        <span>
                          Status:{" "}
                          <strong className={provider.isVerified ? "text-emerald-800" : "text-slate-700"}>
                            {provider.isVerified ? "Credentials Verified" : "Unverified Registered Contractor"}
                          </strong>
                        </span>
                      </div>

                      {provider.documentType && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium">
                          {provider.documentType}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <CheckCircle className={`w-4 h-4 shrink-0 ${provider.isVerified ? "text-emerald-600" : "text-slate-400"}`} />
                      <span>License: <strong>{provider.licenseNumber}</strong></span>
                    </div>

                    <div className="flex items-center gap-2">
                      <CheckCircle className={`w-4 h-4 shrink-0 ${provider.isVerified ? "text-emerald-600" : "text-slate-400"}`} />
                      <span>Insurance: {provider.insuranceCarrier}</span>
                    </div>

                    <div className="flex items-center gap-2 text-slate-500">
                      <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>
                        Service Radius: {provider.serviceRadiusMiles} Miles from {provider.city}, {provider.state}
                      </span>
                    </div>
                  </div>

                  {/* Recent Review Snippet */}
                  {provider.reviews.length > 0 && (
                    <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-100 text-xs space-y-1">
                      <span className="font-semibold text-emerald-950 block">Customer Review:</span>
                      <p className="italic text-slate-700">&ldquo;{provider.reviews[0].comment}&rdquo;</p>
                      <span className="text-[10px] text-slate-400 block">
                        — {provider.reviews[0].customer.name} (Customer)
                      </span>
                    </div>
                  )}
                </div>

                {/* Action: Request Direct Quote */}
                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-500">
                    {provider.technicians.length} Technicians Active
                  </span>

                  <Link
                    href={`/customer/jobs/new?providerId=${provider.id}&category=${encodeURIComponent(
                      provider.trades[0]?.tradeCategory || "Plumbing"
                    )}`}
                    className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs py-2 px-3.5 rounded-xl transition-all shadow-2xs"
                  >
                    <span>Request Direct Quote</span>
                    <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
