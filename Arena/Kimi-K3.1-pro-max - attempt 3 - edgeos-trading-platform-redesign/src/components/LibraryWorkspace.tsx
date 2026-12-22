"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowDownUp, ArrowRight, Check, ChevronDown, Download, GitCompareArrows, Search, X } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { EmptyState, PageHeader } from "./ui";
import { categories, families, implementationsFor, instruments, strategies, type StrategyStream } from "@/lib/strategies";
import { money, number, percent, strategyHref } from "@/lib/format";

type Sort = "name" | "pf" | "expectancy" | "trades" | "drawdown";
export function LibraryWorkspace() {
  const [query, setQuery] = useState("");
  const [platform, setPlatform] = useState("ALL");
  const [category, setCategory] = useState("ALL");
  const [instrument, setInstrument] = useState("ALL");
  const [sort, setSort] = useState<Sort>("name");
  const [view, setView] = useState<"identities" | "exports">("identities");
  const [expanded, setExpanded] = useState<string[]>([]);
  const [compare, setCompare] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = strategies.filter((strategy) => {
      const family = families.find((item) => item.slug === strategy.familySlug)!;
      return (!q || `${strategy.name} ${family.name} ${family.category} ${family.summary} ${strategy.instrument}`.toLowerCase().includes(q)) && (platform === "ALL" || strategy.platform === platform) && (category === "ALL" || family.category === category) && (instrument === "ALL" || strategy.instrument === instrument);
    });
    return [...list].sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name) || a.platform.localeCompare(b.platform);
      const key = sort === "pf" ? "dailyPf" : sort === "expectancy" ? "expectancyR" : sort === "trades" ? "trades" : "maxDrawdown";
      return (b[key] ?? -Infinity) - (a[key] ?? -Infinity);
    });
  }, [query, platform, category, instrument, sort]);
  const visibleFamilies = families.filter((family) => implementationsFor(family.slug).some((strategy) => filtered.some((item) => item.id === strategy.id)));
  const toggleCompare = (id: string) => setCompare((items) => items.includes(id) ? items.filter((item) => item !== id) : items.length < 3 ? [...items, id] : items);
  const reset = () => { setQuery(""); setPlatform("ALL"); setCategory("ALL"); setInstrument("ALL"); };
  const exportRows = () => {
    const header = ["id", "strategy", "platform", "instrument", "trades", "win_rate", "expectancy_R", "daily_PF", "daily_Sharpe", "normalized_net_pnl", "normalized_max_drawdown"];
    const rows = filtered.map((s) => [s.id, s.name, s.platform, s.instrument, s.trades ?? "", s.winRate ?? "", s.expectancyR ?? "", s.dailyPf ?? "", s.dailySharpe ?? "", s.netPnl ?? "", s.maxDrawdown ?? ""]);
    const csv = [header, ...rows].map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = "edgeos-strategy-registry.csv"; anchor.click(); URL.revokeObjectURL(url);
  };

  return (
    <div className="page-wrap">
      <PageHeader title="Strategy library" description="14 canonical identities · 30 registered exports · normalized research metrics" actions={<><button className="btn" onClick={exportRows} disabled={!filtered.length}><Download size={14} />Export registry</button><button className="btn btn-primary" onClick={() => setCompareOpen(true)} disabled={compare.length < 2}><GitCompareArrows size={14} />Compare {compare.length ? `(${compare.length})` : ""}</button></>} />
      <div className="panel mb-4 p-3">
        <div className="flex flex-col gap-2 xl:flex-row">
          <label className="relative min-w-0 flex-1"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" /><input className="input !pl-9" placeholder="Search identity, thesis or instrument" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:flex">
            <select className="select xl:w-[130px]" value={platform} onChange={(event) => setPlatform(event.target.value)} aria-label="Platform"><option value="ALL">All platforms</option><option>NT8</option><option>MT5</option></select>
            <select className="select xl:w-[175px]" value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Category"><option value="ALL">All categories</option>{categories.map((item) => <option key={item}>{item}</option>)}</select>
            <select className="select xl:w-[135px]" value={instrument} onChange={(event) => setInstrument(event.target.value)} aria-label="Instrument"><option value="ALL">All instruments</option>{instruments.map((item) => <option key={item}>{item}</option>)}</select>
            <select className="select xl:w-[155px]" value={sort} onChange={(event) => setSort(event.target.value as Sort)} aria-label="Sort strategies"><option value="name">Sort: name</option><option value="pf">Sort: daily PF</option><option value="expectancy">Sort: expectancy</option><option value="trades">Sort: trade count</option><option value="drawdown">Sort: max drawdown</option></select>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-3 border-t border-[var(--line)] pt-3"><div className="segmented"><button data-active={view === "identities"} onClick={() => setView("identities")}>Canonical identities</button><button data-active={view === "exports"} onClick={() => setView("exports")}>All exports</button></div><span className="text-[10px] text-muted">{view === "identities" ? `${visibleFamilies.length} identities` : `${filtered.length} exports`} match</span><button className="btn btn-sm btn-ghost ml-auto" onClick={reset}>Reset filters</button></div>
      </div>

      {!filtered.length ? <EmptyState title="No strategies match" copy="Try a broader instrument, category or platform filter. The registry has not been padded with placeholder strategies." action={<button className="btn" onClick={reset}>Clear filters</button>} /> : view === "exports" ? (
        <div className="panel table-scroll"><table className="data-table min-w-[940px]"><thead><tr><th className="w-8"><span className="sr-only">Compare</span></th><th>Strategy / implementation</th><th>Instrument</th><th className="text-right">Trades</th><th className="text-right">Win rate</th><th className="text-right">Expectancy</th><th className="text-right">Daily PF</th><th className="text-right">Max DD</th><th /></tr></thead><tbody>{filtered.map((strategy) => <StrategyRow key={strategy.id} strategy={strategy} compared={compare.includes(strategy.id)} onCompare={() => toggleCompare(strategy.id)} />)}</tbody></table></div>
      ) : (
        <div className="panel divide-y divide-[var(--line)]">{visibleFamilies.map((family) => {
          const all = implementationsFor(family.slug);
          const visible = all.filter((strategy) => filtered.some((item) => item.id === strategy.id));
          const reference = visible.find((item) => item.core) ?? visible[0];
          const isExpanded = expanded.includes(family.slug);
          return <div key={family.slug}>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-3 py-3.5 sm:px-4 lg:grid-cols-[minmax(260px,1.4fr)_minmax(150px,.65fr)_repeat(3,minmax(80px,.4fr))_auto]">
              <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><Link href={strategyHref(reference.id)} className="truncate text-[13px] font-medium hover:text-accent">{family.name}</Link><span className="badge">{all.length} {all.length === 1 ? "export" : "exports"}</span></div><p className="mt-1 line-clamp-1 text-[10px] text-soft">{family.summary}</p></div>
              <div className="hidden lg:block"><div className="flex gap-1">{Array.from(new Set(all.map((item) => item.platform))).map((item) => <span className="badge" key={item}>{item}</span>)}</div><div className="mt-1 truncate text-[10px] text-muted">{Array.from(new Set(all.map((item) => item.instrument))).join(" · ")}</div></div>
              <div className="hidden lg:block"><div className="text-[9px] uppercase text-muted">Reference PF</div><div className="data-cell mt-0.5 text-xs">{number(reference.dailyPf)}</div></div>
              <div className="hidden lg:block"><div className="text-[9px] uppercase text-muted">Expectancy</div><div className="data-cell mt-0.5 text-xs text-accent">{number(reference.expectancyR)}R</div></div>
              <div className="hidden lg:block"><div className="text-[9px] uppercase text-muted">Max DD</div><div className="data-cell mt-0.5 text-xs">{money(reference.maxDrawdown)}</div></div>
              <button className="btn btn-sm btn-ghost" onClick={() => setExpanded((items) => isExpanded ? items.filter((item) => item !== family.slug) : [...items, family.slug])} aria-expanded={isExpanded}>{isExpanded ? "Hide" : "Streams"}<ChevronDown size={13} className={`transition-transform ${isExpanded ? "rotate-180" : ""}`} /></button>
            </div>
            <AnimatePresence initial={false}>{isExpanded && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden bg-[var(--surface-soft)]"><div className="table-scroll border-t border-[var(--line)]"><table className="data-table min-w-[850px]"><tbody>{visible.map((strategy) => <StrategyRow key={strategy.id} strategy={strategy} compared={compare.includes(strategy.id)} onCompare={() => toggleCompare(strategy.id)} nested />)}</tbody></table></div></motion.div>}</AnimatePresence>
          </div>;
        })}</div>
      )}
      <div className="mt-3 flex items-start gap-2 text-[10px] leading-relaxed text-muted"><ArrowDownUp size={12} className="mt-0.5 shrink-0" />Canonical rows use a reference export for the small metrics preview. Open an implementation for its own complete record; values are never combined across platforms.</div>

      <AnimatePresence>{compareOpen && <>
        <motion.div className="drawer-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setCompareOpen(false)} />
        <motion.aside className="fixed inset-y-0 right-0 z-[80] w-[min(780px,100vw)] overflow-y-auto border-l border-[var(--line-strong)] bg-[var(--bg-elevated)] p-5 shadow-2xl" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 30, stiffness: 300 }}>
          <div className="flex items-center gap-3"><div><div className="section-label">Implementation comparison</div><h2 className="section-title">Same metrics, separate evidence</h2></div><button className="icon-btn ml-auto" onClick={() => setCompareOpen(false)}><X size={16} /></button></div>
          <div className="mt-5 grid gap-3" style={{ gridTemplateColumns: `repeat(${Math.max(2, compare.length)}, minmax(0,1fr))` }}>{compare.map((id) => { const strategy = strategies.find((item) => item.id === id)!; return <div className="surface relative p-4" key={id}><button className="absolute right-2 top-2 text-muted hover:text-[var(--text)]" onClick={() => toggleCompare(id)}><X size={13} /></button><div className="badge">{strategy.platform}</div><Link href={strategyHref(id)} className="mt-3 block pr-4 text-sm font-medium hover:text-accent">{strategy.name}</Link><div className="mt-1 text-[10px] text-muted">{strategy.instrument}</div><Link href={strategyHref(id)} className="mt-4 inline-flex items-center gap-1 text-[11px] text-accent">Full record<ArrowRight size={11} /></Link></div>; })}</div>
          <div className="panel mt-4 overflow-hidden"><table className="data-table"><tbody>{([
            ["Completed trades", (s: StrategyStream) => s.trades?.toLocaleString() ?? "Unavailable"], ["Date range", (s: StrategyStream) => s.firstTrade ? `${s.firstTrade} → ${s.lastTrade}` : "Unavailable"], ["Win rate", (s: StrategyStream) => percent(s.winRate)], ["Expectancy", (s: StrategyStream) => `${number(s.expectancyR)}R`], ["Daily profit factor", (s: StrategyStream) => number(s.dailyPf)], ["Daily Sharpe", (s: StrategyStream) => number(s.dailySharpe)], ["Normalized net P&L", (s: StrategyStream) => money(s.netPnl)], ["Normalized max drawdown", (s: StrategyStream) => money(s.maxDrawdown)], ["Positive months", (s: StrategyStream) => percent(s.positiveMonths)], ["Worst day", (s: StrategyStream) => money(s.worstDay)],
          ] as [string, (s: StrategyStream) => string][]).map(([label, value]) => <tr key={label}><td className="primary-cell">{label}</td>{compare.map((id) => { const strategy = strategies.find((item) => item.id === id)!; return <td className="data-cell text-right" key={id}>{value(strategy)}</td>; })}</tr>)}</tbody></table></div>
          <p className="mt-4 text-[11px] leading-relaxed text-soft">NT8 uses one exported contract equivalent. MT5 uses a $100 per-trade per-lot realized-loss proxy. These normalized units are not interchangeable dollar allocations.</p>
        </motion.aside>
      </>}</AnimatePresence>
    </div>
  );
}

