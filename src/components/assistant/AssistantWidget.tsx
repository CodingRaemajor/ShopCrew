"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  X,
  Send,
  Sparkles,
  RotateCcw,
  ChevronRight,
  Bot,
  Maximize2,
  Minimize2,
  Copy,
  Check,
  ThumbsUp,
  ThumbsDown,
  Lightbulb,
  ShieldCheck,
  Building2,
  Wrench,
  Clock,
  ArrowUpRight,
  SlidersHorizontal,
  Compass,
  FileText,
  DollarSign,
  Info,
  CheckCircle2,
} from "lucide-react";
import { assistantEngine } from "@/lib/assistant/engine";
import {
  AssistantContext,
  BotActionLink,
  BotCategory,
  BotMessage,
  UserRole,
} from "@/lib/assistant/types";

const CATEGORY_TABS: Array<{ id: string; label: string; icon: React.ElementType }> = [
  { id: "ALL", label: "All Topics", icon: Compass },
  { id: "FACILITIES_EQUIPMENT", label: "Facilities & Assets", icon: Building2 },
  { id: "SERVICE_AGREEMENTS", label: "PM Agreements (ARR)", icon: ShieldCheck },
  { id: "POST_JOB", label: "Work Orders & Dispatch", icon: Wrench },
  { id: "QUOTES_BILLING", label: "Quotes & Invoicing", icon: DollarSign },
  { id: "ACCOUNT", label: "Store & Demo", icon: SlidersHorizontal },
];

