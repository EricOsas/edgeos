import Link from "next/link";
import { AlertTriangle, ArrowUpRight, CircleCheck, Info } from "lucide-react";
import { listStrategies, listAccounts, listResearchCases, observedStrategyMentions } from "@/lib/queries";
import { getPrefs } from "@/lib/server-prefs";
import { count, money, relativeTime, sourceDateTime } from "@/lib/format";
import { EquityChart } from "@/components/charts/equity-chart";
import { ImplementationPicker } from "@/components/workspace/implementation-picker";
import { ResultsTable, type ResultRow } from "@/components/workspace/results-table";
import { SectionHeading, Stat, EvidenceTag, EmptyState } from "@/components/ui/kit";

export const dynamic = "force-dynamic";
export const metadata = { title: "Overview" };

type Attention = { level: "warn" | "info"; title: string; body: string; href?: string; cta?: string };

export default async function OverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ impl?: string }>;
}) {
  const params = await searchParams;
  const [strategies, accountRows, cases, prefs] = await Promise.all([
    listStrategies(),
    listAccounts(),
    listResearchCases(),
    getPrefs(),
  ]);

  const implementations = strategies.flatMap((s) =>
    s.implementations.map((i) => ({ ...i, strategyName: s.name, slug: s.slug })),
  );

  const selected =
    implementations.find((i) => i.key === params.impl) ??
    implementations.find((i) => i.curve.length > 1) ??
    implementations[0];

  const tradeRecords = implementations.reduce((a, i) => a + (i.closedTrades ?? 0), 0);
  const withRows = implementations.filter((i) => i.tradesAvailable).length;
  const generated = implementations.find((i) => i.generatedUtc)?.generatedUtc ?? null;

  // Equity by currency: accounts are never summed across different currencies.
  const equityByCurrency = new Map<string, number>();
  for (const a of accountRows) {
    if (a.equity === null) continue;
    const cur = a.currency ?? "unknown";
    equityByCurrency.set(cur, (equityByCurrency.get(cur) ?? 0) + a.equity);
  }

  const now = Date.now();
  const attention: Attention[] = [];
  for (const a of accountRows) {
    if (a.possibleGap) {
      attention.push({
        level: "warn",
        title: `Account ${a.id} may have a history gap`,
        body: `The sync job flagged the returned history as possibly discontinuous. Coverage: ${a.historyCoverage ?? "unrecorded"}.`,
        href: "/workspace/accounts",
        cta: "Open accounts",
      });
    }
    if (a.brokerTzStatus && a.brokerTzStatus !== "resolved") {
      attention.push({
        level: "warn",
        title: `Broker timezone unresolved on account ${a.id}`,
        body: "Session boundaries and daily limits cannot be placed on a clock until the provider reports a zone.",
        href: "/workspace/accounts",
        cta: "Open accounts",
      });
    }
    const synced = a.lastSuccessfulSyncUtc ? Date.parse(a.lastSuccessfulSyncUtc) : NaN;
    if (!Number.isNaN(synced)) {
      const days = Math.floor((now - synced) / 86_400_000);
      if (days >= 2) {
        attention.push({
          level: "info",
          title: `Account ${a.id} snapshot is ${days} days old`,
          body: `Last successful sync ${relativeTime(a.lastSuccessfulSyncUtc, prefs.clock)}. Balances below are as old as that snapshot.`,
          href: "/workspace/accounts",
          cta: "Check sync detail",
        });
      }
    }
  }

  const missingRows = implementations.filter((i) => !i.tradesAvailable);
  if (missingRows.length > 0) {
    attention.push({
      level: "info",
      title: `${missingRows.length} implementations have no trade-level rows`,
      body: "Their headline figures come from the deals table, but individual entries and exits were not produced. Chart markers stay empty for them.",
      href: "/workspace/library",
      cta: "See coverage",
    });
  }
  const openCases = cases.filter((c) => c.status === "open");
  if (openCases.length > 0) {
    attention.push({
      level: "info",
      title: `${openCases.length} research case${openCases.length > 1 ? "s" : ""} still open`,
      body: "An open case has a thesis and falsification criterion but no recorded conclusion.",
      href: "/workspace/research",
      cta: "Open research",
    });
  }

  const activity = accountRows
    .flatMap((a) =>
      (a.recentHistory ?? []).map((raw) => {
        const item = raw as {
          symbol?: string;
          action?: string;
          price?: number;
          profit?: number | null;
          comment?: string;
          timeText?: string;
        };
        return {
          accountId: a.id,
          demo: a.demo,
          symbol: item.symbol ?? "—",
          action: item.action ?? "—",
          price: item.price ?? null,
          profit: item.profit ?? null,
          comment: item.comment ?? "",
          timeText: item.timeText ?? "",
          at: item.timeText ? Date.parse(item.timeText) : 0,
        };
      }),
    )
    .sort((x, y) => y.at - x.at)
    .slice(0, 8);

  const attributed = accountRows.reduce((a, acc) => a + observedStrategyMentions(acc).length, 0);

  const resultRows: ResultRow[] = implementations.map((i) => ({
    key: i.key,
    slug: i.slug,
    strategy: i.strategyName,
    variant: i.variantLabel,
    platform: i.platform,
    instrument: i.instrument,
    kind: i.instrumentKind,
    period: `${i.firstDate ?? "?"} → ${i.lastDate ?? "?"}`,
    net: i.totalNetPnlUsd,
    dd: i.maxDrawdownUsd,
    pf: i.dailyProfitFactor,
    sharpe: i.dailySharpe252,
    trades: i.tradesAvailable ? i.closedTrades : i.eventTrades,
    tradesAvailable: i.tradesAvailable,
  }));

  const pickerOptions = implementations
    .filter((i) => i.curve.length > 1)
    .map((i) => ({ key: i.key, label: `${i.strategyName} · ${i.platform} · ${i.instrument}` }));

  return (
    <div className="mx-auto max-w-[1500px] space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
            What has been happening in the recorded results, what the account snapshots say right
            now, and what is missing before a decision can be made.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-faint">
          <span className="tag">Strategy export {generated ? generated.slice(0, 10) : "—"}</span>
          <span className="tag">{count(withRows)}/{count(implementations.length)} with trade rows</span>
        </div>
      </div>

      {/* KPI strip: one band, no nested cards */}
      <section className="panel grid grid-cols-2 divide-x divide-[var(--line)] overflow-hidden md:grid-cols-3 xl:grid-cols-6">
        <div className="px-4 py-3.5">
          <Stat label="Strategies" value={count(strategies.length)} hint="canonical identities" />
        </div>
        <div className="px-4 py-3.5">
          <Stat
            label="Implementations"
            value={count(implementations.length)}
            hint={`${new Set(implementations.map((i) => i.platform)).size} platforms`}
          />
        </div>
        <div className="px-4 py-3.5">
          <Stat
            label="Trade records"
            value={count(tradeRecords)}
            hint="closed rows in exports"
            metricKey="closedTrades"
          />
        </div>
        <div className="px-4 py-3.5">
          <Stat
            label="Account snapshots"
            value={count(accountRows.length)}
            hint={`${accountRows.filter((a) => a.demo).length} demo`}
            metricKey="equity"
          />
        </div>
        {[...equityByCurrency.entries()].slice(0, 2).map(([cur, value]) => (
          <div key={cur} className="px-4 py-3.5">
            <Stat
              label={`Equity ${cur}`}
              value={money(value, prefs.numbers)}
              hint="sum across accounts in this currency"
              metricKey="equity"
            />
          </div>
        ))}
        <div className="px-4 py-3.5">
          <Stat
            label="Open cases"
            value={count(openCases.length)}
            hint={`${cases.length} written in total`}
          />
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section className="panel px-4 py-4 sm:px-5">
          <SectionHeading
            title="Recorded equity"
            description="Cumulative net P&L exactly as the export recorded it, with the drawdown strip underneath."
            actions={
              pickerOptions.length > 1 ? (
                <ImplementationPicker options={pickerOptions} selected={selected?.key ?? ""} />
              ) : null
            }
          />
          <div className="mt-4">
            {selected && selected.curve.length > 1 ? (
              <>
                <EquityChart points={selected.curve} height={300} />
                <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-3 text-[13px] text-muted">
                  <span>
                    <span className="label mr-1.5">Net</span>
                    <span className="font-mono tabular-nums">{money(selected.totalNetPnlUsd, prefs.numbers)}</span>
                  </span>
                  <span>
                    <span className="label mr-1.5">Max DD</span>
                    <span className="font-mono tabular-nums text-neg">{money(selected.maxDrawdownUsd, prefs.numbers)}</span>
                  </span>
                  <span>
                    <span className="label mr-1.5">PF</span>
                    <span className="font-mono tabular-nums">{selected.dailyProfitFactor?.toFixed(2) ?? "—"}</span>
                  </span>
                  <span>
                    <span className="label mr-1.5">Sharpe</span>
                    <span className="font-mono tabular-nums">{selected.dailySharpe252?.toFixed(2) ?? "—"}</span>
                  </span>
                  <Link href={`/workspace/library/${selected.slug}`} className="link ml-auto">
                    Open strategy <ArrowUpRight size={12} className="inline" />
                  </Link>
                </div>
              </>
            ) : (
              <EmptyState
                title="No equity curve in this export"
                body="The selected implementation did not include a daily curve. Its headline figures are still available on the strategy page."
                compact
              />
            )}
          </div>
        </section>

        <section className="panel flex flex-col px-4 py-4 sm:px-5">
          <SectionHeading
            title="Needs attention"
            description="Derived from coverage flags in the data, not from a scoring model."
          />
          <ul className="mt-3 flex-1 space-y-2.5">
            {attention.length === 0 ? (
              <li className="flex items-start gap-2.5 rounded-md border border-line bg-surface-2 px-3 py-3 text-sm text-muted">
                <CircleCheck size={15} className="mt-0.5 shrink-0 text-pos" />
                No coverage or sync flags are set in the current data.
              </li>
            ) : (
              attention.slice(0, 7).map((item, i) => {
                const Icon = item.level === "warn" ? AlertTriangle : Info;
                return (
                  <li
                    key={`${item.title}-${i}`}
                    className="rounded-md border border-line bg-surface-2 px-3 py-2.5"
                  >
                    <div className="flex items-start gap-2.5">
                      <Icon
                        size={15}
                        className={`mt-0.5 shrink-0 ${item.level === "warn" ? "text-warn" : "text-faint"}`}
                      />
                      <div className="min-w-0">
                        <div className="text-[13px] font-medium leading-snug">{item.title}</div>
                        <p className="mt-0.5 text-[12.5px] leading-relaxed text-muted">{item.body}</p>
                        {item.href ? (
                          <Link href={item.href} className="mt-1 inline-block text-[12px] link">
                            {item.cta}
                          </Link>
                        ) : null}
                      </div>
                    </div>
                  </li>
                );
              })
            )}
          </ul>
        </section>
      </div>

      <section className="panel overflow-hidden">
        <div className="border-b border-line px-4 py-3 sm:px-5">
          <SectionHeading
            title="Recent account activity"
            description="The last trades the provider returned for each connected account. These are account records, not strategy backtests."
            actions={<EvidenceTag kind="snapshot" />}
          />
        </div>
        {activity.length === 0 ? (
          <div className="p-4">
            <EmptyState
              title="No recent history returned"
              body="The account snapshots in this workspace did not include a history list."
              compact
            />
          </div>
        ) : (
          <div className="overflow-x-auto scrollbar-thin">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Account</th>
                  <th>Time</th>
                  <th>Symbol</th>
                  <th>Side</th>
                  <th className="text-right">Price</th>
                  <th className="text-right">P&L</th>
                  <th>Comment</th>
                </tr>
              </thead>
              <tbody>
                {activity.map((row, i) => (
                  <tr key={`${row.accountId}-${i}`}>
                    <td className="font-mono text-[12px]">
                      {row.accountId}
                      {row.demo ? <span className="ml-1.5 tag">demo</span> : null}
                    </td>
                    <td className="font-mono text-[12px] text-muted">{row.timeText}</td>
                    <td className="font-mono text-[12px]">{row.symbol}</td>
                    <td className="text-[12.5px] text-muted">{row.action}</td>
                    <td className="num">{row.price ?? "—"}</td>
                    <td className={`num ${row.profit === null ? "text-faint" : row.profit >= 0 ? "text-pos" : "text-neg"}`}>
                      {row.profit === null ? "—" : money(row.profit, prefs.numbers)}
                    </td>
                    <td className="max-w-[22rem] truncate font-mono text-[11.5px] text-faint" title={row.comment}>
                      {row.comment || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="border-t border-line px-4 py-2 text-[11.5px] text-faint">
          {accountRows.length} accounts in the snapshot · strategy attribution comes from order
          comments where the provider supplies them · {attributed} of these entries name a strategy
        </div>
      </section>

      <section className="space-y-3">
        <SectionHeading
          title="Every recorded implementation"
          description="Sort and filter the full set of results. Each row is one implementation of one strategy."
        />
        <ResultsTable rows={resultRows} />
      </section>
    </div>
  );
}
