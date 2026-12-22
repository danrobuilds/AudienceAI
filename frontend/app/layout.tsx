import React from "react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import AuthGate from "./components/AuthGate";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: "AudienceAI: AI content for your brand",
  description:
    "AI agents that understand your business and create on-brand content optimized for your audience.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="antialiased">
        <AuthGate>{children}</AuthGate>
      </body>
    </html>
  );
}
