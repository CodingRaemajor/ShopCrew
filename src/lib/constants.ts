export const TRADE_CATEGORIES = [
  "Plumbing",
  "Electrical",
  "HVAC & Refrigeration",
  "Commercial Cleaning",
  "Pest Control",
  "Carpentry & Maintenance",
  "Locks & Security",
  "Signage & Commercial Lighting",
] as const;

export type TradeCategory = (typeof TRADE_CATEGORIES)[number];

export const TRADE_DETAILS: Record<
  TradeCategory,
  {
    description: string;
    commonIssues: string[];
    avgHourlyRate: number;
    icon: string;
  }
> = {
  Plumbing: {
    description: "Grease traps, commercial backflow prevention, high-pressure jetting, main drain clogs & restrooms.",
    commonIssues: ["Restroom backflow", "Grease interceptor backup", "Water heater failure", "RPZ valve compliance"],
    avgHourlyRate: 115,
    icon: "Wrench",
  },
  "HVAC & Refrigeration": {
    description: "Walk-in freezers/coolers, rooftop package units (RTUs), chillers, make-up air & ventilation.",
    commonIssues: ["Walk-in temperature spike", "RTU compressor failure", "Thermostat lockouts", "Kitchen hood ventilation"],
    avgHourlyRate: 125,
    icon: "Snowflake",
  },
  Electrical: {
    description: "Commercial panels, 3-phase circuits, breaker replacements, transformer buzzing, and wiring code fixes.",
    commonIssues: ["Breaker trips & buzzing", "Power outage to registers/POS", "Aisle track lighting", "Emergency exit battery packs"],
    avgHourlyRate: 115,
    icon: "Zap",
  },
  "Commercial Cleaning": {
    description: "Commercial floor stripping/waxing, post-construction deep clean, NFPA 96 grease hood degreasing.",
    commonIssues: ["NFPA grease exhaust degreasing", "Store tile auto-scrubbing", "Restroom sanitation audit", "Glass & storefront cleaning"],
    avgHourlyRate: 55,
    icon: "Sparkles",
  },
  "Pest Control": {
    description: "Integrated pest management (IPM), rodent proofing, health department compliance & food safety logs.",
    commonIssues: ["Food audit compliance", "Rodent perimeter stations", "Drain fly eradication", "Store warehouse traps"],
    avgHourlyRate: 95,
    icon: "ShieldAlert",
  },
  "Carpentry & Maintenance": {
    description: "Commercial drywall repairs, acoustic ceiling tiles, loading dock doors, display millwork & fixtures.",
    commonIssues: ["Damaged loading bay doors", "Ceiling water tile replacement", "Gondola display fixture repair", "Door frame alignment"],
    avgHourlyRate: 95,
    icon: "Hammer",
  },
  "Locks & Security": {
    description: "Emergency crash bars, magnetic access locks, storefront mortise cylinders, keypads & safes.",
    commonIssues: ["Panic bar latch failure", "Master key re-pinning", "Keypad access reader outage", "Safes & cash drawers"],
    avgHourlyRate: 120,
    icon: "Lock",
  },
  "Signage & Commercial Lighting": {
    description: "Roadside pylon LED signage, neon letter power supplies, parking lot pole fixtures & boom truck work.",
    commonIssues: ["LED driver burnout", "Exterior channel letters dark", "Parking lot pole lights", "Time-clock lighting controller"],
    avgHourlyRate: 155,
    icon: "Lightbulb",
  },
};

export const URGENCY_LEVELS = [
  {
    id: "EMERGENCY",
    label: "Emergency (< 4 Hours)",
    badgeColor: "bg-red-500/10 text-red-600 border-red-500/20",
    description: "Immediate hazard, active water/gas leak, refrigeration food spoilage, or store shutdown.",
  },
  {
    id: "URGENT",
    label: "Urgent (Same-Day)",
    badgeColor: "bg-amber-500/10 text-amber-600 border-amber-500/20",
    description: "Affects customer operations or safety; needs technician on-site within 12 hours.",
  },
  {
    id: "STANDARD",
    label: "Standard Scheduled",
    badgeColor: "bg-blue-500/10 text-blue-600 border-blue-500/20",
    description: "Routine maintenance, planned upgrades, or non-urgent repairs over the next 2-7 days.",
  },
] as const;

export const JOB_STATUSES = [
  "OPEN",
  "QUOTED",
  "SCHEDULED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
] as const;

export const STORE_TYPES = [
  "Retail / Convenience",
  "Restaurant / Hospitality",
  "Grocery / Supermarket",
  "Medical / Dental Clinic",
  "Corporate Office / Facility",
  "Warehouse / Logistics Hub",
  "Automotive / Repair Shop",
  "Fitness / Gym",
] as const;
