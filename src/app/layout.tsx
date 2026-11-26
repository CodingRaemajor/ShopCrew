import type { Metadata } from "next";
import "./globals.css";
import AssistantWidget from "@/components/assistant/AssistantWidget";

export const metadata: Metadata = {
  title: "TradeBridge Commercial | B2B Commercial Services Marketplace",
  description:
    "Connecting retail stores and small commercial facilities with verified local trade contractors (Plumbing, HVAC, Electrical, Security, and more).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 flex flex-col font-sans">
        <main className="flex-1 flex flex-col">{children}</main>
        <AssistantWidget />
      </body>
    </html>
  );
}
