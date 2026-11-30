"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  LayoutDashboard,
  Plus,
  Briefcase,
  Store,
  Receipt,
  Settings,
  LogOut,
  ChevronDown,
  ShieldCheck,
  AlertTriangle,
  MapPin,
  ExternalLink,
  User,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";

interface CustomerNavProps {
  user: {
    name: string;
    email: string;
    storeProfile?: {
      companyName: string;
      storeType: string;
      locations?: Array<{ id: string; name: string; city: string }>;
    } | null;
  };
}

export default function CustomerNav({ user }: CustomerNavProps) {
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
    { href: "/customer/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/customer/jobs", label: "Work Orders", icon: Briefcase },
    { href: "/customer/providers", label: "Contractors", icon: Store },
    { href: "/customer/invoices", label: "Invoices", icon: Receipt },
  ];

  const moreLinks = [
    { href: "/customer/facilities", label: "Facilities & Equipment", icon: Building2, desc: "Asset health scores & spend limits" },
    { href: "/customer/agreements", label: "Service Agreements", icon: ShieldCheck, desc: "Annual PM & priority SLAs" },
    { href: "/customer/settings", label: "Locations & Settings", icon: Settings, desc: "Branch roster & dock access" },
  ];

  const isMoreActive = moreLinks.some(
    (l) => pathname === l.href || pathname.startsWith(l.href)
  );

  const companyName = user.storeProfile?.companyName || "Store Organization";
  const storeType = user.storeProfile?.storeType || "Commercial Retail";
  const defaultLocation = user.storeProfile?.locations?.[0]?.name || "Downtown Flagship Store";
  const initials = companyName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Left: Brand Identity */}
          <div className="flex items-center gap-3 shrink-0">
            <Link href="/customer/dashboard" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center text-emerald-400 font-bold shadow-xs group-hover:bg-slate-800 transition-colors">
                <Building2 className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-slate-900 text-sm sm:text-base leading-tight tracking-tight">
                  TradeBridge
                </span>
                <span className="text-[10px] font-bold tracking-widest uppercase text-emerald-700">
                  Customer Portal
                </span>
              </div>
            </Link>

            {/* Compact Store Location Badge */}
            <div className="hidden xl:flex items-center border-l border-slate-200 pl-3">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 font-medium">
                <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="max-w-[130px] truncate">{defaultLocation}</span>
                <span className="text-[10px] px-1 py-0.2 rounded bg-slate-200 text-slate-600 font-mono">
                  #104
                </span>
              </div>
            </div>
          </div>

          {/* Center: Curated Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {primaryLinks.map((link) => {
              const Icon = link.icon;
              const isActive =
                pathname === link.href ||
                (link.href !== "/customer/dashboard" && pathname.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-slate-900 text-white shadow-2xs"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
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
                    ? "bg-slate-900 text-white shadow-2xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <span>More</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${moreMenuOpen ? "rotate-180" : ""}`} />
              </button>

              {moreMenuOpen && (
                <div className="absolute left-0 mt-1.5 w-60 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                  {moreLinks.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname.startsWith(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMoreMenuOpen(false)}
                        className={`flex items-start gap-2.5 px-3 py-2 text-xs transition-colors ${
                          isActive ? "bg-emerald-50 text-emerald-950 font-bold" : "text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <Icon className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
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

          {/* Right: Actions & User Avatar Menu */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Quick Emergency Dispatch Pill */}
            <Link
              href="/customer/jobs/new?urgency=EMERGENCY"
              className="hidden sm:inline-flex items-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold text-xs px-2.5 py-1.5 rounded-lg transition-colors shadow-2xs"
              title="Post emergency work order (<2h SLA)"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-red-600 animate-pulse" />
              <span>Emergency</span>
            </Link>

            {/* Post Request Primary Button */}
            <Link
              href="/customer/jobs/new"
              className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl transition-all shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Post Request</span>
            </Link>

            {/* User Profile Dropdown Pill */}
            <div className="relative pl-1 sm:pl-2 border-l border-slate-200" ref={menuRef}>
              <button
                type="button"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 p-1 rounded-xl hover:bg-slate-100 transition-colors text-left group"
              >
                <div className="w-8 h-8 rounded-lg bg-slate-900 text-emerald-400 font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
                  {initials || "CU"}
                </div>
                <div className="hidden md:flex flex-col max-w-[120px] text-left">
                  <span className="text-xs font-bold text-slate-900 truncate leading-tight">
                    {companyName}
                  </span>
                  <span className="text-[10px] text-slate-500 truncate">
                    {user.name}
                  </span>
                </div>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 transition-transform ${userMenuOpen ? "rotate-180" : ""}`} />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 text-left animate-in fade-in slide-in-from-top-1 duration-150">
                  <div className="px-4 py-2.5 border-b border-slate-100 bg-slate-50/50">
                    <div className="text-xs font-bold text-slate-900">{companyName}</div>
                    <div className="text-[11px] text-slate-500 truncate">{user.email}</div>
                    <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      <span>Customer</span> • <span>{storeType}</span>
                    </div>
                  </div>

                  <div className="py-1">
                    <Link
                      href="/customer/settings"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 font-medium transition-colors"
                    >
                      <Settings className="w-3.5 h-3.5 text-slate-400" />
                      <span>Manage Store Locations</span>
                    </Link>
                    <Link
                      href="/customer/agreements"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 font-medium transition-colors"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
                      <span>Service Agreements (PM)</span>
                    </Link>
                  </div>

                  <div className="border-t border-slate-100 pt-1">
                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-red-600 hover:bg-red-50 font-semibold transition-colors"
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
        <div className="lg:hidden py-2 border-t border-slate-100 flex items-center justify-between overflow-x-auto no-scrollbar gap-1 text-xs">
          {[...primaryLinks, ...moreLinks].map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href || (link.href !== "/customer/dashboard" && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg shrink-0 text-xs font-semibold whitespace-nowrap ${
                  isActive
                    ? "bg-slate-900 text-white shadow-2xs"
                    : "text-slate-600 hover:bg-slate-100"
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
