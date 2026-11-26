export type UserRole = "GUEST" | "CUSTOMER" | "ADMIN";

export type BotCategory =
  | "ONBOARDING"
  | "POST_JOB"
  | "QUOTES_BILLING"
  | "DEMAND_ANALYTICS"
  | "ACCOUNT"
  | "WALKTHROUGH";

export interface BotIntent {
  id: string;
  roles: Array<UserRole>;
  category: BotCategory;
  title: string;
  keywords: string[];
  synonyms: string[];
  answer: string; // supports markdown & {{name}} / {{businessName}} / {{role}} template vars
  followUpIds?: string[];
  actionLink?: {
    label: string;
    href: string;
  };
}

export interface AssistantContext {
  role: UserRole;
  name?: string;
  businessName?: string;
  pathname: string;
  offeredTrades?: string[];
}

export interface BotMessage {
  id: string;
  sender: "bot" | "user";
  text: string;
  timestamp: string;
  actionLink?: {
    label: string;
    href: string;
  };
  followUps?: Array<{
    id: string;
    label: string;
  }>;
}

export interface AssistantProvider {
  getInitialGreeting(context: AssistantContext): BotMessage;
  getStarterSuggestions(context: AssistantContext): Array<{ id: string; label: string }>;
  processQuery(query: string, context: AssistantContext): BotMessage;
  getIntentById(id: string, context: AssistantContext): BotMessage | null;
}
