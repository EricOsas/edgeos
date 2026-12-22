"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight, BookOpen, CheckCircle2, Clock3, ExternalLink, FlaskConical, RadioTower } from "lucide-react";
import { useEffect, useState } from "react";
import { EvidenceCurve } from "./EvidenceCurve";
import { EvidenceNote, Metric, PageHeader, SectionHeader } from "./ui";
import { accounts, operatingEvents, researchBooks } from "@/lib/research";
import { strategies } from "@/lib/strategies";
import { money, number, percent, strategyHref } from "@/lib/format";
import { RESEARCH_ROOT } from "@/lib/source";

export function OverviewWorkspace() {
  const [bookId, setBookId] = useState("nt8-live-1");
  const [caseCount, setCaseCount] = useState<number | null>(null);
  const [savedCount, setSavedCount] = useState<number | null>(null);
  const book = researchBooks.find((item) => item.id === bookId) ?? researchBooks[0];
  useEffect(() => {
    fetch("/api/research").then((response) => response.ok ? response.json() : null).then((body) => setCaseCount(body?.cases?.filter((item: { status: string }) => item.status !== "archived").length ?? 0)).catch(() => setCaseCount(null));
    fetch("/api/books").then((response) => response.ok ? response.json() : null).then((body) => setSavedCount(body?.books?.length ?? 0)).catch(() => setSavedCount(null));
  }, []);
  const watchlist = strategies.filter((strategy) => strategy.core && strategy.dailySharpe !== null).sort((a, b) => (b.dailySharpe ?? 0) - (a.dailySharpe ?? 0)).slice(0, 6);

  return (
    <div className="page-wrap">
      <PageHeader title="Overview" description="Research exports through 30 Oct 2026 · operational records through 21 Dec 2026" actions={<><Link className="btn" href="/strategies">Inspect library</Link><Link className="btn btn-primary" href="/research"><FlaskConical size={14} />New research</Link></>} />

      <div className="kpi-grid">
        <Metric label="Canonical strategies" value="14" note="30 linked MT5 and NT8 exports" />
        <Metric label="Live prop accounts" value="02" note="The5ers and FTM · Moneta configured" />
        <Metric label="Research books" value={String(researchBooks.length).padStart(2, "0")} note={`${savedCount ?? "—"} custom books saved in PostgreSQL`} />
        <Metric label="Open research" value={caseCount === null ? "—" : String(caseCount).padStart(2, "0")} note="User-created cases, not generated activity" />
      </div>

      <section className="workspace-section">
        <SectionHeader label="Historical evidence" title="Book equity and drawdown" copy="Published trade exports, joined by exit date. Raw exported sizing is shown in the curve; normalized book statistics stay in the table below." action={<select className="select w-auto min-w-[210px]" value={bookId} onChange={(event) => setBookId(event.target.value)} aria-label="Select research book">{researchBooks.filter((item) => item.category !== "Recovery").map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>} />
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,.7fr)]">
          <EvidenceCurve ids={book.sleeveIds} />
          <div className="panel flex flex-col">
            <div className="border-b border-[var(--line)] px-4 py-3"><div className="section-label">Selected research book</div><div className="mt-1 text-sm font-medium">{book.name}</div><div className="mt-1 text-[10px] text-muted">Normalized {book.platform} · {book.sleeveIds.length} sleeves</div></div>
            <div className="grid grid-cols-2 flex-1">
              {[ ["Net P&L", money(book.netPnl)], ["Max drawdown", money(book.maxDrawdown)], ["Daily profit factor", number(book.dailyPf)], ["Daily Sharpe", number(book.dailySharpe)], ["Positive months", percent(book.positiveMonths)], ["Worst day", money(book.worstDay)] ].map(([label, value], index) => <div key={label} className={`p-4 ${index % 2 === 0 ? "border-r" : ""} border-b border-[var(--line)]`}><div className="text-[10px] text-muted">{label}</div><div className="metric mt-1 text-sm text-[var(--text)]">{value}</div></div>)}
            </div>
            <div className="p-4 text-[11px] leading-relaxed text-soft">{book.note}</div>
            <Link href={`/portfolio?book=${book.id}`} className="mt-auto flex items-center justify-between border-t border-[var(--line)] px-4 py-3 text-xs text-accent hover:bg-[var(--surface-hover)]">Open book analysis<ArrowRight size={14} /></Link>
          </div>
        </div>
        <EvidenceNote href={`${RESEARCH_ROOT}/tree/main/reports/normalized-live`}>Historical exports, live terminal evidence and model simulations are separate records. The curve above is historical only.</EvidenceNote>
      </section>

      <section className="workspace-section">
        <SectionHeader label="Needs attention" title="Operational record, not an activity feed" copy="These items come from dated repository evidence. No online connection or current balance is assumed." />
        <div className="panel divide-y divide-[var(--line)]">
          {operatingEvents.map((event, index) => <Link href={`/accounts?account=${event.accountId}`} key={event.title} className="group flex items-start gap-3 px-4 py-3.5 hover:bg-[var(--surface-hover)]">
            <span className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg ${index === 0 || index === 3 ? "bg-[color-mix(in_srgb,var(--warning)_9%,transparent)] text-warning" : "bg-[rgba(var(--accent-rgb),.07)] text-accent"}`}>{index === 0 || index === 3 ? <AlertTriangle size={14} /> : index === 1 ? <Clock3 size={14} /> : <CheckCircle2 size={14} />}</span>
            <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="text-xs font-medium">{event.title}</span><span className="badge">{event.type}</span></div><p className="mt-1 text-[11px] leading-relaxed text-soft">{event.detail}</p></div>
            <div className="flex shrink-0 items-center gap-2 text-[10px] text-muted"><span className="hide-mobile">{event.date}</span><ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" /></div>
          </Link>)}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(320px,.75fr)]">
        <section className="workspace-section">
          <SectionHeader label="Strategy monitor" title="Core research sleeves" copy="Sorted by normalized daily Sharpe. Select a row to inspect its own result and limitations." action={<Link href="/strategies" className="btn btn-sm">All 30 exports<ArrowRight size={12} /></Link>} />
          <div className="panel table-scroll"><table className="data-table min-w-[650px]"><thead><tr><th>Strategy</th><th>Source</th><th className="text-right">Expectancy</th><th className="text-right">Daily PF</th><th className="text-right">Sharpe</th><th className="text-right">Max DD</th></tr></thead><tbody>{watchlist.map((strategy) => <tr key={strategy.id}><td><Link href={strategyHref(strategy.id)} className="primary-cell hover:text-accent">{strategy.name}</Link><div className="text-[10px] text-muted">{strategy.instrument}</div></td><td><span className="badge">{strategy.platform}</span></td><td className="data-cell text-right text-accent">{number(strategy.expectancyR)}R</td><td className="data-cell text-right">{number(strategy.dailyPf)}</td><td className="data-cell text-right">{number(strategy.dailySharpe)}</td><td className="data-cell text-right">{money(strategy.maxDrawdown)}</td></tr>)}</tbody></table></div>
        </section>

        <section className="workspace-section">
          <SectionHeader label="Accounts" title="State at the last recorded capture" />
          <div className="panel divide-y divide-[var(--line)]">{accounts.map((account) => <Link key={account.id} href={`/accounts?account=${account.id}`} className="block px-4 py-3 hover:bg-[var(--surface-hover)]"><div className="flex items-center gap-2"><span className={`status-dot ${account.status === "Live" ? "text-accent" : account.status === "Configured" ? "text-warning" : "text-muted"}`} /><span className="flex-1 text-xs font-medium">{account.firm}</span><span className="text-[10px] text-muted">{account.platform}</span></div><div className="mt-1.5 flex items-end justify-between gap-3"><div className="text-[10px] text-soft">{account.stage}</div><div className="metric shrink-0 text-xs">{account.balance === null ? "Balance unavailable" : money(account.balance, 2)}</div></div></Link>)}</div>
          <div className="mt-3 grid grid-cols-2 gap-2"><Link href="/portfolio" className="btn"><BookOpen size={13} />Build a book</Link><Link href="/deployments" className="btn"><RadioTower size={13} />Review plans</Link></div>
          <a href={`${RESEARCH_ROOT}/tree/main/live-evidence`} target="_blank" rel="noreferrer" className="mt-3 flex items-center justify-center gap-1.5 text-[10px] text-muted hover:text-accent">Open raw live-evidence index<ExternalLink size={11} /></a>
        </section>
      </div>
    </div>
  );
}
