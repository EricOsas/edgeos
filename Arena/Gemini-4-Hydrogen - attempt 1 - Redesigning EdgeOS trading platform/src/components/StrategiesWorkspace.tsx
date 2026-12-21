"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  GitCompareArrows,
  Plus,
  Search,
  SlidersHorizontal,
  Star,
} from "lucide-react";
import {
  canonicalFamilies,
  formatCompactMoney,
  formatPercent,
  getStrategy,
  strategies,
  strategyDuration,
  type Platform,
  type Strategy,
} from "@/lib/edgeos-data";
import { Modal, PageIntro, Reveal, SourceLink } from "./ui";

const sorters = {
  sharpe: "Daily Sharpe",
  expectancy: "Expectancy R",
  pnl: "Net PnL",
  drawdown: "Lowest max DD",
  trades: "Trade count",
} as const;
type SortKey = keyof typeof sorters;

export function StrategiesWorkspace() {
  const [viewMode, setViewMode] = useState<"canonical" | "streams">("canonical");
  const [query, setQuery] = useState("");
  const [platform, setPlatform] = useState<"All" | Platform>("All");
  const [instrument, setInstrument] = useState("All");
  const [basis, setBasis] = useState<"normalized" | "raw">("normalized");
  const [sort, setSort] = useState<SortKey>("sharpe");
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [watchedOnly, setWatchedOnly] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("edgeos-watchlist") || "[]");
      if (Array.isArray(saved)) setWatchlist(saved);
    } catch {
      // ignore
    }
  }, []);

  const instruments = ["All", ...new Set(strategies.map((s) => s.instrument))];

  const filteredStreams = useMemo(() => {
    const q = query.trim().toLowerCase();
    return strategies
      .filter((s) => {
        const text = `${s.name} ${s.instrument} ${s.family} ${s.summary}`.toLowerCase();
        return (
          (!q || text.includes(q)) &&
          (platform === "All" || s.platform === platform) &&
          (instrument === "All" || s.instrument === instrument) &&
          (!watchedOnly || watchlist.includes(s.id))
        );
      })
      .sort((a, b) => {
        if (sort === "trades") return b.trades - a.trades;
        if (sort === "sharpe") {
          return basis === "raw"
            ? b.rawDailySharpe - a.rawDailySharpe
            : b.dailySharpe - a.dailySharpe;
        }
        if (sort === "expectancy") return b.expectancyR - a.expectancyR;
        if (sort === "pnl") {
          return basis === "raw" ? b.rawNetPnl - a.rawNetPnl : b.netPnl - a.netPnl;
        }
        return basis === "raw"
          ? a.rawMaxDrawdown - b.rawMaxDrawdown
          : a.maxDrawdown - b.maxDrawdown;
      });
  }, [query, platform, instrument, watchedOnly, watchlist, sort, basis]);

  const filteredFamilies = useMemo(() => {
    const q = query.trim().toLowerCase();
    return canonicalFamilies.filter((fam) => {
      const members = fam.streamIds
        .map(getStrategy)
        .filter((s): s is Strategy => !!s);
      const matchesQuery =
        !q ||
        `${fam.name} ${fam.category} ${fam.description} ${members
          .map((m) => `${m.instrument} ${m.name}`)
          .join(" ")}`
          .toLowerCase()
          .includes(q);
      const matchesPlatform =
        platform === "All" || fam.platforms.includes(platform);
      const matchesInstrument =
        instrument === "All" || fam.instruments.includes(instrument);
      const matchesWatch =
        !watchedOnly || fam.streamIds.some((id) => watchlist.includes(id));
      return matchesQuery && matchesPlatform && matchesInstrument && matchesWatch;
    });
  }, [query, platform, instrument, watchedOnly, watchlist]);

  const toggleWatch = (id: string) => {
    setWatchlist((cur) => {
      const next = cur.includes(id)
        ? cur.filter((x) => x !== id)
        : [...cur, id];
      localStorage.setItem("edgeos-watchlist", JSON.stringify(next));
      return next;
    });
  };

  const toggleCompare = (id: string) => {
    setCompareIds((cur) =>
      cur.includes(id)
        ? cur.filter((x) => x !== id)
        : cur.length < 3
        ? [...cur, id]
        : cur
    );
  };

  const comparedStrategies = compareIds
    .map(getStrategy)
    .filter((s): s is Strategy => !!s);

  return (
    <>
      <PageIntro
        eyebrow="Strategy Library · 14 Canonical Identities / 30 Streams"
        title="Find and verify sleeves."
        copy="Inspect each strategy by its canonical identity across MT5 and NinjaTrader 8, or switch to flat export streams to compare normalized risk metrics and open full OHLC trade charts."
      >
        <SourceLink href="https://github.com/EricOsas/Portfolio-Research">
          Portfolio-Research source
        </SourceLink>
      </PageIntro>

      <div className="site-container py-8 md:py-10">
        {/* Filter bar */}
        <Reveal className="panel mb-6 p-4 backdrop-blur-xl lg:sticky lg:top-20 lg:z-30">
          <div className="grid gap-3 lg:grid-cols-[1.5fr_0.7fr_0.8fr_auto_auto]">
            <label className="relative">
              <Search
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--dim)]"
              />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="field !pl-10"
                placeholder="Search strategy, instrument, or rule..."
                aria-label="Search strategies"
              />
            </label>

            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value as "All" | Platform)}
              className="field"
              aria-label="Filter by platform"
            >
              <option value="All">All platforms</option>
              <option value="NT8">NT8 Futures</option>
              <option value="MT5">MT5 CFDs</option>
            </select>

            <select
              value={instrument}
              onChange={(e) => setInstrument(e.target.value)}
              className="field"
              aria-label="Filter by instrument"
            >
              {instruments.map((inst) => (
                <option key={inst} value={inst}>
                  {inst === "All" ? "All instruments" : inst}
                </option>
              ))}
            </select>

            <button
              onClick={() => setWatchedOnly((v) => !v)}
              className={`btn ${watchedOnly ? "btn-primary" : "btn-secondary"}`}
            >
              <Star size={13} fill={watchedOnly ? "currentColor" : "none"} />
              Watchlist ({watchlist.length})
            </button>

            <div className="tab-list">
              <button
                onClick={() => setViewMode("canonical")}
                className={`tab ${viewMode === "canonical" ? "tab-active" : ""}`}
              >
                Identities (14)
              </button>
              <button
                onClick={() => setViewMode("streams")}
                className={`tab ${viewMode === "streams" ? "tab-active" : ""}`}
              >
                All Streams (30)
              </button>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <SlidersHorizontal size={13} className="text-[var(--dim)]" />
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortKey)}
                  className="bg-transparent text-xs text-[var(--muted)] outline-none"
                  aria-label="Sort streams"
                >
                  {Object.entries(sorters).map(([k, label]) => (
                    <option key={k} value={k} className="bg-[#0d1117]">
                      Sort: {label}
                    </option>
                  ))}
                </select>
              </div>
              <span className="mono text-[10px] text-[var(--dim)]">
                {viewMode === "canonical"
                  ? `${filteredFamilies.length} canonical identities`
                  : `${filteredStreams.length} export streams`}
              </span>
              {compareIds.length > 0 && (
                <button
                  onClick={() => setCompareOpen(true)}
                  className="btn btn-secondary !py-1.5 !text-[11px]"
                >
                  <GitCompareArrows size={13} />
                  Compare ({compareIds.length}/3)
                </button>
              )}
            </div>

            <div className="tab-list">
              <button
                onClick={() => setBasis("normalized")}
                className={`tab ${basis === "normalized" ? "tab-active" : ""}`}
              >
                Normalized Basis
              </button>
              <button
                onClick={() => setBasis("raw")}
                className={`tab ${basis === "raw" ? "tab-active" : ""}`}
              >
                Raw Export
              </button>
            </div>
          </div>
        </Reveal>

        {/* Canonical Identities View */}
        {viewMode === "canonical" && (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredFamilies.map((fam) => {
              const members = fam.streamIds
                .map(getStrategy)
                .filter((s): s is Strategy => !!s);
              const lead = members[0];
              if (!lead) return null;

              return (
                <div
                  key={fam.slug}
                  className="panel flex flex-col justify-between p-6 transition-colors hover:border-white/20"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="tag tag-cyan">
                          {fam.platforms.join(" + ")}
                        </span>
                        <span className="tag">{fam.category}</span>
                      </div>
                      <span className="mono text-[10px] text-[var(--dim)]">
                        {fam.session}
                      </span>
                    </div>

                    <h2 className="mt-4 text-xl font-semibold text-white">
                      {fam.name}
                    </h2>
                    <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
                      {fam.description}
                    </p>

                    {fam.note && (
                      <div className="warning-note mt-3 !py-2 !text-[10px]">
                        {fam.note}
                      </div>
                    )}

                    {/* Linked Implementations */}
                    <div className="mt-5 space-y-2">
                      <p className="eyebrow !text-[9px]">
                        Linked Implementations & Presets
                      </p>
                      {members.map((m) => (
                        <div
                          key={m.id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/8 bg-black/25 px-3.5 py-2.5"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span
                                className={`mono text-[10px] font-semibold ${
                                  m.platform === "NT8"
                                    ? "text-[var(--cyan)]"
                                    : "text-[var(--signal)]"
                                }`}
                              >
                                {m.platform}
                              </span>
                              <Link
                                href={`/strategies/${encodeURIComponent(m.id)}`}
                                className="truncate text-xs font-medium text-white hover:text-[var(--signal)]"
                              >
                                {m.name}
                              </Link>
                              <span className="mono text-[10px] text-[var(--dim)]">
                                {m.instrument}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-4">
                            <span className="mono text-[11px] text-[var(--signal)]">
                              {(basis === "raw"
                                ? m.rawDailySharpe
                                : m.dailySharpe
                              ).toFixed(2)}{" "}
                              SR
                            </span>
                            <span className="mono text-[11px] text-[var(--muted)]">
                              {m.expectancyR.toFixed(2)}R
                            </span>
                            <button
                              onClick={() => toggleCompare(m.id)}
                              title="Add to side-by-side comparison"
                              className={`rounded-md p-1 transition-colors ${
                                compareIds.includes(m.id)
                                  ? "bg-emerald-400/20 text-[var(--signal)]"
                                  : "text-[var(--dim)] hover:text-white"
                              }`}
                            >
                              {compareIds.includes(m.id) ? (
                                <Check size={13} />
                              ) : (
                                <GitCompareArrows size={13} />
                              )}
                            </button>
                            <Link
                              href={`/strategies/${encodeURIComponent(m.id)}`}
                              className="mono inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-white hover:text-[var(--signal)]"
                            >
                              Open
                              <ArrowRight size={11} />
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* All Streams View */}
        {viewMode === "streams" && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredStreams.map((s) => {
              const watched = watchlist.includes(s.id);
              const compared = compareIds.includes(s.id);
              const sharpe = basis === "raw" ? s.rawDailySharpe : s.dailySharpe;
              const pnl = basis === "raw" ? s.rawNetPnl : s.netPnl;
              const dd = basis === "raw" ? s.rawMaxDrawdown : s.maxDrawdown;

              return (
                <div
                  key={s.id}
                  className="panel flex flex-col justify-between p-5 transition-colors hover:border-white/20"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`tag ${
                            s.platform === "NT8" ? "tag-cyan" : "tag-signal"
                          }`}
                        >
                          {s.platform}
                        </span>
                        <span className="mono text-[10px] text-[var(--muted)]">
                          {s.instrument}
                        </span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => toggleWatch(s.id)}
                          aria-label="Toggle watchlist"
                          className={`rounded-lg p-1.5 ${
                            watched
                              ? "text-[var(--amber)]"
                              : "text-[var(--dim)] hover:text-white"
                          }`}
                        >
                          <Star
                            size={14}
                            fill={watched ? "currentColor" : "none"}
                          />
                        </button>
                        <button
                          onClick={() => toggleCompare(s.id)}
                          aria-label="Compare strategy"
                          className={`rounded-lg p-1.5 ${
                            compared
                              ? "text-[var(--signal)]"
                              : "text-[var(--dim)] hover:text-white"
                          }`}
                        >
                          {compared ? (
                            <Check size={14} />
                          ) : (
                            <GitCompareArrows size={14} />
                          )}
                        </button>
                      </div>
                    </div>

                    <Link
                      href={`/strategies/${encodeURIComponent(s.id)}`}
                      className="mt-3 block text-lg font-semibold text-white hover:text-[var(--signal)]"
                    >
                      {s.name}
                    </Link>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-[var(--muted)]">
                      {s.summary}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-white/10 pt-4">
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <p className="eyebrow !text-[8px]">Sharpe</p>
                        <p className="mono mt-1 text-sm font-medium text-[var(--signal)]">
                          {sharpe.toFixed(2)}
                        </p>
                      </div>
                      <div>
                        <p className="eyebrow !text-[8px]">Net PnL</p>
                        <p className="mono mt-1 text-sm font-medium text-white">
                          {formatCompactMoney(pnl)}
                        </p>
                      </div>
                      <div>
                        <p className="eyebrow !text-[8px]">Max DD</p>
                        <p className="mono mt-1 text-sm font-medium text-[var(--danger)]">
                          {formatCompactMoney(dd)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <span className="mono text-[10px] text-[var(--dim)]">
                        {s.trades.toLocaleString()} trades ·{" "}
                        {strategyDuration(s.medianDurationSeconds)}
                      </span>
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/portfolio?add=${encodeURIComponent(s.id)}`}
                          className="btn btn-secondary !px-2.5 !py-1.5 !text-[11px]"
                        >
                          <Plus size={12} />
                          Book
                        </Link>
                        <Link
                          href={`/strategies/${encodeURIComponent(s.id)}`}
                          className="btn btn-primary !px-2.5 !py-1.5 !text-[11px]"
                        >
                          Inspect
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Compare Modal */}
      <Modal
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        title="Side-by-Side Strategy Comparison"
        wide
      >
        <div className="p-6">
          {comparedStrategies.length === 0 ? (
            <p className="text-xs text-[var(--muted)]">
              Select up to 3 streams using the compare icon to evaluate metrics side by side.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Metric</th>
                    {comparedStrategies.map((s) => (
                      <th key={s.id}>
                        {s.platform} · {s.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["Instrument", (s: Strategy) => s.instrument],
                    ["Trades", (s: Strategy) => s.trades.toLocaleString()],
                    ["Win rate", (s: Strategy) => formatPercent(s.winRate)],
                    ["Median hold", (s: Strategy) => strategyDuration(s.medianDurationSeconds)],
                    ["Expectancy R", (s: Strategy) => `${s.expectancyR.toFixed(3)}R`],
                    ["Normalized Net PnL", (s: Strategy) => formatCompactMoney(s.netPnl)],
                    ["Normalized Max DD", (s: Strategy) => formatCompactMoney(s.maxDrawdown)],
                    ["Risk-unit Max DD", (s: Strategy) => `${s.riskUnitMaxDdR.toFixed(1)}R`],
                    ["Daily PF", (s: Strategy) => s.dailyPf.toFixed(2)],
                    ["Daily Sharpe", (s: Strategy) => s.dailySharpe.toFixed(2)],
                    ["Positive months", (s: Strategy) => formatPercent(s.positiveMonths)],
                    ["Worst normalized day", (s: Strategy) => formatCompactMoney(s.worstDay)],
                  ].map(([label, fn]) => (
                    <tr key={String(label)}>
                      <td className="text-[var(--muted)]">{String(label)}</td>
                      {comparedStrategies.map((s) => (
                        <td key={s.id} className="mono text-white">
                          {(fn as (x: Strategy) => string)(s)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}
