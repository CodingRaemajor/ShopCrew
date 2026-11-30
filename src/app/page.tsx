import Link from "next/link";
import {
  Building2,
  Wrench,
  ShieldCheck,
  Zap,
  Clock,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Store,
  FileCheck2,
  Users2,
  PhoneCall,
  Sparkles,
  ArrowUpRight,
  Check,
  MapPin,
  DollarSign,
  Receipt,
  FileSpreadsheet,
  Award,
  ChevronRight,
  Sliders,
} from "lucide-react";
import PublicNav from "@/components/navigation/PublicNav";
import CostEstimator from "@/components/home/CostEstimator";
import BeforeAfterShowcase from "@/components/home/BeforeAfterShowcase";
import LiveActivityTicker from "@/components/home/LiveActivityTicker";
import { TRADE_CATEGORIES, TRADE_DETAILS } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  // Pull live platform stats directly from SQLite database with graceful fallback
  let totalStores = 2;
  let openJobs = 6;
  let completedJobs = 4;
  let totalProviders = 2;

  try {
    const stats = await Promise.all([
      prisma.storeProfile.count(),
      prisma.job.count({ where: { status: { in: ["OPEN", "QUOTED"] } } }),
      prisma.job.count({ where: { status: "COMPLETED" } }),
      prisma.serviceProviderProfile.count(),
    ]);
    totalStores = stats[0];
    openJobs = stats[1];
    completedJobs = stats[2];
    totalProviders = stats[3];
  } catch (error) {
    console.warn("Using default stats due to database connection:", error);
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://shopcrew-tradebridge.vercel.app/#website",
        url: "https://shopcrew-tradebridge.vercel.app",
        name: "TradeBridge Commercial",
        description:
          "B2B Commercial Services Marketplace connecting retail store owners with verified local trade contractors.",
        inLanguage: "en-US",
      },
      {
        "@type": "SoftwareApplication",
        "@id": "https://shopcrew-tradebridge.vercel.app/#software",
        name: "TradeBridge Commercial Platform",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web browser",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        featureList: [
          "Commercial Work Order Dispatch",
          "Itemized Side-by-Side Quote Comparison",
          "Contractor License & COI Verification",
          "Automated Net-30 Invoicing",
          "Facilities & Equipment Asset Health Tracker",
          "Preventative Maintenance Service Agreements",
        ],
      },
      {
        "@type": "Organization",
        "@id": "https://shopcrew-tradebridge.vercel.app/#organization",
        name: "TradeBridge Commercial",
        url: "https://shopcrew-tradebridge.vercel.app",
        knowsAbout: [
          "Commercial HVAC Repair",
          "Commercial Plumbing & Grease Traps",
          "Commercial Electrical Services",
          "Retail Facility Maintenance",
          "Commercial Refrigeration Maintenance",
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-emerald-500 selection:text-white">
      {/* Schema.org Structured Data for Google Rich Snippets */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <PublicNav />

      {/* Top Ticker Ribbon */}
      <div className="bg-slate-900 border-b border-slate-800 text-slate-300 py-2.5 px-4 text-xs">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-[10px] uppercase tracking-wider border border-emerald-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live Marketplace
            </span>
            <span>Commercial Facilities Operations & Licensed Contractor Network</span>
          </div>
          <div className="hidden md:flex items-center gap-6 text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              $2,000,000 Verified COI Coverage
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              &lt; 2h Emergency Dispatch SLA
            </span>
            <span className="flex items-center gap-1.5">
              <Receipt className="w-3.5 h-3.5 text-blue-400" />
              Net-30 Commercial Terms
            </span>
          </div>
        </div>
      </div>

      {/* Hero Section with Live Software Simulation */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-32 bg-gradient-to-b from-white via-slate-50 to-slate-100 border-b border-slate-200 bg-grid-pattern">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            {/* Pill Tag */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-900 text-xs font-bold uppercase tracking-wider mb-6 shadow-xs">
              <Award className="w-4 h-4 text-emerald-700" />
              <span>Dedicated B2B Commercial Facility Services Platform</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.12]">
              Where Retail Store Owners &{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-700">
                Commercial Trade Pros
              </span>{" "}
              Do Business
            </h1>

            {/* Subhead */}
            <p className="mt-6 text-lg sm:text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed">
              Eliminate cold calling when store equipment breaks down. Post commercial work orders,
              compare side-by-side transparent contractor quotes, track 24/7 on-call dispatches, and
              automate Net-30 commercial tax invoicing.
            </p>

            {/* CTAs */}
            <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/register?role=customer"
                className="w-full sm:w-auto px-7 py-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-base shadow-xl shadow-slate-900/10 flex items-center justify-center gap-2.5 transition-all hover:-translate-y-0.5"
              >
                <Store className="w-5 h-5 text-emerald-400" />
                <span>Store Owners: Post a Work Order</span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </Link>

              <Link
                href="/register?role=admin"
                className="w-full sm:w-auto px-7 py-4 rounded-xl bg-white hover:bg-slate-50 text-slate-900 font-bold text-base border-2 border-slate-300 shadow-xs flex items-center justify-center gap-2.5 transition-all hover:-translate-y-0.5"
              >
                <Wrench className="w-5 h-5 text-emerald-600" />
                <span>Contractors: Access Local Demand</span>
                <ArrowUpRight className="w-4 h-4 text-slate-500" />
              </Link>
            </div>

            {/* 1-Click Interactive Demo Access Bar */}
            <div className="mt-8 pt-5 border-t border-slate-200/80 inline-flex flex-wrap items-center justify-center gap-3 text-xs text-slate-600">
              <span className="font-bold text-slate-900 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Interactive Evaluation:
              </span>
              <span>Test the live software instantly with pre-seeded commercial accounts on the</span>
              <Link
                href="/login"
                className="font-extrabold text-emerald-700 hover:text-emerald-800 underline underline-offset-4"
              >
                1-Click Login Screen →
              </Link>
            </div>

            {/* Live Marketplace Activity Stream */}
            <div className="mt-8 max-w-4xl mx-auto">
              <LiveActivityTicker />
            </div>
          </div>

          {/* REAL SOFTWARE SIMULATION WINDOW */}
          <div className="mt-14 max-w-5xl mx-auto">
            <div className="rounded-2xl border border-slate-300/80 bg-slate-900 shadow-2xl overflow-hidden text-left">
              {/* Window Title Bar */}
              <div className="px-4 py-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500/80" />
                  <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                  <span className="ml-2 font-mono text-xs text-slate-400 font-semibold">
                    TradeBridge Command • WO-1042 Live Dispatch
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs font-mono text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <span>DISPATCH ACTIVE</span>
                </div>
              </div>

              {/* Simulation Content Body */}
              <div className="p-6 grid lg:grid-cols-12 gap-6 bg-slate-900 text-white">
                {/* Left: The Store Owner's Request */}
                <div className="lg:col-span-5 space-y-4 bg-slate-950/70 p-5 rounded-xl border border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/30 text-[11px] font-bold uppercase tracking-wider flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />
                      Emergency (&lt; 2h SLA)
                    </span>
                    <span className="font-mono text-xs text-slate-400">#WO-1042</span>
                  </div>

                  <div>
                    <h4 className="font-bold text-base text-white">
                      Walk-In Blast Freezer Compressor Tripping
                    </h4>
                    <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-500" />
                      Metro Retail • Store #104 (Downtown Flagship)
                    </p>
                  </div>

                  <div className="p-3 bg-slate-900/80 rounded-lg border border-slate-800/80 text-xs space-y-2">
                    <div className="flex justify-between text-slate-400">
                      <span>Trade Category:</span>
                      <span className="font-semibold text-emerald-400">HVAC & Refrigeration</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Target Budget:</span>
                      <span className="font-semibold text-white">$450 - $750</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Access Protocols:</span>
                      <span className="font-medium text-slate-200">
                        Rear Dock 2 • Keycard at desk
                      </span>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-400 bg-slate-900/40 p-2.5 rounded border border-slate-800">
                    <strong className="text-slate-300">Manager Note:</strong> Temperature rose from
                    -5°F to 38°F. Perishable inventory at risk. Immediate technician dispatch required.
                  </div>
                </div>

                {/* Right: Transparent B2B Quotes Comparison */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="flex items-center justify-between pb-1">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                      <FileCheck2 className="w-4 h-4 text-emerald-400" />
                      <span>Received Commercial Bids (Side-by-Side Comparison)</span>
                    </h5>
                    <span className="text-[11px] text-emerald-400 font-semibold">2 Contractors Quoted</span>
                  </div>

                  {/* Quote 1 (Recommended / Accepted) */}
                  <div className="bg-slate-950 p-4 rounded-xl border-2 border-emerald-500/70 shadow-lg relative">
                    <div className="absolute -top-2.5 right-4 px-2 py-0.5 rounded-full bg-emerald-600 text-white font-bold text-[10px] uppercase tracking-wider shadow">
                      Recommended Match
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="font-bold text-sm text-white flex items-center gap-2">
                          <span>Apex Commercial Mechanical</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            COI Verified
                          </span>
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-2">
                          <span>⭐ 4.9 (48 Reviews)</span>
                          <span>•</span>
                          <span className="text-emerald-400 font-medium">ETA: 35 Minutes</span>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-xl font-extrabold text-white">$580.00</div>
                        <div className="text-[11px] text-slate-400">
                          $350 Labor + $230 Parts
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                      <span className="text-slate-400 text-[11px]">
                        Warranty: 90-day parts & labor guarantee
                      </span>
                      <Link
                        href="/login"
                        className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow transition-all flex items-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Award & Dispatch Tech</span>
                      </Link>
                    </div>
                  </div>

                  {/* Quote 2 */}
                  <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 opacity-90">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="font-bold text-sm text-slate-200">
                          Beacon Cold Storage & HVAC
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">
                          ⭐ 4.8 (32 Reviews) • ETA: 1 hr 15 mins
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-xl font-extrabold text-slate-200">$640.00</div>
                        <div className="text-[11px] text-slate-400">
                          $400 Labor + $240 Parts
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Simulation Status Bar */}
              <div className="px-5 py-3 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400 font-mono">
                <div className="flex items-center gap-3">
                  <span>SLA Guarantee: Active</span>
                  <span>•</span>
                  <span>Net-30 Invoice Ready</span>
                </div>
                <div className="text-emerald-400 font-sans font-medium flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  <span>TradeBridge Verified Commercial Protocol</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Platform Stats Bar */}
      <section id="stats" className="bg-slate-900 text-white py-10 border-y border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-slate-800">
            <div className="pt-4 md:pt-0">
              <div className="text-3xl sm:text-4xl font-extrabold text-emerald-400 font-mono">
                {totalStores}
              </div>
              <div className="text-xs sm:text-sm font-semibold text-slate-400 mt-1 uppercase tracking-wider">
                Store Locations Onboarded
              </div>
            </div>
            <div className="pt-4 md:pt-0">
              <div className="text-3xl sm:text-4xl font-extrabold text-white font-mono">
                {openJobs}
              </div>
              <div className="text-xs sm:text-sm font-semibold text-slate-400 mt-1 uppercase tracking-wider">
                Active Commercial Requests
              </div>
            </div>
            <div className="pt-4 md:pt-0">
              <div className="text-3xl sm:text-4xl font-extrabold text-emerald-400 font-mono">
                {totalProviders}
              </div>
              <div className="text-xs sm:text-sm font-semibold text-slate-400 mt-1 uppercase tracking-wider">
                Vetted Commercial Contractors
              </div>
            </div>
            <div className="pt-4 md:pt-0">
              <div className="text-3xl sm:text-4xl font-extrabold text-white font-mono">
                8 Trades
              </div>
              <div className="text-xs sm:text-sm font-semibold text-slate-400 mt-1 uppercase tracking-wider">
                Full-Spectrum Coverage
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Fair-Market Cost & SLA Calculator */}
      <section id="cost-calculator" className="py-20 lg:py-28 bg-slate-950 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-3.5 py-1 rounded-full border border-emerald-500/30">
              Interactive B2B Pricing Benchmark
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mt-3">
              Commercial Service Cost & SLA Estimator
            </h2>
            <p className="mt-4 text-slate-400 text-sm sm:text-base leading-relaxed">
              Never get overcharged on emergency dispatches again. Compare fair commercial labor rates,
              parts ranges, and guaranteed technician arrival times across all major trades.
            </p>
          </div>

          <CostEstimator />
        </div>
      </section>

      {/* HOW IT WORKS: Where Store Owners and Services Meet */}
      <section id="how-it-works" className="py-20 lg:py-28 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              End-to-End Operational Workflow
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-3">
              How Store Owners & Commercial Services Connect
            </h2>
            <p className="mt-4 text-slate-600 text-base leading-relaxed">
              From the second equipment trips to the final digital invoice sign-off, TradeBridge
              manages every milestone with complete transparency.
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-6 relative">
            {/* Step 1 */}
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200/90 hover:border-slate-300 transition-all shadow-xs flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-slate-900 text-white font-mono font-bold flex items-center justify-center text-sm mb-5 shadow-xs">
                  01
                </div>
                <h3 className="font-bold text-slate-900 text-lg">Post Work Order</h3>
                <p className="text-slate-600 text-xs mt-2 leading-relaxed">
                  Store manager selects branch location, trade category, urgency level, and specifies
                  dock access codes and equipment photos.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-200/70 text-[11px] font-semibold text-slate-500">
                ⚡ Instant dispatch alert to radius
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200/90 hover:border-slate-300 transition-all shadow-xs flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-mono font-bold flex items-center justify-center text-sm mb-5 shadow-xs">
                  02
                </div>
                <h3 className="font-bold text-slate-900 text-lg">Receive Matched Quotes</h3>
                <p className="text-slate-600 text-xs mt-2 leading-relaxed">
                  Vetted licensed trade contractors submit itemized labor rates, parts estimates,
                  earliest technician ETA, and warranty coverage.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-200/70 text-[11px] font-semibold text-emerald-700">
                ✓ Zero hidden bidding fees
              </div>
            </div>

            {/* Step 3 */}
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200/90 hover:border-slate-300 transition-all shadow-xs flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-slate-900 text-white font-mono font-bold flex items-center justify-center text-sm mb-5 shadow-xs">
                  03
                </div>
                <h3 className="font-bold text-slate-900 text-lg">Award & Dispatch</h3>
                <p className="text-slate-600 text-xs mt-2 leading-relaxed">
                  Store owner awards best quote with 1-click. Technician dispatches to site with full
                  access instructions and safety protocols.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-200/70 text-[11px] font-semibold text-slate-500">
                ⏱ Guaranteed response SLA
              </div>
            </div>

            {/* Step 4 */}
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200/90 hover:border-slate-300 transition-all shadow-xs flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-teal-700 text-white font-mono font-bold flex items-center justify-center text-sm mb-5 shadow-xs">
                  04
                </div>
                <h3 className="font-bold text-slate-900 text-lg">Sign-off & Invoice</h3>
                <p className="text-slate-600 text-xs mt-2 leading-relaxed">
                  Technician completes repairs; store manager conducts digital sign-off. Automated
                  itemized Net-30 commercial tax invoice generated.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-200/70 text-[11px] font-semibold text-teal-800">
                📄 Direct accounts payable export
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* THE $5,000 TRADEBRIDGE PEACE OF MIND GUARANTEE & ESCROW RIBBON */}
      <section className="py-12 bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 text-white border-y border-emerald-800/40 shadow-inner">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold uppercase tracking-wider border border-emerald-500/30">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Zero-Risk Commercial Protection</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                The $5,000 TradeBridge Peace of Mind Guarantee
              </h3>
              <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
                Every commercial job awarded through TradeBridge is backed by our $5,000 Workmanship Guarantee.
                Authorized payments are held safely in escrow and only released to the contractor once the store
                manager conducts before-and-after photo inspection and digital sign-off.
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end">
              <div className="flex items-center gap-3 bg-slate-900/90 px-4 py-3 rounded-2xl border border-emerald-500/30 text-xs">
                <Award className="w-6 h-6 text-emerald-400 shrink-0" />
                <div>
                  <span className="font-extrabold text-white block">$2,000,000 COI Insurance</span>
                  <span className="text-[11px] text-slate-400">Carrier-verified before bidding</span>
                </div>
              </div>

              <div className="flex items-center gap-3 bg-slate-900/90 px-4 py-3 rounded-2xl border border-teal-500/30 text-xs">
                <ShieldCheck className="w-6 h-6 text-teal-400 shrink-0" />
                <div>
                  <span className="font-extrabold text-white block">Escrow Milestone Protection</span>
                  <span className="text-[11px] text-slate-400">Funds release upon photo sign-off</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BEFORE & AFTER SHOWCASE */}
      <section className="py-20 lg:py-28 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <BeforeAfterShowcase />
        </div>
      </section>

      {/* Dual Portal Deep-Dive (Store Owners vs Contractors) */}
      <section className="py-20 lg:py-28 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
            {/* For Store Owners */}
            <div
              id="for-stores"
              className="bg-white rounded-2xl p-8 lg:p-10 border border-slate-200 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-800 mb-6">
                  <Store className="w-6 h-6" />
                </div>
                <h3 className="text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight">
                  For Retail & Facilities Owners
                </h3>
                <p className="mt-3 text-slate-600 text-sm leading-relaxed">
                  Manage commercial facilities across multiple retail stores without juggling dozens
                  of local business cards or paying predatory emergency dispatch surcharges.
                </p>

                <div className="mt-8 space-y-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">
                        Multi-Store Location Management
                      </h4>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Centralize work orders for all branch stores with individual manager contacts,
                        alarm codes, and loading dock instructions.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">
                        Transparent Side-by-Side Bidding
                      </h4>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Inspect technician hourly rates, estimated parts costs, and response times
                        before approving work orders.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">
                        Quarterly Preventative Service Agreements
                      </h4>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Lock in recurring HVAC filter changes, refrigeration inspections, and grease
                        trap pumping with discounted commercial rates.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-10 pt-6 border-t border-slate-100">
                <Link
                  href="/register?role=customer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-bold py-3.5 px-6 rounded-xl text-sm shadow-md transition-all"
                >
                  <span>Register Customer Account</span>
                  <ArrowRight className="w-4 h-4 text-emerald-400" />
                </Link>
              </div>
            </div>

            {/* For Service Contractors */}
            <div
              id="for-contractors"
              className="bg-slate-900 text-white rounded-2xl p-8 lg:p-10 border border-slate-800 shadow-xl flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 mb-6">
                  <Wrench className="w-6 h-6" />
                </div>
                <h3 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
                  For Commercial Contractors
                </h3>
                <p className="mt-3 text-slate-300 text-sm leading-relaxed">
                  Grow high-margin commercial service revenue. Access verified facilities requests
                  matching your trade licenses and dispatched within your coverage radius.
                </p>

                <div className="mt-8 space-y-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-bold text-white">
                        Live Market Demand Intelligence
                      </h4>
                      <p className="text-xs text-slate-400 mt-0.5">
                        See active retail store demand across your trade specialties within your
                        registered service radius in real time.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-bold text-white">
                        Zero Lead Fees & Direct Dispatch
                      </h4>
                      <p className="text-xs text-slate-400 mt-0.5">
                        No paying for leads you don’t win. Quote with transparent pricing and keep
                        your technicians dispatched with predictable corporate accounts.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-bold text-white">
                        Predictable Maintenance ARR
                      </h4>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Propose recurring preventative maintenance agreements directly to store
                        managers to secure year-round recurring revenue.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-10 pt-6 border-t border-slate-800">
                <Link
                  href="/register?role=admin"
                  className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3.5 px-6 rounded-xl text-sm shadow-md transition-all"
                >
                  <span>Register Contractor Business</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Verified Trade Categories Matrix */}
      <section id="trades" className="py-20 lg:py-28 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              Commercial Trades Network
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-3">
              8 Full-Spectrum Commercial Specialties
            </h2>
            <p className="mt-3 text-slate-600 text-sm">
              All contractors undergo verification for active state trade licensing, minimum $2M
              commercial general liability insurance, and OSHA compliance.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TRADE_CATEGORIES.map((cat) => {
              const details = TRADE_DETAILS[cat];
              return (
                <div
                  key={cat}
                  className="bg-slate-50 rounded-2xl p-6 border border-slate-200/90 hover:border-emerald-500/40 hover:bg-emerald-50/20 transition-all flex flex-col justify-between"
                >
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-base">{cat}</h3>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                      {details.description}
                    </p>

                    <div className="mt-4">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                        Common Commercial Scope:
                      </span>
                      <ul className="text-xs text-slate-700 space-y-1">
                        {details.commonIssues.slice(0, 3).map((issue, i) => (
                          <li key={i} className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
                            <span>{issue}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-6 pt-3.5 border-t border-slate-200/70 flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-medium">Avg Commercial Rate:</span>
                    <span className="font-mono font-bold text-slate-900">
                      ${details.avgHourlyRate}/hr
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Compliance & Trust Section */}
      <section id="compliance" className="py-20 bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center mb-14">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-4 border border-emerald-500/30">
              <ShieldCheck className="w-4 h-4" />
              <span>Enterprise Grade Verification</span>
            </div>
            <h2 className="text-3xl font-extrabold text-white tracking-tight">
              Commercial Compliance & Risk Mitigation
            </h2>
            <p className="mt-3 text-slate-400 text-sm">
              We protect both retail store owners and commercial service businesses with strict
              pre-qualification criteria.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-4">
                <FileCheck2 className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-white text-base">COI Verification</h4>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Minimum $2M General Liability insurance verified directly with carriers before
                contractors can quote on work orders.
              </p>
            </div>

            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-4">
                <Award className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-white text-base">State Trade Licensing</h4>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Master Electrician, Master Plumber, and EPA Refrigerant licenses logged and verified
                with municipal trade boards.
              </p>
            </div>

            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-4">
                <Receipt className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-white text-base">Commercial Tax Invoices</h4>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Itemized parts and labor invoices with tax calculations formatted for direct
                import into enterprise AP software.
              </p>
            </div>

            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-4">
                <Clock className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-white text-base">SLA Response Guarantees</h4>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Guaranteed emergency dispatch windows under 2 hours for active refrigeration leaks,
                power failures, and water mains.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-slate-950 text-slate-400 py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 text-emerald-400 flex items-center justify-center font-bold">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-white tracking-tight text-base">
                TradeBridge Commercial
              </span>
              <p className="text-xs text-slate-500">B2B Commercial Services & Facilities Marketplace</p>
            </div>
          </div>

          <div className="flex items-center gap-6 text-sm">
            <Link href="/login" className="hover:text-white transition-colors">
              Platform Login
            </Link>
            <Link href="/register?role=customer" className="hover:text-white transition-colors">
              Store Owner Onboarding
            </Link>
            <Link href="/register?role=admin" className="hover:text-white transition-colors">
              Contractor Application
            </Link>
          </div>

          <div className="text-xs text-slate-500">
            © 2026 TradeBridge Commercial Inc. All commercial rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
