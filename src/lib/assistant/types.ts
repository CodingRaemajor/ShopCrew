export type UserRole = "GUEST" | "CUSTOMER" | "ADMIN";

export type BotCategory =
  | "ONBOARDING"
  | "POST_JOB"
  | "QUOTES_BILLING"
  | "DEMAND_ANALYTICS"
  | "ACCOUNT"
  | "FACILITIES_EQUIPMENT"
  | "SERVICE_AGREEMENTS"
  | "WALKTHROUGH";

export interface BotActionLink {
  label: string;
  href: string;
  description?: string;
  badge?: string;
  variant?: "primary" | "secondary" | "emergency";
}

export interface BotIntent {
  id: string;
  roles: Array<UserRole>;
  category: BotCategory;
  categoryLabel?: string;
  title: string;
  keywords: string[];
  synonyms: string[];
  answer: string; // supports markdown & {{name}} / {{businessName}} / {{role}} template vars
  followUpIds?: string[];
  actionLink?: BotActionLink;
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
  category?: BotCategory;
  categoryLabel?: string;
  actionLink?: BotActionLink;
  feedback?: "like" | "dislike";
  followUps?: Array<{
    id: string;
    label: string;
  }>;
}

export interface AssistantProvider {
  getInitialGreeting(context: AssistantContext): BotMessage;
  getStarterSuggestions(context: AssistantContext, categoryFilter?: string): Array<{ id: string; label: string }>;
  processQuery(query: string, context: AssistantContext): BotMessage;
  getIntentById(id: string, context: AssistantContext): BotMessage | null;
}
