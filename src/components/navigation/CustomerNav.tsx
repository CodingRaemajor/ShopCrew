"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  LayoutDashboard,
  PlusCircle,
  Briefcase,
  Store,
  Receipt,
  Settings,
  LogOut,
  ChevronDown,
  ShieldCheck,
  AlertTriangle,
  Bell,
  MapPin,
} from "lucide-react";
import { useState } from "react";

interface CustomerNavProps {
  user: {
    name: string;
    email: string;
    storeProfile?: {
      companyName: string;
      storeType: string;
      locations?: Array<{ id: string; name: string }>;
    } | null;
  };
}

export default function CustomerNav({ user }: CustomerNavProps) {
  const pathname = usePathname();
  const [loggingOut, setLoggingOut] = useState(false);
  const [locationMenuOpen, setLocationMenuOpen] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  };

  const navLinks = [
    { href: "/customer/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/customer/jobs", label: "Work Orders", icon: Briefcase },
    { href: "/customer/agreements", label: "Service Agreements", icon: ShieldCheck },
    { href: "/customer/providers", label: "Contractors Directory", icon: Store },
    { href: "/customer/invoices", label: "Commercial Invoices", icon: Receipt },
    { href: "/customer/settings", label: "Locations & Settings", icon: Settings },
  ];

  const companyName = user.storeProfile?.companyName || user.name;
  const storeType = user.storeProfile?.storeType || "Retail Organization";
  const defaultLocation = user.storeProfile?.locations?.[0]?.name || "Downtown Flagship Store";

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200/90 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand & Store Selector */}
          <div className="flex items-center gap-5">
            <Link href="/customer/dashboard" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center text-emerald-400 font-bold shadow-xs">
                <Building2 className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-slate-900 text-base leading-tight tracking-tight">
                  TradeBridge
                </span>
                <span className="text-[10px] font-bold tracking-wider uppercase text-emerald-700">
                  Customer Portal
                </span>
              </div>
            </Link>

            {/* Store Location Selector Pill */}
            <div className="hidden lg:flex items-center border-l border-slate-200 pl-4">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 font-semibold">
                <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                <span>{defaultLocation}</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-200 text-slate-600 font-mono">
                  Store #104
                </span>
              </div>
            </div>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive =
                pathname === link.href ||
                (link.href !== "/customer/dashboard" && pathname.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-slate-900 text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Action Area & Profile */}
          <div className="flex items-center gap-3">
            {/* Quick Dispatch Action Button */}
            <Link
              href="/customer/jobs/new?urgency=EMERGENCY"
              className="hidden sm:inline-flex items-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold text-xs px-3 py-1.5 rounded-lg transition-colors shadow-2xs"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-red-600 animate-pulse" />
              <span>Emergency Dispatch</span>
            </Link>

            <Link
              href="/customer/jobs/new"
              className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition-all shadow-xs"
            >
              <PlusCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Post Work Order</span>
            </Link>

            {/* User Profile Pill & Logout */}
            <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
              <div className="hidden sm:flex flex-col items-end text-right">
                <span className="text-xs font-bold text-slate-900 leading-tight">
                  {companyName}
                </span>
                <span className="text-[10px] text-slate-500 font-medium">
                  {user.name} • <span className="text-emerald-700 font-semibold">{storeType}</span>
                </span>
              </div>

              <button
                onClick={handleLogout}
                disabled={loggingOut}
                title="Log out"
                className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation bar */}
        <div className="md:hidden py-2 border-t border-slate-100 flex items-center justify-between overflow-x-auto no-scrollbar gap-1 text-xs">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg shrink-0 text-xs font-semibold ${
                  isActive
                    ? "bg-slate-900 text-white shadow-xs"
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
