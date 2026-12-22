"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Pencil, Trash2 } from "lucide-react";
import { EvidenceCurve } from "./EvidenceCurve";
import { BookComposer, type SavedBook } from "./BookComposer";
import { EmptyState, Metric, PageHeader, SectionHeader } from "./ui";
import { nt8Correlation, researchBooks } from "@/lib/research";
import { getStrategy } from "@/lib/strategies";
import { money, number, percent, strategyHref } from "@/lib/format";
import { RESEARCH_ROOT } from "@/lib/source";
import { useTheme } from "./ThemeProvider";

type Tab = "research" | "composer" | "saved";
export function PortfolioWorkspace({ initialBook, initialAdd }: { initialBook?: string; initialAdd?: string }) {
  const [tab, setTab] = useState<Tab>(initialAdd ? "composer" : "research");
  const [saved, setSaved] = useState<SavedBook[]>([]);
  const [editing, setEditing] = useState<SavedBook | null>(null);
  const { notify } = useTheme();
  const loadSaved = () => fetch("/api/books").then((response) => response.ok ? response.json() : { books: [] }).then((body) => setSaved(body.books ?? [])).catch(() => undefined);
  useEffect(() => { loadSaved(); }, []);
  const remove = async (id: string) => {
    const response = await fetch(`/api/books/${id}`, { method: "DELETE" });
    if (response.ok) { setSaved((books) => books.filter((book) => book.id !== id)); notify("Custom book deleted"); }
  };

  return <div className="page-wrap">
    <PageHeader title="Portfolio books" description="Inspect published combinations or configure a new sleeve allocation" actions={<button className="btn btn-primary" onClick={() => { setEditing(null); setTab("composer"); }}><BookOpen size={14} />New book</button>} />
    <div className="mb-5 flex items-center justify-between gap-3 border-b border-[var(--line)] pb-3"><div className="segmented"><button data-active={tab === "research"} onClick={() => setTab("research")}>Research books</button><button data-active={tab === "composer"} onClick={() => setTab("composer")}>Composer</button><button data-active={tab === "saved"} onClick={() => setTab("saved")}>Saved ({saved.length})</button></div><span className="hidden text-[10px] text-muted sm:block">Concept → configured book → account allocation → deployment plan</span></div>
    {tab === "research" && <ResearchBooks initialBook={initialBook} />}
    {tab === "composer" && <BookComposer initialAdd={initialAdd} editing={editing} onSaved={(book) => { setSaved((items) => [book, ...items.filter((item) => item.id !== book.id)]); setEditing(null); setTab("saved"); }} />}
    {tab === "saved" && (saved.length ? <div className="panel table-scroll"><table className="data-table min-w-[760px]"><thead><tr><th>Book</th><th>Platform</th><th>Sleeves</th><th className="text-right">Intended book risk</th><th>Updated</th><th /></tr></thead><tbody>{saved.map((book) => <tr key={book.id}><td><div className="primary-cell">{book.name}</div><div className="text-[10px] text-muted">{book.category}</div></td><td><span className="badge">{book.platform}</span></td><td><div className="max-w-[360px] truncate" title={book.sleeveIds.map((id) => getStrategy(id)?.name).join(", ")}>{book.sleeveIds.map((id) => getStrategy(id)?.name).join(" + ")}</div><div className="text-[10px] text-muted">{book.weights.map((weight) => `${weight}%`).join(" / ")}</div></td><td className="data-cell text-right">{book.riskPerTrade ? money(book.riskPerTrade, 2) : "Not set"}</td><td className="data-cell">{new Date(book.updatedAt).toLocaleDateString("en-GB")}</td><td><div className="flex justify-end gap-1"><button className="icon-btn !h-7 !w-7" title="Open in composer" onClick={() => { setEditing(book); setTab("composer"); }}><Pencil size={12} /></button><button className="icon-btn !h-7 !w-7" title="Delete book" onClick={() => remove(book.id)}><Trash2 size={12} /></button></div></td></tr>)}</tbody></table></div> : <EmptyState title="No custom books saved" copy="Use the composer to select registered implementations, set weights and save the configuration to PostgreSQL." action={<button className="btn btn-primary" onClick={() => setTab("composer")}>Open composer</button>} />)}
  </div>;
}

