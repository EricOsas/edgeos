"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Strategy, StrategySeries, TradeRow } from "@/lib/data-types";
import { buildCurve, buildNormalizedCurve, cumulativeToDaily, monthlyFromDaily } from "@/lib/analytics";
import { formatMoney } from "@/lib/format";
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, EmptyState, Select } from "@/components/ui";
import { SeriesChart, MonthlyBars } from "@/components/charts";
import { Tabs, TabTrigger, TabsList, TabPanel } from "@/components/overlays";
import { cn } from "@/lib/utils";

export function StrategyTabsLayout({
  results,
  trades,
  chart,
  methodology,
  research,
  tradeCount,
}: {
  results: React.ReactNode;
  trades: React.ReactNode;
  chart: React.ReactNode;
  methodology: React.ReactNode;
  research: React.ReactNode;
  tradeCount: number;
}) {
  const [tab, setTab] = useState("results");
  return (
    <Tabs value={tab} onChange={setTab}>
      <TabsList>
        <TabTrigger value="results">Results</TabTrigger>
        <TabTrigger value="trades">Trades {tradeCount ? `(${tradeCount.toLocaleString()})` : ""}</TabTrigger>
        <TabTrigger value="chart">Price & markers</TabTrigger>
        <TabTrigger value="methodology">Methodology</TabTrigger>
        <TabTrigger value="research">Research & identity</TabTrigger>
      </TabsList>
      <div className="mt-5">
        <TabPanel value="results">{results}</TabPanel>
        <TabPanel value="trades">{trades}</TabPanel>
        <TabPanel value="chart">{chart}</TabPanel>
        <TabPanel value="methodology">{methodology}</TabPanel>
        <TabPanel value="research">{research}</TabPanel>
      </div>
    </Tabs>
  );
}

