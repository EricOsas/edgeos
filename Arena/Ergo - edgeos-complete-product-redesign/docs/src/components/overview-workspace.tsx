"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { Strategy, StrategySeries } from "@/lib/data-types";
import { buildCurve, buildNormalizedCurve, type CurvePoint } from "@/lib/analytics";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Select } from "@/components/ui";
import { SeriesChart } from "@/components/charts";
import { formatMoney } from "@/lib/format";

type Range = "1Y" | "3Y" | "ALL";

export function OverviewMonitor({
  strategies,
  selectedSlug,
  seriesBySlug,
}: {
  strategies: Strategy[];
  selectedSlug: string;
  seriesBySlug: Record<string, StrategySeries>;
}) {
  const [slug, setSlug] = useState(selectedSlug);
  const [basis, setBasis] = useState<"normalized" | "raw">("normalized");
  const [range, setRange] = useState<Range>("3Y");
  const [loadedSeries, setLoadedSeries] = useState<Record<string, StrategySeries>>(seriesBySlug);
  const [loadingSeries, setLoadingSeries] = useState(false);
  const selected = strategies.find((strategy) => strategy.slug === slug) || strategies[0];
  const activeSeries = loadedSeries[slug] || null;

  useEffect(() => {
    if (loadedSeries[slug]) return;
    const controller = new AbortController();
    // Loading is driven by the selector change; this fetch synchronizes the ledger.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoadingSeries(true);
    fetch("/api/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug }),
      signal: controller.signal,
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.series) setLoadedSeries((current) => ({ ...current, [slug]: data.series }));
      })
      .catch(() => {})
      .finally(() => setLoadingSeries(false));
    return () => controller.abort();
  }, [slug, loadedSeries]);

  const allPoints: CurvePoint[] = useMemo(() => {
    if (!activeSeries) return [];
    return basis === "normalized" ? buildNormalizedCurve(activeSeries) : buildCurve(activeSeries.raw);
  }, [activeSeries, basis]);

  const points = useMemo(() => {
    if (range === "ALL" || !allPoints.length) return allPoints;
    const last = new Date(allPoints[allPoints.length - 1].date);
    last.setUTCFullYear(last.getUTCFullYear() - (range === "1Y" ? 1 : 3));
    const cutoff = last.toISOString().slice(0, 10);
    return allPoints.filter((point) => point.date >= cutoff);
  }, [allPoints, range]);

  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex-col gap-3 md:flex-row md:items-center">
        <div>
          <CardTitle>Strategy monitor</CardTitle>
          <CardDescription>
            {basis === "normalized" ? "Cumulative daily R from the normalized trade ledger" : "Cumulative exported cash PnL"} · {selected.platform} · {selected.instrument}
          </CardDescription>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={slug} onChange={(event) => setSlug(event.target.value)} className="h-8 w-[190px] text-xs" aria-label="Monitored strategy">
            {strategies.map((strategy) => (
              <option key={strategy.slug} value={strategy.slug}>{strategy.platform} · {strategy.name}</option>
            ))}
          </Select>
          <div className="flex rounded-lg border border-border bg-muted p-0.5">
            {(["normalized", "raw"] as const).map((value) => (
              <button
                key={value}
                onClick={() => setBasis(value)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition ${basis === value ? "bg-surface text-foreground shadow-sm" : "text-muted-foreground"}`}
              >
                {value === "normalized" ? "Normalized R" : "Exported cash"}
              </button>
            ))}
          </div>
          <div className="flex rounded-lg border border-border bg-muted p-0.5">
            {(["1Y", "3Y", "ALL"] as Range[]).map((value) => (
              <button
                key={value}
                onClick={() => setRange(value)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition ${range === value ? "bg-surface text-foreground shadow-sm" : "text-muted-foreground"}`}
              >
                {value === "ALL" ? "All" : value}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        {activeSeries ? (
          <SeriesChart points={points} format={basis === "normalized" ? "r" : "money"} height={290} />
        ) : (
          <div className="grid h-[290px] place-items-center text-center text-xs text-muted-foreground">
            <div>
              <p>{loadingSeries ? "Loading the selected ledger…" : "This ledger is not available for the monitor."}</p>
              <Link href={`/strategies/${selected.slug}`} className="mt-2 inline-block font-medium text-accent hover:underline">Open {selected.name} for its full series</Link>
            </div>
          </div>
        )}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-[11px] text-subtle-foreground">
          <span>
            {basis === "raw" && selected.compounding
              ? "This export compounds from account balance. Its cash curve is not a fixed-size comparison."
              : basis === "normalized"
                ? "R uses the training-sample loss proxy defined by the Portfolio Research methodology."
                : "Daily aggregated exported PnL, not an account equity statement."}
          </span>
          <Link href={`/strategies/${selected.slug}`} className="font-medium text-accent hover:underline">Strategy details →</Link>
        </div>
        {basis === "raw" ? (
          <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
            <Mini label="Net PnL" value={formatMoney(selected.netPnl, { compact: true, sign: true })} tone={selected.netPnl >= 0 ? "positive" : "negative"} />
            <Mini label="Max drawdown" value={formatMoney(selected.maxDrawdown, { compact: true })} />
            <Mini label="Daily PF" value={selected.profitFactor.toFixed(2)} />
            <Mini label="Daily Sharpe" value={selected.sharpe.toFixed(2)} />
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

function Mini({ label, value, tone }: { label: string; value: string; tone?: "positive" | "negative" }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-[0.07em] text-subtle-foreground">{label}</div>
      <div className={`mt-1 text-sm font-semibold tabular ${tone === "positive" ? "text-positive" : tone === "negative" ? "text-negative" : ""}`}>{value}</div>
    </div>
  );
}
