import type { Metadata } from "next";
import { Suspense } from "react";
import { StrategyBuilder } from "@/components/strategy-builder";

export const metadata: Metadata = { title: "AI strategy builder", description: "Turn a hypothesis or existing strategy into a reproducible research specification without invented backtests." };

export default function BuilderPage() {
  return <Suspense fallback={<div className="site-container pt-40 text-sm text-[var(--muted)]">Loading research workspace…</div>}><StrategyBuilder /></Suspense>;
}
