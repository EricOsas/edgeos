import type { Metadata } from "next";
import { Suspense } from "react";
import { PropFirmExplorer } from "@/components/prop-firm-explorer";

export const metadata: Metadata = { title: "Prop firm research", description: "Explore The5ers, Moneta, FTM and Tradeify account rules, deployed books and historical scenario ladders." };

export default function PropFirmsPage() {
  return <Suspense fallback={<div className="site-container pt-40 text-sm text-[var(--muted)]">Loading account research…</div>}><PropFirmExplorer /></Suspense>;
}