function ResearchBooks({ initialBook }: { initialBook?: string }) {
  const validInitial = researchBooks.some((book) => book.id === initialBook) ? initialBook! : "nt8-live-1";
  const [bookId, setBookId] = useState(validInitial);
  const [category, setCategory] = useState("All");
  const book = researchBooks.find((item) => item.id === bookId) ?? researchBooks[0];
  const visible = researchBooks.filter((item) => category === "All" || item.category === category);
  const pairs: { pair: string; value: number }[] = [];
  if (book.platform === "NT8") {
    const names = book.sleeveIds.map((id) => getStrategy(id)?.name ?? "");
    names.forEach((name, index) => names.slice(index + 1).forEach((other) => { const value = nt8Correlation[name]?.[other]; if (value !== undefined) pairs.push({ pair: `${name} × ${other}`, value }); }));
  }
  pairs.sort((a, b) => b.value - a.value);
  return <>
    <div className="mb-4 flex flex-col gap-2 sm:flex-row"><select className="select sm:max-w-[310px]" value={bookId} onChange={(event) => setBookId(event.target.value)}>{researchBooks.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.category}</option>)}</select><div className="segmented">{["All","Live","Challenge","Funded","Recovery"].map((item) => <button key={item} data-active={category === item} onClick={() => { setCategory(item); const first = researchBooks.find((bookItem) => item === "All" || bookItem.category === item); if (first) setBookId(first.id); }}>{item}</button>)}</div><span className="self-center text-[10px] text-muted">{visible.length} published configurations</span></div>
    <div className="kpi-grid"><Metric label="Normalized net P&L" value={money(book.netPnl)} note={`${book.sleeveIds.length} sleeves · ${book.platform}`} tone="accent" /><Metric label="Maximum drawdown" value={money(book.maxDrawdown)} note="Joint normalized daily curve" /><Metric label="Daily PF / Sharpe" value={`${number(book.dailyPf)} / ${number(book.dailySharpe)}`} note={`${percent(book.positiveMonths)} positive months`} /><Metric label="Worst day" value={money(book.worstDay)} note={book.category === "Recovery" ? "Score only, not recovery approval" : `${book.category} research category`} /></div>
    <section className="workspace-section"><SectionHeader label="Combined behavior" title="Raw daily exports joined by exit date" copy="The chart uses original exported P&L; the headline metrics above come from the published normalized book table." /><EvidenceCurve ids={book.sleeveIds} /><div className="notice mt-3">{book.note}</div></section>
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,.65fr)]">
      <section className="workspace-section"><SectionHeader label="Sleeves" title="Canonical strategy implementations" /><div className="panel divide-y divide-[var(--line)]">{book.sleeveIds.map((id) => { const strategy = getStrategy(id)!; return <Link key={id} href={strategyHref(id)} className="group flex items-center gap-3 px-4 py-3 hover:bg-[var(--surface-hover)]"><div className="min-w-0 flex-1"><div className="text-xs font-medium">{strategy.name}</div><div className="mt-0.5 text-[10px] text-muted">{strategy.instrument} · one normalized research unit</div></div><div className="hidden text-right sm:block"><div className="data-cell text-xs text-accent">{number(strategy.expectancyR)}R</div><div className="text-[9px] text-muted">expectancy</div></div><div className="hidden text-right sm:block"><div className="data-cell text-xs">{money(strategy.maxDrawdown)}</div><div className="text-[9px] text-muted">standalone max DD</div></div><ArrowRight size={13} className="text-muted transition-transform group-hover:translate-x-0.5" /></Link>; })}</div></section>
      <section className="workspace-section"><SectionHeader label="Diversification" title="Risk-unit correlation watchlist" copy="Published NT8 daily R-multiple correlations, highest first." />{book.platform === "NT8" && pairs.length ? <div className="panel divide-y divide-[var(--line)]">{pairs.map((pair) => <div key={pair.pair} className="px-3.5 py-3"><div className="flex items-center gap-3"><span className="flex-1 text-[10px] leading-relaxed text-soft">{pair.pair}</span><span className={`data-cell text-xs ${pair.value > .3 ? "text-warning" : "text-accent"}`}>{pair.value.toFixed(3)}</span></div><div className="mt-2 h-1 rounded-full bg-[var(--surface-soft)]"><div className="h-full rounded-full bg-[var(--accent)]" style={{ width: `${Math.max(1, pair.value * 100)}%`, opacity: .35 + Math.max(0, pair.value) }} /></div></div>)}</div> : <EmptyState title="Correlation matrix not loaded" copy="The public MT5 correlation matrix is not bundled in this view. No substitute correlations are estimated from summary metrics." />}<a href={`${RESEARCH_ROOT}/blob/main/reports/normalized-live/${book.platform}/reports/risk_unit_correlation_matrix.csv`} target="_blank" rel="noreferrer" className="mt-3 inline-flex text-[10px] text-accent hover:underline">Open source matrix</a></section>
    </div>
  </>;
}
