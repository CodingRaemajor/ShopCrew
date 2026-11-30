import { BOT_INTENTS } from "./knowledgeBase";
import {
  AssistantContext,
  AssistantProvider,
  BotCategory,
  BotIntent,
  BotMessage,
} from "./types";

export class LocalAssistantEngine implements AssistantProvider {
  private intents: BotIntent[];

  constructor() {
    this.intents = BOT_INTENTS;
  }

  /**
   * Generates a tailored initial greeting based on the user's role, name,
   * business name, and the page they are currently on.
   */
  public getInitialGreeting(context: AssistantContext): BotMessage {
    const { role, name, businessName, pathname } = context;

    let greetingText = "";
    const followUps: Array<{ id: string; label: string }> = [];

    if (role === "CUSTOMER") {
      const displayName = name || "Store Manager";
      const storeRef = businessName ? ` (**${businessName}**)` : "";

      if (pathname.includes("/facilities")) {
        greetingText = `Hello ${displayName}${storeRef}! 🏢 You're in the **Facilities & Asset Health Center**. Need help registering store machinery, understanding equipment condition scores (0–100), or reviewing manager spend thresholds?`;
        followUps.push(
          { id: "cust_facilities_overview", label: "Facilities & Assets Overview" },
          { id: "cust_facilities_add_asset", label: "How to Register New Equipment" },
          { id: "cust_facilities_health_scores", label: "Health Score Tiers (0–100)" },
          { id: "cust_facilities_spend_limit", label: "Store Spend Limits ($2,500)" }
        );
      } else if (pathname.includes("/agreements")) {
        greetingText = `Hello ${displayName}! 🛡️ Reviewing your **Commercial Service Agreements**? Lock in guaranteed **under 2-hour emergency dispatch**, a **15% discount on repair labor**, and scheduled preventive maintenance.`;
        followUps.push(
          { id: "cust_service_agreements", label: "How Service Agreements Work" },
          { id: "cust_agreements_sla", label: "Priority <2h SLA & 15% Off" },
          { id: "cust_agreements_signing", label: "How to Sign Agreements" }
        );
      } else if (pathname.includes("/jobs/new")) {
        greetingText = `Hi ${displayName}${storeRef}! 🛠️ Creating a commercial service request? Let's make sure you select the right trade, set appropriate urgency, and attach access notes for faster technician arrival.`;
        followUps.push(
          { id: "walkthrough_start", label: "Step-by-Step Job Walkthrough" },
          { id: "walkthrough_step2_urgency", label: "Emergency vs Same-Day Urgency" },
          { id: "walkthrough_step3_access_photos", label: "Dock Access Notes & Photos" }
        );
      } else if (pathname.includes("/invoices")) {
        greetingText = `Hello ${displayName}! 🧾 Looking for Net-30 commercial invoices, line-item tax receipts, or accounting exports for your accounts payable department?`;
        followUps.push(
          { id: "cust_invoices_tax", label: "Commercial Invoice Details" },
          { id: "cust_disputes", label: "Warranty & Re-service Policy" }
        );
      } else if (pathname.includes("/providers")) {
        greetingText = `Hello ${displayName}! 🔍 Browsing verified commercial trade contractors? All listed businesses hold state licenses, active general liability insurance ($1M–$2M), and verified client reviews.`;
        followUps.push(
          { id: "cust_vetted_insured", label: "How Contractors are Vetted" },
          { id: "cust_how_to_post", label: "Requesting Direct Quotes" }
        );
      } else if (pathname.includes("/settings")) {
        greetingText = `Hi ${displayName}! 📍 Managing your physical store branches? You can register multiple store addresses, assign local managers, and save recurring dock bay or gate access codes.`;
        followUps.push(
          { id: "cust_locations", label: "Multi-Location Store Management" },
          { id: "cust_facilities_overview", label: "Equipment Asset Registry" }
        );
      } else {
        // Customer General / Dashboard
        greetingText = `Hi ${displayName}${storeRef}! Welcome to **TradeBridge Commercial**. How can I help optimize your retail facility operations today?`;
        followUps.push(
          { id: "walkthrough_start", label: "How to Post a Work Order" },
          { id: "cust_facilities_overview", label: "Facility Equipment Tracking" },
          { id: "cust_service_agreements", label: "Annual PM Service Agreements" },
          { id: "cust_emergency_response", label: "Emergency Dispatch SLAs" }
        );
      }
    } else if (role === "ADMIN") {
      const displayName = name || "Contractor";
      const companyRef = businessName ? ` (${businessName})` : "";

      if (pathname.includes("/dashboard")) {
        greetingText = `Welcome back, ${displayName}${companyRef}! 📊 You're on your **Customer Demand & Market Intelligence** dashboard. Check live commercial store demand, emergency job counts, and high-demand trade growth opportunities.`;
        followUps.push(
          { id: "admin_demand_calc", label: "How Demand Numbers Work" },
          { id: "admin_leads_matching", label: "Matching Open Store Leads" },
          { id: "admin_expand_trades", label: "Expanding into New Trades" }
        );
      } else if (pathname.includes("/agreements")) {
        greetingText = `Welcome to your **Recurring PM & ARR Engine**, ${displayName}! Proposing annual maintenance contracts converts one-off repair jobs into predictable quarterly cash flow.`;
        followUps.push(
          { id: "admin_service_agreements", label: "How PM Contracts & ARR Work" },
          { id: "admin_agreements_propose", label: "How to Propose an Agreement" },
          { id: "admin_dispatch_techs", label: "Managing Dispatches" }
        );
      } else if (pathname.includes("/leads")) {
        greetingText = `Hi ${displayName}! 📋 Reviewing open store requests? Need advice on itemizing labor hours and parts to win more commercial jobs?`;
        followUps.push(
          { id: "admin_submit_quote", label: "Tips for Winning Quotes" },
          { id: "admin_dispatch_techs", label: "Dispatching Technicians" }
        );
      } else if (pathname.includes("/jobs")) {
        greetingText = `Hi ${displayName}! 🚚 Tracking your active commercial dispatches? Advance jobs from \`SCHEDULED\` to \`COMPLETED\` and generate Net-30 commercial invoices with one click.`;
        followUps.push(
          { id: "admin_dispatch_techs", label: "Dispatch Pipeline & Lifecycle" },
          { id: "admin_invoicing_payout", label: "Generating Commercial Invoices" },
          { id: "admin_service_agreements", label: "Proposing Annual Maintenance" }
        );
      } else if (pathname.includes("/services")) {
        greetingText = `Hi ${displayName}! 🛠️ Managing your trade specialties, insurance verification, or technician fleet? Keep your documents up to date to maintain your Verified Badge.`;
        followUps.push(
          { id: "admin_expand_trades", label: "Trade Licenses & COI Upload" },
          { id: "admin_fees_commissions", label: "Platform Fee Structure" }
        );
      } else {
        // Admin General
        greetingText = `Welcome back, ${displayName}${companyRef}! How can I assist your commercial trade operations today?`;
        followUps.push(
          { id: "admin_demand_calc", label: "Check Market Demand" },
          { id: "admin_leads_matching", label: "View Open Job Leads" },
          { id: "admin_service_agreements", label: "Annual PM & ARR Engine" },
          { id: "admin_invoicing_payout", label: "Commercial Invoicing" }
        );
      }
    } else {
      // GUEST
      greetingText =
        "👋 Welcome to **TradeBridge Commercial**! We connect retail stores and small businesses with verified local commercial contractors (Plumbing, HVAC, Electrical, and more). Are you a store owner or a service contractor?";
      followUps.push(
        { id: "walkthrough_start", label: "Store Owners: How It Works" },
        { id: "cust_facilities_overview", label: "Facilities & Asset Tracking" },
        { id: "admin_demand_calc", label: "Contractors: Market Intelligence" },
        { id: "gen_switch_accounts", label: "Try One-Click Demo Accounts" }
      );
    }

    return {
      id: `bot_greeting_${Date.now()}`,
      sender: "bot",
      text: greetingText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      followUps,
    };
  }

