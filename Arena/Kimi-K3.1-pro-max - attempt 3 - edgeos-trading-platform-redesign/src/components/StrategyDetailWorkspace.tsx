"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, ArrowUpRight, BookPlus, FlaskConical } from "lucide-react";
import { EvidenceCurve, type EquityResponse } from "./EvidenceCurve";
import { MarketChart } from "./MarketChart";
import { TradeLedger } from "./TradeLedger";
import { MonteCarloLab } from "./MonteCarloLab";
import { EmptyState, EvidenceNote, Metric, PageHeader, SectionHeader } from "./ui";
import { getFamily, implementationsFor, strategySource, type StrategyStream } from "@/lib/strategies";
import { money, number, percent, duration, strategyHref } from "@/lib/format";
import { RESEARCH_ROOT } from "@/lib/source";

type Tab = "results" | "chart" | "trades" | "risk" | "method";
export function StrategyDetailWorkspace({ strategy }: { strategy: StrategyStream }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("results");
  const [equity, setEquity] = useState<EquityResponse | null>(null);
  const family = getFamily(strategy.familySlug)!;
  const implementations = implementationsFor(strategy.familySlug);
  const tabs: { id: Tab; label: string }[] = [{ id: "results", label: "Results" }, { id: "chart", label: "Chart" }, { id: "trades", label: "Trades" }, { id: "risk", label: "Risk" }, { id: "method", label: "Method" }];

  return (
    <div className="page-wrap">
      <Link href="/strategies" className="mb-3 inline-flex items-center gap-1.5 text-[11px] text-muted hover:text-accent"><ArrowLeft size={12} />Strategy library</Link>
      <PageHeader title={strategy.name} description={`${family.category} · ${family.session}`} eyebrow={`${strategy.platform} implementation · ${strategy.instrument}`} actions={<><Link className="btn" href={`/research?strategy=${encodeURIComponent(strategy.id)}`}><FlaskConical size={14} />Research case</Link><Link className="btn btn-primary" href={`/portfolio?add=${encodeURIComponent(strategy.id)}`}><BookPlus size={14} />Add to book</Link></>} />
      <div className="mb-4 flex flex-col justify-between gap-3 border-b border-[var(--line)] pb-3 md:flex-row md:items-center">
        <div className="segmented w-fit">{tabs.map((item) => <button key={item.id} data-active={tab === item.id} onClick={() => setTab(item.id)}>{item.label}</button>)}</div>
        <div className="flex items-center gap-2"><span className="text-[10px] text-muted">Canonical identity</span><select className="select w-auto max-w-[280px]" value={strategy.id} onChange={(event) => router.push(strategyHref(event.target.value))} aria-label="Switch implementation">{implementations.map((item) => <option key={item.id} value={item.id}>{item.platform} · {item.name} · {item.instrument}</option>)}</select></div>
      </div>

      {tab === "results" && <>
        <div className="kpi-grid">
          <Metric label="Normalized net P&L" value={money(strategy.netPnl)} note={strategy.platform === "NT8" ? "One exported contract equivalent" : "$100 per-trade per-lot R proxy"} tone="accent" />
          <Metric label="Maximum drawdown" value={money(strategy.maxDrawdown)} note="Export-based running peak" />
          <Metric label="Expectancy / win rate" value={`${number(strategy.expectancyR)}R`} note={`${percent(strategy.winRate)} of completed trades won`} />
          <Metric label="Daily profit factor" value={number(strategy.dailyPf)} note={`${number(strategy.dailySharpe)} daily Sharpe · ${strategy.trades?.toLocaleString() ?? "—"} trades`} />
        </div>
        <section className="workspace-section">
          <SectionHeader label="01 · Equity curve" title="Raw exported performance" copy="Cumulative net P&L at trade close, using original exported sizing. Switch to drawdown or jump to a date in the chart." />
          <EvidenceCurve ids={[strategy.id]} onLoad={setEquity} />
          <EvidenceNote href={strategySource(strategy)}>Normalized headline metrics and the raw curve answer different questions. Raw MT5 curves can include balance compounding; neither view is a live account statement.</EvidenceNote>
        </section>
        <section className="workspace-section">
          <SectionHeader label="02 · Consistency" title="Monthly and calendar-year P&L" copy="Calculated from the same raw daily export points shown above. Empty months are left empty rather than filled with zero." />
          {equity ? <ConsistencyPanel data={equity} /> : <div className="skeleton h-64" />}
        </section>
        <section className="workspace-section">
          <SectionHeader label="03 · Drawdown episodes" title="Peak, trough and recovery" copy="Ranked by depth in the raw exported curve. An open episode has no recorded recovery in the available sample." />
          {equity?.episodes.length ? <div className="panel table-scroll"><table className="data-table min-w-[680px]"><thead><tr><th>Peak</th><th>Trough</th><th>Recovery</th><th className="text-right">Depth</th><th className="text-right">Duration</th><th>Status</th></tr></thead><tbody>{equity.episodes.map((episode) => <tr key={`${episode.peakDate}-${episode.troughDate}`}><td className="data-cell">{episode.peakDate}</td><td className="data-cell">{episode.troughDate}</td><td className="data-cell">{episode.recoveryDate ?? "Not in sample"}</td><td className="data-cell text-right text-danger">{money(episode.depth)}</td><td className="data-cell text-right">{episode.durationDays} days</td><td><span className={`badge ${episode.recoveryDate ? "badge-accent" : "badge-warning"}`}>{episode.recoveryDate ? "Recovered" : "Open"}</span></td></tr>)}</tbody></table></div> : <EmptyState title="No drawdown episodes loaded" copy="The episodes appear after the published equity record loads. Aggregate statistics are not used to reconstruct them." />}
        </section>
      </>}

      {tab === "chart" && <section>
        <SectionHeader label="Market context" title={`${strategy.instrument} reference chart`} copy="Pan, zoom, change timeframe, jump to a date or replay recorded bars. Filled and hollow candles both follow the active site accent." />
        {strategy.marketSymbol ? <><MarketChart initialSymbol={strategy.marketSymbol} allowSymbolSwitch={false} /><div className="notice notice-warning mt-3">The chart uses Yahoo front-month {strategy.marketSymbol} history as market context. The strategy export uses {strategy.instrument} from NinjaTrader. These sources are identified separately; strategy execution markers are not drawn because the normalized ledger has no entry or exit prices.</div></> : <EmptyState title="Exact public OHLC is not available for this implementation" copy={`${strategy.instrument} is an MT5 CFD or cash-market symbol. EdgeOS does not substitute CME NQ, Dukascopy USA100 or another index for this history.`} action={<a className="btn" href={`${RESEARCH_ROOT}/blob/main/reports/nq_minute_data_audit.md`} target="_blank" rel="noreferrer">Read the data audit<ArrowUpRight size={13} /></a>} />}
      </section>}

      {tab === "trades" && <TradeLedger strategy={strategy} />}
      {tab === "risk" && <MonteCarloLab strategy={strategy} />}
      {tab === "method" && <MethodPanel strategy={strategy} />}
    </div>
  );
}

