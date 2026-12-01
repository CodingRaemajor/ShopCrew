"use client";

import { useState, useEffect } from "react";
import { Zap, CheckCircle2, ShieldCheck, Clock, Building2 } from "lucide-react";

interface ActivityItem {
  id: string;
  type: "DISPATCH" | "ACCEPTED" | "VERIFIED" | "AGREEMENT";
  title: string;
  detail: string;
  location: string;
  timeAgo: string;
}

const DEFAULT_ACTIVITIES: ActivityItem[] = [
  {
    id: "1",
    type: "DISPATCH",
    title: "Commercial Plumber Dispatched",
    detail: "4,000 PSI hydro-jet truck on-site for main sewer backup",
    location: "Downtown Regina • Cornwall St",
    timeAgo: "6 mins ago",
  },
  {
    id: "2",
    type: "ACCEPTED",
    title: "Quote Accepted ($580.00 CAD)",
    detail: "Emergency walk-in cooler compressor capacitor replacement",
    location: "Harbour Landing • Regina, SK",
    timeAgo: "14 mins ago",
  },
  {
    id: "3",
    type: "VERIFIED",
    title: "Master Contractor Trust Badge Issued",
    detail: "Apex Mechanical verified with $2M COI & SK Trade License",
    location: "Warehouse District • Regina, SK",
    timeAgo: "22 mins ago",
  },
  {
    id: "4",
    type: "AGREEMENT",
    title: "Annual Preventive Maintenance Activated",
    detail: "Quarterly HVAC filter & coil wash agreement signed for 3 stores",
    location: "Victoria Ave East • Regina, SK",
    timeAgo: "39 mins ago",
  },
  {
    id: "5",
    type: "DISPATCH",
    title: "Master Electrician Dispatched",
    detail: "Thermal imaging inspection for 480V commercial distribution panel",
    location: "Rochdale Blvd • North Regina",
    timeAgo: "51 mins ago",
  },
];

export default function LiveActivityTicker() {
  const [activities, setActivities] = useState<ActivityItem[]>(DEFAULT_ACTIVITIES);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    let active = true;
    fetch("/api/stats")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.recentActivities?.length > 0) {
          // Merge live DB activities with curated Regina defaults so ticker stays rich
          setActivities([...data.recentActivities, ...DEFAULT_ACTIVITIES].slice(0, 8));
        }
      })
      .catch(() => {
        // Keep curated Regina defaults on network/DB fallback
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % activities.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [activities.length]);

  const active = activities[currentIndex] || DEFAULT_ACTIVITIES[0];

  const getBadgeIcon = (type: ActivityItem["type"]) => {
    switch (type) {
      case "DISPATCH":
        return <Zap className="w-3.5 h-3.5 text-amber-400 animate-pulse" />;
      case "ACCEPTED":
        return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />;
      case "VERIFIED":
        return <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />;
      case "AGREEMENT":
        return <Building2 className="w-3.5 h-3.5 text-purple-400" />;
    }
  };

  const getBadgeColor = (type: ActivityItem["type"]) => {
    switch (type) {
      case "DISPATCH":
        return "bg-amber-500/20 text-amber-300 border-amber-500/40";
      case "ACCEPTED":
        return "bg-emerald-500/20 text-emerald-300 border-emerald-500/40";
      case "VERIFIED":
        return "bg-blue-500/20 text-blue-300 border-blue-500/40";
      case "AGREEMENT":
        return "bg-purple-500/20 text-purple-300 border-purple-500/40";
    }
  };

  return (
    <div className="bg-slate-950/90 border border-slate-800 rounded-2xl py-3 px-4 shadow-lg text-xs">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 overflow-hidden">
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-400 uppercase tracking-wider shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            Live Activity
          </span>

          <div className="flex items-center gap-2 transition-all duration-300">
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-bold uppercase tracking-wider shrink-0 ${getBadgeColor(
                active.type
              )}`}
            >
              {getBadgeIcon(active.type)}
              <span>{active.type}</span>
            </span>

            <span className="font-bold text-white truncate">{active.title}</span>
            <span className="text-slate-400 hidden md:inline truncate">• {active.detail}</span>
          </div>
        </div>

        <div className="flex items-center gap-4 text-slate-400 shrink-0 self-end sm:self-auto text-[11px]">
          <span className="text-slate-300 font-medium">{active.location}</span>
          <span className="flex items-center gap-1 text-slate-500">
            <Clock className="w-3 h-3" />
            {active.timeAgo}
          </span>
        </div>
      </div>
    </div>
  );
}
