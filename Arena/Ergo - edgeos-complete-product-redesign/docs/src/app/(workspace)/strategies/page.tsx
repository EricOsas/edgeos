import { Suspense } from "react";
import { getCatalog, getProvenance, getSeries } from "@/lib/data";
import { PageHeader, Badge } from "@/components/ui";
import { LibraryWorkspace } from "@/components/library-workspace";

export const metadata = { title: "Strategy Library" };

export default function StrategiesPage() {
  const catalog = getCatalog();
  const provenance = getProvenance();
  const curves: Record<string, number[]> = {};
  for (const strategy of catalog) {
    const normalized = getSeries(strategy.slug).normalized;
    let running = 0;
    curves[strategy.slug] = normalized.slice(-160).map(([, value]) => (running += value));
  }
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={<Badge tone="accent">Canonical strategy records</Badge>}
        title="Strategy Library"
        description="Search the parsed MT5 and NinjaTrader exports. Each record keeps its platform implementation, data source, reconciliation status and evidence coverage attached."
      />
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-border bg-subtle px-4 py-3 text-[11px] text-muted-foreground">
        <span>Source: {provenance.strategiesSource}</span>
        <span>Generated {provenance.strategiesGeneratedAt.slice(0, 10)}</span>
        <span>Raw MT5 cash totals include balance-compounding runs.</span>
        <span>CME futures and CFD feeds are not interchangeable.</span>
      </div>
      <Suspense fallback={<div className="py-10 text-center text-xs text-muted-foreground">Loading library…</div>}>
        <LibraryWorkspace strategies={catalog} curves={curves} />
      </Suspense>
    </div>
  );
}
