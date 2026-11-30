"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Building2,
  Wrench,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  ChevronDown,
  Store,
  Layers,
  PhoneCall,
} from "lucide-react";

interface PublicNavProps {
  isDev?: boolean;
}

export default function PublicNav({ isDev = false }: PublicNavProps) {
  const [demoMenuOpen, setDemoMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link href={isDev ? "/dev" : "/"} className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center text-emerald-400 font-bold shadow-sm group-hover:bg-slate-800 transition-colors">
              <Building2 className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-slate-900 text-lg leading-tight tracking-tight">
                TradeBridge
              </span>
              <span className="text-[10px] font-bold tracking-wider uppercase text-emerald-700">
                {isDev ? "Commercial (Dev Demo Active)" : "Commercial Marketplace"}
              </span>
            </div>
          </Link>

          {/* Center Navigation Links */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-semibold text-slate-600">
            <Link
              href="#how-it-works"
              className="hover:text-slate-900 transition-colors py-1 hover:border-b-2 hover:border-emerald-600"
            >
              How It Works
            </Link>
            <Link
              href="#for-stores"
              className="hover:text-slate-900 transition-colors py-1 hover:border-b-2 hover:border-emerald-600"
            >
              For Store Owners
            </Link>
            <Link
              href="#for-contractors"
              className="hover:text-slate-900 transition-colors py-1 hover:border-b-2 hover:border-emerald-600"
            >
              For Contractors
            </Link>
            <Link
              href="#trades"
              className="hover:text-slate-900 transition-colors py-1 hover:border-b-2 hover:border-emerald-600"
            >
              Verified Trades
            </Link>
            <Link
              href="#compliance"
              className="hover:text-slate-900 transition-colors py-1 hover:border-b-2 hover:border-emerald-600 flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>COI & Compliance</span>
            </Link>
          </nav>

          {/* Action CTAs */}
          <div className="flex items-center gap-3">
            {/* Live Demo Dropdown ONLY visible in Dev Mode */}
            {isDev && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setDemoMenuOpen(!demoMenuOpen)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-slate-900 bg-emerald-50 hover:bg-emerald-100/80 px-3 py-2 rounded-lg transition-all border border-emerald-200"
                >
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                  <span>1-Click Live Demos</span>
                  <ChevronDown className="w-3 h-3 text-slate-500" />
                </button>

                {demoMenuOpen && (
                  <div
                    onMouseLeave={() => setDemoMenuOpen(false)}
                    className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 text-left animate-pop-in"
                  >
                    <div className="px-3 py-1.5 border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Instant Interactive Evaluation
                    </div>
                    <Link
                      href="/login?demo=customer"
                      onClick={() => setDemoMenuOpen(false)}
                      className="flex items-start gap-2.5 px-3 py-2.5 hover:bg-emerald-50/60 transition-colors"
                    >
                      <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 mt-0.5">
                        <Store className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900">Store Customer Portal</div>
                        <div className="text-[11px] text-slate-500">
                          Metro Retail (14 Store Locations)
                        </div>
                      </div>
                    </Link>
                    <Link
                      href="/login?demo=admin"
                      onClick={() => setDemoMenuOpen(false)}
                      className="flex items-start gap-2.5 px-3 py-2.5 hover:bg-slate-100 transition-colors"
                    >
                      <div className="w-7 h-7 rounded-lg bg-slate-900 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                        <Wrench className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900">Contractor Hub</div>
                        <div className="text-[11px] text-slate-500">
                          Apex Commercial Mechanical
                        </div>
                      </div>
                    </Link>
                  </div>
                )}
              </div>
            )}

            <Link
              href={isDev ? "/login?dev=true" : "/login"}
              className="text-sm font-bold text-slate-700 hover:text-slate-900 px-3.5 py-2 rounded-lg hover:bg-slate-100 transition-colors"
            >
              Sign In
            </Link>

            <Link
              href="/register"
              className="text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 px-4 py-2 rounded-xl shadow-sm hover:shadow transition-all flex items-center gap-1.5"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4 text-emerald-400" />
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
