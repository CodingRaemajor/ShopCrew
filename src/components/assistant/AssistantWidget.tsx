"use client";

import React, { useState, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  X,
  Send,
  Sparkles,
  RotateCcw,
  ChevronRight,
  Bot,
} from "lucide-react";
import { assistantEngine } from "@/lib/assistant/engine";
import { AssistantContext, BotMessage, UserRole } from "@/lib/assistant/types";

export default function AssistantWidget() {
  const pathname = usePathname();
  const router = useRouter();

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<BotMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [context, setContext] = useState<AssistantContext>({
    role: "GUEST",
    pathname: pathname,
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch current user details to build context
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

  // Initialize or re-evaluate greeting when context changes or on first open
  useEffect(() => {
    if (messages.length === 0) {
      const greeting = assistantEngine.getInitialGreeting(context);
      setMessages([greeting]);
    }
  }, [context]);

  // Scroll to bottom on new messages
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  const handleReset = () => {
    const greeting = assistantEngine.getInitialGreeting(context);
    setMessages([greeting]);
  };

  // Instant response with smooth animation (zero artificial lag)
  const handleSendMessage = (textToSend?: string) => {
    const query = (textToSend || inputValue).trim();
    if (!query) return;

    const userMsg: BotMessage = {
      id: `user_${Date.now()}`,
      sender: "user",
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    const response = assistantEngine.processQuery(query, context);
    setMessages((prev) => [...prev, userMsg, response]);
    setInputValue("");
  };

  const handleChipClick = (intentId: string) => {
    const intentResponse = assistantEngine.getIntentById(intentId, context);
    if (intentResponse) {
      setMessages((prev) => [...prev, intentResponse]);
    }
  };

  const starterSuggestions = assistantEngine.getStarterSuggestions(context);

  // Formatter for simple markdown: bold, headers, list items
  const renderFormattedText = (text: string) => {
    const lines = text.split("\n");
    return (
      <div className="space-y-1 text-sm leading-relaxed">
        {lines.map((line, idx) => {
          if (line.startsWith("### ")) {
            return (
              <h4 key={idx} className="font-bold text-slate-900 text-sm mt-1">
                {line.replace("### ", "")}
              </h4>
            );
          }
          if (line.startsWith("* ") || line.startsWith("- ")) {
            const rawContent = line.replace(/^[\*\-]\s+/, "");
            return (
              <div key={idx} className="flex items-start gap-1.5 pl-1">
                <span className="text-emerald-500 font-bold">•</span>
                <span dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(rawContent) }} />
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
      .replace(/\*(.*?)\*/g, '<em class="italic">$1</em>')
      .replace(/`(.*?)`/g, '<code class="bg-slate-100 text-emerald-700 px-1 py-0.5 rounded text-xs">$1</code>');
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Floating Toggle Button (Smooth Scale & Fade) */}
      <div
        className={`transition-all duration-200 ease-out ${
          isOpen ? "opacity-0 scale-75 pointer-events-none" : "opacity-100 scale-100 pointer-events-auto"
        }`}
      >
        <button
          onClick={() => setIsOpen(true)}
          className="group relative flex items-center gap-2.5 bg-slate-900 hover:bg-slate-800 text-white px-4 py-3 rounded-full shadow-2xl border border-slate-700/80 transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer"
        >
          <div className="relative">
            <Bot className="w-5 h-5 text-emerald-400 group-hover:rotate-6 transition-transform" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full" />
          </div>
          <span className="font-semibold text-sm tracking-wide pr-1">Commercial Assistant</span>
          <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-mono px-2 py-0.5 rounded-full border border-emerald-500/30">
            Zero-API
          </span>
        </button>
      </div>

      {/* Assistant Modal Window (Smooth Spring Open/Close) */}
      <div
        className={`w-[390px] sm:w-[430px] h-[580px] max-h-[85vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden origin-bottom-right transition-all duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] absolute bottom-0 right-0 ${
          isOpen
            ? "opacity-100 scale-100 translate-y-0 pointer-events-auto shadow-2xl"
            : "opacity-0 scale-90 translate-y-6 pointer-events-none"
        }`}
      >
        {/* Header */}
        <div className="bg-slate-900 text-white px-4 py-3.5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center">
              <Bot className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-sm text-white">TradeBridge Bot</h3>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded font-medium border border-emerald-500/30">
                  Local / 0-API
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                {context.role === "CUSTOMER"
                  ? `Store Support (${context.businessName || "Store Owner"})`
                  : context.role === "ADMIN"
                  ? `Contractor Intelligence (${context.businessName || "Apex"})`
                  : "Commercial Services Guide"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={handleReset}
              title="Reset conversation"
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsOpen(false)}
              title="Close"
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Messages Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col animate-fade-in-fast ${
                msg.sender === "user" ? "items-end" : "items-start"
              }`}
            >
              <div
                className={`max-w-[88%] rounded-2xl p-3.5 shadow-xs text-sm transition-all ${
                  msg.sender === "user"
                    ? "bg-slate-900 text-white rounded-tr-none"
                    : "bg-white text-slate-800 border border-slate-200/90 rounded-tl-none"
                }`}
              >
                {renderFormattedText(msg.text)}

                {/* Direct Action Link CTA */}
                {msg.actionLink && (
                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center">
                    <Link
                      href={msg.actionLink.href}
                      onClick={() => setIsOpen(false)}
                      className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-medium text-xs px-3 py-1.5 rounded-lg transition-all shadow-xs"
                    >
                      <span>{msg.actionLink.label}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                )}
              </div>

              {/* Follow-up question chips */}
              {msg.followUps && msg.followUps.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5 max-w-[95%]">
                  {msg.followUps.map((chip) => (
                    <button
                      key={chip.id}
                      onClick={() => handleChipClick(chip.id)}
                      className="text-xs bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 border border-slate-200 hover:border-emerald-300 rounded-full px-2.5 py-1 text-left font-medium transition-all shadow-2xs hover:-translate-y-0.5 active:scale-95"
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
              )}

              <span className="text-[10px] text-slate-400 mt-1 px-1">
                {msg.timestamp}
              </span>
            </div>
          ))}

          <div ref={messagesEndRef} />
        </div>

        {/* Starter Suggestions Bar */}
        <div className="px-3 py-2 bg-white border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 whitespace-nowrap pl-1">
            Suggestions:
          </span>
          {starterSuggestions.map((s) => (
            <button
              key={s.id}
              onClick={() => handleChipClick(s.id)}
              className="whitespace-nowrap text-xs bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 font-medium px-2.5 py-1 rounded-full transition-all shrink-0 cursor-pointer"
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Input Footer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
        >
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask anything or explore topics..."
            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
          />
          <button
            type="submit"
            disabled={!inputValue.trim()}
            className="bg-slate-900 hover:bg-slate-800 active:scale-90 disabled:opacity-40 text-white p-2 rounded-xl transition-all cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
