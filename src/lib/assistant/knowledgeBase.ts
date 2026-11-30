import { BotIntent } from "./types";

export const BOT_INTENTS: BotIntent[] = [
  // ==========================================
  // 1. INTERACTIVE WALKTHROUGH: HOW TO POST A JOB
  // ==========================================
  {
    id: "walkthrough_start",
    roles: ["GUEST", "CUSTOMER"],
    category: "WALKTHROUGH",
    categoryLabel: "Interactive Walkthrough",
    title: "Guided Tour: How to Post a Commercial Job",
    keywords: ["walkthrough", "tutorial", "guide", "how to post", "post job guide", "step by step", "first job"],
    synonyms: ["help me post", "instructions for job", "create a request", "start order"],
    answer:
      "### Step 1 of 4: Picking the Right Trade Category\n\nTradeBridge routes your work order directly to verified commercial trade specialists:\n\n* **Plumbing:** Grease interceptors, RPZ backflow certification, main line jetting, commercial restroom outages.\n* **HVAC & Refrigeration:** Walk-in freezers/coolers, rooftop package units (RTUs), chillers, make-up air & ventilation.\n* **Electrical:** Distribution panels, 3-phase circuits, register POS power, exterior lighting & code compliance.\n* **Locks & Security:** Emergency panic crash bars, magnetic card access, storefront mortise cylinders.\n* **Commercial Cleaning & Maintenance:** NFPA 96 grease hood degreasing, dock bay doors, drywall & fixtures.\n\nNext, let's explore setting the appropriate urgency level.",
    followUpIds: ["walkthrough_step2_urgency", "cust_how_to_post", "cust_facilities_overview"],
    actionLink: {
      label: "Open Work Order Creator",
      href: "/customer/jobs/new",
      description: "Start a new commercial service request",
      variant: "primary",
    },
  },
  {
    id: "walkthrough_step2_urgency",
    roles: ["GUEST", "CUSTOMER"],
    category: "WALKTHROUGH",
    categoryLabel: "Interactive Walkthrough",
    title: "Step 2: Urgency Levels Explained",
    keywords: ["urgency", "emergency", "same-day", "scheduled", "timeline", "response time"],
    synonyms: ["how fast", "critical", "sla", "dispatch speed"],
    answer:
      "### Step 2 of 4: Choosing Your Urgency Level\n\nPick the right dispatch SLA based on the operational risk to your store:\n\n* 🚨 **Emergency (< 4 Hours):** For active water leaks, refrigeration loss risking perishable inventory, or electrical outages. Dispatches immediately to 24/7 on-call contractors.\n* ⚡ **Urgent (Same-Day):** For essential equipment issues that impact daily operations but pose no immediate safety hazard.\n* 📅 **Standard Scheduled:** Routine maintenance, equipment replacements, or seasonal checkups scheduled 2–7 days in advance.\n\nNext, let's look at commercial access notes and equipment photos.",
    followUpIds: ["walkthrough_step3_access_photos", "walkthrough_start"],
    actionLink: {
      label: "Draft Emergency Request",
      href: "/customer/jobs/new?urgency=EMERGENCY",
      description: "Immediate dispatch for critical failures",
      variant: "emergency",
    },
  },
  {
    id: "walkthrough_step3_access_photos",
    roles: ["GUEST", "CUSTOMER"],
    category: "WALKTHROUGH",
    categoryLabel: "Interactive Walkthrough",
    title: "Step 3: Commercial Access Notes & Site Photos",
    keywords: ["access notes", "photos", "commercial access", "security code", "dock bay", "pictures"],
    synonyms: ["gate code", "freight elevator", "equipment tags", "loading dock"],
    answer:
      "### Step 3 of 4: Access Notes & Clear Photos\n\nCommercial facilities have specific access requirements that help contractors bring the right parts on the first trip:\n\n1. **Store Branch Selection:** Choose which branch requires service so the contractor receives the precise address.\n2. **Commercial Access Instructions:** Include loading dock bay numbers, keycard reader details, alley gate codes, after-hours manager direct numbers, and roof hatch access points.\n3. **Equipment Photos:** Upload photos of equipment nameplates (showing model & serial numbers), breaker panels, or leak origins for faster diagnosis!\n\nFinally, let's explore reviewing quotes and automated invoicing.",
    followUpIds: ["walkthrough_step4_quotes_billing", "cust_facilities_add_asset"],
    actionLink: {
      label: "Create Work Order",
      href: "/customer/jobs/new",
      description: "Enter access notes and post your job",
      variant: "primary",
    },
  },
  {
    id: "walkthrough_step4_quotes_billing",
    roles: ["GUEST", "CUSTOMER"],
    category: "WALKTHROUGH",
    categoryLabel: "Interactive Walkthrough",
    title: "Step 4: Comparing Quotes & Invoicing",
    keywords: ["compare quotes", "billing", "accept quote", "invoices", "payment", "net 30"],
    synonyms: ["pricing", "cost comparison", "commercial invoice", "tax receipt"],
    answer:
      "### Step 4 of 4: Side-by-Side Quotes & Verified Invoices\n\nOnce posted:\n* Local contractors review your specs and submit **Itemized Quotes** (labor hours, parts estimates, warranty coverage, and technician ETA).\n* You can compare quotes side-by-side on your **Work Orders** page and click **Accept Quote**.\n* Accepting automatically locks the technician dispatch, confirms the scheduled window, and declines competing bids.\n* Once work is completed, an official itemized **Commercial Tax Invoice** is generated with Net-30 terms for your AP department.",
    followUpIds: ["cust_quote_comparison", "cust_invoices_tax", "cust_service_agreements"],
    actionLink: {
      label: "View Work Orders & Quotes",
      href: "/customer/jobs",
      description: "Review bids on your active jobs",
      variant: "primary",
    },
  },

  // ==========================================
  // 2. FACILITIES & ASSET HEALTH TRACKING (NEW)
  // ==========================================
  {
    id: "cust_facilities_overview",
    roles: ["CUSTOMER", "GUEST"],
    category: "FACILITIES_EQUIPMENT",
    categoryLabel: "Facilities & Assets",
    title: "Facilities & Equipment Health Tracking Overview",
    keywords: ["facilities", "equipment", "asset tracking", "health score", "appliances", "machinery", "store assets"],
    synonyms: ["equipment registry", "asset management", "facility health", "equipment condition"],
    answer:
      "### Commercial Facilities & Asset Health Tracking\n\nTradeBridge includes a dedicated **Facilities & Equipment Center** (`/customer/facilities`) designed to eliminate unexpected store downtime:\n\n* **Asset Registry:** Track commercial HVAC RTUs, walk-in coolers/freezers, grease interceptors, water heaters, and electrical distribution panels.\n* **Condition & Health Scoring (0–100):** Every asset receives an intelligent health rating based on age, service history, and inspection logs.\n* **Fast Work Order Generation:** Launch pre-filled repair requests directly from any asset card—model and serial numbers are automatically attached!\n* **Manager Spend Threshold:** Set corporate approval limits (e.g., $2,500) to keep maintenance expenditures within store budget.",
    followUpIds: ["cust_facilities_add_asset", "cust_facilities_health_scores", "cust_facilities_spend_limit"],
    actionLink: {
      label: "Open Facilities Center",
      href: "/customer/facilities",
      description: "Manage assets, health scores & warranties",
      variant: "primary",
    },
  },
  {
    id: "cust_facilities_add_asset",
    roles: ["CUSTOMER"],
    category: "FACILITIES_EQUIPMENT",
    categoryLabel: "Facilities & Assets",
    title: "How to Register New Equipment or Store Assets",
    keywords: ["add equipment", "register asset", "new appliance", "model number", "serial number", "install year"],
    synonyms: ["new equipment", "register machine", "track unit", "add hvac unit"],
    answer:
      "### Adding Equipment to Your Store Asset Roster\n\n1. Navigate to **Facilities & Equipment** (`/customer/facilities`).\n2. Click the **Register Equipment** button in the top right.\n3. Select the target **Store Location** branch.\n4. Enter the **Equipment Name** (e.g., *Walk-In Freezer #2* or *Rooftop AC Unit #1*).\n5. Pick the trade category (e.g. *HVAC & Refrigeration*, *Commercial Plumbing*, *Electrical*).\n6. Provide **Model Number**, **Serial Number**, **Install Year**, and baseline health score.\n\nOnce added, technicians dispatched to this branch can immediately look up manufacturer specs and OEM parts lists!",
    followUpIds: ["cust_facilities_overview", "cust_facilities_health_scores"],
    actionLink: {
      label: "Register New Asset",
      href: "/customer/facilities",
      description: "Add equipment to your facilities registry",
      variant: "primary",
    },
  },
  {
    id: "cust_facilities_health_scores",
    roles: ["CUSTOMER", "GUEST"],
    category: "FACILITIES_EQUIPMENT",
    categoryLabel: "Facilities & Assets",
    title: "How Equipment Health Scores (0–100) Work",
    keywords: ["health score", "equipment health", "score calculation", "critical score", "healthy", "attention needed"],
    synonyms: ["condition score", "equipment rating", "score tiers"],
    answer:
      "### Equipment Health Score Tiers\n\nTradeBridge categorizes all store assets into three health bands:\n\n* 🟢 **Healthy (80–100):** Operating at peak performance. Standard routine preventive maintenance applies.\n* 🟡 **Attention Needed (50–79):** Showing signs of wear, older than 5 years, or overdue for scheduled filter/belt servicing. Ideal candidate for routine inspection.\n* 🔴 **Critical (< 50):** High risk of imminent failure or perishable inventory loss. We recommend requesting an urgent commercial inspection before peak shopping hours!\n\nYour dashboard aggregates these into an **Average Facility Health Score** across all retail locations.",
    followUpIds: ["cust_facilities_overview", "cust_service_agreements"],
    actionLink: {
      label: "Inspect Equipment Scores",
      href: "/customer/facilities",
      description: "View equipment sorted by lowest health score",
      variant: "primary",
    },
  },
  {
    id: "cust_facilities_spend_limit",
    roles: ["CUSTOMER"],
    category: "FACILITIES_EQUIPMENT",
    categoryLabel: "Facilities & Assets",
    title: "Store Manager Spend Approval Thresholds",
    keywords: ["approval threshold", "spend limit", "budget", "manager limit", "authorization", "$2500"],
    synonyms: ["spending cap", "purchase order limit", "cost threshold"],
    answer:
      "### Store Manager Spend Approval Threshold\n\nTo safeguard commercial operating budgets, store organizations configure an **Approval Threshold** (default: **$2,500**):\n\n* **Under Threshold:** Work orders and accepted quotes within the threshold can be authorized directly by the local store branch manager.\n* **Exceeding Threshold:** Quotes exceeding the preset limit display an advisory badge recommending corporate facility director review prior to dispatch.\n\nYou can view your company's threshold setting on the Facilities dashboard and in Store Settings.",
    followUpIds: ["cust_facilities_overview", "cust_locations"],
    actionLink: {
      label: "View Facilities Dashboard",
      href: "/customer/facilities",
      description: "Check company spend threshold & assets",
      variant: "secondary",
    },
  },

  // ==========================================
  // 3. ANNUAL SERVICE AGREEMENTS & ARR ENGINE (NEW)
  // ==========================================
  {
    id: "cust_service_agreements",
    roles: ["CUSTOMER", "GUEST"],
    category: "SERVICE_AGREEMENTS",
    categoryLabel: "Service Agreements",
    title: "What are Commercial Service Agreements & PM Plans?",
    keywords: ["service agreement", "annual agreement", "pm contract", "preventive maintenance", "recurring", "maintenance plan", "sign agreement"],
    synonyms: ["contract proposal", "service contract", "quarterly maintenance", "service plan"],
    answer:
      "### Guaranteed Commercial Maintenance & Priority SLAs\n\n**Annual Commercial Service Agreements** (`/customer/agreements`) protect your store from emergency shutdowns:\n\n* **Scheduled Upkeep:** Regular filter replacements, grease interceptor pumping, coil cleaning, or backflow certifications done on an automated schedule.\n* **Guaranteed Priority SLA:** Enrolled stores receive **under 2-hour emergency contractor dispatch**.\n* **Labor Discount:** Enjoy an automatic **15% discount on all emergency repair labor**.\n* **Electronic Signatures:** Review contractor proposals, inspect itemized scope of work, and sign with legal timestamping in one click.",
    followUpIds: ["cust_agreements_sla", "cust_agreements_signing", "cust_quote_comparison"],
    actionLink: {
      label: "Review Service Agreements",
      href: "/customer/agreements",
      description: "Check active proposals and signed contracts",
      variant: "primary",
    },
  },
  {
    id: "cust_agreements_sla",
    roles: ["CUSTOMER", "GUEST"],
    category: "SERVICE_AGREEMENTS",
    categoryLabel: "Service Agreements",
    title: "Service Agreement SLAs & Emergency Response Guarantee",
    keywords: ["sla", "service level agreement", "under 2 hours", "response guarantee", "priority response", "15% discount"],
    synonyms: ["turnaround guarantee", "dispatch sla", "emergency priority"],
    answer:
      "### Priority Commercial SLAs & Benefits\n\nWhen your store has an active Service Agreement with a verified contractor:\n\n1. **< 2-Hour Emergency On-Site SLA:** If a critical refrigeration, plumbing, or electrical outage occurs, your contractor is contractually committed to arrive within 2 hours.\n2. **15% Preferred Labor Rate:** All non-routine emergency repair hours are billed at a 15% discount off standard rates.\n3. **Dedicated Technician:** The same primary technician services your facility, ensuring familiarity with your building layouts and roof hatches.\n4. **Audit-Ready Documentation:** Every completed PM checkup generates a signed compliance certificate for health and insurance inspections.",
    followUpIds: ["cust_service_agreements", "cust_emergency_response"],
    actionLink: {
      label: "View Agreement Benefits",
      href: "/customer/agreements",
      description: "Review your active SLAs and contracts",
      variant: "secondary",
    },
  },
  {
    id: "cust_agreements_signing",
    roles: ["CUSTOMER"],
    category: "SERVICE_AGREEMENTS",
    categoryLabel: "Service Agreements",
    title: "How to Electronically Sign a Service Agreement",
    keywords: ["sign agreement", "e-signature", "sign contract", "accept agreement", "execute contract"],
    synonyms: ["sign proposal", "approve maintenance plan", "contract signature"],
    answer:
      "### Signing a Commercial Service Agreement\n\n1. Go to **Service Agreements** (`/customer/agreements`).\n2. Open any proposal marked **Pending Store Signature** (`PROPOSED`).\n3. Review the **Cadence** (Monthly, Quarterly, Semi-Annual, or Annual), payment rate, and itemized scope of work.\n4. Type your full authorized name in the electronic signature box.\n5. Click **Sign & Activate Agreement**.\n\nThe contract immediately transitions to `ACTIVE`, and your contractor's dispatch team locks your first recurring maintenance visit into the schedule!",
    followUpIds: ["cust_service_agreements", "cust_agreements_sla"],
    actionLink: {
      label: "Sign Pending Agreements",
      href: "/customer/agreements",
      description: "Execute pending maintenance proposals",
      variant: "primary",
    },
  },
  {
    id: "admin_service_agreements",
    roles: ["ADMIN"],
    category: "SERVICE_AGREEMENTS",
    categoryLabel: "Service Agreements (ARR)",
    title: "Annual Service Agreements: The Contractor ARR Engine",
    keywords: ["arr", "recurring revenue", "annual agreement", "pm contract", "service agreement", "recurring billing", "propose agreement"],
    synonyms: ["predictable cash flow", "maintenance contracts", "client retention", "pm engine"],
    answer:
      "### Turn One-Off Repairs into High-Margin Recurring Revenue (ARR)\n\nOn TradeBridge, top contractors convert one-off service calls into recurring maintenance contracts on `/admin/agreements`:\n\n* **Custom Billing Cadence:** Propose Monthly, Quarterly, Semi-Annual, or Annual billing (e.g., $375/quarter for grease trap pumping or $450/quarter for commercial HVAC RTU filter & belt servicing).\n* **Sticky Commercial Clients:** Stores with signed agreements remain exclusive to your dispatch fleet for all emergency repairs.\n* **Automatic Dispatch Generation:** When a PM cadence triggers, a scheduled work order is automatically added to your technician dispatch queue.\n* **Guaranteed SLA Commitment:** Contractually lock in < 2-hour emergency dispatch and 15% repair discounts to close deals.",
    followUpIds: ["admin_agreements_propose", "admin_demand_calc", "admin_dispatch_techs"],
    actionLink: {
      label: "Manage Agreements & ARR",
      href: "/admin/agreements",
      description: "Review proposed, active & signed contracts",
      variant: "primary",
    },
  },
  {
    id: "admin_agreements_propose",
    roles: ["ADMIN"],
    category: "SERVICE_AGREEMENTS",
    categoryLabel: "Service Agreements (ARR)",
    title: "How to Propose an Annual Maintenance Agreement",
    keywords: ["propose agreement", "send contract", "pitch agreement", "create agreement", "new maintenance contract"],
    synonyms: ["send proposal", "draft pm plan", "quote recurring contract"],
    answer:
      "### Proposing a Commercial Maintenance Contract\n\n1. Navigate to **Service Agreements** (`/admin/agreements`).\n2. Click **Propose Agreement** (or click the PM button right after completing a repair on `/admin/jobs`).\n3. Select the customer and the specific store branch.\n4. Choose the trade category and the recurring billing cadence (Quarterly is most popular for retail stores).\n5. Set the contract amount per billing cycle and define the scope of work checklist (e.g. coil cleaning, belt inspection, refrigerant level test).\n6. Click **Submit Proposal**.\n\nThe store owner receives an immediate notification in their portal with one-click electronic signature capability!",
    followUpIds: ["admin_service_agreements", "admin_invoicing_payout"],
    actionLink: {
      label: "Propose Service Agreement",
      href: "/admin/agreements",
      description: "Send contract proposal to a store customer",
      variant: "primary",
    },
  },

  // ==========================================
  // 4. STORE CUSTOMER FAQS & WORK ORDERS
  // ==========================================
  {
    id: "cust_how_to_post",
    roles: ["CUSTOMER", "GUEST"],
    category: "POST_JOB",
    categoryLabel: "Work Orders",
    title: "How do I post a commercial service request?",
    keywords: ["post", "create job", "request service", "hire contractor", "need plumber", "need hvac", "post work order"],
    synonyms: ["submit work order", "post request", "schedule maintenance", "dispatch tech"],
    answer:
      "### Posting a Commercial Work Order\n\n1. Click **Post a Job** in the navigation header or go to `/customer/jobs/new`.\n2. Select your **Trade Category** and pick the appropriate **Urgency Level** (Emergency <4h, Urgent Same-Day, or Standard Scheduled).\n3. Select which **Store Location** branch requires service.\n4. Describe the symptoms, upload photos of equipment nameplates or damage, and provide dock/after-hours access details.\n5. Click **Post Service Request**.\n\nLocal verified contractors matching the trade receive an instant dispatch alert to submit itemized bids.",
    followUpIds: ["walkthrough_start", "cust_emergency_response", "cust_quote_comparison"],
    actionLink: {
      label: "Create Work Order Now",
      href: "/customer/jobs/new",
      description: "Post a new commercial repair request",
      variant: "primary",
    },
  },
  {
    id: "cust_emergency_response",
    roles: ["CUSTOMER", "GUEST"],
    category: "POST_JOB",
    categoryLabel: "Work Orders",
    title: "How fast do emergency contractors respond?",
    keywords: ["emergency response", "response time", "under 4 hours", "how fast", "urgent turnaround", "eta"],
    synonyms: ["speed", "turnaround", "arrival time", "emergency dispatch"],
    answer:
      "### Commercial Emergency Dispatch Speed\n\nWork orders designated as **Emergency (< 4 Hours)** trigger real-time high-priority alerts to on-call commercial contractors within your service radius:\n\n* **Average Quote Turnaround:** Contractors submit itemized quotes and technician ETAs within **15 to 45 minutes**.\n* **Average On-Site Arrival:** Under **2 hours** for active store water leaks, refrigeration failures, or register electrical outages.\n* **Agreements Priority:** Stores with active Service Agreements receive guaranteed under 2-hour arrival with priority dispatch queuing.",
    followUpIds: ["cust_quote_comparison", "cust_vetted_insured", "cust_service_agreements"],
    actionLink: {
      label: "Post Emergency Request",
      href: "/customer/jobs/new?urgency=EMERGENCY",
      description: "Priority dispatch for urgent store issues",
      variant: "emergency",
    },
  },
  {
    id: "cust_quote_comparison",
    roles: ["CUSTOMER"],
    category: "QUOTES_BILLING",
    categoryLabel: "Quotes & Bidding",
    title: "How does quoting and pricing work?",
    keywords: ["quotes", "pricing", "labor cost", "parts estimate", "compare", "bid", "bidding"],
    synonyms: ["costs", "estimates", "rate", "quote breakdown"],
    answer:
      "### Transparent Side-by-Side Quoting\n\nOn TradeBridge, contractors submit structured **Itemized Quotes** instead of vague lump-sum numbers:\n\n* **Labor Cost:** Clear breakdown of estimated technician hours and commercial hourly rates.\n* **Parts & Materials:** Itemized hardware, refrigerant, filters, or pipe fittings.\n* **Earliest Arrival ETA:** Exact arrival window (e.g. *Within 45 Minutes* or *Tomorrow 7:30 AM*).\n* **Warranty Guarantee:** Coverage details (e.g. *90-Day Parts & Labor Guarantee*).\n\nReview competing bids side-by-side on `/customer/jobs/[id]`. Accepting one locks dispatch immediately and declines competing bids.",
    followUpIds: ["cust_accept_quote", "cust_invoices_tax", "cust_facilities_overview"],
    actionLink: {
      label: "Review Quotes & Bids",
      href: "/customer/jobs",
      description: "Compare open quotes on your active work orders",
      variant: "primary",
    },
  },
  {
    id: "cust_accept_quote",
    roles: ["CUSTOMER"],
    category: "QUOTES_BILLING",
    categoryLabel: "Quotes & Bidding",
    title: "What happens when I accept a contractor's quote?",
    keywords: ["accept quote", "hire contractor", "award bid", "confirm quote", "lock dispatch"],
    synonyms: ["choose contractor", "book tech", "accept bid"],
    answer:
      "### Atomic Quote Acceptance Workflow\n\nWhen you click **Accept Quote** on a work order:\n\n1. **Atomic Status Shift:** The job status immediately transitions to `SCHEDULED`, locking in the agreed arrival time window.\n2. **Technician Dispatch:** The contractor's dispatch team is notified instantly with your store address, manager phone, and access notes.\n3. **Competing Bids Declined:** All other competing quotes on the work order automatically transition to `DECLINED`—no awkward phone calls required.\n4. **Direct Messaging Thread:** The live communication thread unlocks so you can chat directly with the assigned technician.",
    followUpIds: ["cust_quote_comparison", "cust_invoices_tax"],
    actionLink: {
      label: "View Active Work Orders",
      href: "/customer/jobs",
      description: "Manage bids and accepted dispatches",
      variant: "secondary",
    },
  },
  {
    id: "cust_vetted_insured",
    roles: ["CUSTOMER", "GUEST"],
    category: "ONBOARDING",
    categoryLabel: "Trust & Verification",
    title: "How are commercial service businesses vetted and insured?",
    keywords: ["vetted", "insurance", "license", "liability", "commercial insurance", "safety", "trust badge"],
    synonyms: ["trust", "background check", "certification", "verified contractor", "coi"],
    answer:
      "### Rigorous Verification & Trust Standards\n\nEvery contractor profile on TradeBridge displays verified credentials:\n\n* **State Trade Licenses:** Master Plumber, Master Electrician, EPA Section 608 Universal Refrigeration certifications verified with state boards.\n* **Commercial General Liability Insurance:** Minimum $1,000,000 to $2,000,000 active policies with Certificate of Insurance (COI) document verification.\n* **Technician Fleet Details:** Fleet vehicle counts, on-call dispatch capacity, and verified store reviews.\n\nBrowse provider credentials anytime in the **Commercial Directory** (`/customer/providers`).",
    followUpIds: ["cust_locations", "cust_how_to_post"],
    actionLink: {
      label: "Browse Verified Directory",
      href: "/customer/providers",
      description: "Explore contractor licenses & ratings",
      variant: "primary",
    },
  },
  {
    id: "cust_invoices_tax",
    roles: ["CUSTOMER"],
    category: "QUOTES_BILLING",
    categoryLabel: "Invoicing & Billing",
    title: "How do commercial invoices & Net-30 tax receipts work?",
    keywords: ["invoice", "tax receipt", "accounting", "commercial invoice", "payment receipt", "ap", "net 30"],
    synonyms: ["bill", "taxes", "statement", "accounts payable"],
    answer:
      "### Commercial Invoicing & AP Records\n\nWhen a contractor marks work **COMPLETED**, an official commercial invoice is automatically generated:\n\n* **Unique Invoice Reference Number:** Formatted as `INV-2026-00101` for AP matching.\n* **Itemized Line Items:** Clear separation of labor hours and parts.\n* **Sales Tax Calculation:** Computed based on local municipal and state commercial tax rates.\n* **Print & Export Layout:** Clean print/PDF view formatted for corporate accounting.\n\nAccess all invoices anytime from the **Invoices** portal (`/customer/invoices`).",
    followUpIds: ["cust_quote_comparison", "cust_disputes"],
    actionLink: {
      label: "View Commercial Invoices",
      href: "/customer/invoices",
      description: "Inspect receipts, line items & tax breakdowns",
      variant: "primary",
    },
  },
  {
    id: "cust_locations",
    roles: ["CUSTOMER"],
    category: "ACCOUNT",
    categoryLabel: "Store Settings",
    title: "How do I manage multiple store locations & branches?",
    keywords: ["locations", "store branches", "multiple stores", "add branch", "settings", "dock access"],
    synonyms: ["store management", "multi-location", "new address", "branch roster"],
    answer:
      "### Multi-Location Store Management\n\nManage all your physical retail branches in **Store Settings** (`/customer/settings`):\n\n* **Unlimited Store Branches:** Add multiple locations with independent street addresses, city, and zip codes.\n* **Branch Managers & Direct Contact:** Assign specific store managers and cell numbers for on-site dispatch contact.\n* **Persistent Commercial Access Instructions:** Record dock door numbers, after-hours keycard protocols, and security gate codes once so every technician has access notes automatically.",
    followUpIds: ["cust_facilities_overview", "cust_how_to_post"],
    actionLink: {
      label: "Manage Store Locations",
      href: "/customer/settings",
      description: "Update branch addresses & dock access notes",
      variant: "primary",
    },
  },
  {
    id: "cust_disputes",
    roles: ["CUSTOMER"],
    category: "QUOTES_BILLING",
    categoryLabel: "Quality & Support",
    title: "What if there is an issue with completed work?",
    keywords: ["dispute", "issue with job", "unsatisfied", "warranty claim", "problem", "re-service"],
    synonyms: ["complaint", "poor work", "fix", "call back"],
    answer:
      "### Work Quality Guarantee & Resolution\n\nAll jobs booked through TradeBridge include contractor warranty commitments specified in their accepted quote:\n\n1. **Direct Work Order Messaging:** Post a message in the job thread to request a prompt technician return visit under warranty.\n2. **Verified Star Review:** Submit a review reflecting the service experience.\n3. **Platform Mediation:** Contact TradeBridge Commercial Support if you require assistance resolving any scope discrepancy.",
    followUpIds: ["gen_human_support", "cust_invoices_tax"],
  },

  // ==========================================
  // 5. SERVICE BUSINESS OWNER (ADMIN) FAQS
  // ==========================================
  {
    id: "admin_demand_calc",
    roles: ["ADMIN"],
    category: "DEMAND_ANALYTICS",
    categoryLabel: "Demand Intelligence",
    title: "How does the Demand Intelligence dashboard calculate market demand?",
    keywords: ["demand", "analytics", "market demand", "customer count", "seeking your trades", "metrics", "intelligence"],
    synonyms: ["how is demand calculated", "customer needs", "statistics", "demand trends"],
    answer:
      "### Customer Demand & Market Intelligence Center (`/admin/dashboard`)\n\nYour intelligence center provides real-time market data across your service territory:\n\n* **Active Stores Seeking Your Trades:** Live count of unique commercial store owners currently posting requests matching your registered trade specialties.\n* **Immediate Emergency Demand:** Count of critical `< 4h` jobs awaiting contractor response.\n* **Trade Demand Breakdown:** Search volume, average ticket sizes, and win rates across every trade category.\n* **30-Day Demand Trend:** Visualizes historical volume shifts to help you scale technician staffing during seasonal spikes.",
    followUpIds: ["admin_leads_matching", "admin_expand_trades", "admin_service_agreements"],
    actionLink: {
      label: "Open Demand Intelligence",
      href: "/admin/dashboard",
      description: "Check store demand metrics & 30-day trends",
      variant: "primary",
    },
  },
  {
    id: "admin_leads_matching",
    roles: ["ADMIN"],
    category: "POST_JOB",
    categoryLabel: "Job Leads",
    title: "How does lead matching and the job board work?",
    keywords: ["leads", "job board", "matching", "filter leads", "opportunity", "quotes feed", "open jobs"],
    synonyms: ["lead feed", "find jobs", "bidding board"],
    answer:
      "### The Customer Leads & Job Board (`/admin/leads`)\n\nThe leads board aggregates open commercial service requests matching your registered trades:\n\n* **Trade Matching Filter:** Toggle between *My Offered Trades* (tailored to your licenses) and *All Platform Trades*.\n* **Urgency Badging:** High-priority tags for Emergency (<4h) requests.\n* **Comprehensive Access Specs:** Review store location, equipment photos, and dock access notes before preparing your quote.",
    followUpIds: ["admin_submit_quote", "admin_dispatch_techs", "admin_demand_calc"],
    actionLink: {
      label: "View Open Leads",
      href: "/admin/leads",
      description: "Browse live store requests and submit bids",
      variant: "primary",
    },
  },
  {
    id: "admin_submit_quote",
    roles: ["ADMIN"],
    category: "QUOTES_BILLING",
    categoryLabel: "Quoting & Bidding",
    title: "How do I submit a strong, winning quote?",
    keywords: ["submit quote", "strong quote", "win jobs", "quote tips", "parts estimate", "labor rate"],
    synonyms: ["bidding", "quote template", "pricing jobs", "quote advice"],
    answer:
      "### Tips for Crafting High-Conversion Commercial Quotes\n\nCommercial store managers prioritize reliability and transparency:\n\n1. **Itemize Labor & Parts:** Separate tech labor hours from parts estimates so managers see exactly what they're paying for.\n2. **Commit to Realistic ETA:** Quotes with tight arrival windows (e.g. *Within 45 Minutes* or *Today 2:00 PM*) win 70% more bids.\n3. **Include Warranty Length:** Highlight your 30, 60, or 90-day parts and labor guarantees.\n4. **Add Diagnostic Notes:** Mention specific procedures (e.g., *Includes camera line inspection and electronic leak check*).",
    followUpIds: ["admin_dispatch_techs", "admin_invoicing_payout"],
    actionLink: {
      label: "Browse Open Leads",
      href: "/admin/leads",
      description: "Find jobs and submit competitive bids",
      variant: "primary",
    },
  },
  {
    id: "admin_dispatch_techs",
    roles: ["ADMIN"],
    category: "POST_JOB",
    categoryLabel: "Dispatch Manager",
    title: "How do I manage active jobs and dispatch technicians?",
    keywords: ["dispatch", "technicians", "active jobs", "lifecycle", "scheduled", "in progress", "fleet"],
    synonyms: ["assign tech", "job status", "complete job", "work orders"],
    answer:
      "### Active Jobs & Technician Dispatch Manager (`/admin/jobs`)\n\n* **Dispatch Pipeline:** View all won jobs organized by operational stage (`SCHEDULED`, `IN_PROGRESS`, `COMPLETED`).\n* **Status Transitions:** Advance jobs with one click as your technician arrives on-site and begins diagnostics.\n* **Integrated Messaging:** Chat directly with the store manager regarding gate codes or part approvals.\n* **1-Click Invoicing:** As soon as you mark a job `COMPLETED`, click **Generate Invoice** to bill the customer.",
    followUpIds: ["admin_invoicing_payout", "admin_service_agreements"],
    actionLink: {
      label: "Manage Active Dispatches",
      href: "/admin/jobs",
      description: "Track ongoing jobs and technician routes",
      variant: "primary",
    },
  },
  {
    id: "admin_invoicing_payout",
    roles: ["ADMIN"],
    category: "QUOTES_BILLING",
    categoryLabel: "Invoicing & Payouts",
    title: "How does commercial invoicing and getting paid work?",
    keywords: ["invoicing", "get paid", "payment", "commercial invoice", "tax rate", "payout", "net 30"],
    synonyms: ["billing customers", "collect payment", "invoice generation"],
    answer:
      "### Automated Commercial Invoicing\n\nTradeBridge makes commercial billing seamless:\n\n* **Instant Generation:** When marking a work order `COMPLETED` on `/admin/jobs`, click **Generate Invoice**.\n* **Auto-Populated Line Items:** Labor and parts amounts from your accepted quote are pre-filled; adjust hours or additional parts with ease.\n* **Automatic Tax Calculation:** Local sales tax is computed automatically based on store jurisdiction.\n* **Net-30 Standard:** The store owner receives the itemized invoice in their portal with standard commercial Net-30 payment terms.",
    followUpIds: ["admin_fees_commissions", "admin_service_agreements"],
    actionLink: {
      label: "View Completed Jobs",
      href: "/admin/jobs?status=COMPLETED",
      description: "Generate invoices for completed jobs",
      variant: "secondary",
    },
  },
  {
    id: "admin_fees_commissions",
    roles: ["ADMIN"],
    category: "QUOTES_BILLING",
    categoryLabel: "Platform Economics",
    title: "What are the platform fees and commission structure?",
    keywords: ["fees", "commission", "cost", "pricing structure", "platform fee", "transparent terms"],
    synonyms: ["percentage", "subscription", "how much does it cost"],
    answer:
      "### Transparent, Fair Commercial Terms\n\n* **Zero Lead Fees:** You never pay to view open leads or submit bids.\n* **Success-Based Fee:** A modest **4.5% platform software fee** applies only on successfully awarded and completed work.\n* **Retained PM Revenue:** Annual Service Agreements have low flat fee processing, letting you keep 96%+ of your recurring contract cash flow.\n* **Enterprise Volume:** Contractors completing over 25 monthly work orders can upgrade to a flat monthly subscription.",
    followUpIds: ["admin_expand_trades", "admin_demand_calc"],
  },
  {
    id: "admin_expand_trades",
    roles: ["ADMIN"],
    category: "ACCOUNT",
    categoryLabel: "Specialties & Verification",
    title: "How do I add service categories or upload licenses & insurance?",
    keywords: ["expand trades", "add services", "service radius", "coverage", "add category", "verification", "insurance coi"],
    synonyms: ["update profile", "service area", "technician roster", "upload license"],
    answer:
      "### Specialties, Verification & Fleet (`/admin/services`)\n\n* **Toggle Trade Categories:** Expand into related commercial trades (e.g., add Electrical or Commercial Cleaning alongside Plumbing).\n* **Dispatch Radius & 24/7 Toggle:** Adjust your service radius (in miles) and toggle 24/7 emergency dispatch availability.\n* **License & Insurance Upload:** Enter your Master License numbers and upload your Certificate of Insurance (COI) for the Verified Trust Badge.\n* **Technician Roster:** Add technicians with phone numbers for rapid job assignments.",
    followUpIds: ["admin_demand_calc", "admin_leads_matching"],
    actionLink: {
      label: "Manage Specialties & Verification",
      href: "/admin/services",
      description: "Update trades, COI insurance & technicians",
      variant: "primary",
    },
  },

  // ==========================================
  // 6. GENERAL PLATFORM & DEMO SWITCHING
  // ==========================================
  {
    id: "gen_first_time_setup",
    roles: ["GUEST", "CUSTOMER", "ADMIN"],
    category: "ONBOARDING",
    categoryLabel: "Getting Started",
    title: "First-Time Setup Checklist for New Users",
    keywords: ["checklist", "first time", "getting started", "setup", "onboarding guide", "new user"],
    synonyms: ["new user checklist", "how do i begin", "first steps"],
    answer:
      "### Quick Setup Checklist\n\n**For Store Owners:**\n1. Add your retail branches in **Settings** (`/customer/settings`) with dock and access codes.\n2. Register high-value equipment in **Facilities** (`/customer/facilities`) to track health scores.\n3. Post your first work order or browse vetted contractors in the Directory.\n\n**For Service Contractors:**\n1. Confirm your offered trade categories and dispatch radius in **Specialties** (`/admin/services`).\n2. Upload your trade license and Certificate of Insurance (COI) to earn the Verified Badge.\n3. Inspect your **Demand Intelligence** dashboard to view live store requests in your territory.",
    followUpIds: ["walkthrough_start", "gen_switch_accounts", "cust_facilities_overview"],
  },
  {
    id: "gen_switch_accounts",
    roles: ["GUEST", "CUSTOMER", "ADMIN"],
    category: "ACCOUNT",
    categoryLabel: "Demo & Testing",
    title: "How to Switch Accounts or Test Both Roles",
    keywords: ["demo account", "test account", "switch roles", "switch user", "demo buttons", "credentials"],
    synonyms: ["testing", "try admin", "try customer", "login as store", "login as contractor"],
    answer:
      "### Instant One-Click Demo Role Switching\n\nExperience both sides of TradeBridge in seconds:\n\n1. Click **Log Out** in the navigation header.\n2. On the `/login` screen, use the ready-to-test **One-Click Demo Accounts**:\n   * **Store Owner (Metro Retail Group):** `customer@metroretail.com` | `password123` — Explore store facilities, post work orders, compare bids, and review Net-30 invoices.\n   * **Commercial Contractor (Apex Commercial Trades):** `admin@apexservice.com` | `password123` — View market demand intelligence, submit itemized quotes, and dispatch technicians.",
    followUpIds: ["gen_security_privacy", "gen_first_time_setup"],
    actionLink: {
      label: "Go to Login Screen",
      href: "/login",
      description: "Test demo accounts with one click",
      variant: "secondary",
    },
  },
  {
    id: "gen_security_privacy",
    roles: ["GUEST", "CUSTOMER", "ADMIN"],
    category: "ACCOUNT",
    categoryLabel: "Security & Privacy",
    title: "How is business data protected? (100% Local Assistant)",
    keywords: ["security", "privacy", "data safety", "ssl", "passwords", "cookies", "zero api", "local ai"],
    synonyms: ["compliance", "confidentiality", "data egress", "gdpr"],
    answer:
      "### Enterprise Security & Complete Privacy\n\nTradeBridge Commercial is built with enterprise privacy standards:\n\n* **100% Local Zero-API Assistant:** TradeBridge Bot runs completely in your browser with zero external LLM API egress. Your queries and business data never leave your device.\n* **Signed HTTP-Only Session Cookies:** Protected with modern HS256 tokens signed via `jose`.\n* **Bcrypt Password Encryption:** Enterprise salted and hashed credentials.\n* **Strict Middleware Isolation:** Role-based access control guarding `/customer/*` and `/admin/*` routes.",
    followUpIds: ["gen_human_support", "gen_switch_accounts"],
  },
  {
    id: "gen_human_support",
    roles: ["GUEST", "CUSTOMER", "ADMIN"],
    category: "ONBOARDING",
    categoryLabel: "Customer Support",
    title: "How can I contact TradeBridge Commercial Support?",
    keywords: ["support", "contact", "human support", "help desk", "phone number", "email", "dispatch hotline"],
    synonyms: ["customer service", "agent", "talk to human", "phone", "help"],
    answer:
      "### 24/7 Commercial Operations & Support\n\n* 📞 **Commercial Priority Hotline:** `1-800-555-BRIDGE` (24/7 for active store emergencies)\n* ✉️ **Operations Email:** `support@tradebridge-commercial.local`\n* 🕒 **Dispatch Hours:** Live operations team monitoring commercial orders 24 hours a day, 365 days a year.",
    followUpIds: ["gen_first_time_setup"],
  },
];
