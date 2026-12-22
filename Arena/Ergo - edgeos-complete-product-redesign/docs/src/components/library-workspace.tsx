"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowDownUp, Check, GitCompareArrows, LayoutGrid, Search, Table2 } from "lucide-react";
import type { Strategy } from "@/lib/data-types";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useSettings } from "@/components/theme-provider";
import { Badge, Button, Card, EmptyState, Input, Select } from "@/components/ui";
import { Dialog } from "@/components/overlays";
import { Sparkline } from "@/components/charts";

type SortKey = "sharpe" | "netPnl" | "profitFactor" | "maxDrawdown" | "positiveMonthShare" | "name";

export function LibraryWorkspace({ strategies, curves }: { strategies: Strategy[]; curves: Record<string, number[]> }) {
  const { settings } = useSettings();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const [platform, setPlatform] = useState("all");
  const [asset, setAsset] = useState("all");
  const initialAvailability = searchParams.get("availability");
  const [availability, setAvailability] = useState(["trades", "aggregate", "candles"].includes(initialAvailability || "") ? initialAvailability! : "all");
  const [sort, setSort] = useState<SortKey>("sharpe");
  const [view, setView] = useState<"table" | "grid">("table");
  const [compare, setCompare] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const result = strategies.filter((strategy) => {
      if (platform !== "all" && strategy.platform !== platform) return false;
      if (asset !== "all" && strategy.assetClass !== asset) return false;
      if (availability === "trades" && !strategy.tradeRowsAvailable) return false;
      if (availability === "aggregate" && strategy.tradeRowsAvailable) return false;
      if (availability === "candles" && !strategy.candleAvailable) return false;
      if (!q) return true;
      return [strategy.name, strategy.platform, strategy.instrument, strategy.profile?.summary || ""].join(" ").toLowerCase().includes(q);
    });
    return [...result].sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      if (sort === "maxDrawdown") return Math.abs(a.maxDrawdown) - Math.abs(b.maxDrawdown);
      return (b[sort] as number) - (a[sort] as number);
    });
  }, [strategies, query, platform, asset, availability, sort]);

  function toggleCompare(slug: string) {
    setCompare((current) =>
      current.includes(slug) ? current.filter((item) => item !== slug) : current.length >= 4 ? current : [...current, slug]
    );
  }

  const compareStrategies = strategies.filter((strategy) => compare.includes(strategy.slug));

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle-foreground" />
          <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, instrument or behaviour…" className="pl-9" aria-label="Search strategies" />
        </div>
        <div className="flex flex-wrap gap-2">
          <Select value={platform} onChange={(event) => setPlatform(event.target.value)} className="w-[130px]" aria-label="Platform filter">
            <option value="all">All platforms</option>
            <option value="MT5">MT5</option>
            <option value="NT8">NinjaTrader 8</option>
          </Select>
          <Select value={asset} onChange={(event) => setAsset(event.target.value)} className="w-[130px]" aria-label="Asset class filter">
            <option value="all">All assets</option>
            <option value="futures">CME futures</option>
            <option value="cfd">CFD / FX</option>
          </Select>
          <Select value={availability} onChange={(event) => setAvailability(event.target.value)} className="w-[160px]" aria-label="Evidence availability filter">
            <option value="all">All evidence</option>
            <option value="trades">Trade rows available</option>
            <option value="candles">OHLC + markers</option>
            <option value="aggregate">Aggregate only</option>
          </Select>
          <Select value={sort} onChange={(event) => setSort(event.target.value as SortKey)} className="w-[160px]" aria-label="Sort strategies">
            <option value="sharpe">Sort: Daily Sharpe</option>
            <option value="netPnl">Sort: Net PnL</option>
            <option value="profitFactor">Sort: Profit factor</option>
            <option value="maxDrawdown">Sort: Lowest drawdown</option>
            <option value="positiveMonthShare">Sort: Positive months</option>
            <option value="name">Sort: Name</option>
          </Select>
          <div className="flex rounded-lg border border-border bg-surface p-0.5">
            <button onClick={() => setView("table")} className={cn("grid size-8 place-items-center rounded-md", view === "table" ? "bg-muted text-foreground" : "text-muted-foreground")} aria-label="Table view"><Table2 className="size-4" /></button>
            <button onClick={() => setView("grid")} className={cn("grid size-8 place-items-center rounded-md", view === "grid" ? "bg-muted text-foreground" : "text-muted-foreground")} aria-label="Grid view"><LayoutGrid className="size-4" /></button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
        <div>{filtered.length} of {strategies.length} strategies{compare.length ? ` · ${compare.length} selected for comparison` : ""}</div>
        {compare.length ? (
          <div className="flex items-center gap-2">
            <Button size="sm" variant="ghost" onClick={() => setCompare([])}>Clear</Button>
            <Button size="sm" variant="primary" onClick={() => setCompareOpen(true)}><GitCompareArrows className="size-3.5" /> Compare {compare.length}</Button>
          </div>
        ) : (
          <div className="flex items-center gap-1.5"><ArrowDownUp className="size-3.5" /> Select up to four strategies to compare</div>
        )}
      </div>

      {filtered.length === 0 ? (
        <Card><EmptyState icon={<Search className="size-5" />} title="No strategies match" description="Try a different name, platform or evidence filter." action={<Button onClick={() => { setQuery(""); setPlatform("all"); setAsset("all"); setAvailability("all"); }}>Reset filters</Button>} /></Card>
      ) : view === "table" ? (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1040px] text-left text-xs">
              <thead>
                <tr className="border-b border-border bg-subtle text-[10px] uppercase tracking-[0.06em] text-subtle-foreground">
                  <th className="w-10 px-4 py-3"></th>
                  <th className="px-3 py-3 font-medium">Strategy</th>
                  <th className="px-3 py-3 font-medium">Evidence</th>
                  <th className="px-3 py-3 text-right font-medium">Net PnL</th>
                  <th className="px-3 py-3 text-right font-medium">Sharpe</th>
                  <th className="px-3 py-3 text-right font-medium">Daily PF</th>
                  <th className="px-3 py-3 text-right font-medium">Max DD</th>
                  <th className="px-3 py-3 text-right font-medium">Positive months</th>
                  {settings.showSparklines ? <th className="px-4 py-3 font-medium">Normalized curve</th> : null}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((strategy) => (
                  <tr key={strategy.slug} className="density-row transition hover:bg-muted/50">
                    <td className="px-4">
                      <button
                        onClick={() => toggleCompare(strategy.slug)}
                        disabled={!compare.includes(strategy.slug) && compare.length >= 4}
                        className={cn(
                          "grid size-5 place-items-center rounded border transition",
                          compare.includes(strategy.slug) ? "border-accent bg-accent text-accent-foreground" : "border-border-strong text-transparent hover:border-accent",
                          !compare.includes(strategy.slug) && compare.length >= 4 && "opacity-30"
                        )}
                        aria-label={`${compare.includes(strategy.slug) ? "Remove" : "Add"} ${strategy.name} ${compare.includes(strategy.slug) ? "from" : "to"} comparison`}
                      >
                        <Check className="size-3" />
                      </button>
                    </td>
                    <td className="px-3">
                      <Link href={`/strategies/${strategy.slug}`} className="font-medium text-foreground hover:text-accent">{strategy.name}</Link>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-subtle-foreground">
                        <span>{strategy.platform}</span><span>·</span><span>{strategy.instrument}</span><span>·</span>
                        <span>{strategy.assetClass === "futures" ? "CME futures" : "CFD / FX"}</span>
                      </div>
                    </td>
                    <td className="px-3">
                      <div className="flex flex-wrap gap-1">
                        {strategy.tradeRowsAvailable ? <Badge tone="positive">Trades</Badge> : <Badge>Aggregate</Badge>}
                        {strategy.candleAvailable ? <Badge tone="info">OHLC</Badge> : null}
                        {strategy.compounding ? <Badge tone="warning">Compounded</Badge> : null}
                      </div>
                    </td>
                    <td className={cn("px-3 text-right font-medium tabular", strategy.netPnl >= 0 ? "text-positive" : "text-negative")}>{formatMoney(strategy.netPnl, { compact: settings.numberFormat === "compact" })}</td>
                    <td className="px-3 text-right tabular">{strategy.sharpe.toFixed(2)}</td>
                    <td className="px-3 text-right tabular">{strategy.profitFactor.toFixed(2)}</td>
                    <td className="px-3 text-right tabular">{formatMoney(strategy.maxDrawdown, { compact: true })}</td>
                    <td className="px-3 text-right tabular">{strategy.positiveMonthShare}%</td>
                    {settings.showSparklines ? <td className="w-40 px-4"><Sparkline values={curves[strategy.slug] || []} /></td> : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((strategy) => (
            <Card key={strategy.slug} className="group p-5 transition hover:border-border-strong hover:shadow-[var(--shadow-md)]">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Badge tone={strategy.platform === "NT8" ? "info" : "accent"}>{strategy.platform}</Badge>
                    <span className="text-[11px] text-muted-foreground">{strategy.instrument}</span>
                  </div>
                  <Link href={`/strategies/${strategy.slug}`} className="mt-2 block truncate text-sm font-semibold hover:text-accent">{strategy.name}</Link>
                </div>
                <button
                  onClick={() => toggleCompare(strategy.slug)}
                  className={cn("grid size-7 shrink-0 place-items-center rounded-lg border", compare.includes(strategy.slug) ? "border-accent bg-accent-soft text-accent" : "border-border text-muted-foreground")}
                  aria-label="Toggle comparison"
                >
                  <GitCompareArrows className="size-3.5" />
                </button>
              </div>
              <p className="mt-3 line-clamp-2 min-h-10 text-xs leading-5 text-muted-foreground">{strategy.profile?.summary || "Parsed export with recorded results. Strategy profile documentation is not available."}</p>
              {settings.showSparklines ? <div className="mt-3"><Sparkline values={curves[strategy.slug] || []} className="h-12" /></div> : null}
              <div className="mt-4 grid grid-cols-3 gap-3 border-t border-border pt-4">
                <Metric label="Sharpe" value={strategy.sharpe.toFixed(2)} />
                <Metric label="Profit factor" value={strategy.profitFactor.toFixed(2)} />
                <Metric label="Positive months" value={`${strategy.positiveMonthShare}%`} />
              </div>
              <div className="mt-4 flex items-center justify-between text-[10px] text-subtle-foreground">
                <span>{strategy.firstDate} → {strategy.lastDate}</span>
                {strategy.tradeRowsAvailable ? <Badge tone="positive">Trade rows</Badge> : <Badge>Aggregate</Badge>}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        title="Strategy comparison"
        description="Headline export statistics are shown in their native units. Use normalized R for like-for-like research rather than comparing compounded cash totals."
        width="max-w-5xl"
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-xs">
            <thead>
              <tr className="border-b border-border text-[10px] uppercase tracking-[0.06em] text-subtle-foreground">
                <th className="py-2 pr-4 font-medium">Metric</th>
                {compareStrategies.map((strategy) => <th key={strategy.slug} className="px-3 py-2 font-medium"><Link href={`/strategies/${strategy.slug}`} className="text-foreground hover:text-accent">{strategy.name}</Link><div className="mt-0.5 font-normal normal-case tracking-normal text-subtle-foreground">{strategy.platform} · {strategy.instrument}</div></th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              <CompareRow label="Net PnL (export)" values={compareStrategies.map((s) => formatMoney(s.netPnl, { compact: true }))} />
              <CompareRow label="Daily Sharpe (252)" values={compareStrategies.map((s) => s.sharpe.toFixed(2))} />
              <CompareRow label="Daily profit factor" values={compareStrategies.map((s) => s.profitFactor.toFixed(2))} />
              <CompareRow label="Max drawdown (export)" values={compareStrategies.map((s) => formatMoney(s.maxDrawdown, { compact: true }))} />
              <CompareRow label="Return / max drawdown" values={compareStrategies.map((s) => `${s.returnToDrawdown.toFixed(2)}×`)} />
              <CompareRow label="Positive months" values={compareStrategies.map((s) => `${s.positiveMonthShare}%`)} />
              <CompareRow label="Positive days" values={compareStrategies.map((s) => `${s.positiveDaysShare}%`)} />
              <CompareRow label="Closed trades" values={compareStrategies.map((s) => s.closedTrades.toLocaleString())} />
              <CompareRow label="Period" values={compareStrategies.map((s) => `${s.firstDate} → ${s.lastDate}`)} />
              <CompareRow label="Trade rows" values={compareStrategies.map((s) => s.tradeRowsAvailable ? "Available" : "Unavailable")} />
              <CompareRow label="Sizing caveat" values={compareStrategies.map((s) => s.compounding ? "Balance-compounding export" : "As exported")} />
            </tbody>
          </table>
        </div>
        <div className="mt-5 flex justify-end">
          <Link href="/portfolio?new=1"><Button variant="primary">Build a book from these sleeves</Button></Link>
        </div>
      </Dialog>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div><div className="text-[10px] text-subtle-foreground">{label}</div><div className="mt-0.5 text-sm font-semibold tabular">{value}</div></div>;
}

function CompareRow({ label, values }: { label: string; values: string[] }) {
  return <tr><th className="py-2.5 pr-4 text-left font-medium text-muted-foreground">{label}</th>{values.map((value, index) => <td key={index} className="px-3 py-2.5 tabular">{value}</td>)}</tr>;
}