  /**
   * Returns contextual starter suggestions based on user role and optional category filter
   */
  public getStarterSuggestions(
    context: AssistantContext,
    categoryFilter?: string
  ): Array<{ id: string; label: string }> {
    const { role } = context;

    if (categoryFilter && categoryFilter !== "ALL") {
      const filteredIntents = this.intents.filter((i) => {
        const matchesCategory = i.category === categoryFilter;
        const matchesRole = i.roles.includes(role) || i.roles.includes("GUEST");
        return matchesCategory && matchesRole;
      });

      if (filteredIntents.length > 0) {
        return filteredIntents.slice(0, 5).map((i) => ({
          id: i.id,
          label: i.title.length > 32 ? i.title.slice(0, 30) + "..." : i.title,
        }));
      }
    }

    if (role === "CUSTOMER") {
      return [
        { id: "walkthrough_start", label: "How to Post a Job" },
        { id: "cust_facilities_overview", label: "Facilities & Equipment" },
        { id: "cust_service_agreements", label: "Service Agreements (PM)" },
        { id: "cust_emergency_response", label: "Emergency Response" },
        { id: "cust_quote_comparison", label: "Comparing Quotes" },
        { id: "cust_invoices_tax", label: "Invoices & Net-30" },
      ];
    } else if (role === "ADMIN") {
      return [
        { id: "admin_demand_calc", label: "Market Demand Metrics" },
        { id: "admin_service_agreements", label: "PM Agreements (ARR)" },
        { id: "admin_submit_quote", label: "How to Win Quotes" },
        { id: "admin_dispatch_techs", label: "Dispatch Lifecycle" },
        { id: "admin_expand_trades", label: "Expand Trade Categories" },
        { id: "admin_fees_commissions", label: "Transparent Fees (4.5%)" },
      ];
    } else {
      return [
        { id: "walkthrough_start", label: "How Posting Works" },
        { id: "cust_facilities_overview", label: "Facility Asset Health" },
        { id: "cust_vetted_insured", label: "Contractor Vetting" },
        { id: "gen_switch_accounts", label: "One-Click Demo Accounts" },
      ];
    }
  }

