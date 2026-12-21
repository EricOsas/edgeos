"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookMarked,
  Bot,
  CalendarClock,
  CheckCircle2,
  Database,
  FileInput,
  Layers3,
  Radio,
  ShieldAlert,
} from "lucide-react";
import type {
  AccountSnapshotRow,
  DeploymentPlanRow,
  SavedBookRow,
  StrategyDraftRow,
} from "@/db/schema";
import {
  formatCompactMoney,
  formatPercent,
  operatingEvents,
  researchBooks,
  strategies,
} from "@/lib/edgeos-data";
import { EquityCurveChart, type EquityPoint } from "./charts/EquityCurveChart";
import { PageIntro, Reveal, SourceLink } from "./ui";

const attentionQueue = [
  {
    level: "Open",
    title: "FTM daily-loss basis needs confirmation",
    copy: "Balance-vs-equity basis at 17:00 ET and exact payout minimum remain open with firm support (Account 386370).",
    href: "/portfolio?tab=firms&firm=ftm",
  },
  {
    level: "Constraint",
    title: "Tradeify remains simulation only",
    copy: "No live account is held. Whole-micro floors ($238-$512 book 1R) and the microscalping rule apply.",
    href: "/portfolio?tab=firms&firm=tradeify",
  },
  {
    level: "Research",
    title: "NQ M1 replay is not execution-validated",
    copy: "Bid/Ask alignment, session templates, and roll behavior remain open in the NQ data handoff.",
    href: "/research",
  },
];

