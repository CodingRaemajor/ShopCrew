import { BotIntent } from "./types";

export const BOT_INTENTS: BotIntent[] = [
  // ==========================================
  // INTERACTIVE WALKTHROUGH: HOW TO POST A JOB
  // ==========================================
  {
    id: "walkthrough_start",
    roles: ["GUEST", "CUSTOMER"],
    category: "WALKTHROUGH",
    title: "Guided Tour: How to Post a Commercial Job",
    keywords: ["walkthrough", "tutorial", "guide", "how to post", "post job guide", "step by step"],
    synonyms: ["help me post", "instructions for job", "create a request"],
    answer:
      "### Step 1 of 4: Picking the Right Trade Category\n\nTradeBridge routes your request directly to licensed commercial contractors based on trade specialty.\n\n* **Plumbing:** Grease traps, backflow certification, main line jetting, restroom drains.\n* **HVAC & Refrigeration:** Walk-in coolers/freezers, RTUs, kitchen make-up air.\n* **Electrical:** Distribution panels, 3-phase circuits, registers, aisle track lights.\n* **Locks & Security:** Fire exit crash bars, panic hardware, keycard access.\n\nNext, let's look at setting the appropriate urgency level.",
    followUpIds: ["walkthrough_step2_urgency", "cust_how_to_post"],
    actionLink: {
      label: "Open Job Creator Now",
      href: "/customer/jobs/new",
    },
  },
  {
    id: "walkthrough_step2_urgency",
    roles: ["GUEST", "CUSTOMER"],
    category: "WALKTHROUGH",
    title: "Step 2: Urgency Levels Explained",
    keywords: ["urgency", "emergency", "same-day", "scheduled", "timeline"],
    synonyms: ["response time", "how fast", "critical"],
    answer:
      "### Step 2 of 4: Choosing Your Urgency Level\n\n* 🚨 **Emergency (< 4 Hours):** For active leaks, refrigeration failure risking inventory spoilage, or electrical shutdowns. Dispatches immediately to on-call contractors.\n* ⚡ **Urgent (Same-Day):** For critical equipment issues that impact operations or safety but aren't immediate hazards.\n* 📅 **Standard Scheduled:** For preventative inspections, fixture upgrades, or routine maintenance scheduled 2-7 days in advance.\n\nReady to see what commercial access details you should prepare?",
    followUpIds: ["walkthrough_step3_access_photos", "walkthrough_start"],
    actionLink: {
      label: "Draft Emergency Plumbing Job",
      href: "/customer/jobs/new?category=Plumbing&urgency=EMERGENCY",
    },
  },
  {
    id: "walkthrough_step3_access_photos",
    roles: ["GUEST", "CUSTOMER"],
    category: "WALKTHROUGH",
    title: "Step 3: Commercial Access Notes & Site Photos",
    keywords: ["access notes", "photos", "commercial access", "security code", "dock bay"],
    synonyms: ["gate code", "freight elevator", "pictures"],
    answer:
      "### Step 3 of 4: Access Notes & Clear Photos\n\nCommercial properties have unique access needs that affect contractor quoting:\n\n1. **Store Location:** Select your registered store branch so contractors know the exact address.\n2. **Commercial Access Notes:** Note loading dock bay numbers, keycard requirements, alley gate codes, after-hours manager contacts, and roof hatch locations.\n3. **Photos:** Attach clear pictures of equipment model tags, electrical panel plates, or leak locations so technicians can bring the right parts on their first trip!\n\nFinally, let's explore comparing quotes and billing.",
    followUpIds: ["walkthrough_step4_quotes_billing", "walkthrough_step2_urgency"],
    actionLink: {
      label: "Start New Commercial Job",
      href: "/customer/jobs/new",
    },
  },
  {
    id: "walkthrough_step4_quotes_billing",
    roles: ["GUEST", "CUSTOMER"],
    category: "WALKTHROUGH",
    title: "Step 4: Comparing Quotes & Invoicing",
    keywords: ["compare quotes", "billing", "accept quote", "invoices", "payment"],
    synonyms: ["pricing", "cost comparison", "commercial invoice"],
    answer:
      "### Step 4 of 4: Side-by-Side Quotes & Verified Invoices\n\nOnce posted:\n* Local contractors review your specs and submit **Itemized Quotes** (labor hours, parts estimates, warranty coverage, and technician ETA).\n* You can compare quotes side-by-side on your **My Jobs** page and click **Accept Quote**.\n* Accepting automatically reserves the technician, locks the scheduled window, and declines competing bids.\n* Once work is completed, an official itemized **Commercial Tax Invoice** is issued for your accounting records.",
    followUpIds: ["cust_how_to_post", "cust_quote_comparison"],
    actionLink: {
      label: "View My Jobs & Quotes",
      href: "/customer/jobs",
    },
  },

  // ==========================================
  // STORE CUSTOMER FAQS
  // ==========================================
  {
    id: "cust_how_to_post",
    roles: ["CUSTOMER", "GUEST"],
    category: "POST_JOB",
    title: "How do I post a commercial service request?",
    keywords: ["post", "create job", "request service", "hire contractor", "need plumber", "need hvac"],
    synonyms: ["submit work order", "post request", "schedule maintenance"],
    answer:
      "To post a job, click **Post a Job** in your navigation bar or dashboard:\n1. Choose your **Trade Category** and **Urgency Level**.\n2. Pick the affected **Store Location**.\n3. Describe the problem, upload equipment photos, and provide back-entrance or loading dock access instructions.\n4. Contractors in your area are notified immediately to submit itemized quotes.",
    followUpIds: ["walkthrough_start", "cust_emergency_response"],
    actionLink: {
      label: "Create a Job Post",
      href: "/customer/jobs/new",
    },
  },
  {
    id: "cust_emergency_response",
    roles: ["CUSTOMER", "GUEST"],
    category: "POST_JOB",
    title: "How fast do emergency contractors respond?",
    keywords: ["emergency response", "response time", "under 4 hours", "how fast", "urgent"],
    synonyms: ["speed", "turnaround", "eta"],
    answer:
      "Jobs designated with **Emergency (< 4 Hours)** trigger high-priority alerts to verified contractors with 24/7 on-call dispatch.\n\nMost providers on TradeBridge submit quotes and confirm dispatch within **15 to 45 minutes**, with average on-site arrival under 2 hours for commercial emergencies.",
    followUpIds: ["cust_vetted_insured", "cust_quote_comparison"],
  },
  {
    id: "cust_quote_comparison",
    roles: ["CUSTOMER"],
    category: "QUOTES_BILLING",
    title: "How does quoting and pricing work?",
    keywords: ["quotes", "pricing", "labor cost", "parts estimate", "compare", "bid"],
    synonyms: ["costs", "estimates", "rate"],
    answer:
      "On TradeBridge, contractors provide transparent **Itemized Quotes** showing:\n* **Labor Cost** (based on estimated tech hours & rates)\n* **Parts & Materials Estimate**\n* **Earliest Arrival ETA**\n* **Warranty & Guarantee Terms**\n\nYou can review multiple quotes side-by-side on `/customer/jobs/[id]`. Accepting one quote immediately schedules the job and declines others with zero awkward phone calls.",
    followUpIds: ["cust_invoices_tax", "cust_edit_cancel"],
    actionLink: {
      label: "View Active Jobs & Quotes",
      href: "/customer/jobs",
    },
  },
  {
    id: "cust_vetted_insured",
    roles: ["CUSTOMER", "GUEST"],
    category: "ONBOARDING",
    title: "How are commercial service businesses vetted and insured?",
    keywords: ["vetted", "insurance", "license", "liability", "commercial insurance", "safety"],
    synonyms: ["trust", "background check", "certification"],
    answer:
      "Every contractor profile on TradeBridge displays:\n* **State Trade License Numbers** (e.g. Master Plumber, EPA Section 608 Universal HVAC).\n* **Commercial General Liability Insurance** coverage ($1M - $2M minimum policies).\n* Service radius, verified client ratings, and technician rosters.\n\nYou can view any provider's full credentials in the **Commercial Directory**.",
    followUpIds: ["cust_locations", "cust_how_to_post"],
    actionLink: {
      label: "Browse Commercial Directory",
      href: "/customer/providers",
    },
  },
  {
    id: "cust_invoices_tax",
    roles: ["CUSTOMER"],
    category: "QUOTES_BILLING",
    title: "How do commercial invoices & tax receipts work?",
    keywords: ["invoice", "tax receipt", "accounting", "commercial invoice", "payment receipt", "ap"],
    synonyms: ["bill", "taxes", "statement"],
    answer:
      "When a job is marked **COMPLETED**, an official commercial invoice is automatically generated with:\n* Unique Invoice Reference Number (e.g., `INV-2026-00101`)\n* Itemized labor and material line items\n* Applicable state & municipal tax calculation\n* Store location reference and date stamps\n\nYou can view and print these from **Invoices** (`/customer/invoices`) for easy handoff to your accounts payable department.",
    followUpIds: ["cust_quote_comparison", "cust_disputes"],
    actionLink: {
      label: "View All Invoices",
      href: "/customer/invoices",
    },
  },
  {
    id: "cust_edit_cancel",
    roles: ["CUSTOMER"],
    category: "POST_JOB",
    title: "Can I edit or cancel a posted job?",
    keywords: ["edit job", "cancel job", "delete", "change details", "modify"],
    synonyms: ["update posting", "withdraw request"],
    answer:
      "You can edit or cancel any job while its status is **OPEN**.\n\nOnce quotes have been accepted and the job is **SCHEDULED** or **IN_PROGRESS**, please use the direct job messaging thread to coordinate reschedule requests directly with your assigned contractor.",
    followUpIds: ["cust_how_to_post", "cust_disputes"],
    actionLink: {
      label: "Check My Open Jobs",
      href: "/customer/jobs?status=OPEN",
    },
  },
  {
    id: "cust_locations",
    roles: ["CUSTOMER"],
    category: "ACCOUNT",
    title: "How do I manage multiple store locations & branches?",
    keywords: ["locations", "store branches", "multiple stores", "add branch", "settings"],
    synonyms: ["store management", "multi-location", "new address"],
    answer:
      "You can manage all your physical branches in **Store Settings** (`/customer/settings`):\n* Add unlimited store locations with distinct addresses.\n* Specify individual branch managers, direct store phone numbers, and recurring access instructions.\n* When creating a job, simply select which branch needs service.",
    followUpIds: ["cust_how_to_post", "cust_invoices_tax"],
    actionLink: {
      label: "Manage Store Locations",
      href: "/customer/settings",
    },
  },
  {
    id: "cust_disputes",
    roles: ["CUSTOMER"],
    category: "QUOTES_BILLING",
    title: "What should I do if there's an issue with completed work?",
    keywords: ["dispute", "issue with job", "unsatisfied", "warranty claim", "problem"],
    synonyms: ["complaint", "poor work", "fix"],
    answer:
      "All jobs on TradeBridge carry provider warranty commitments specified in their quote. If an issue arises:\n1. Post a message directly in the job comment thread to notify the contractor's dispatch.\n2. Submit a formal review reflecting the quality of service.\n3. Contact TradeBridge Commercial Support if you need mediation assistance.",
    followUpIds: ["gen_human_support", "cust_invoices_tax"],
  },

  // ==========================================
  // SERVICE BUSINESS OWNER (ADMIN) FAQS
  // ==========================================
  {
    id: "admin_demand_calc",
    roles: ["ADMIN"],
    category: "DEMAND_ANALYTICS",
    title: "How does the Demand Intelligence dashboard calculate market demand?",
    keywords: ["demand", "analytics", "market demand", "customer count", "seeking your trades", "metrics"],
    synonyms: ["how is demand calculated", "customer needs", "statistics"],
    answer:
      "Your **Customer Demand & Market Intelligence Center** (`/admin/dashboard`) tracks:\n\n* **Active Customers Seeking Your Trades:** Counts unique store owners currently having open or active requests matching your registered service categories.\n* **Immediate Emergency Demand:** Live count of critical `< 4h` jobs awaiting response in your service area.\n* **Trade Demand Breakdown Table:** Shows customer search volume and average ticket size across every category, highlighting growth opportunities for trades you haven't yet enabled!\n* **30-Day Demand Trend:** Visualizes historical volume shifts by trade.",
    followUpIds: ["admin_leads_matching", "admin_expand_trades"],
    actionLink: {
      label: "View Demand Intelligence",
      href: "/admin/dashboard",
    },
  },
  {
    id: "admin_leads_matching",
    roles: ["ADMIN"],
    category: "POST_JOB",
    title: "How does lead matching and the job board work?",
    keywords: ["leads", "job board", "matching", "filter leads", "opportunity", "quotes feed"],
    synonyms: ["open jobs", "lead feed", "find jobs"],
    answer:
      "The **Customer Leads & Job Board** (`/admin/leads`) automatically filters to display commercial requests matching your company's offered trade categories.\n\nYou can toggle between 'My Trades' and 'All Platform Trades', filter by urgency, and click any lead to review location details, commercial access notes, and photos before submitting a bid.",
    followUpIds: ["admin_submit_quote", "admin_demand_calc"],
    actionLink: {
      label: "Open Job Board",
      href: "/admin/leads",
    },
  },
  {
    id: "admin_submit_quote",
    roles: ["ADMIN"],
    category: "QUOTES_BILLING",
    title: "How do I submit a strong, winning quote?",
    keywords: ["submit quote", "strong quote", "win jobs", "quote tips", "parts estimate"],
    synonyms: ["bidding", "quote template", "pricing jobs"],
    answer:
      "Commercial store managers favor clarity and accountability. To win more jobs:\n1. **Itemize Clearly:** Break down labor and parts estimates so store managers understand the value.\n2. **Specify Accurate ETA:** Provide a realistic arrival window (e.g. 'Within 45 Minutes' or 'Tomorrow 7:00 AM').\n3. **Include Warranty Coverage:** Mention 30/90-day parts and labor guarantees.\n4. **Add Contextual Notes:** Mention specific diagnostic steps (e.g., 'Includes hydro-jetting and camera line inspection').",
    followUpIds: ["admin_dispatch_techs", "admin_invoicing_payout"],
    actionLink: {
      label: "Browse Open Leads",
      href: "/admin/leads",
    },
  },
  {
    id: "admin_dispatch_techs",
    roles: ["ADMIN"],
    category: "POST_JOB",
    title: "How do I manage active jobs and dispatch technicians?",
    keywords: ["dispatch", "technicians", "active jobs", "lifecycle", "scheduled", "in progress"],
    synonyms: ["assign tech", "job status", "complete job"],
    answer:
      "On the **Active Jobs & Dispatch Manager** (`/admin/jobs`):\n* View all won jobs grouped by status (`SCHEDULED`, `IN_PROGRESS`, `COMPLETED`).\n* Advance the job lifecycle with one click as your team arrives on-site.\n* Communicate directly with store managers via the integrated message thread.\n* One-click invoice generation becomes available as soon as the job is marked `COMPLETED`.",
    followUpIds: ["admin_invoicing_payout", "admin_expand_trades"],
    actionLink: {
      label: "Manage Active Jobs",
      href: "/admin/jobs",
    },
  },
  {
    id: "admin_invoicing_payout",
    roles: ["ADMIN"],
    category: "QUOTES_BILLING",
    title: "How does commercial invoicing and getting paid work?",
    keywords: ["invoicing", "get paid", "payment", "commercial invoice", "tax rate", "payout"],
    synonyms: ["billing customers", "collect payment", "invoice generation"],
    answer:
      "TradeBridge includes built-in commercial invoicing:\n* When marking a job **COMPLETED**, click **Generate Invoice**.\n* The system auto-populates labor and parts totals from your accepted quote, lets you adjust line items, and computes sales tax.\n* The store owner receives the itemized invoice instantly in their portal and can process payment through your preferred commercial billing terms.",
    followUpIds: ["admin_fees_commissions", "admin_demand_calc"],
    actionLink: {
      label: "View Active Jobs",
      href: "/admin/jobs",
    },
  },
  {
    id: "admin_fees_commissions",
    roles: ["ADMIN"],
    category: "QUOTES_BILLING",
    title: "What are the platform fees and commission structure?",
    keywords: ["fees", "commission", "cost", "pricing structure", "platform fee", "transparent terms"],
    synonyms: ["percentage", "subscription", "how much does it cost"],
    answer:
      "TradeBridge operates on transparent, commercial-first terms:\n* **No Hidden Bid Fees:** You never pay just to view or quote on open commercial leads.\n* **Flat Platform Rate:** A modest 4.5% commercial software fee applies only on successfully awarded and completed work.\n* **Enterprise Direct:** High-volume commercial contractors with >20 monthly jobs can transition to a flat monthly software subscription.",
    followUpIds: ["admin_expand_trades", "admin_demand_calc"],
  },
  {
    id: "admin_expand_trades",
    roles: ["ADMIN"],
    category: "ACCOUNT",
    title: "How do I add more service categories or expand my service radius?",
    keywords: ["expand trades", "add services", "service radius", "coverage", "add category"],
    synonyms: ["update profile", "service area", "technician roster"],
    answer:
      "Head to **Business Profile & Services** (`/admin/services`):\n* Toggle additional trade categories (e.g. add Electrical or Commercial Cleaning to your Plumbing profile).\n* Update your dispatch radius (in miles) and 24/7 emergency availability toggle.\n* Manage your technician roster and update license/insurance policy details.",
    followUpIds: ["admin_demand_calc", "admin_leads_matching"],
    actionLink: {
      label: "Manage Services & Profile",
      href: "/admin/services",
    },
  },

  // ==========================================
  // GENERAL SOFTWARE & ONBOARDING FAQS
  // ==========================================
  {
    id: "gen_first_time_setup",
    roles: ["GUEST", "CUSTOMER", "ADMIN"],
    category: "ONBOARDING",
    title: "First-time setup checklist for new users",
    keywords: ["checklist", "first time", "getting started", "setup", "onboarding guide"],
    synonyms: ["new user", "how do i begin"],
    answer:
      "### Welcome to TradeBridge Commercial!\n\n**For Store Owners:**\n1. Add your store branches in **Settings** so technicians have accurate addresses and access codes.\n2. Post your first job or browse verified providers in the **Commercial Directory**.\n\n**For Service Providers:**\n1. Confirm your offered trade categories and service radius in **Business Services**.\n2. Add your technician roster and verify your insurance certificate details.\n3. Check your **Demand Intelligence** dashboard to see current customer requests in your area.",
    followUpIds: ["walkthrough_start", "gen_switch_accounts"],
  },
  {
    id: "gen_switch_accounts",
    roles: ["GUEST", "CUSTOMER", "ADMIN"],
    category: "ACCOUNT",
    title: "How do I test both roles or switch accounts?",
    keywords: ["demo account", "test account", "switch roles", "switch user", "demo buttons"],
    synonyms: ["testing", "try admin", "try customer"],
    answer:
      "You can switch between roles in seconds!\n\n1. Click **Log Out** in the navigation header.\n2. On the `/login` screen, use the one-click **Demo Account** buttons:\n   * **Demo Store Owner (Metro Retail):** Experience the customer portal, post jobs, and review quotes.\n   * **Demo Commercial Contractor (Apex Trades):** Explore live market demand intelligence, submit quotes, and dispatch technicians.",
    followUpIds: ["gen_security_privacy", "gen_first_time_setup"],
    actionLink: {
      label: "Go to Login Screen",
      href: "/login",
    },
  },
  {
    id: "gen_security_privacy",
    roles: ["GUEST", "CUSTOMER", "ADMIN"],
    category: "ACCOUNT",
    title: "How is our business data protected?",
    keywords: ["security", "privacy", "data safety", "ssl", "passwords", "cookies"],
    synonyms: ["compliance", "confidentiality"],
    answer:
      "TradeBridge Commercial employs enterprise security practices:\n* **Signed HTTP-Only Session Cookies:** Protected with modern HS256 JWT tokens via `jose`.\n* **Bcrypt Password Encryption:** Salted and hashed passwords.\n* **Role-Based Middleware Isolation:** Strict boundary enforcement ensuring Store Owners and Service Contractors only access authorized records.",
    followUpIds: ["gen_human_support"],
  },
  {
    id: "admin_service_agreements",
    roles: ["ADMIN"],
    category: "QUOTES_BILLING",
    title: "How do Annual Service Agreements (Recurring PM Contracts) work?",
    keywords: ["annual agreement", "service agreement", "recurring", "pm contract", "preventive maintenance", "arr", "propose agreement"],
    synonyms: ["maintenance contract", "subscription", "repeat revenue"],
    answer:
      "### The Recurring Revenue Engine (ARR)\n\nRather than competing on one-off emergency repairs, TradeBridge lets you build recurring commercial revenue:\n\n1. **Propose After Service:** When completing a repair on `/admin/jobs` or directly from `/admin/agreements`, click **Propose Annual Service Agreement**.\n2. **Custom Cadence:** Set Monthly, Quarterly, Semi-Annual, or Annual schedules (e.g. $375/quarter for grease trap pumping or $420/quarter for commercial HVAC filters/chillers).\n3. **Priority SLA:** Offer guaranteed < 2-hour commercial emergency dispatch and 15% repair discounts to lock in the client.\n4. **One-Click Execution:** The store owner can review and electronically sign the contract with legal timestamping in their portal.",
    followUpIds: ["admin_invoicing_payout", "admin_leads_matching"],
    actionLink: {
      label: "View Service Agreements (ARR)",
      href: "/admin/agreements",
    },
  },
  {
    id: "cust_service_agreements",
    roles: ["CUSTOMER"],
    category: "QUOTES_BILLING",
    title: "What are Commercial Service Agreements & Preventive Maintenance?",
    keywords: ["service agreement", "annual agreement", "pm contract", "preventive maintenance", "recurring", "maintenance plan", "sign agreement"],
    synonyms: ["contract proposal", "service contract", "quarterly maintenance"],
    answer:
      "### Guaranteed Commercial Maintenance & Priority SLAs\n\nCommercial Service Agreements protect your store from costly surprise breakdowns and code violations:\n\n* **Scheduled Upkeep:** Regular filter replacements, grease interceptor cleanouts, or backflow certifications done on automatic schedule.\n* **Priority SLA Guarantee:** Participating stores receive guaranteed under 2-hour commercial emergency dispatch and 15% discounts on repair labor.\n* **Electronic Signatures:** View contractor proposals on `/customer/agreements` or linked to your completed jobs, inspect the itemized scope of work, and sign with one click.",
    followUpIds: ["cust_compare_quotes", "cust_invoices_taxes"],
    actionLink: {
      label: "Review Service Agreements",
      href: "/customer/agreements",
    },
  },
  {
    id: "gen_human_support",
    roles: ["GUEST", "CUSTOMER", "ADMIN"],
    category: "ONBOARDING",
    title: "How can I contact TradeBridge Commercial support?",
    keywords: ["support", "contact", "human support", "help desk", "phone number", "email"],
    synonyms: ["customer service", "agent", "talk to human"],
    answer:
      "Need direct assistance with an emergency work order or platform question?\n\n* **Commercial Priority Hotline:** 1-800-555-BRIDGE (Mon-Sun, 24/7 for active emergencies)\n* **Operations Email:** support@tradebridge-commercial.local\n* **Dispatch Hours:** Live dispatch team monitoring orders around the clock.",
    followUpIds: ["gen_first_time_setup"],
  },
];
