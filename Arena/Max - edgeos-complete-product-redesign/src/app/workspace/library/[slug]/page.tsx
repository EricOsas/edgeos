import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Database, FileSpreadsheet, Scale } from "lucide-react";
import { getStrategy, listTrades, summariseTrades } from "@/lib/queries";
import { getPrefs } from "@/lib/server-prefs";
import { yearsAvailable } from "@/lib/candles";
import { count, money, percent, ratio, sourceDate, utcStamp } from "@/lib/format";
import { EquityChart } from "@/components/charts/equity-chart";
import { CandleChart, type Marker } from "@/components/charts/candle-chart";
import { ImplementationPicker } from "@/components/workspace/implementation-picker";
import { EmptyState, EvidenceTag, MetricTip, SectionHeading, Stat } from "@/components/ui/kit";

export const dynamic = "force-dynamic";

type Params = { slug: string };
type Search = { impl?: string; side?: string; page?: string };

const PAGE_SIZE = 50;

export default async function StrategyPage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<Search>;
}) {
  const [route, search] = await Promise.all([params, searchParams]);
  const strategy = await getStrategy(route.slug);
  if (!strategy) notFound();

  const prefs = await getPrefs();
  const impls = strategy.implementations;
  const selected =
    impls.find((i) => i.key === search.impl) ??
    impls.find((i) => i.tradesAvailable) ??
    impls[0];

  const page = Math.max(1, Number(search.page ?? 1) || 1);
  const side = search.side === "WIN" || search.side === "LOSS" || search.side === "LONG" || search.side === "SHORT"
    ? search.side
    : "all";

  const { rows: trades, total } = await listTrades({
    implementationId: selected.id,
    side: side === "all" ? undefined : side,
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE,
  });

  const summary = summariseTrades(
    trades.map((t) => ({ netPnl: t.netPnl, side: t.side })),
  );

  const quality = selected.quality as Record<string, unknown>;
  const report = selected.reportSettings as Record<string, unknown>;
  const recon = selected.reconciliation as Record<string, unknown> | null;
  const provenance = selected.provenance as Record<string, unknown>;

  const candleYears = yearsAvailable(selected.candleSymbol);
  const markerYears = candleYears.map(Number);
  const markers: Marker[] = selected.tradesAvailable
    ? trades.flatMap((t) => {
        const entryYear = Number(String(t.entryTs).slice(0, 4));
        if (markerYears.length && !markerYears.includes(entryYear)) return [];
        const toMs = (v: string) => Date.parse(String(v).replace(" ", "T") + "Z");
        return [
          { t: toMs(t.entryTs), kind: "entry" as const, side: t.side },
          { t: toMs(t.exitTs), kind: "exit" as const, side: t.side, pnl: t.netPnl },
        ];
      })
    : [];

  const implOptions = impls.map((i) => ({
    key: i.key,
    label: `${i.platform}${i.variantLabel ? ` · ${i.variantLabel}` : ""} · ${i.instrument} · ${i.firstDate ?? "?"}–${i.lastDate ?? "?"}`,
  }));

  const qp = (next: Record<string, string | number | undefined>) => {
    const sp = new URLSearchParams();
    sp.set("impl", selected.key);
    const merged: Search = { ...search, ...next };
    for (const [k, v] of Object.entries(merged)) {
      if (v === undefined || v === "" || v === "all") continue;
      sp.set(k, String(v));
    }
    return `/workspace/library/${strategy.slug}?${sp.toString()}`;
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="mx-auto max-w-[1500px] space-y-6">
      <Link href="/workspace/library" className="inline-flex items-center gap-1.5 text-[13px] text-muted transition-colors hover:text-ink">
        <ArrowLeft size={14} /> Strategy library
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-5 border-b border-line pb-5">
        <div className="min-w-0 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-[1.75rem] font-semibold leading-tight tracking-tight">{strategy.name}</h1>
            {strategy.classification ? <span className="tag tag-accent">{strategy.classification}</span> : null}
          </div>
          {strategy.thesis ? (
            <p className="mt-3 font-serif text-[15.5px] leading-relaxed text-muted">{strategy.thesis}</p>
          ) : null}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {strategy.instruments.map((i) => (
              <span key={i} className="tag">
                {i}
              </span>
            ))}
            {impls.map((i) => (
              <span key={i.key} className="tag">
                {i.platform}
              </span>
            ))}
            <EvidenceTag kind="export" />
          </div>
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <span className="label">Implementation</span>
          <ImplementationPicker options={implOptions} selected={selected.key} />
          <span className="font-mono text-[11px] text-faint">
            {count(selected.eventTrades)} deal events · {count(selected.closedTrades)} closed trades
          </span>
        </div>
      </header>

      {!selected.tradesAvailable ? (
        <div className="rounded-lg border border-warn/40 bg-surface-2 px-4 py-3 text-[13px] leading-relaxed text-muted">
          <strong className="font-medium text-ink">No trade-level rows for this implementation.</strong>{" "}
          The export parsed <span className="font-mono">{selected.sourceFile ?? "its source file"}</span>{" "}
          into deal events, so the headline figures below are real, but individual entries and exits
          were not produced. Entry and exit markers stay empty rather than being guessed from the
          totals.
        </div>
      ) : null}

      <section className="panel grid grid-cols-2 gap-x-6 gap-y-5 px-4 py-4 sm:grid-cols-3 lg:grid-cols-6 sm:px-5">
        <Stat label="Net P&L" value={money(selected.totalNetPnlUsd, prefs.numbers)} metricKey="totalNetPnl" hint={selected.evidenceType.replace("_", " ")} />
        <Stat label="Max drawdown" value={money(selected.maxDrawdownUsd, prefs.numbers)} metricKey="maxDrawdown" tone="neg" />
        <Stat label="Profit factor" value={ratio(selected.dailyProfitFactor)} metricKey="dailyProfitFactor" hint="daily aggregate" />
        <Stat label="Sharpe" value={ratio(selected.dailySharpe252)} metricKey="dailySharpe252" hint="daily ×252" />
        <Stat
          label="Return ÷ drawdown"
          value={ratio(selected.netProfitToMaxDrawdown)}
          metricKey="netProfitToMaxDrawdown"
        />
        <Stat
          label="Positive days"
          value={percent(selected.positiveDaysShare)}
          metricKey="positiveDaysShare"
          hint={`${count(selected.activeDays)} active days`}
        />
        <Stat label="Period" value={`${sourceDate(selected.firstDate)}`} hint={`to ${sourceDate(selected.lastDate)}`} />
        <Stat label="Best day" value={money(selected.bestDayUsd, prefs.numbers)} metricKey="bestDay" tone="pos" />
        <Stat label="Worst day" value={money(selected.worstDayUsd, prefs.numbers)} metricKey="worstDay" tone="neg" />
        <Stat label="Daily σ" value={money(selected.dailyPnlStdUsd, prefs.numbers)} metricKey="dailyPnlStd" />
        <Stat label="Closed trades" value={count(selected.closedTrades)} metricKey="closedTrades" />
        <Stat
          label="Positive months"
          value={percent(selected.positiveActiveMonthShare)}
          metricKey="positiveActiveMonthShare"
        />
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section className="panel px-4 py-4 sm:px-5">
          <SectionHeading
            title="Equity and drawdown"
            description="Recorded daily equity for this implementation, straight from the export."
          />
          <div className="mt-4">
            {selected.curve.length > 1 ? (
              <EquityChart points={selected.curve} height={280} />
            ) : (
              <EmptyState title="No curve recorded" body="This export did not include a daily equity series." compact />
            )}
          </div>
        </section>

        <section className="panel px-4 py-4 sm:px-5">
          <SectionHeading
            title="Rules as recorded"
            description="From the strategy profile attached to this implementation."
          />
          <div className="mt-3">
            {selected.profile ? (
              <>
                <p className="text-[13.5px] leading-relaxed text-muted">{selected.profile.summary}</p>
                <ol className="mt-3 space-y-2">
                  {(selected.profile.rules ?? []).map((rule, i) => (
                    <li key={i} className="flex gap-2.5 text-[13.5px] leading-relaxed">
                      <span className="mt-0.5 font-mono text-[11px] text-faint">{String(i + 1).padStart(2, "0")}</span>
                      <span>{rule}</span>
                    </li>
                  ))}
                </ol>
                <div className="mt-4 border-t border-line pt-3">
                  <div className="label mb-2">Parameters ({(selected.profile.parameters ?? []).length})</div>
                  <dl className="grid gap-x-4 gap-y-1.5 text-[13px] sm:grid-cols-2">
                    {(selected.profile.parameters ?? []).map((p) => (
                      <div key={p.name} className="flex justify-between gap-3 border-b border-dotted border-line pb-1">
                        <dt className="text-muted">{p.name}</dt>
                        <dd className="font-mono tabular-nums">{p.value}</dd>
                      </div>
                    ))}
                  </dl>
                  {selected.profile.parameterNote ? (
                    <p className="mt-3 rounded-md border border-warn/40 bg-surface-2 px-3 py-2 text-[12.5px] leading-relaxed text-muted">
                      <Scale size={13} className="mr-1.5 inline align-[-2px] text-warn" />
                      {selected.profile.parameterNote}
                    </p>
                  ) : null}
                  {selected.profile.sourceNote ? (
                    <p className="mt-2 text-[12.5px] leading-relaxed text-faint">{selected.profile.sourceNote}</p>
                  ) : null}
                </div>
              </>
            ) : (
              <EmptyState title="No profile recorded" body="This implementation has no attached rules or parameter block in the export." compact />
            )}
          </div>
        </section>
      </div>

      <section className="panel px-4 py-4 sm:px-5">
        <SectionHeading
          title="Price context and recorded trades"
          description={
            selected.candleSymbol
              ? `Candle history for ${selected.candleSymbol}. Futures and CFD feeds stay separate: this instrument is matched to its own data source.`
              : "No candle file is available for this instrument, so no price context is shown."
          }
          actions={
            selected.candleSymbol ? (
              <span className="tag">{selected.candleSymbol} · {candleYears.join(", ") || "no file"}</span>
            ) : (
              <span className="tag tag-warn">no price data</span>
            )
          }
        />
        <div className="mt-4">
          {selected.candleSymbol && candleYears.length > 0 ? (
            <CandleChart symbol={selected.candleSymbol} markers={markers} height={320} />
          ) : (
            <EmptyState
              title="Price history not loaded for this instrument"
              body={
                <>
                  The workspace holds candle files for a subset of instruments. Without one, the
                  chart would have to invent prices to place trades on, so it stays empty. The
                  equity curve and the trade table above are unaffected.
                </>
              }
              compact
            />
          )}
        </div>
      </section>

      <section className="panel overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
          <SectionHeading
            title="Completed trades"
            description={
              selected.tradesAvailable
                ? `${count(total)} rows match the current filter. Sorted by entry time, newest first.`
                : "Trade rows are not available for this implementation."
            }
          />
          <div className="flex flex-wrap items-center gap-1.5">
            {(["all", "LONG", "SHORT", "WIN", "LOSS"] as const).map((s) => (
              <Link
                key={s}
                href={qp({ side: s === "all" ? undefined : s, page: 1 })}
                className={`tag transition-colors ${side === s ? "tag-accent" : "hover:border-line-strong hover:text-ink"}`}
                aria-current={side === s ? "page" : undefined}
              >
                {s === "all" ? "All" : s === "WIN" ? "Winners" : s === "LOSS" ? "Losers" : s}
              </Link>
            ))}
          </div>
        </div>

        {selected.tradesAvailable ? (
          <>
            <div className="grid grid-cols-2 gap-4 border-b border-line bg-surface-2 px-4 py-3 text-[13px] sm:grid-cols-3 lg:grid-cols-6 sm:px-5">
              <div>
                <div className="label">Rows shown</div>
                <div className="mt-0.5 font-mono tabular-nums">{count(summary.n)}</div>
              </div>
              <div>
                <div className="label">Net of shown rows</div>
                <div className={`mt-0.5 font-mono tabular-nums ${summary.net >= 0 ? "text-pos" : "text-neg"}`}>
                  {money(summary.net, prefs.numbers)}
                </div>
              </div>
              <div>
                <div className="label">Win rate</div>
                <div className="mt-0.5 font-mono tabular-nums">{percent(summary.winRate)}</div>
              </div>
              <div>
                <div className="label">Profit factor</div>
                <div className="mt-0.5 font-mono tabular-nums">{ratio(summary.profitFactor)}</div>
              </div>
              <div>
                <div className="label">Average</div>
                <div className="mt-0.5 font-mono tabular-nums">{money(summary.avg, prefs.numbers)}</div>
              </div>
              <div>
                <div className="label">Largest loss</div>
                <div className="mt-0.5 font-mono tabular-nums text-neg">{money(summary.worst, prefs.numbers)}</div>
              </div>
            </div>

            <div className="max-h-[32rem] overflow-auto scrollbar-thin">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Entry (source clock)</th>
                    <th>Exit (source clock)</th>
                    <th>Instrument</th>
                    <th>Side</th>
                    <th className="text-right">Qty</th>
                    <th className="text-right">Net P&L</th>
                    <th className="text-right">Duration</th>
                  </tr>
                </thead>
                <tbody>
                  {trades.map((t) => {
                    const mins = Math.round(
                      (Date.parse(String(t.exitTs).replace(" ", "T")) -
                        Date.parse(String(t.entryTs).replace(" ", "T"))) /
                        60000,
                    );
                    return (
                      <tr key={t.id}>
                        <td className="font-mono text-[12px]">{String(t.entryTs).slice(0, 16)}</td>
                        <td className="font-mono text-[12px] text-muted">{String(t.exitTs).slice(0, 16)}</td>
                        <td className="font-mono text-[12px]">{t.instrument ?? "—"}</td>
                        <td>
                          <span className={`tag ${t.side === "LONG" ? "tag-accent" : ""}`}>{t.side}</span>
                        </td>
                        <td className="num">{t.quantity ?? "—"}</td>
                        <td className={`num ${t.netPnl >= 0 ? "text-pos" : "text-neg"}`}>
                          {money(t.netPnl, prefs.numbers)}
                        </td>
                        <td className="num text-faint">{mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins}m`}</td>
                      </tr>
                    );
                  })}
                  {trades.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-sm text-faint">
                        No rows match this filter.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between border-t border-line px-4 py-2.5 text-[13px] sm:px-5">
              <span className="text-faint">
                Page {page} of {totalPages} · {count(total)} rows total
              </span>
              <div className="flex gap-2">
                <Link
                  href={qp({ page: Math.max(1, page - 1) })}
                  className={`btn btn-sm ${page <= 1 ? "pointer-events-none opacity-40" : ""}`}
                  aria-disabled={page <= 1}
                >
                  Previous
                </Link>
                <Link
                  href={qp({ page: Math.min(totalPages, page + 1) })}
                  className={`btn btn-sm ${page >= totalPages ? "pointer-events-none opacity-40" : ""}`}
                  aria-disabled={page >= totalPages}
                >
                  Next
                </Link>
              </div>
            </div>
          </>
        ) : (
          <div className="p-4">
            <EmptyState
              title="Trade rows unavailable"
              body={
                <>
                  This implementation was parsed from{" "}
                  <span className="font-mono">{selected.sourceFile ?? "an unnamed source"}</span>{" "}
                  {(quality?.parser as string) ? (
                    <>
                      using <span className="font-mono">{quality.parser as string}</span>.{" "}
                    </>
                  ) : null}
                  Deal-level totals were produced; individual entries and exits were not. Reconstruct
                  them from the totals would put numbers on the chart that no export ever recorded.
                </>
              }
            />
          </div>
        )}
      </section>

      <section className="panel px-4 py-4 sm:px-5">
        <SectionHeading
          title="Provenance"
          description="Where this result came from, how it was parsed, and what has not been verified."
          actions={<EvidenceTag kind="export" />}
        />
        <div className="mt-4 grid gap-x-8 gap-y-3 text-[13px] md:grid-cols-2">
          <ProvenanceRow icon={<FileSpreadsheet size={14} />} label="Source file" value={selected.sourceFile ?? "—"} />
          <ProvenanceRow icon={<Database size={14} />} label="Parser" value={(quality?.parser as string) ?? "—"} />
          <ProvenanceRow label="Sheet" value={(quality?.sheet as string) ?? "—"} />
          <ProvenanceRow label="Export generated" value={utcStamp(selected.generatedUtc, prefs.clock)} />
          <ProvenanceRow label="Timezone handling" value={selected.timezone ?? "—"} />
          <ProvenanceRow label="Profit semantics" value={selected.profitSemantics ?? "—"} />
          <ProvenanceRow label="Instruments in file" value={(quality?.instruments as string[] | undefined)?.join(", ") ?? "—"} />
          <ProvenanceRow label="Balance reconciliation" value={recon ? summariseRecon(recon) : "not recorded"} />
          <ProvenanceRow label="Market data source" value={(provenance.data_source_note as string) ?? "—"} />
          <ProvenanceRow label="Venue" value={(provenance.venue as string) ?? "—"} />
          <ProvenanceRow label="Report period" value={(report.report_period as string) ?? "—"} />
          <ProvenanceRow label="Initial deposit" value={report.initial_deposit ? money(Number(report.initial_deposit), "full") : "—"} />
          <ProvenanceRow
            label="Reported net profit"
            value={report.reported_total_net_profit ? money(Number(report.reported_total_net_profit), "full") : "—"}
          />
          <ProvenanceRow
            label="Reported profit factor"
            value={report.reported_profit_factor ? ratio(Number(report.reported_profit_factor)) : "—"}
          />
          <ProvenanceRow label="Evidence type" value={selected.evidenceType.replace("_", " ")} />
          <ProvenanceRow label="Chart PNG in repo" value={selected.chartPng ?? "—"} />
        </div>
        <p className="mt-4 border-t border-line pt-3 text-[12.5px] leading-relaxed text-faint">
          Nothing on this page is a live trading figure. Account snapshots, demo activity and
          historical exports are shown with different labels everywhere they appear, and they are
          never combined into a single number.
        </p>
      </section>
    </div>
  );
}

function ProvenanceRow({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-dotted border-line py-1.5">
      <dt className="flex shrink-0 items-center gap-1.5 text-muted">
        {icon}
        {label}
      </dt>
      <dd className="text-right font-mono text-[12px] leading-relaxed text-ink" title={value}>
        {value}
      </dd>
    </div>
  );
}

function summariseRecon(recon: Record<string, unknown>): string {
  const diff = recon.difference;
  const matches = recon.matches_within_5c;
  if (typeof diff === "number") {
    return matches ? `matches within 5¢ (difference ${diff})` : `difference ${diff} not reconciled`;
  }
  return JSON.stringify(recon).slice(0, 120);
}