export function OverviewWorkspace({
  initialCurve,
  initialCurveMeta,
}: {
  initialCurve: EquityPoint[];
  initialCurveMeta: {
    id: string;
    label: string;
    subtitle: string;
    totalPnl: number;
    maxDrawdown: number;
    dailyPf: number;
    dailySharpe: number;
  };
}) {
  const [books, setBooks] = useState<SavedBookRow[]>([]);
  const [drafts, setDrafts] = useState<StrategyDraftRow[]>([]);
  const [plans, setPlans] = useState<DeploymentPlanRow[]>([]);
  const [accounts, setAccounts] = useState<AccountSnapshotRow[]>([]);
  const [loadingDb, setLoadingDb] = useState(true);

  const [healthPlatform, setHealthPlatform] = useState<"NT8" | "MT5">("NT8");
  const [selectedBookKey, setSelectedBookKey] = useState(initialCurveMeta.id);
  const [curve, setCurve] = useState<EquityPoint[]>(initialCurve);
  const [curveStats, setCurveStats] = useState(initialCurveMeta);
  const [loadingCurve, setLoadingCurve] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/books").then((r) => r.json()),
      fetch("/api/drafts").then((r) => r.json()),
      fetch("/api/deployments").then((r) => r.json()),
      fetch("/api/accounts").then((r) => r.json()),
    ])
      .then(([b, d, p, a]) => {
        setBooks(b.books ?? []);
        setDrafts(d.drafts ?? []);
        setPlans(p.plans ?? []);
        setAccounts(a.accounts ?? []);
      })
      .finally(() => setLoadingDb(false));
  }, []);

  const curveOptions = [
    ...researchBooks.map((b) => ({
      key: b.id,
      label: `${b.name} (${b.platform})`,
      subtitle: b.note,
      sleeveIds: b.sleeveIds,
    })),
    {
      key: "all-nt8",
      label: "All 10 NT8 Streams (Normalized)",
      subtitle: "Joint normalized daily sum across all 10 NinjaTrader 8 exports.",
      sleeveIds: strategies.filter((s) => s.platform === "NT8").map((s) => s.id),
    },
    {
      key: "all-mt5",
      label: "All 20 MT5 Streams (Normalized)",
      subtitle: "Joint normalized daily sum ($100 per-trade R proxy) across all 20 MT5 exports.",
      sleeveIds: strategies.filter((s) => s.platform === "MT5").map((s) => s.id),
    },
    ...books.map((b) => ({
      key: `saved:${b.id}`,
      label: `Saved: ${b.name}`,
      subtitle: `Custom ${b.platform} book (${b.sleeveIds.length} sleeves · ${b.objective}).`,
      sleeveIds: b.sleeveIds,
    })),
  ];

  const handleBookSwitch = async (key: string) => {
    setSelectedBookKey(key);
    const opt = curveOptions.find((o) => o.key === key);
    if (!opt) return;
    setLoadingCurve(true);
    try {
      const res = await fetch("/api/books/equity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sleeveIds: opt.sleeveIds, range: "ALL" }),
      });
      const data = await res.json();
      setCurve(data.points ?? []);
      setCurveStats({
        id: key,
        label: opt.label,
        subtitle: opt.subtitle,
        totalPnl: data.totalPnl ?? 0,
        maxDrawdown: data.maxDrawdown ?? 0,
        dailyPf: data.dailyPf ?? 0,
        dailySharpe: data.dailySharpe ?? 0,
      });
    } finally {
      setLoadingCurve(false);
    }
  };

  const healthRows = strategies
    .filter((s) => s.platform === healthPlatform)
    .sort((a, b) => b.dailySharpe - a.dailySharpe);

  const eaSnapshot = accounts.find((a) => a.accountNumber === "12319175");

  return (
    <>
      <PageIntro
        eyebrow="Overview / Operating Picture"
        title="What happened. What is running."
        copy="Follow portfolio equity, historical sleeve behavior, dated prop deployments, and attention items from one place. Simulations stay separated from live terminal snapshots."
      >
        <div className="flex flex-wrap gap-2.5">
          <Link href="/portfolio" className="btn btn-primary">
            Compose a book
            <Layers3 size={14} />
          </Link>
          <Link href="/builder" className="btn btn-secondary">
            New hypothesis
            <Bot size={14} />
          </Link>
        </div>
      </PageIntro>

      <div className="site-container space-y-6 py-8 md:py-10">
        {/* KPIs */}
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Canonical Identities",
              value: "14",
              detail: "30 linked MT5 & NT8 exports",
              icon: Database,
              href: "/strategies",
            },
            {
              label: "Live Prop Accounts",
              value: loadingDb ? "—" : String(accounts.filter((a) => a.status.startsWith("live")).length).padStart(2, "0"),
              detail: "The5ers · Moneta · FTM",
              icon: Radio,
              href: "/portfolio?tab=accounts",
            },
            {
              label: "Saved Books",
              value: loadingDb ? "—" : String(books.length).padStart(2, "0"),
              detail: "Stored in PostgreSQL",
              icon: BookMarked,
              href: "/portfolio?tab=composer",
            },
            {
              label: "Drafts & Plans",
              value: loadingDb ? "—" : `${drafts.length} / ${plans.length}`,
              detail: "Builder drafts / terminal manifests",
              icon: FileInput,
              href: "/builder",
            },
          ].map((k, idx) => {
            const Icon = k.icon;
            return (
              <Reveal key={k.label} delay={idx * 0.04}>
                <Link
                  href={k.href}
                  className="panel group flex items-start justify-between p-5 transition-colors hover:border-[var(--signal)]/35"
                >
                  <div>
                    <p className="eyebrow">{k.label}</p>
                    <p className="mono mt-3 text-3xl font-semibold text-white">
                      {k.value}
                    </p>
                    <p className="mt-2 text-xs text-[var(--muted)]">{k.detail}</p>
                  </div>
                  <Icon
                    size={18}
                    className="text-[var(--dim)] group-hover:text-[var(--signal)]"
                  />
                </Link>
              </Reveal>
            );
          })}
        </div>

        {/* Interactive Equity & Drawdown Selector + Chart */}
        <Reveal className="space-y-3">
          <div className="panel-flat flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-3">
              <span className="eyebrow">Portfolio curve</span>
              <select
                value={selectedBookKey}
                onChange={(e) => handleBookSwitch(e.target.value)}
                aria-label="Select portfolio book curve"
                className="field !w-auto min-w-[260px]"
              >
                {curveOptions.map((o) => (
                  <option key={o.key} value={o.key}>
                    {o.label}
                  </option>
                ))}
              </select>
              {loadingCurve && (
                <span className="mono text-[10px] text-[var(--signal)]">
                  Recomputing...
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-5 text-xs">
              <div>
                <span className="text-[var(--dim)]">PF </span>
                <span className="mono font-medium text-white">
                  {curveStats.dailyPf.toFixed(2)}
                </span>
              </div>
              <div>
                <span className="text-[var(--dim)]">Daily Sharpe </span>
                <span className="mono font-medium text-[var(--signal)]">
                  {curveStats.dailySharpe.toFixed(2)}
                </span>
              </div>
              <div>
                <span className="text-[var(--dim)]">Max DD </span>
                <span className="mono font-medium text-[var(--danger)]">
                  {formatCompactMoney(curveStats.maxDrawdown)}
                </span>
              </div>
            </div>
          </div>

          <EquityCurveChart
            points={curve}
            title={curveStats.label}
            subtitle={curveStats.subtitle}
            height={360}
          />
        </Reveal>

        {/* Operating Log + Attention Queue */}
        <div className="grid gap-5 xl:grid-cols-[1.4fr_0.8fr]">
          <Reveal className="panel p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="eyebrow">Operating log</p>
                <h2 className="mt-1.5 text-xl font-semibold">Recent events</h2>
              </div>
              <CalendarClock size={18} className="text-[var(--signal)]" />
            </div>

            <div className="mt-5">
              {operatingEvents.map((ev) => (
                <a
                  key={`${ev.date}-${ev.title}`}
                  href={ev.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group grid gap-2 border-t border-white/10 py-4 sm:grid-cols-[96px_92px_1fr_18px] sm:items-start"
                >
                  <span className="mono text-[10px] text-[var(--dim)]">
                    {ev.date}
                  </span>
                  <span className="tag w-fit">{ev.type}</span>
                  <div>
                    <p className="text-xs font-medium text-white group-hover:text-[var(--signal)]">
                      {ev.title}
                    </p>
                    <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                      {ev.detail}
                    </p>
                  </div>
                  <ArrowUpRight
                    size={13}
                    className="hidden text-[var(--dim)] group-hover:text-[var(--signal)] sm:block"
                  />
                </a>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.05} className="panel p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="eyebrow">Attention queue</p>
                <h2 className="mt-1.5 text-xl font-semibold">Open checks</h2>
              </div>
              <ShieldAlert size={18} className="text-[var(--amber)]" />
            </div>

            <div className="mt-5 space-y-3">
              {attentionQueue.map((item) => (
                <Link
                  key={item.title}
                  href={item.href}
                  className="block rounded-xl border border-white/10 bg-black/25 p-4 transition-colors hover:border-[var(--amber)]/40"
                >
                  <div className="flex items-center justify-between">
                    <span className="tag tag-warn">{item.level}</span>
                    <ArrowRight size={13} className="text-[var(--dim)]" />
                  </div>
                  <p className="mt-3 text-xs font-semibold text-white">
                    {item.title}
                  </p>
                  <p className="mt-1.5 text-xs leading-5 text-[var(--muted)]">
                    {item.copy}
                  </p>
                </Link>
              ))}
            </div>
          </Reveal>
        </div>

        {/* Strategy Health Table */}
        <Reveal className="panel overflow-hidden">
          <div className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:px-6">
            <div>
              <p className="eyebrow">Normalized behavior</p>
              <h2 className="mt-1.5 text-xl font-semibold">
                Strategy health monitor
              </h2>
            </div>
            <div className="tab-list self-start">
              <button
                onClick={() => setHealthPlatform("NT8")}
                className={`tab ${healthPlatform === "NT8" ? "tab-active" : ""}`}
              >
                NT8 (10)
              </button>
              <button
                onClick={() => setHealthPlatform("MT5")}
                className={`tab ${healthPlatform === "MT5" ? "tab-active" : ""}`}
              >
                MT5 (20)
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="data-table min-w-[780px]">
              <thead>
                <tr>
                  <th>Strategy</th>
                  <th>Expectancy</th>
                  <th>Daily PF</th>
                  <th>Daily Sharpe</th>
                  <th>Positive Months</th>
                  <th>Max DD (R)</th>
                  <th>Worst Day</th>
                </tr>
              </thead>
              <tbody>
                {healthRows.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <Link
                        href={`/strategies/${encodeURIComponent(s.id)}`}
                        className="font-medium text-white hover:text-[var(--signal)]"
                      >
                        {s.name}
                      </Link>
                      <p className="mono mt-0.5 text-[10px] text-[var(--dim)]">
                        {s.instrument} · {s.trades.toLocaleString()} trades
                      </p>
                    </td>
                    <td className="mono">{s.expectancyR.toFixed(3)}R</td>
                    <td className="mono">{s.dailyPf.toFixed(2)}</td>
                    <td className="mono text-[var(--signal)]">
                      {s.dailySharpe.toFixed(2)}
                    </td>
                    <td className="mono">{formatPercent(s.positiveMonths)}</td>
                    <td className="mono">{s.riskUnitMaxDdR.toFixed(1)}R</td>
                    <td className="mono text-[var(--danger)]">
                      {formatCompactMoney(s.worstDay)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col justify-between gap-2 border-t border-white/10 px-6 py-4 text-[11px] text-[var(--dim)] sm:flex-row">
            <span>
              Historical normalized exports. Click any strategy to open its unified 5-tab workspace.
            </span>
            <SourceLink
              href={`https://github.com/EricOsas/Portfolio-Research/blob/main/reports/normalized-live/${healthPlatform}/reports/strategy_metrics.csv`}
            />
          </div>
        </Reveal>

        {/* Publisher Evidence + Deployment Plans */}
        <div className="grid gap-5 lg:grid-cols-2">
          <Reveal className="panel p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="eyebrow">Publisher snapshot</p>
                <h2 className="mt-1.5 text-xl font-semibold">
                  Last captured EA account
                </h2>
              </div>
              <span className="tag tag-warn">Snapshot</span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4 rounded-xl border border-white/10 bg-black/25 p-4 sm:grid-cols-4">
              <div>
                <p className="eyebrow !text-[9px]">Account</p>
                <p className="mono mt-1.5 text-sm font-medium">
                  {eaSnapshot?.accountNumber ?? "12319175"}
                </p>
              </div>
              <div>
                <p className="eyebrow !text-[9px]">Balance</p>
                <p className="mono mt-1.5 text-sm font-medium">
                  {eaSnapshot
                    ? `${eaSnapshot.balance.toLocaleString()} ${eaSnapshot.currency}`
                    : "1,425.24 USC"}
                </p>
              </div>
              <div>
                <p className="eyebrow !text-[9px]">Source</p>
                <p className="mono mt-1.5 text-sm">ea-publisher</p>
              </div>
              <div>
                <p className="eyebrow !text-[9px]">Captured</p>
                <p className="mono mt-1.5 text-sm">2026-11-24</p>
              </div>
            </div>

            <div className="warning-note mt-4">
              Historical snapshot from data/accounts.json, not a live feed. Broker timezone is unresolved and history covers only the last 50 provider transactions.
            </div>

            <div className="mt-5 flex items-center justify-between">
              <Link href="/portfolio?tab=accounts" className="btn btn-secondary">
                Inspect accounts
                <ArrowRight size={13} />
              </Link>
              <SourceLink href="https://github.com/EricOsas/edgeos/blob/main/data/accounts.json">
                accounts.json
              </SourceLink>
            </div>
          </Reveal>

          <Reveal delay={0.05} className="panel p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="eyebrow">Deployment desk</p>
                <h2 className="mt-1.5 text-xl font-semibold">
                  Manual-import plans
                </h2>
              </div>
              <FileInput size={18} className="text-[var(--signal)]" />
            </div>

            {plans.length === 0 ? (
              <div className="mt-5 flex min-h-[210px] flex-col items-center justify-center rounded-xl border border-dashed border-white/12 p-6 text-center">
                <CheckCircle2 size={22} className="text-[var(--dim)]" />
                <p className="mt-3 text-sm font-medium text-white">
                  No manual-import manifests saved yet
                </p>
                <p className="mt-1.5 max-w-xs text-xs leading-5 text-[var(--muted)]">
                  Size a book in Portfolio, verify its prop-firm rule checks, and export a terminal manifest.
                </p>
                <Link href="/portfolio" className="btn btn-secondary mt-4">
                  Open Book Composer
                </Link>
              </div>
            ) : (
              <div className="mt-5 space-y-2.5">
                {plans.slice(0, 4).map((plan) => (
                  <div
                    key={plan.id}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-black/25 p-3.5"
                  >
                    <div>
                      <p className="text-xs font-semibold text-white">
                        {plan.bookName}
                      </p>
                      <p className="mono mt-1 text-[10px] text-[var(--muted)]">
                        {plan.accountId} · {plan.sleeveCount} sleeves · Actual 1R $
                        {plan.actualRisk.toFixed(2)}
                      </p>
                    </div>
                    <span className="tag tag-signal">{plan.status}</span>
                  </div>
                ))}
              </div>
            )}
          </Reveal>
        </div>
      </div>
    </>
  );
}
