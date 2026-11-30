"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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
  ChevronDown,
  Info,
  Building2,
  ExternalLink,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";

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
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
      if (moreRef.current && !moreRef.current.contains(event.target as Node)) {
        setMoreMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  };

  const primaryLinks = [
    { href: "/admin/dashboard", label: "Demand", icon: TrendingUp },
    { href: "/admin/leads", label: "Leads Board", icon: Inbox },
    { href: "/admin/jobs", label: "Dispatches", icon: Clock },
    { href: "/admin/customers", label: "Customers", icon: Users },
  ];

  const moreLinks = [
    { href: "/admin/agreements", label: "Service Agreements", icon: ShieldCheck, desc: "Annual PM contracts & recurring ARR" },
    { href: "/admin/services", label: "Specialties & Verification", icon: Sliders, desc: "Trade licenses, COI & technician fleet" },
  ];

  const isMoreActive = moreLinks.some(
    (l) => pathname === l.href || pathname.startsWith(l.href)
  );

  const companyName = user.providerProfile?.companyName || user.name;
  const rating = user.providerProfile?.rating || 4.9;
  const isVerified = Boolean(user.providerProfile?.isVerified);
  const initials = companyName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-40 bg-slate-950 border-b border-slate-800 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Left: Brand & Compact Verification Pill */}
          <div className="flex items-center gap-3 shrink-0">
            <Link href="/admin/dashboard" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-bold shadow-xs group-hover:scale-105 transition-transform">
                <Wrench className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-white text-sm sm:text-base leading-tight tracking-tight">
                  TradeBridge
                </span>
                <span className="text-[10px] font-bold tracking-widest uppercase text-emerald-400">
                  Contractor Hub
                </span>
              </div>
            </Link>

            {/* Verification Status Pill */}
            <div className="hidden xl:flex items-center border-l border-slate-800 pl-3">
              {isVerified ? (
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-xs text-emerald-300">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="font-bold text-[11px] tracking-wide text-emerald-300">
                    Verified Contractor
                  </span>
                </div>
              ) : (
                <Link
                  href="/admin/services"
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-950/50 border border-amber-500/40 text-xs text-amber-300 hover:bg-amber-950/80 transition-colors"
                  title="Upload credentials to get verified badge"
                >
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                  <span className="text-[11px] font-medium text-amber-300">
                    Unverified • Get Verified →
                  </span>
                </Link>
              )}
            </div>
          </div>

          {/* Center: Curated Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {primaryLinks.map((link) => {
              const Icon = link.icon;
              const isActive =
                pathname === link.href ||
                (link.href !== "/admin/dashboard" && pathname.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-slate-800 text-emerald-400 border border-slate-700 shadow-2xs"
                      : "text-slate-300 hover:text-white hover:bg-slate-900"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{link.label}</span>
                </Link>
              );
            })}

            {/* "More" Dropdown Menu */}
            <div className="relative" ref={moreRef}>
              <button
                type="button"
                onClick={() => setMoreMenuOpen(!moreMenuOpen)}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  isMoreActive
                    ? "bg-slate-800 text-emerald-400 border border-slate-700 shadow-2xs"
                    : "text-slate-300 hover:text-white hover:bg-slate-900"
                }`}
              >
                <span>More</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${moreMenuOpen ? "rotate-180" : ""}`} />
              </button>

              {moreMenuOpen && (
                <div className="absolute left-0 mt-1.5 w-64 bg-slate-900 rounded-xl shadow-2xl border border-slate-800 py-1.5 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                  {moreLinks.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname.startsWith(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMoreMenuOpen(false)}
                        className={`flex items-start gap-2.5 px-3 py-2 text-xs transition-colors ${
                          isActive
                            ? "bg-slate-800 text-emerald-400 font-bold"
                            : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                        }`}
                      >
                        <Icon className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <div>
                          <div className="font-semibold leading-tight">{item.label}</div>
                          <div className="text-[10px] text-slate-400 font-normal">{item.desc}</div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </nav>

          {/* Right: Quick Action & User Avatar Dropdown */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Direct Leads Quick Button */}
            <Link
              href="/admin/leads"
              className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl transition-all shadow-xs"
            >
              <Inbox className="w-4 h-4" />
              <span>Browse Leads</span>
            </Link>

            {/* Contractor User Avatar Dropdown */}
            <div className="relative pl-1 sm:pl-2 border-l border-slate-800" ref={menuRef}>
              <button
                type="button"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 p-1 rounded-xl hover:bg-slate-900 transition-colors text-left group"
              >
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 font-bold text-xs flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  {initials || "AC"}
                </div>
                <div className="hidden md:flex flex-col max-w-[130px] text-left">
                  <span className="text-xs font-bold text-white truncate leading-tight">
                    {companyName}
                  </span>
                  <span className="text-[10px] text-slate-400 flex items-center gap-1 truncate">
                    <Star className="w-2.5 h-2.5 text-amber-400 fill-amber-400 shrink-0" />
                    <span>{rating}</span> • <span>{user.name}</span>
                  </span>
                </div>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 group-hover:text-white transition-transform ${userMenuOpen ? "rotate-180" : ""}`} />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-slate-900 rounded-2xl shadow-2xl border border-slate-800 py-2 z-50 text-left animate-in fade-in slide-in-from-top-1 duration-150">
                  <div className="px-4 py-2.5 border-b border-slate-800 bg-slate-950/60">
                    <div className="text-xs font-bold text-white truncate">{companyName}</div>
                    <div className="text-[11px] text-slate-400 truncate">{user.email}</div>
                    <div className="mt-1.5 flex items-center gap-1.5">
                      {isVerified ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-300 bg-emerald-950 border border-emerald-500/40 px-2 py-0.5 rounded-full">
                          <ShieldCheck className="w-3 h-3 text-emerald-400" />
                          <span>Verified Contractor</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-medium text-amber-300 bg-amber-950 border border-amber-500/40 px-2 py-0.5 rounded-full">
                          <Info className="w-3 h-3 text-amber-400" />
                          <span>Unverified</span>
                        </span>
                      )}
                      <span className="text-[10px] text-slate-400 flex items-center gap-1 font-semibold">
                        <Star className="w-2.5 h-2.5 text-amber-400 fill-amber-400" />
                        <span>{rating}</span>
                      </span>
                    </div>
                  </div>

                  <div className="py-1">
                    <Link
                      href="/admin/services"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs text-slate-300 hover:bg-slate-800 font-medium transition-colors"
                    >
                      <Sliders className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Trades & Verification</span>
                    </Link>
                    <Link
                      href="/admin/agreements"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs text-slate-300 hover:bg-slate-800 font-medium transition-colors"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Service Agreements (ARR)</span>
                    </Link>
                  </div>

                  <div className="border-t border-slate-800 pt-1">
                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-red-400 hover:bg-red-950/40 font-semibold transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{loggingOut ? "Signing out..." : "Sign Out"}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Navigation Strip */}
        <div className="lg:hidden py-2 border-t border-slate-800 flex items-center justify-between overflow-x-auto no-scrollbar gap-1 text-xs">
          {[...primaryLinks, ...moreLinks].map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href || (link.href !== "/admin/dashboard" && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg shrink-0 text-xs font-semibold whitespace-nowrap ${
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
