"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  BarChart3,
  Bot,
  CandlestickChart,
  FlaskConical,
  Layers3,
  Loader2,
  Plus,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";
import {
  formatCompactMoney,
  formatPercent,
  getStrategy,
  propFirms,
  strategyDuration,
  strategySource,
  type CanonicalFamily,
  type Strategy,
} from "@/lib/edgeos-data";
import type {
  DrawdownEpisode,
  NormalizedTrade,
  StrategyProfile,
} from "@/lib/server-data";
import { CandlestickTradeChart } from "./charts/CandlestickTradeChart";
import { EquityCurveChart, type EquityPoint } from "./charts/EquityCurveChart";
import { MonteCarloFanChart } from "./charts/MonteCarloFanChart";
import { SourceLink } from "./ui";

type TabKey = "summary" | "trades" | "chart" | "risk" | "prop";

type MonteCarloResult = {
  seed: number;
  paths: number;
  horizonWeeks: number;
  ruinBarrierR: number;
  ruinProbability: number;
  medianFinalR: number;
  p10FinalR: number;
  p90FinalR: number;
  medianMaxDdR: number;
  p95MaxDdR: number;
  fan: {
    week: number;
    p10: number;
    p25: number;
    p50: number;
    p75: number;
    p90: number;
  }[];
  samplePaths: number[][];
  ddHistogram: { label: string; fromR: number; count: number }[];
};

