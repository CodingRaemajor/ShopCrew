import type { Metadata } from "next";
import "./globals.css";
import AssistantWidget from "@/components/assistant/AssistantWidget";

const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://shopcrew-tradebridge.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "TradeBridge Commercial | B2B Commercial Services Marketplace",
    template: "%s | TradeBridge Commercial",
  },
  description:
    "Connecting retail stores, franchise operators, and small commercial facilities with verified local trade contractors (Plumbing, HVAC, Electrical, Security, and more) with transparent bidding and Net-30 commercial invoicing.",
  keywords: [
    "commercial contractor marketplace",
    "retail store maintenance",
    "commercial facility repairs",
    "commercial HVAC repair",
    "commercial plumbing dispatch",
    "store facilities manager",
    "verified trade contractors",
    "commercial work order software",
    "Net-30 commercial invoicing",
    "emergency commercial repair",
  ],
  authors: [{ name: "TradeBridge Commercial Technologies" }],
  creator: "TradeBridge Commercial",
  publisher: "TradeBridge Commercial",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: baseUrl,
    siteName: "TradeBridge Commercial",
    title: "TradeBridge Commercial — B2B Facility Services Marketplace",
    description:
      "Connecting retail stores and commercial facilities with verified local trade contractors with side-by-side quote comparison, verified credentials, and Net-30 invoicing.",
  },
  twitter: {
    card: "summary_large_image",
    title: "TradeBridge Commercial — B2B Facility Services Marketplace",
    description:
      "Streamlined commercial facilities repair, multi-location store dispatch, verified contractor trust badges, and automated Net-30 invoicing.",
  },
  icons: {
    icon: [
      { url: "/icon.png", sizes: "32x32" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.ico",
    apple: "/apple-icon.png",
  },
  verification: {
    google: "oSs9PeYKSw95HUSoKuL-eHzn5YVhSaZJY3YwM3PfBnU",
  },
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
