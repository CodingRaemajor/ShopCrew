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
} from "lucide-react";
import { useState } from "react";

interface CustomerNavProps {
  user: {
    name: string;
    email: string;
    storeProfile?: {
      companyName: string;
      storeType: string;
    } | null;
  };
}

export default function CustomerNav({ user }: CustomerNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  };

  const navLinks = [
    { href: "/customer/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/customer/jobs/new", label: "Post a Job", icon: PlusCircle, isHighlight: true },
    { href: "/customer/jobs", label: "My Jobs", icon: Briefcase },
    { href: "/customer/agreements", label: "Agreements", icon: ShieldCheck },
    { href: "/customer/providers", label: "Directory", icon: Store },
    { href: "/customer/invoices", label: "Invoices", icon: Receipt },
    { href: "/customer/settings", label: "Store Settings", icon: Settings },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Portal Badge */}
          <div className="flex items-center gap-6">
            <Link href="/customer/dashboard" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-700 flex items-center justify-center text-white shadow-xs">
                <Building2 className="w-4 h-4" />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-slate-900 text-base leading-tight tracking-tight">
                  TradeBridge
                </span>
                <span className="text-[10px] font-bold tracking-wider uppercase text-emerald-700">
                  Store Portal
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-1.5 pl-4 border-l border-slate-200">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.href || (link.href !== "/customer/dashboard" && pathname.startsWith(link.href));
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                      link.isHighlight
                        ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs"
                        : isActive
                        ? "bg-slate-100 text-slate-900 font-semibold"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* User Profile & Logout */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col items-end text-right">
              <span className="text-sm font-semibold text-slate-900 leading-tight">
                {user.storeProfile?.companyName || user.name}
              </span>
              <span className="text-xs text-slate-500">
                {user.name} • {user.storeProfile?.storeType || "Store Owner"}
              </span>
            </div>

            <button
              onClick={handleLogout}
              disabled={loggingOut}
              title="Log out"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-red-600 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-red-200 hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Log out</span>
            </button>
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
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md shrink-0 font-medium ${
                  isActive
                    ? "bg-emerald-100 text-emerald-800 font-bold"
                    : "text-slate-600"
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