export default function AssistantWidget() {
  const pathname = usePathname();
  const router = useRouter();

  const [isOpen, setIsOpen] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [messages, setMessages] = useState<BotMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [proactiveDismissed, setProactiveDismissed] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [feedbackMap, setFeedbackMap] = useState<Record<string, "like" | "dislike">>({});

  const [context, setContext] = useState<AssistantContext>({
    role: "GUEST",
    pathname,
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // 1. Fetch current user context
  useEffect(() => {
    async function loadUser() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          if (data?.user) {
            setContext({
              role: data.user.role as UserRole,
              name: data.user.name,
              businessName:
                data.user.role === "CUSTOMER"
                  ? data.user.storeProfile?.companyName
                  : data.user.providerProfile?.companyName,
              pathname,
              offeredTrades: data.user.providerProfile?.trades?.map((t: any) => t.tradeCategory),
            });
            return;
          }
        }
      } catch (err) {
        // Fallback to guest
      }
      setContext({
        role: "GUEST",
        pathname,
      });
    }

    loadUser();
  }, [pathname]);

  // Reset proactive tip dismissal on route change
  useEffect(() => {
    setProactiveDismissed(false);
  }, [pathname]);

  // 2. Initialize or re-evaluate greeting when context changes or on first open
  useEffect(() => {
    if (messages.length === 0) {
      const greeting = assistantEngine.getInitialGreeting(context);
      setMessages([greeting]);
    }
  }, [context]);

  // 3. Auto-scroll on new messages
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isTyping, isOpen]);

  // 4. Focus input when opening
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [isOpen]);

  // 5. Global keyboard shortcuts: Ctrl+/ or Cmd+/ to toggle, Esc to close
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === "/") {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      } else if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const handleReset = () => {
    const greeting = assistantEngine.getInitialGreeting(context);
    setMessages([greeting]);
    setFeedbackMap({});
  };

  const handleSendMessage = (textToSend?: string) => {
    const query = (textToSend || inputValue).trim();
    if (!query) return;

    const userMsg: BotMessage = {
      id: `user_${Date.now()}`,
      sender: "user",
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setIsTyping(true);

    // Natural 250ms simulated pulse for high-polish responsive feel
    setTimeout(() => {
      const response = assistantEngine.processQuery(query, context);
      setMessages((prev) => [...prev, response]);
      setIsTyping(false);
    }, 250);
  };

  const handleChipClick = (intentId: string) => {
    setIsTyping(true);
    setTimeout(() => {
      const intentResponse = assistantEngine.getIntentById(intentId, context);
      if (intentResponse) {
        setMessages((prev) => [...prev, intentResponse]);
      }
      setIsTyping(false);
    }, 180);
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleFeedback = (id: string, type: "like" | "dislike") => {
    setFeedbackMap((prev) => ({
      ...prev,
      [id]: prev[id] === type ? (undefined as any) : type,
    }));
  };

  const starterSuggestions = assistantEngine.getStarterSuggestions(context, selectedCategory);
  const proactiveTip = !proactiveDismissed ? assistantEngine.getProactiveContextTip(context) : null;

  // Formatter for rich markdown: headings, bullet lists, bold, inline code
  const renderFormattedText = (text: string) => {
    const lines = text.split("\n");
    return (
      <div className="space-y-1.5 text-[13.5px] leading-relaxed text-slate-800">
        {lines.map((line, idx) => {
          if (line.startsWith("### ")) {
            return (
              <div key={idx} className="flex items-center gap-2 pt-1 pb-0.5 border-b border-slate-100">
                <span className="w-1.5 h-3.5 bg-emerald-500 rounded-full" />
                <h4 className="font-bold text-slate-900 text-sm tracking-tight">
                  {line.replace("### ", "")}
                </h4>
              </div>
            );
          }
          if (line.startsWith("* ") || line.startsWith("- ")) {
            const rawContent = line.replace(/^[\*\-]\s+/, "");
            return (
              <div key={idx} className="flex items-start gap-2 pl-1">
                <span className="text-emerald-600 font-bold text-xs mt-1 shrink-0">•</span>
                <span
                  className="flex-1"
                  dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(rawContent) }}
                />
              </div>
            );
          }
          if (line.match(/^\d+\.\s+/)) {
            const num = line.match(/^(\d+)\.\s+/)?.[1];
            const rawContent = line.replace(/^\d+\.\s+/, "");
            return (
              <div key={idx} className="flex items-start gap-2 pl-1">
                <span className="bg-slate-100 text-slate-700 text-[11px] font-bold px-1.5 py-0.2 rounded-md shrink-0 mt-0.5 border border-slate-200">
                  {num}
                </span>
                <span
                  className="flex-1"
                  dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(rawContent) }}
                />
              </div>
            );
          }
          if (line.trim() === "") {
            return <div key={idx} className="h-1" />;
          }
          return (
            <p
              key={idx}
              dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(line) }}
            />
          );
        })}
      </div>
    );
  };

  const formatInlineMarkdown = (str: string) => {
    return str
      .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-slate-900">$1</strong>')
      .replace(/\*(.*?)\*/g, '<em class="italic text-slate-700">$1</em>')
      .replace(
        /`([^`]+)`/g,
        '<code class="bg-slate-100 text-emerald-800 font-mono text-[11px] px-1.5 py-0.5 rounded border border-slate-200/80">$1</code>'
      );
  };

  // Helper for human-readable page name
  const getPageLabel = () => {
    if (pathname.includes("/facilities")) return "Facilities & Assets";
    if (pathname.includes("/agreements")) return "PM Service Agreements";
    if (pathname.includes("/jobs/new")) return "New Work Order";
    if (pathname.includes("/jobs")) return "Active Work Orders";
    if (pathname.includes("/invoices")) return "Commercial Invoices";
    if (pathname.includes("/providers")) return "Verified Directory";
    if (pathname.includes("/settings")) return "Store Settings";
    if (pathname.includes("/dashboard")) return context.role === "ADMIN" ? "Demand Intelligence" : "Dashboard";
    if (pathname.includes("/leads")) return "Customer Leads";
    if (pathname.includes("/services")) return "Specialties & COI";
    return "Marketplace Hub";
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {/* =========================================================================
          1. FLOATING LAUNCHER BUTTON (COMPACT CIRCLE + HOVER TOOLTIP)
         ========================================================================= */}
      <div
        className={`transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isOpen
            ? "opacity-0 scale-75 pointer-events-none translate-y-3"
            : "opacity-100 scale-100 pointer-events-auto translate-y-0"
        }`}
      >
        <button
          onClick={() => setIsOpen(true)}
          className="group relative flex items-center justify-center w-14 h-14 rounded-full bg-slate-950 hover:bg-slate-900 text-white shadow-[0_12px_32px_rgba(15,23,42,0.38)] border border-slate-800/90 transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer ring-1 ring-white/10"
          aria-label="Open SaskCrew Assistant"
          title="SaskCrew AI (Ctrl + /)"
        >
          {/* Hover Pill Tooltip */}
          <div className="pointer-events-none absolute right-16 top-1/2 -translate-y-1/2 flex items-center gap-2 whitespace-nowrap rounded-full bg-slate-950/95 px-3.5 py-2 text-xs text-white shadow-xl border border-slate-800 opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-all duration-200">
            <span className="font-semibold tracking-tight">SaskCrew AI</span>
            <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-mono px-1.5 py-0.5 rounded-full border border-emerald-500/30">
              0-API
            </span>
            <span className="hidden sm:inline-flex items-center gap-0.5 bg-slate-800/90 border border-slate-700 text-slate-300 text-[10px] font-mono px-1.5 py-0.5 rounded">
              Ctrl /
            </span>
          </div>

          {/* Animated Glowing Beacon */}
          <div className="relative flex items-center justify-center w-6 h-6">
            <Bot className="w-6 h-6 text-emerald-400 group-hover:rotate-6 transition-transform" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping opacity-75" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-slate-950" />
          </div>
        </button>
      </div>

      {/* =========================================================================
          2. ASSISTANT WINDOW (ENTERPRISE MODAL / CANVAS)
         ========================================================================= */}
      <div
        className={`bg-white rounded-3xl shadow-[0_24px_60px_rgba(15,23,42,0.28)] border border-slate-200/90 flex flex-col overflow-hidden origin-bottom-right transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] absolute bottom-0 right-0 ${
          isMaximized
            ? "w-[94vw] sm:w-[720px] h-[85vh] max-h-[820px]"
            : "w-[calc(100vw-32px)] sm:w-[440px] h-[640px] max-h-[86vh]"
        } ${
          isOpen
            ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
            : "opacity-0 scale-90 translate-y-8 pointer-events-none"
        }`}
      >
        {/* =====================================================================
            HEADER: Brand, Verified Badge, Context & Actions
           ===================================================================== */}
        <div className="bg-slate-950 text-white px-5 py-4 border-b border-slate-800/80 shrink-0">
          <div className="flex items-center justify-between gap-3">
            {/* Left: Bot Identity */}
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative w-9 h-9 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0 shadow-inner">
                <Bot className="w-5 h-5 text-emerald-400" />
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-slate-950" />
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-bold text-sm text-white tracking-tight truncate">
                    SaskCrew Assistant
                  </h3>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-mono font-medium border border-emerald-500/30">
                    Local 0-API
                  </span>
                </div>

                <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-400 truncate">
                  <span className="truncate">
                    {context.role === "CUSTOMER"
                      ? `${context.businessName || "Store Operations"} (Customer)`
                      : context.role === "ADMIN"
                      ? `${context.businessName || "Apex Trades"} (Contractor)`
                      : "Commercial B2B Services"}
                  </span>
                  <span>•</span>
                  <span className="text-emerald-400 font-medium shrink-0">
                    {getPageLabel()}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Window Controls */}
            <div className="flex items-center gap-1 shrink-0">
              {/* Maximize / Minimize Mode Toggle */}
              <button
                onClick={() => setIsMaximized((prev) => !prev)}
                title={isMaximized ? "Restore compact view" : "Expand to canvas view"}
                className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800/80 transition-colors cursor-pointer"
              >
                {isMaximized ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>

              {/* Reset Conversation */}
              <button
                onClick={handleReset}
                title="Restart conversation"
                className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800/80 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              {/* Close Button */}
              <button
                onClick={() => setIsOpen(false)}
                title="Close (Esc)"
                className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800/80 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Privacy Security Callout */}
          <div className="mt-2.5 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[10px] text-slate-400">
            <span className="flex items-center gap-1.5 text-slate-300">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              100% deterministic local engine — zero external data egress
            </span>
            <span className="hidden sm:inline font-mono text-slate-500">
              Ctrl + /
            </span>
          </div>
        </div>

        {/* =====================================================================
            PROACTIVE CONTEXT BANNER (SMART RECOMMENDATIONS)
           ===================================================================== */}
        {proactiveTip && (
          <div className="bg-emerald-500/10 border-b border-emerald-500/20 px-4 py-2 flex items-center justify-between gap-3 text-xs text-slate-800 shrink-0 animate-fade-in-fast">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-5 h-5 rounded-md bg-emerald-500/20 text-emerald-700 flex items-center justify-center shrink-0">
                <Lightbulb className="w-3.5 h-3.5 text-emerald-600" />
              </span>
              <span className="truncate">
                <strong className="font-semibold text-emerald-900">{proactiveTip.title}:</strong>{" "}
                {proactiveTip.tip}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => handleChipClick(proactiveTip.intentId)}
                className="text-[11px] font-semibold bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 rounded-md transition-colors cursor-pointer"
              >
                Learn More
              </button>
              <button
                onClick={() => setProactiveDismissed(true)}
                className="text-slate-400 hover:text-slate-600 p-0.5"
                title="Dismiss tip"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}

        {/* =====================================================================
            TOPIC FILTER TABS (QUICK NAVIGATION PILLS)
           ===================================================================== */}
        <div className="px-3 py-2 bg-slate-50/80 border-b border-slate-200/70 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
          {CATEGORY_TABS.map((tab) => {
            const Icon = tab.icon;
            const isSelected = selectedCategory === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedCategory(tab.id)}
                className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-lg transition-all shrink-0 cursor-pointer ${
                  isSelected
                    ? "bg-slate-900 text-white shadow-xs"
                    : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200/80 hover:border-slate-300"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isSelected ? "text-emerald-400" : "text-slate-400"}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* =====================================================================
            MESSAGES FEED
           ===================================================================== */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5 bg-gradient-to-b from-slate-50/60 to-white">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col animate-pop-in ${
                msg.sender === "user" ? "items-end" : "items-start"
              }`}
            >
              {/* Message Header / Category */}
              {msg.sender === "bot" && (
                <div className="flex items-center gap-1.5 mb-1.5 ml-1">
                  <div className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-700 flex items-center justify-center">
                    <Bot className="w-2.5 h-2.5" />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500">
                    SaskCrew AI
                  </span>
                  {msg.categoryLabel && (
                    <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded font-medium border border-slate-200/60">
                      {msg.categoryLabel}
                    </span>
                  )}
                </div>
              )}

              {/* Message Bubble Body */}
              <div
                className={`max-w-[92%] sm:max-w-[85%] rounded-2xl p-4 transition-all ${
                  msg.sender === "user"
                    ? "bg-slate-950 text-white rounded-tr-none shadow-md"
                    : "bg-white text-slate-800 border border-slate-200/90 rounded-tl-none shadow-[0_2px_8px_rgba(0,0,0,0.04)]"
                }`}
              >
                {renderFormattedText(msg.text)}

                {/* Direct Action Link / Enterprise Card */}
                {msg.actionLink && (
                  <div className="mt-3.5 pt-3 border-t border-slate-100">
                    <Link
                      href={msg.actionLink.href}
                      onClick={() => setIsOpen(false)}
                      className={`group flex items-center justify-between gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                        msg.actionLink.variant === "emergency"
                          ? "bg-red-50 hover:bg-red-100 border-red-200 text-red-900"
                          : msg.actionLink.variant === "secondary"
                          ? "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-900"
                          : "bg-emerald-50/70 hover:bg-emerald-100/70 border-emerald-200/80 text-emerald-950"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-xs tracking-tight">
                            {msg.actionLink.label}
                          </span>
                          <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                        </div>
                        {msg.actionLink.description && (
                          <p className="text-[11px] opacity-75 mt-0.5 truncate">
                            {msg.actionLink.description}
                          </p>
                        )}
                      </div>
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg shrink-0 ${
                          msg.actionLink.variant === "emergency"
                            ? "bg-red-600 text-white"
                            : "bg-slate-900 text-white"
                        }`}
                      >
                        Open
                      </span>
                    </Link>
                  </div>
                )}

                {/* Utilities Toolbar: Copy & Feedback (Only for bot messages) */}
                {msg.sender === "bot" && (
                  <div className="mt-3 pt-2 border-t border-slate-100/80 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="text-[10px] font-mono">{msg.timestamp}</span>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleCopy(msg.id, msg.text)}
                        title="Copy response to clipboard"
                        className="flex items-center gap-1 hover:text-slate-700 p-1 rounded hover:bg-slate-100 transition-colors cursor-pointer"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-600" />
                            <span className="text-emerald-600 text-[10px] font-medium">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span className="text-[10px]">Copy</span>
                          </>
                        )}
                      </button>

                      <div className="h-3 w-px bg-slate-200" />

                      <button
                        onClick={() => handleFeedback(msg.id, "like")}
                        title="Helpful response"
                        className={`p-1 rounded hover:bg-slate-100 transition-colors cursor-pointer ${
                          feedbackMap[msg.id] === "like" ? "text-emerald-600 font-bold" : "hover:text-slate-700"
                        }`}
                      >
                        <ThumbsUp className="w-3 h-3" />
                      </button>

                      <button
                        onClick={() => handleFeedback(msg.id, "dislike")}
                        title="Not helpful"
                        className={`p-1 rounded hover:bg-slate-100 transition-colors cursor-pointer ${
                          feedbackMap[msg.id] === "dislike" ? "text-red-500 font-bold" : "hover:text-slate-700"
                        }`}
                      >
                        <ThumbsDown className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Follow-up question chips */}
              {msg.followUps && msg.followUps.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5 max-w-[95%]">
                  {msg.followUps.map((chip) => (
                    <button
                      key={chip.id}
                      onClick={() => handleChipClick(chip.id)}
                      className="text-xs bg-white hover:bg-emerald-50/80 text-slate-700 hover:text-emerald-800 border border-slate-200 hover:border-emerald-300 rounded-full px-3 py-1 text-left font-medium transition-all shadow-2xs hover:-translate-y-0.5 active:scale-95 cursor-pointer flex items-center gap-1.5"
                    >
                      <span>{chip.label}</span>
                      <ChevronRight className="w-3 h-3 text-slate-400" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex items-center gap-2 pl-2 animate-fade-in-fast">
              <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-700 flex items-center justify-center">
                <Bot className="w-3.5 h-3.5" />
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-none px-3.5 py-2.5 shadow-xs flex items-center gap-1.5">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* =====================================================================
            QUICK SUGGESTIONS SCROLLBAR
           ===================================================================== */}
        <div className="px-4 py-2.5 bg-slate-50/90 border-t border-slate-200/80 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 whitespace-nowrap flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-emerald-600" />
            Suggestions:
          </span>
          {starterSuggestions.map((s) => (
            <button
              key={s.id}
              onClick={() => handleChipClick(s.id)}
              className="whitespace-nowrap text-xs bg-white hover:bg-slate-100 hover:text-slate-900 active:scale-95 text-slate-700 font-medium px-3 py-1 rounded-full border border-slate-200/80 transition-all shrink-0 cursor-pointer shadow-2xs"
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* =====================================================================
            FOOTER: Input Bar with Keypress Controls
           ===================================================================== */}
        <div className="p-3.5 bg-white border-t border-slate-200 shrink-0">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <div className="relative flex-1">
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask about facilities, quotes, SLAs, or demand..."
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-4 pr-9 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
              />
              {inputValue && (
                <button
                  type="button"
                  onClick={() => setInputValue("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={!inputValue.trim() || isTyping}
              className="bg-slate-950 hover:bg-slate-900 active:scale-90 disabled:opacity-40 text-white p-2.5 rounded-2xl transition-all cursor-pointer shadow-sm shrink-0 flex items-center justify-center"
              aria-label="Send message"
            >
              <Send className="w-4 h-4 text-emerald-400" />
            </button>
          </form>

          {/* Footer Subtitle */}
          <div className="flex items-center justify-between text-[10px] text-slate-400 mt-2 px-1">
            <span>Press Enter ↵ to send • Shift+Enter for new line</span>
            <span className="hidden sm:inline">SaskCrew AI • 100% Private</span>
          </div>
        </div>
      </div>
    </div>
  );
}
