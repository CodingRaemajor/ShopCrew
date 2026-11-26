import { BOT_INTENTS } from "./knowledgeBase";
import {
  AssistantContext,
  AssistantProvider,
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
      const displayName = name || "Store Owner";
      const storeRef = businessName ? ` from **${businessName}**` : "";

      if (pathname.includes("/jobs/new")) {
        greetingText = `Hi ${displayName}${storeRef}! 🛠️ Creating a new commercial job? Need help selecting the right trade category, urgency level, or preparing access notes?`;
        followUps.push(
          { id: "walkthrough_start", label: "Guided Posting Walkthrough" },
          { id: "cust_emergency_response", label: "Emergency Response Times" },
          { id: "cust_quote_comparison", label: "How Quoting Works" }
        );
      } else if (pathname.includes("/invoices")) {
        greetingText = `Hello ${displayName}! Need help with your commercial tax receipts, billing line items, or warranty records?`;
        followUps.push(
          { id: "cust_invoices_tax", label: "Commercial Invoice Details" },
          { id: "cust_disputes", label: "Warranty & Issue Policy" }
        );
      } else if (pathname.includes("/providers")) {
        greetingText = `Hello ${displayName}! Browsing our verified commercial contractors? All businesses carry verified liability insurance and municipal licenses.`;
        followUps.push(
          { id: "cust_vetted_insured", label: "How Contractors are Vetted" },
          { id: "cust_how_to_post", label: "Requesting Direct Quotes" }
        );
      } else if (pathname.includes("/agreements")) {
        greetingText = `Hello ${displayName}! Reviewing your **Commercial Service Agreements**? Lock in guaranteed under 2-hour emergency dispatch and recurring preventive maintenance.`;
        followUps.push(
          { id: "cust_service_agreements", label: "How Agreements Work" },
          { id: "cust_emergency_response", label: "Emergency SLA Details" }
        );
      } else {
        greetingText = `Hi ${displayName}${storeRef}! Welcome to TradeBridge Commercial. How can I assist you with your store facilities today?`;
        followUps.push(
          { id: "walkthrough_start", label: "How to Post a Job (Guide)" },
          { id: "cust_emergency_response", label: "Emergency Contractor Dispatch" },
          { id: "cust_locations", label: "Manage Multiple Stores" }
        );
      }
    } else if (role === "ADMIN") {
      const displayName = name || "Contractor";
      const companyRef = businessName ? ` (${businessName})` : "";

      if (pathname.includes("/dashboard")) {
        greetingText = `Welcome back, ${displayName}${companyRef}! 📊 You're on your **Customer Demand & Market Intelligence** dashboard. Want to see how demand metrics are computed or how many local stores need your trades?`;
        followUps.push(
          { id: "admin_demand_calc", label: "How Demand Numbers Work" },
          { id: "admin_leads_matching", label: "Matching Open Leads" },
          { id: "admin_expand_trades", label: "Expanding into New Trades" }
        );
      } else if (pathname.includes("/leads")) {
        greetingText = `Hi ${displayName}! Reviewing live customer work orders? Need tips on crafting a competitive itemized quote?`;
        followUps.push(
          { id: "admin_submit_quote", label: "Tips for Winning Quotes" },
          { id: "admin_dispatch_techs", label: "Dispatching Technicians" }
        );
      } else if (pathname.includes("/services")) {
        greetingText = `Hi ${displayName}! Updating your commercial trade offerings or technician roster?`;
        followUps.push(
          { id: "admin_expand_trades", label: "Adding More Service Trades" },
          { id: "admin_fees_commissions", label: "Platform Fee Structure" }
        );
      } else if (pathname.includes("/agreements")) {
        greetingText = `Welcome to your **Recurring PM & ARR Engine**, ${displayName}! Proposing annual maintenance contracts converts one-off repair calls into high-margin recurring cash flow.`;
        followUps.push(
          { id: "admin_service_agreements", label: "How PM Contracts Work" },
          { id: "admin_dispatch_techs", label: "Active Jobs & Dispatch" }
        );
      } else {
        greetingText = `Welcome back, ${displayName}${companyRef}! How can I help optimize your commercial service operations today?`;
        followUps.push(
          { id: "admin_demand_calc", label: "Check Customer Demand" },
          { id: "admin_leads_matching", label: "View Open Job Leads" },
          { id: "admin_invoicing_payout", label: "Commercial Invoicing & Payouts" }
        );
      }
    } else {
      // GUEST
      greetingText =
        "👋 Welcome to **TradeBridge Commercial**! We connect retail stores and small businesses with verified local commercial contractors (Plumbing, HVAC, Electrical, and more). Are you a store owner or a service contractor?";
      followUps.push(
        { id: "walkthrough_start", label: "For Store Owners: How It Works" },
        { id: "admin_demand_calc", label: "For Contractors: Market Demand" },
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
   * Returns starter quick-reply chips for the chat footer input
   */
  public getStarterSuggestions(context: AssistantContext): Array<{ id: string; label: string }> {
    const { role } = context;

    if (role === "CUSTOMER") {
      return [
        { id: "walkthrough_start", label: "How to Post a Job" },
        { id: "cust_emergency_response", label: "Emergency Response" },
        { id: "cust_quote_comparison", label: "Comparing Quotes" },
        { id: "cust_invoices_tax", label: "Invoices & Receipts" },
      ];
    } else if (role === "ADMIN") {
      return [
        { id: "admin_demand_calc", label: "Customer Demand Metrics" },
        { id: "admin_submit_quote", label: "How to Win Quotes" },
        { id: "admin_expand_trades", label: "Expand Trade Categories" },
        { id: "admin_fees_commissions", label: "Transparent Fees" },
      ];
    } else {
      return [
        { id: "walkthrough_start", label: "How Posting Works" },
        { id: "cust_vetted_insured", label: "Contractor Vetting" },
        { id: "gen_switch_accounts", label: "Demo Accounts" },
      ];
    }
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
   * Processes free-text query with keyword scoring, token overlap, and synonym matching
   */
  public processQuery(query: string, context: AssistantContext): BotMessage {
    const normalizedQuery = query.toLowerCase().trim();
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

      // 1. Direct title match
      if (normalizedQuery.includes(intent.title.toLowerCase())) {
        score += 30;
      }

      // 2. Keywords weighted match
      for (const kw of intent.keywords) {
        const kwLower = kw.toLowerCase();
        if (normalizedQuery === kwLower) {
          score += 25;
        } else if (normalizedQuery.includes(kwLower)) {
          score += 15;
        } else {
          // Token level match
          for (const token of queryTokens) {
            if (kwLower.includes(token)) {
              score += 6;
            }
          }
        }
      }

      // 3. Synonyms weighted match
      for (const syn of intent.synonyms) {
        const synLower = syn.toLowerCase();
        if (normalizedQuery.includes(synLower)) {
          score += 12;
        } else {
          for (const token of queryTokens) {
            if (synLower.includes(token)) {
              score += 4;
            }
          }
        }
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
    if (bestIntent && highestScore >= 10) {
      return this.formatIntentResponse(bestIntent, context);
    }

    // Graceful fallback with closest suggestions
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
            label: target.title.length > 35 ? target.title.slice(0, 32) + "..." : target.title,
          });
        }
      }
    }

    return {
      id: `bot_msg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      sender: "bot",
      text: answer,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      actionLink: intent.actionLink,
      followUps,
    };
  }
}

export const assistantEngine = new LocalAssistantEngine();
