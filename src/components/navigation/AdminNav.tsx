"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Wrench,
  TrendingUp,
  Inbox,
  Clock,
  Users,
  Sliders,
  LogOut,
  ShieldCheck,
  Star,
  Zap,
} from "lucide-react";
import { useState } from "react";

interface AdminNavProps {
  user: {
    name: string;
    email: string;
    providerProfile?: {
      companyName: string;
      rating: number;
      licenseNumber?: string;
      isVerified?: boolean;
      verificationStatus?: string;
      verificationDocUrl?: string | null;
      verificationDocName?: string | null;
    } | null;
  };
}

export default function AdminNav({ user }: AdminNavProps) {
  const pathname = usePathname();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  };

  const navLinks = [
    { href: "/admin/dashboard", label: "Demand Center", icon: TrendingUp },
    { href: "/admin/leads", label: "Leads Board", icon: Inbox },
    { href: "/admin/jobs", label: "Active Dispatches", icon: Clock },
    { href: "/admin/agreements", label: "Service Agreements", icon: ShieldCheck },
    { href: "/admin/customers", label: "Store Customers", icon: Users },
    { href: "/admin/services", label: "Trade Specialties & Verification", icon: Sliders },
  ];

  const companyName = user.providerProfile?.companyName || user.name;
  const rating = user.providerProfile?.rating || 4.9;

  return (
    <header className="sticky top-0 z-40 bg-slate-950 border-b border-slate-800 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Portal Identity */}
          <div className="flex items-center gap-5">
            <Link href="/admin/dashboard" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-bold shadow-xs">
                <Wrench className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-white text-base leading-tight tracking-tight">
                  TradeBridge
                </span>
                <span className="text-[10px] font-bold tracking-wider uppercase text-emerald-400">
                  Contractor Hub
                </span>
              </div>
            </Link>

            {/* License & Verification Badge */}
            <div className="hidden lg:flex items-center border-l border-slate-800 pl-4">
              {user.providerProfile?.isVerified ? (
                <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-emerald-950/50 border border-emerald-500/50 text-xs text-emerald-300">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="font-semibold text-white">{companyName}</span>
                  <span className="text-slate-500">•</span>
                  <span className="text-emerald-400 font-bold text-[11px] tracking-wide">
                    Verified Contractor
                  </span>
                </div>
              ) : (
                <Link
                  href="/admin/services"
                  className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-amber-950/40 border border-amber-500/40 text-xs text-amber-300 hover:bg-amber-950/60 transition-colors"
                  title="Upload credentials to get verified"
                >
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                  <span className="font-semibold text-white">{companyName}</span>
                  <span className="text-slate-500">•</span>
                  <span className="text-amber-400 font-medium text-[11px]">
                    Unverified • Get Verified →
                  </span>
                </Link>
              )}
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive =
                pathname === link.href ||
                (link.href !== "/admin/dashboard" && pathname.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                    isActive
                      ? "bg-slate-800 text-emerald-400 shadow-xs border border-slate-700"
                      : "text-slate-300 hover:text-white hover:bg-slate-900"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* User Profile & Quick Leads Shortcut */}
          <div className="flex items-center gap-3">
            <Link
              href="/admin/leads"
              className="hidden sm:inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition-all shadow-xs"
            >
              <Inbox className="w-4 h-4" />
              <span>Browse Leads</span>
            </Link>

            <div className="flex items-center gap-3 pl-2 border-l border-slate-800">
              <div className="hidden sm:flex flex-col items-end text-right">
                <span className="text-xs font-bold text-white leading-tight">
                  {user.name}
                </span>
                <span className="text-[10px] text-slate-400 flex items-center gap-1">
                  <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                  <span className="font-semibold text-white">{rating}</span> Rating • Master Contractor
                </span>
              </div>

              <button
                onClick={handleLogout}
                disabled={loggingOut}
                title="Log out"
                className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-950/30 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation bar */}
        <div className="md:hidden py-2 border-t border-slate-800 flex items-center justify-between overflow-x-auto no-scrollbar gap-1 text-xs">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg shrink-0 text-xs font-bold ${
                  isActive
                    ? "bg-slate-800 text-emerald-400"
                    : "text-slate-400 hover:bg-slate-900"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </header>
  );
}