function ConsistencyPanel({ data }: { data: EquityResponse }) {
  const monthly = new Map<string, number>();
  data.points.forEach((point) => monthly.set(point.date.slice(0, 7), (monthly.get(point.date.slice(0, 7)) ?? 0) + point.dailyPnl));
  const years = Array.from(new Set(data.points.map((point) => point.date.slice(0, 4)))).sort();
  const maxAbs = Math.max(1, ...Array.from(monthly.values()).map(Math.abs));
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return <div className="panel table-scroll"><table className="data-table min-w-[950px]"><thead><tr><th>Year</th>{monthNames.map((month) => <th key={month} className="text-right">{month}</th>)}<th className="text-right">Year P&L</th></tr></thead><tbody>{years.map((year) => {
    const yearTotal = data.points.filter((point) => point.date.startsWith(year)).reduce((sum, point) => sum + point.dailyPnl, 0);
    return <tr key={year}><td className="primary-cell data-cell">{year}</td>{monthNames.map((month, index) => { const key = `${year}-${String(index + 1).padStart(2, "0")}`; const value = monthly.get(key); return <td key={key} className="!p-1 text-right">{value === undefined ? <div className="h-8 rounded-[5px] border border-[var(--line)]" /> : <div className="data-cell grid h-8 min-w-[64px] place-items-center rounded-[5px] border text-[10px]" title={`${key}: ${money(value, 2)}`} style={{ color: value >= 0 ? "var(--accent)" : "var(--danger)", borderColor: value >= 0 ? `rgba(var(--accent-rgb),${.08 + Math.abs(value) / maxAbs * .3})` : "color-mix(in srgb,var(--danger) 20%,transparent)", background: value >= 0 ? `rgba(var(--accent-rgb),${.025 + Math.abs(value) / maxAbs * .12})` : `color-mix(in srgb,var(--danger) ${Math.min(12, Math.abs(value) / maxAbs * 12)}%,transparent)` }}>{value >= 0 ? "+" : "−"}{money(Math.abs(value)).replace("$", "$")}</div>}</td>; })}<td className={`data-cell text-right ${yearTotal >= 0 ? "text-accent" : "text-danger"}`}>{money(yearTotal)}</td></tr>;
  })}</tbody></table><div className="border-t border-[var(--line)] px-3 py-2 text-[10px] text-muted">Hover a month for its exact value · {data.metrics.positiveMonths === null ? "—" : percent(data.metrics.positiveMonths)} positive active months · values use raw exported P&L</div></div>;
}