  /**
   * Returns proactive contextual hint and prompt based on current page
   */
  public getProactiveContextTip(
    context: AssistantContext
  ): { title: string; tip: string; intentId: string; prompt: string } | null {
    const { pathname, role } = context;

    if (pathname.includes("/facilities")) {
      return {
        title: "Facilities & Equipment",
        tip: "Need help tracking health scores or registering new commercial assets?",
        intentId: "cust_facilities_overview",
        prompt: "How does facility equipment tracking and health scoring work?",
      };
    }
    if (pathname.includes("/agreements")) {
      return {
        title: "Commercial Agreements",
        tip: role === "ADMIN" 
          ? "Learn how to propose recurring PM contracts and build recurring ARR."
          : "Learn about guaranteed <2h emergency response and 15% labor discounts.",
        intentId: role === "ADMIN" ? "admin_service_agreements" : "cust_service_agreements",
        prompt: role === "ADMIN" 
          ? "How do Annual Service Agreements generate recurring ARR?"
          : "What are the benefits of a Commercial Service Agreement?",
      };
    }
    if (pathname.includes("/jobs/new")) {
      return {
        title: "Posting Work Orders",
        tip: "Choosing between Emergency (<4h), Urgent (Same-day), and Standard?",
        intentId: "walkthrough_step2_urgency",
        prompt: "Which urgency level should I choose for my job?",
      };
    }
    if (pathname.includes("/invoices")) {
      return {
        title: "Commercial Invoicing",
        tip: "Invoices feature itemized line items, tax rates, and print/PDF views.",
        intentId: "cust_invoices_tax",
        prompt: "How do commercial invoices and tax receipts work?",
      };
    }
    if (pathname.includes("/admin/dashboard")) {
      return {
        title: "Market Demand",
        tip: "Real-time demand tracks retail stores currently seeking your registered trades.",
        intentId: "admin_demand_calc",
        prompt: "How is customer demand calculated on my dashboard?",
      };
    }
    if (pathname.includes("/admin/leads")) {
      return {
        title: "Winning Bids",
        tip: "Quotes with detailed labor/parts itemization and realistic ETAs win 70% more bids.",
        intentId: "admin_submit_quote",
        prompt: "What are the best tips for submitting a winning quote?",
      };
    }

    return null;
  }

  /**
   * Retrieves intent directly by ID (used when user clicks guided chips)
   */
  public getIntentById(id: string, context: AssistantContext): BotMessage | null {
    const intent = this.intents.find((i) => i.id === id);
    if (!intent) return null;
    return this.formatIntentResponse(intent, context);
  }

