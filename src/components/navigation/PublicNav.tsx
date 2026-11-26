"use client";

import Link from "next/link";
import { Wrench, Shield, ArrowRight, Building2, User } from "lucide-react";

export default function PublicNav() {
  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center text-emerald-400 font-bold shadow-md">
            <Building2 className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-slate-900 text-lg leading-tight tracking-tight">
              TradeBridge
            </span>
            <span className="text-[10px] font-semibold tracking-widest uppercase text-emerald-600">
              Commercial
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
          <Link href="/#for-stores" className="hover:text-slate-900 transition-colors">
            For Store Owners
          </Link>
          <Link href="/#for-contractors" className="hover:text-slate-900 transition-colors">
            For Service Contractors
          </Link>
          <Link href="/#trades" className="hover:text-slate-900 transition-colors">
            Trade Categories
          </Link>
          <Link href="/#stats" className="hover:text-slate-900 transition-colors">
            Platform Stats
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="text-sm font-semibold text-slate-700 hover:text-slate-900 px-3.5 py-2 rounded-lg hover:bg-slate-100 transition-colors"
          >
            Log In
          </Link>
          <Link
            href="/register"
            className="text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 px-4 py-2 rounded-lg shadow-sm transition-all flex items-center gap-1.5"
          >
            <span>Get Started</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </header>
  );
}
