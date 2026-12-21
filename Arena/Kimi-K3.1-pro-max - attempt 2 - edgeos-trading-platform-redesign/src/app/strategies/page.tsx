import type { Metadata } from "next";
import { Suspense } from "react";
import { StrategyLibrary } from "@/components/strategy-library";

export const metadata: Metadata = { title: "Strategy library", description: "Explore and compare 30 normalized NT8 and MT5 strategy export streams." };

export default function StrategiesPage() {
  return <Suspense fallback={<div className="site-container pt-40 text-sm text-[var(--muted)]">Loading strategy registry…</div>}><StrategyLibrary /></Suspense>;
}