function StrategyRow({ strategy, compared, onCompare, nested = false }: { strategy: StrategyStream; compared: boolean; onCompare: () => void; nested?: boolean }) {
  return <tr className={compared ? "bg-[rgba(var(--accent-rgb),.04)]" : ""}><td className="w-8 !px-3"><button className={`grid h-5 w-5 place-items-center rounded border ${compared ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]" : "border-[var(--line-strong)] text-transparent hover:border-[var(--accent)]"}`} onClick={onCompare} aria-label={`${compared ? "Remove" : "Add"} ${strategy.name} ${strategy.platform} ${compared ? "from" : "to"} comparison`}><Check size={12} /></button></td><td className={nested ? "!pl-8" : ""}><Link href={strategyHref(strategy.id)} className="primary-cell hover:text-accent">{strategy.name}</Link><div className="mt-0.5 flex items-center gap-1.5"><span className="text-[10px] text-muted">{strategy.platform}</span>{strategy.core && <span className="text-[9px] text-accent">Core research sleeve</span>}</div></td><td><span className="badge">{strategy.instrument}</span></td><td className="data-cell text-right">{strategy.trades?.toLocaleString() ?? "—"}</td><td className="data-cell text-right">{percent(strategy.winRate)}</td><td className="data-cell text-right text-accent">{number(strategy.expectancyR)}R</td><td className="data-cell text-right">{number(strategy.dailyPf)}</td><td className="data-cell text-right">{money(strategy.maxDrawdown)}</td><td className="w-8"><Link href={strategyHref(strategy.id)} aria-label={`Open ${strategy.name}`}><ArrowRight size={13} className="text-muted hover:text-accent" /></Link></td></tr>;
}