  /**
   * Processes free-text query with keyword scoring, token overlap, and page-context boosting
   */
  public processQuery(query: string, context: AssistantContext): BotMessage {
    const normalizedQuery = query.toLowerCase().replace(/[^\w\s]/g, " ").trim();
    const queryTokens = normalizedQuery.split(/\s+/).filter((t) => t.length > 2);

    let bestIntent: BotIntent | null = null;
    let highestScore = 0;
    const scoredIntents: Array<{ intent: BotIntent; score: number }> = [];

    // Filter intents relevant to current role (or general)
    const candidates = this.intents.filter(
      (intent) => intent.roles.includes(context.role) || intent.roles.includes("GUEST")
    );

    for (const intent of candidates) {
      let score = 0;

      // 1. Direct title exact match or contains
      const titleLower = intent.title.toLowerCase();
      if (normalizedQuery === titleLower) {
        score += 45;
      } else if (normalizedQuery.includes(titleLower) || titleLower.includes(normalizedQuery)) {
        score += 30;
      }

      // 2. Keywords weighted match
      for (const kw of intent.keywords) {
        const kwLower = kw.toLowerCase();
        if (normalizedQuery === kwLower) {
          score += 35;
        } else if (normalizedQuery.includes(kwLower)) {
          score += 20;
        } else {
          for (const token of queryTokens) {
            if (kwLower.includes(token)) {
              score += 7;
            }
          }
        }
      }

      // 3. Synonyms weighted match
      for (const syn of intent.synonyms) {
        const synLower = syn.toLowerCase();
        if (normalizedQuery.includes(synLower)) {
          score += 18;
        } else {
          for (const token of queryTokens) {
            if (synLower.includes(token)) {
              score += 6;
            }
          }
        }
      }

      // 4. Page Context Boosting
      // If user is on a relevant page, give bonus score to relevant categories
      if (context.pathname.includes("/facilities") && intent.category === "FACILITIES_EQUIPMENT") {
        score += 25;
      }
      if (context.pathname.includes("/agreements") && intent.category === "SERVICE_AGREEMENTS") {
        score += 25;
      }
      if (context.pathname.includes("/jobs/new") && (intent.category === "POST_JOB" || intent.category === "WALKTHROUGH")) {
        score += 20;
      }
      if (context.pathname.includes("/invoices") && intent.category === "QUOTES_BILLING") {
        score += 20;
      }
      if (context.pathname.includes("/dashboard") && intent.category === "DEMAND_ANALYTICS") {
        score += 20;
      }

      if (score > 0) {
        scoredIntents.push({ intent, score });
      }

      if (score > highestScore) {
        highestScore = score;
        bestIntent = intent;
      }
    }

    // High confidence match
    if (bestIntent && highestScore >= 12) {
      return this.formatIntentResponse(bestIntent, context);
    }

    // Fallback with closest suggestions
    scoredIntents.sort((a, b) => b.score - a.score);
    const suggestedIntents =
      scoredIntents.length > 0
        ? scoredIntents.slice(0, 3).map((s) => s.intent)
        : candidates.slice(0, 3);

    const fallbackFollowUps = suggestedIntents.map((i) => ({
      id: i.id,
      label: i.title,
    }));

    return {
      id: `bot_fallback_${Date.now()}`,
      sender: "bot",
      text: `I'm not completely certain about "${query}", but here are the most relevant commercial topics that might help:`,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      followUps: fallbackFollowUps,
    };
  }

  private formatIntentResponse(intent: BotIntent, context: AssistantContext): BotMessage {
    let answer = intent.answer;

    // Template variables substitution
    answer = answer.replace(/\{\{name\}\}/g, context.name || "there");
    answer = answer.replace(/\{\{businessName\}\}/g, context.businessName || "your business");
    answer = answer.replace(/\{\{role\}\}/g, context.role.toLowerCase());

    const followUps: Array<{ id: string; label: string }> = [];
    if (intent.followUpIds) {
      for (const fId of intent.followUpIds) {
        const target = this.intents.find((i) => i.id === fId);
        if (target) {
          followUps.push({
            id: target.id,
            label: target.title.length > 34 ? target.title.slice(0, 32) + "..." : target.title,
          });
        }
      }
    }

    return {
      id: `bot_msg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      sender: "bot",
      text: answer,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      category: intent.category,
      categoryLabel: intent.categoryLabel,
      actionLink: intent.actionLink,
      followUps,
    };
  }
}

export const assistantEngine = new LocalAssistantEngine();