export function StrategyResults({ strategy, series }: { strategy: Strategy; series: StrategySeries }) {
  const [basis, setBasis] = useState<"normalized" | "raw">(strategy.normalizedAvailable ? "normalized" : "raw");
  const normalizedCurve = useMemo(() => buildNormalizedCurve(series), [series]);
  const rawCurve = useMemo(() => buildCurve(series.raw), [series.raw]);
  const points = basis === "normalized" ? normalizedCurve : rawCurve;
  const daily = basis === "normalized" ? series.normalized : cumulativeToDaily(series.raw);
  const monthly = useMemo(() => monthlyFromDaily(daily).slice(-24), [daily]);

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader className="flex-col gap-3 md:flex-row md:items-center">
          <div>
            <CardTitle>Performance and drawdown</CardTitle>
            <CardDescription>
              {basis === "normalized" ? "Normalized daily R, cumulative" : "Cumulative exported cash PnL"} · {points.length.toLocaleString()} daily observations
            </CardDescription>
          </div>
          <div className="flex rounded-lg border border-border bg-muted p-0.5">
            <button
              onClick={() => setBasis("normalized")}
              disabled={!strategy.normalizedAvailable}
              className={cn("rounded-md px-3 py-1.5 text-[11px] font-medium transition disabled:opacity-40", basis === "normalized" ? "bg-surface shadow-sm" : "text-muted-foreground")}
            >
              Normalized R
            </button>
            <button
              onClick={() => setBasis("raw")}
              className={cn("rounded-md px-3 py-1.5 text-[11px] font-medium transition", basis === "raw" ? "bg-surface shadow-sm" : "text-muted-foreground")}
            >
              Exported cash
            </button>
          </div>
        </CardHeader>
        <CardContent>
          <SeriesChart points={points} format={basis === "normalized" ? "r" : "money"} height={300} />
          <div className="mt-4 border-t border-border pt-3">
            <div className="mb-2 text-[11px] font-medium text-muted-foreground">Drawdown from the running peak</div>
            <SeriesChart points={points} mode="drawdown" format={basis === "normalized" ? "r" : "money"} height={150} />
          </div>
          <p className="mt-3 text-[11px] leading-5 text-subtle-foreground">
            {basis === "normalized"
              ? "R multiples use the training-sample loss proxy from Portfolio Research. This is a research normalization, not a promise of future risk or returns."
              : strategy.compounding
                ? "This export sizes from account balance, so the curve compounds. It should not be compared directly with fixed-size exports."
                : "Daily aggregated exported PnL. The exchange and broker timestamps remain as exported."}
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Monthly result</CardTitle>
              <CardDescription>Last {monthly.length} months with observations · {basis === "normalized" ? "R" : "exported cash"}</CardDescription>
            </div>
          </CardHeader>
          <CardContent><MonthlyBars data={monthly} format={basis === "normalized" ? "r" : "money"} /></CardContent>
        </Card>
        <Card>
          <CardHeader><div><CardTitle>Distribution and coverage</CardTitle><CardDescription>From the parsed export</CardDescription></div></CardHeader>
          <CardContent className="divide-y divide-border py-1">
            <Row label="Positive active months" value={`${strategy.positiveMonthShare}%`} />
            <Row label="Positive days" value={`${strategy.positiveDaysShare}%`} />
            <Row label="Best day" value={formatMoney(strategy.bestDay, { compact: true })} tone="positive" />
            <Row label="Worst day" value={formatMoney(strategy.worstDay, { compact: true })} tone="negative" />
            <Row label="Active days" value={strategy.activeDays.toLocaleString()} />
            <Row label="Average event PnL" value={formatMoney(strategy.averageEventPnl)} />
            <Row label="Commission cashflow" value={formatMoney(strategy.commission)} />
            <Row label="Calendar span" value={`${strategy.calendarSpanDays.toLocaleString()} days`} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Row({ label, value, tone }: { label: string; value: string; tone?: "positive" | "negative" }) {
  return (
    <div className="flex items-center justify-between py-2.5 text-xs">
      <span className="text-muted-foreground">{label}</span>
      <span className={cn("font-medium tabular", tone === "positive" ? "text-positive" : tone === "negative" ? "text-negative" : "text-foreground")}>{value}</span>
    </div>
  );
}

export function TradesTable({ trades, strategy }: { trades: TradeRow[]; strategy: Strategy }) {
  const [side, setSide] = useState("all");
  const [pageSize, setPageSize] = useState(25);
  const [page, setPage] = useState(0);
  const filtered = useMemo(
    () => trades.filter((trade) => side === "all" || trade.side.toLowerCase().startsWith(side)),
    [trades, side]
  );
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pages - 1);
  const visible = filtered.slice(safePage * pageSize, safePage * pageSize + pageSize);

  if (!trades.length) {
    return (
      <Card>
        <EmptyState
          title="Trade-level rows are unavailable"
          description={`${strategy.sourceFile} provides aggregate results in the EdgeOS bundle. EdgeOS does not reconstruct entries or exits from summary statistics.`} 
        />
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex-col gap-3 md:flex-row md:items-center">
        <div>
          <CardTitle>Completed trades</CardTitle>
          <CardDescription>{filtered.length.toLocaleString()} recorded round trips from {strategy.sourceFile}</CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <Select value={side} onChange={(event) => { setSide(event.target.value); setPage(0); }} className="h-8 w-[120px] text-xs" aria-label="Filter trade side">
            <option value="all">All sides</option>
            <option value="l">Long / buy</option>
            <option value="s">Short / sell</option>
            <option value="b">Buy</option>
          </Select>
          <Select value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(0); }} className="h-8 w-[100px] text-xs" aria-label="Rows per page">
            <option value={25}>25 rows</option>
            <option value={50}>50 rows</option>
            <option value={100}>100 rows</option>
          </Select>
        </div>
      </CardHeader>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-xs">
          <thead>
            <tr className="border-b border-border bg-subtle text-[10px] uppercase tracking-[0.06em] text-subtle-foreground">
              <th className="px-5 py-3 font-medium">Side</th>
              <th className="px-3 py-3 font-medium">Entry</th>
              <th className="px-3 py-3 font-medium">Exit</th>
              <th className="px-3 py-3 text-right font-medium">Quantity</th>
              <th className="px-5 py-3 text-right font-medium">Net PnL</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {visible.map((trade, index) => (
              <tr key={`${trade.entry_timestamp}-${index}`} className="density-row hover:bg-muted/50">
                <td className="px-5"><Badge tone={trade.side.toLowerCase().startsWith("l") || trade.side === "buy" ? "positive" : "negative"}>{trade.side}</Badge></td>
                <td className="px-3 font-mono text-[11px] text-muted-foreground">{trade.entry_timestamp}</td>
                <td className="px-3 font-mono text-[11px] text-muted-foreground">{trade.exit_timestamp}</td>
                <td className="px-3 text-right tabular">{trade.quantity}</td>
                <td className={cn("px-5 text-right font-medium tabular", trade.net_pnl >= 0 ? "text-positive" : "text-negative")}>{formatMoney(trade.net_pnl)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between border-t border-border px-5 py-3 text-[11px] text-muted-foreground">
        <span>Page {safePage + 1} of {pages}</span>
        <div className="flex gap-1">
          <Button size="icon" variant="ghost" className="size-7" disabled={safePage === 0} onClick={() => setPage(safePage - 1)} aria-label="Previous page"><ChevronLeft className="size-4" /></Button>
          <Button size="icon" variant="ghost" className="size-7" disabled={safePage >= pages - 1} onClick={() => setPage(safePage + 1)} aria-label="Next page"><ChevronRight className="size-4" /></Button>
        </div>
      </div>
    </Card>
  );
}
