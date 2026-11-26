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
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { TRADE_CATEGORIES } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function CustomerProvidersPage({
  searchParams,
}: {
  searchParams: { trade?: string; emergency?: string };
}) {
  const selectedTrade = searchParams.trade || "ALL";
  const emergencyOnly = searchParams.emergency === "true";

  const where: any = {};
  if (emergencyOnly) {
    where.emergencyAvailable = true;
  }
  if (selectedTrade !== "ALL") {
    where.trades = {
      some: { tradeCategory: selectedTrade },
    };
  }

  const providers = await prisma.serviceProviderProfile.findMany({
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
    orderBy: { rating: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Commercial Service Directory
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Browse verified commercial contractors with verified trade licenses and liability insurance.
          </p>
        </div>

        <Link
          href="/customer/jobs/new"
          className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm px-4 py-2.5 rounded-xl transition-all shadow-sm"
        >
          <span>Post an Open Work Order</span>
          <ArrowRight className="w-4 h-4 text-emerald-400" />
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 pb-2">
        <Link
          href="/customer/providers"
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            selectedTrade === "ALL" && !emergencyOnly
              ? "bg-slate-900 text-white shadow-xs"
              : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200"
          }`}
        >
          All Trades
        </Link>

        {TRADE_CATEGORIES.map((trade) => {
          const isActive = selectedTrade === trade;
          return (
            <Link
              key={trade}
              href={`/customer/providers?trade=${encodeURIComponent(trade)}`}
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

        <Link
          href={`/customer/providers?emergency=${emergencyOnly ? "false" : "true"}`}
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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {providers.map((provider) => {
          return (
            <div
              key={provider.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 flex flex-col justify-between hover:border-slate-300 transition-all"
            >
              <div className="space-y-4">
                {/* Header */}
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      {provider.companyName}
                    </h3>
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
                  {provider.bio || "Commercial contractor offering licensed diagnostic and maintenance services."}
                </p>

                {/* Offered Trades Badges */}
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                    Certified Trades
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {provider.trades.map((t) => (
                      <span
                        key={t.id}
                        className="text-xs bg-slate-100 text-slate-800 font-medium px-2.5 py-1 rounded-md"
                      >
                        {t.tradeCategory}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Credentials */}
                <div className="bg-slate-50 rounded-xl p-3 text-xs space-y-1.5 border border-slate-100 text-slate-600">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>License: <strong>{provider.licenseNumber}</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Insurance: {provider.insuranceCarrier}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>Service Radius: {provider.serviceRadiusMiles} Miles from {provider.city}, {provider.state}</span>
                  </div>
                </div>

                {/* Recent Review Snippet */}
                {provider.reviews.length > 0 && (
                  <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-100 text-xs space-y-1">
                    <span className="font-semibold text-emerald-950 block">Recent Review:</span>
                    <p className="italic text-slate-700">&ldquo;{provider.reviews[0].comment}&rdquo;</p>
                    <span className="text-[10px] text-slate-400 block">
                      — {provider.reviews[0].customer.name}
                    </span>
                  </div>
                )}
              </div>

              {/* Action: Request Direct Quote */}
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  {provider.technicians.length} Technicians Roster
                </span>

                <Link
                  href={`/customer/jobs/new?providerId=${provider.id}&category=${encodeURIComponent(
                    provider.trades[0]?.tradeCategory || "Plumbing"
                  )}`}
                  className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs py-2 px-3.5 rounded-xl transition-all shadow-2xs"
                >
                  <span>Request Direct Quote</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