function MethodPanel({ strategy }: { strategy: StrategyStream }) {
  const family = getFamily(strategy.familySlug)!;
  return <div className="grid gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(300px,.75fr)]">
    <div>
      <section><SectionHeader label="Thesis" title="What the implementation tests" /><p className="max-w-3xl text-[13px] leading-7 text-soft">{family.thesis}</p><p className="mt-3 max-w-3xl text-[13px] leading-7 text-soft">{family.summary}</p></section>
      <section className="workspace-section"><SectionHeader label="Recorded logic" title="Rules from the current implementation" copy="Current defaults are not automatically attributable to the historical export." /><ol className="space-y-3">{family.rules.map((rule, index) => <li key={rule} className="flex gap-3 text-[12px] leading-relaxed text-soft"><span className="data-cell mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md border border-[var(--line)] text-[10px] text-accent">{String(index + 1).padStart(2, "0")}</span>{rule}</li>)}</ol></section>
      <section className="workspace-section"><SectionHeader label="Limitations" title="What this record does not prove" /><div className="space-y-2">{family.caveats.map((caveat) => <div className="notice notice-warning" key={caveat}>{caveat}</div>)}</div></section>
    </div>
    <aside>
      <div className="panel p-4"><div className="section-label">Data lineage</div><dl className="mt-3 space-y-3 text-[11px]">{[["Canonical identity", family.name], ["Implementation", `${strategy.platform} · ${strategy.instrument}`], ["Trade sample", strategy.firstTrade ? `${strategy.firstTrade} → ${strategy.lastTrade}` : "Date range unavailable"], ["Completed trades", strategy.trades?.toLocaleString() ?? "Unavailable"], ["Median hold", duration(strategy.medianDurationSeconds)], ["Risk basis", strategy.platform === "NT8" ? "Training-sample mean absolute losing trade P&L per contract" : "Training-sample per-lot mean absolute losing trade P&L; $100 = 1R"], ["Timezone", "Timestamps remain as exported; no conversion assumed"], ["Validation", "Historical export analysis; not live-deployment approval"]].map(([label, value]) => <div key={label} className="border-b border-[var(--line)] pb-2.5 last:border-0"><dt className="text-muted">{label}</dt><dd className="mt-1 leading-relaxed text-soft">{value}</dd></div>)}</dl><a href={strategySource(strategy)} target="_blank" rel="noreferrer" className="btn mt-4 w-full">Open published metric source<ArrowUpRight size={13} /></a></div>
      <div className="panel mt-3 p-4"><div className="section-label">Linked implementations</div><div className="mt-3 space-y-2">{implementationsFor(strategy.familySlug).map((item) => <Link href={strategyHref(item.id)} key={item.id} className={`flex items-center justify-between rounded-lg border px-3 py-2.5 text-xs ${item.id === strategy.id ? "border-[rgba(var(--accent-rgb),.35)] bg-[rgba(var(--accent-rgb),.06)]" : "border-[var(--line)] hover:bg-[var(--surface-hover)]"}`}><span>{item.platform} · {item.instrument}</span><ArrowUpRight size={12} className="text-muted" /></Link>)}</div></div>
    </aside>
  </div>;
}