export function StrategyDetailWorkspace({
  strategy,
  family,
  profile,
  initialDaily,
  initialEpisodes,
  initialMc,
  initialTrades,
  initialTotalTrades,
}: {
  strategy: Strategy;
  family: CanonicalFamily | undefined;
  profile: StrategyProfile | null;
  initialDaily: EquityPoint[];
  initialEpisodes: DrawdownEpisode[];
  initialMc: MonteCarloResult;
  initialTrades: NormalizedTrade[];
  initialTotalTrades: number;
}) {
  const [tab, setTab] = useState<TabKey>("summary");
  const [focusDate, setFocusDate] = useState<string | undefined>(
    initialTrades[0]?.exitDate || strategy.lastTrade
  );

  // Trades pagination & filters
  const [trades, setTrades] = useState<NormalizedTrade[]>(initialTrades);
  const [page, setPage] = useState(1);
  const [totalTrades, setTotalTrades] = useState(initialTotalTrades);
  const [sideFilter, setSideFilter] = useState("ALL");
  const [outcomeFilter, setOutcomeFilter] = useState("ALL");
  const [loadingTrades, setLoadingTrades] = useState(false);

  // Monte Carlo interactive state
  const [mc, setMc] = useState<MonteCarloResult>(initialMc);
  const [mcSeed, setMcSeed] = useState(initialMc.seed);
  const [mcBarrier, setMcBarrier] = useState(initialMc.ruinBarrierR);
  const [loadingMc, setLoadingMc] = useState(false);

  const siblings = (family?.streamIds ?? [strategy.id])
    .map(getStrategy)
    .filter((s): s is Strategy => !!s);

  const loadTrades = async (nextPage: number, nextSide: string, nextOutcome: string) => {
    setLoadingTrades(true);
    try {
      const qs = new URLSearchParams({
        page: String(nextPage),
        pageSize: "25",
        side: nextSide,
        outcome: nextOutcome,
      });
      const res = await fetch(
        `/api/strategies/${encodeURIComponent(strategy.id)}?${qs.toString()}`
      );
      const data = await res.json();
      setTrades(data.tradesPagination?.trades ?? []);
      setTotalTrades(data.tradesPagination?.total ?? 0);
      setPage(nextPage);
    } finally {
      setLoadingTrades(false);
    }
  };

  const rerunMonteCarlo = async (newSeed: number, newBarrier: number) => {
    setLoadingMc(true);
    try {
      const qs = new URLSearchParams({
        seed: String(newSeed),
        ruinBarrierR: String(newBarrier),
        paths: "750",
      });
      const res = await fetch(
        `/api/strategies/${encodeURIComponent(strategy.id)}?${qs.toString()}`
      );
      const data = await res.json();
      if (data.monteCarlo) setMc(data.monteCarlo);
    } finally {
      setLoadingMc(false);
    }
  };

  useEffect(() => {
    setTab("summary");
  }, [strategy.id]);

  const totalPages = Math.max(1, Math.ceil(totalTrades / 25));

  return (
    <div className="site-container py-8 md:py-10">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/strategies"
          className="inline-flex items-center gap-2 text-xs text-[var(--muted)] hover:text-white"
        >
          <ArrowLeft size={14} />
          Back to Strategy Library
        </Link>
        <SourceLink href={strategySource(strategy.platform)}>
          Normalized {strategy.platform} CSV
        </SourceLink>
      </div>

      {/* Unified Single-Card Strategy Detail Shell */}
      <div className="panel overflow-hidden">
        {/* Header */}
        <div className="border-b border-white/10 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`tag ${
                    strategy.platform === "NT8" ? "tag-cyan" : "tag-signal"
                  }`}
                >
                  {strategy.platform}
                </span>
                <span className="tag">{strategy.instrument}</span>
                <span className="tag">{strategy.family}</span>
                {strategy.core && <span className="tag tag-signal">Core Shortlist</span>}
              </div>

              <h1 className="display mt-4 text-3xl sm:text-5xl">
                {strategy.name}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">
                {strategy.summary}
              </p>

              {/* Sibling Implementation / Preset Switcher */}
              {siblings.length > 1 && (
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <span className="eyebrow mr-1">Canonical implementations:</span>
                  {siblings.map((sib) => (
                    <Link
                      key={sib.id}
                      href={`/strategies/${encodeURIComponent(sib.id)}`}
                      className={`rounded-lg border px-3 py-1.5 font-mono text-[11px] transition-colors ${
                        sib.id === strategy.id
                          ? "border-[var(--signal)]/50 bg-emerald-400/12 text-[var(--signal)]"
                          : "border-white/10 bg-white/5 text-[var(--muted)] hover:text-white"
                      }`}
                    >
                      {sib.platform} · {sib.name} ({sib.instrument})
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="flex shrink-0 flex-wrap gap-2">
              <Link
                href={`/builder?tweak=${encodeURIComponent(strategy.id)}`}
                className="btn btn-secondary"
              >
                <Bot size={14} />
                Tweak in Builder
              </Link>
              <Link
                href={`/research?strategy=${encodeURIComponent(strategy.id)}`}
                className="btn btn-secondary"
              >
                <FlaskConical size={14} />
                Open Research Case
              </Link>
              <Link
                href={`/portfolio?add=${encodeURIComponent(strategy.id)}`}
                className="btn btn-primary"
              >
                <Plus size={14} />
                Add to Book
              </Link>
            </div>
          </div>

          {/* Key Metric Strip */}
          <div className="mt-7 grid grid-cols-2 gap-4 border-t border-white/10 pt-6 sm:grid-cols-3 lg:grid-cols-6">
            <div>
              <p className="eyebrow !text-[9px]">Trades</p>
              <p className="mono mt-1.5 text-lg font-semibold">
                {strategy.trades.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="eyebrow !text-[9px]">Win rate</p>
              <p className="mono mt-1.5 text-lg font-semibold">
                {formatPercent(strategy.winRate)}
              </p>
            </div>
            <div>
              <p className="eyebrow !text-[9px]">Expectancy</p>
              <p className="mono mt-1.5 text-lg font-semibold text-[var(--signal)]">
                {strategy.expectancyR.toFixed(3)}R
              </p>
            </div>
            <div>
              <p className="eyebrow !text-[9px]">Daily Sharpe</p>
              <p className="mono mt-1.5 text-lg font-semibold">
                {strategy.dailySharpe.toFixed(2)}
              </p>
            </div>
            <div>
              <p className="eyebrow !text-[9px]">Max DD (R)</p>
              <p className="mono mt-1.5 text-lg font-semibold text-[var(--danger)]">
                {strategy.riskUnitMaxDdR.toFixed(1)}R
              </p>
            </div>
            <div>
              <p className="eyebrow !text-[9px]">Median hold</p>
              <p className="mono mt-1.5 text-lg font-semibold">
                {strategyDuration(strategy.medianDurationSeconds)}
              </p>
            </div>
          </div>

          {/* 5 Unified Tabs */}
          <div className="mt-6 flex flex-wrap gap-2 border-t border-white/10 pt-5">
            {(
              [
                ["summary", "Summary & Metrics", BarChart3],
                ["trades", "Equity & Trades", Activity],
                ["chart", "OHLC Chart", CandlestickChart],
                ["risk", "Risk & Monte Carlo", ShieldAlert],
                ["prop", "Prop Analysis", Layers3],
              ] as const
            ).map(([key, label, Icon]) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`btn !py-2 !text-xs ${
                  tab === key ? "btn-primary" : "btn-secondary"
                }`}
              >
                <Icon size={14} />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Body */}
        <div className="p-6 sm:p-8">
          {/* TAB 1: SUMMARY & METRICS */}
          {tab === "summary" && (
            <div className="space-y-8">
              <div className="grid gap-8 lg:grid-cols-2">
                <div>
                  <p className="eyebrow">Research thesis</p>
                  <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                    {strategy.thesis}
                  </p>

                  <p className="eyebrow mt-8">Implementation & Export Rules</p>
                  <ol className="mt-3 space-y-3">
                    {strategy.rules.map((r, i) => (
                      <li
                        key={r}
                        className="flex gap-3 rounded-xl border border-white/8 bg-black/20 p-3.5 text-xs leading-5 text-white"
                      >
                        <span className="mono text-[10px] text-[var(--signal)]">
                          0{i + 1}
                        </span>
                        <span>{r}</span>
                      </li>
                    ))}
                  </ol>

                  {profile?.parameters && profile.parameters.length > 0 && (
                    <div className="mt-8">
                      <p className="eyebrow">
                        Current Implementation Parameters ({profile.variant || "Defaults"})
                      </p>
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        {profile.parameters.map((param) => (
                          <div
                            key={param.name}
                            className="rounded-xl border border-white/8 bg-black/25 p-3"
                          >
                            <p className="eyebrow !text-[8px]">{param.name}</p>
                            <p className="mono mt-1 text-xs text-white">
                              {param.value}
                            </p>
                          </div>
                        ))}
                      </div>
                      {profile.parameter_note && (
                        <p className="mt-2 text-[11px] text-[var(--dim)]">
                          {profile.parameter_note}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div>
                  <p className="eyebrow">Normalized vs Raw Export Evidence</p>
                  <div className="mt-3 grid grid-cols-2 gap-2.5">
                    {[
                      ["Normalized Net PnL", formatCompactMoney(strategy.netPnl)],
                      ["Raw Export Net PnL", formatCompactMoney(strategy.rawNetPnl)],
                      ["Normalized Max DD", formatCompactMoney(strategy.maxDrawdown)],
                      ["Raw Export Max DD", formatCompactMoney(strategy.rawMaxDrawdown)],
                      ["Daily Profit Factor", strategy.dailyPf.toFixed(2)],
                      ["Positive Months", formatPercent(strategy.positiveMonths)],
                      ["Risk-Unit Net R", `${strategy.riskUnitNetR.toFixed(1)}R`],
                      ["Risk-Unit Max DD", `${strategy.riskUnitMaxDdR.toFixed(1)}R`],
                      ["Worst Normalized Day", formatCompactMoney(strategy.worstDay)],
                      [
                        "1R Risk Proxy",
                        strategy.platform === "MT5"
                          ? `$${strategy.meanLossRiskProxy.toFixed(2)} / lot`
                          : `$${strategy.meanLossRiskProxy.toFixed(2)} / contract`,
                      ],
                    ].map(([label, val]) => (
                      <div
                        key={label}
                        className="rounded-xl border border-white/8 bg-black/25 p-3.5"
                      >
                        <p className="eyebrow !text-[8px]">{label}</p>
                        <p className="mono mt-1.5 text-sm font-medium text-white">
                          {val}
                        </p>
                      </div>
                    ))}
                  </div>

                  <p className="mono mt-3 text-[10px] text-[var(--dim)]">
                    {strategy.platform === "NT8"
                      ? "NT8 basis: 1 exported contract equivalent · equity starts at $0"
                      : "MT5 basis: $100 fixed risk proxy per trade on per-lot cashflow · equity starts at $0"}
                  </p>

                  <div className="mt-6 space-y-2.5">
                    <p className="eyebrow">Methodology Caveats</p>
                    {strategy.caveats.map((c) => (
                      <div key={c} className="warning-note">
                        {c}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: EQUITY & TRADES */}
          {tab === "trades" && (
            <div className="space-y-6">
              <EquityCurveChart
                points={initialDaily}
                title={`${strategy.name} · Normalized Trade-Close Equity`}
                subtitle={`${strategy.firstTrade} to ${strategy.lastTrade} · ${strategy.trades.toLocaleString()} completed trades`}
                height={340}
              />

              <div className="panel-flat overflow-hidden">
                <div className="flex flex-col justify-between gap-3 border-b border-white/10 p-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="eyebrow">Verified Completed Trade Ledger</p>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      {totalTrades.toLocaleString()} matching trades · Click Chart on any trade to inspect genuine 5m/1h OHLC bars around execution
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <select
                      value={sideFilter}
                      onChange={(e) => {
                        const v = e.target.value;
                        setSideFilter(v);
                        loadTrades(1, v, outcomeFilter);
                      }}
                      className="field !w-auto !py-1.5"
                      aria-label="Filter trade side"
                    >
                      <option value="ALL">All sides</option>
                      <option value={strategy.platform === "NT8" ? "LONG" : "BUY"}>
                        Long / Buy
                      </option>
                      <option value={strategy.platform === "NT8" ? "SHORT" : "SELL"}>
                        Short / Sell
                      </option>
                    </select>
                    <select
                      value={outcomeFilter}
                      onChange={(e) => {
                        const v = e.target.value;
                        setOutcomeFilter(v);
                        loadTrades(1, sideFilter, v);
                      }}
                      className="field !w-auto !py-1.5"
                      aria-label="Filter trade outcome"
                    >
                      <option value="ALL">All outcomes</option>
                      <option value="WIN">Winners</option>
                      <option value="LOSS">Losers</option>
                    </select>
                  </div>
                </div>

                <div className="relative overflow-x-auto">
                  {loadingTrades && (
                    <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/50">
                      <Loader2 className="animate-spin text-[var(--signal)]" size={20} />
                    </div>
                  )}
                  <table className="data-table min-w-[820px]">
                    <thead>
                      <tr>
                        <th>Entry</th>
                        <th>Exit</th>
                        <th>Side</th>
                        <th>Qty</th>
                        <th>Live PnL</th>
                        <th>R-Multiple</th>
                        <th>Hold</th>
                        <th>OHLC</th>
                      </tr>
                    </thead>
                    <tbody>
                      {trades.map((t) => (
                        <tr key={t.id}>
                          <td className="mono text-[11px] text-[var(--muted)]">
                            {t.entryTimestamp}
                          </td>
                          <td className="mono text-[11px] text-white">
                            {t.exitTimestamp}
                          </td>
                          <td>
                            <span
                              className={`tag ${
                                t.side.toLowerCase().includes("long") ||
                                t.side.toLowerCase() === "buy"
                                  ? "tag-cyan"
                                  : "tag-warn"
                              }`}
                            >
                              {t.side}
                            </span>
                          </td>
                          <td className="mono">{t.quantity}</td>
                          <td
                            className={`mono font-medium ${
                              t.livePnl >= 0
                                ? "text-[var(--signal)]"
                                : "text-[var(--danger)]"
                            }`}
                          >
                            {t.livePnl >= 0 ? "+" : "-"}$
                            {Math.abs(t.livePnl).toFixed(2)}
                          </td>
                          <td
                            className={`mono ${
                              t.rMultiple >= 0
                                ? "text-[var(--signal)]"
                                : "text-[var(--danger)]"
                            }`}
                          >
                            {t.rMultiple >= 0 ? "+" : ""}
                            {t.rMultiple.toFixed(2)}R
                          </td>
                          <td className="mono text-[var(--dim)]">
                            {strategyDuration(t.durationSeconds)}
                          </td>
                          <td>
                            <button
                              onClick={() => {
                                setFocusDate(t.exitDate || t.exitTimestamp.slice(0, 10));
                                setTab("chart");
                              }}
                              className="btn btn-secondary !px-2.5 !py-1 !text-[10px]"
                            >
                              <CandlestickChart size={12} />
                              Chart
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex items-center justify-between border-t border-white/10 px-4 py-3 text-xs">
                  <span className="mono text-[var(--dim)]">
                    Page {page} of {totalPages}
                  </span>
                  <div className="flex gap-2">
                    <button
                      disabled={page <= 1 || loadingTrades}
                      onClick={() => loadTrades(page - 1, sideFilter, outcomeFilter)}
                      className="btn btn-secondary !py-1.5 !text-xs"
                    >
                      Previous
                    </button>
                    <button
                      disabled={page >= totalPages || loadingTrades}
                      onClick={() => loadTrades(page + 1, sideFilter, outcomeFilter)}
                      className="btn btn-secondary !py-1.5 !text-xs"
                    >
                      Next
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: OHLC CHART (CHART-01) */}
          {tab === "chart" && (
            <div className="space-y-4">
              <CandlestickTradeChart
                symbol={strategy.candleSymbol}
                strategyId={strategy.id}
                initialFocusDate={focusDate}
                height={440}
              />
              {strategy.name === "Gold ORB (RBE)" && strategy.platform === "MT5" && (
                <div className="warning-note">
                  MT5 RBE Deals exports lack position IDs; entry/exit leg pairing uses exact-volume matching with FIFO fallback, so marker timestamps retain pairing uncertainty.
                </div>
              )}
            </div>
          )}

          {/* TAB 4: RISK & MONTE CARLO */}
          {tab === "risk" && (
            <div className="space-y-6">
              <div className="panel-flat flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center">
                <div>
                  <p className="eyebrow">5-Day Block-Bootstrap Stress Test</p>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    Resamples complete Monday-Friday trading weeks from recorded normalized R returns over 50 weeks (~250 trading days).
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <label className="flex items-center gap-2 text-xs text-[var(--muted)]">
                    <span>Ruin barrier (R)</span>
                    <input
                      type="number"
                      min={5}
                      max={60}
                      value={mcBarrier}
                      onChange={(e) => setMcBarrier(Number(e.target.value) || 15)}
                      className="field !w-20 !py-1.5"
                    />
                  </label>
                  <label className="flex items-center gap-2 text-xs text-[var(--muted)]">
                    <span>Seed</span>
                    <input
                      type="number"
                      value={mcSeed}
                      onChange={(e) => setMcSeed(Number(e.target.value) || 1)}
                      className="field !w-28 !py-1.5"
                    />
                  </label>
                  <button
                    onClick={() => rerunMonteCarlo(mcSeed, mcBarrier)}
                    disabled={loadingMc}
                    className="btn btn-primary"
                  >
                    <RefreshCw size={13} className={loadingMc ? "animate-spin" : ""} />
                    Resample ({mc.paths} paths)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {[
                  ["Median 250d Return", `${mc.medianFinalR.toFixed(1)}R`],
                  ["10th Percentile", `${mc.p10FinalR.toFixed(1)}R`],
                  ["90th Percentile", `${mc.p90FinalR.toFixed(1)}R`],
                  ["95th Pct Max DD", `${mc.p95MaxDdR.toFixed(1)}R`],
                  [`Barrier Breach (>=${mc.ruinBarrierR}R)`, formatPercent(mc.ruinProbability)],
                ].map(([label, val]) => (
                  <div key={label} className="panel-flat p-4">
                    <p className="eyebrow !text-[8px]">{label}</p>
                    <p className="mono mt-2 text-lg font-semibold text-white">
                      {val}
                    </p>
                  </div>
                ))}
              </div>

              <MonteCarloFanChart
                fan={mc.fan}
                samplePaths={mc.samplePaths}
                ddHistogram={mc.ddHistogram}
                ruinBarrierR={mc.ruinBarrierR}
              />

              {/* Drawdown Episodes Table */}
              <div className="panel-flat overflow-hidden">
                <div className="border-b border-white/10 px-5 py-4">
                  <p className="eyebrow">Recorded Peak-to-Trough Drawdown Episodes</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Rank</th>
                        <th>Peak Date</th>
                        <th>Trough Date</th>
                        <th>Recovery Date</th>
                        <th>Depth (USD)</th>
                        <th>Depth (R)</th>
                        <th>Duration</th>
                      </tr>
                    </thead>
                    <tbody>
                      {initialEpisodes.map((ep) => (
                        <tr key={`${ep.rank}-${ep.peakDate}`}>
                          <td className="mono">#{ep.rank}</td>
                          <td className="mono">{ep.peakDate}</td>
                          <td className="mono text-[var(--danger)]">{ep.troughDate}</td>
                          <td className="mono">
                            {ep.recoveryDate ?? (
                              <span className="tag tag-warn">Unrecovered</span>
                            )}
                          </td>
                          <td className="mono text-[var(--danger)]">
                            -{formatCompactMoney(ep.depthUsd)}
                          </td>
                          <td className="mono">-{ep.depthR.toFixed(1)}R</td>
                          <td className="mono text-[var(--muted)]">
                            {ep.durationDays}d
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: PROP ANALYSIS */}
          {tab === "prop" && (
            <div className="space-y-4">
              <p className="text-xs leading-6 text-[var(--muted)]">
                Compatibility screen across the four Portfolio-Research prop-firm simulations. Minimum size reflects 0.01 lot on MT5 or 1 micro contract (0.1x full contract proxy) on NT8.
              </p>

              <div className="grid gap-4 md:grid-cols-2">
                {propFirms.map((firm) => {
                  const platformMatch = firm.platform === strategy.platform;
                  const inDeployed = firm.sleeveIds.includes(strategy.id);
                  const minUnitRisk =
                    strategy.platform === "MT5"
                      ? strategy.meanLossRiskProxy / 100
                      : strategy.meanLossRiskProxy * 0.1;
                  const microscalpBlocked =
                    firm.id === "tradeify" && strategy.name === "NQ Precision Bot";

                  return (
                    <div key={firm.id} className="panel-flat p-5">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="eyebrow">{firm.firm}</p>
                          <h3 className="mt-1 text-base font-semibold text-white">
                            {firm.account}
                          </h3>
                        </div>
                        <span
                          className={`tag ${
                            !platformMatch
                              ? ""
                              : microscalpBlocked
                              ? "tag-danger"
                              : inDeployed
                              ? "tag-signal"
                              : "tag-cyan"
                          }`}
                        >
                          {!platformMatch
                            ? `Requires ${firm.platform}`
                            : microscalpBlocked
                            ? "Blocked (Microscalp)"
                            : inDeployed
                            ? "In Recommended Book"
                            : "Eligible"}
                        </span>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-white/8 bg-black/25 p-3.5 text-xs">
                        <div>
                          <p className="eyebrow !text-[8px]">Min Unit 1R</p>
                          <p className="mono mt-1 text-sm text-white">
                            ${minUnitRisk.toFixed(2)} (
                            {strategy.platform === "MT5" ? "0.01 lot" : "1 micro"})
                          </p>
                        </div>
                        <div>
                          <p className="eyebrow !text-[8px]">Status</p>
                          <p className="mono mt-1 text-sm text-[var(--muted)]">
                            {firm.status}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between text-xs">
                        <span className="text-[var(--dim)]">{firm.riskModel}</span>
                        <Link
                          href={`/portfolio?tab=firms&firm=${firm.id}`}
                          className="mono text-[10px] uppercase tracking-wider text-[var(--signal)] hover:underline"
                        >
                          Firm rules →
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
