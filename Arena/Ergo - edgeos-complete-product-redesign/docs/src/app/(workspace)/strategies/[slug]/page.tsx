import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, Database, FileCheck2, GitBranch } from "lucide-react";
import { getCandleWindow, getCatalog, getRelatedImplementations, getSeries, getStrategy, getTrades } from "@/lib/data";
import type { CandleWindow, Strategy, StrategySeries, TradeRow } from "@/lib/data-types";
import { formatMoney } from "@/lib/format";
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, KeyValue } from "@/components/ui";
import { CandleChart } from "@/components/charts";
import { StrategyResults, StrategyTabsLayout, TradesTable } from "@/components/strategy-detail-client";
import { CopyButton } from "@/components/overlays";

export function generateStaticParams() {
  return getCatalog().map((strategy) => ({ slug: strategy.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const strategy = getStrategy(slug);
  return { title: strategy ? `${strategy.platform} · ${strategy.name}` : "Strategy" };
}

export default async function StrategyDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const strategy = getStrategy(slug);
  if (!strategy) notFound();
  const series = getSeries(slug);
  const trades = getTrades(slug);
  const candle = getCandleWindow(slug);
  const related = getRelatedImplementations(strategy);
  const baseName = (name: string) => name.replace(/\s*\((Very high|High|Moderate|Low|Extremely low)\)$/, "");
  const family = getCatalog().filter((candidate) => candidate.slug !== slug && baseName(candidate.name) === baseName(strategy.name));

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Link href="/strategies" className="inline-flex items-center gap-1 hover:text-foreground"><ArrowLeft className="size-3.5" /> Strategy Library</Link>
        <span>/</span><span>{strategy.platform}</span><span>/</span><span className="text-foreground">{strategy.name}</span>
      </div>

      <div className="flex flex-col gap-5 border-b border-border pb-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={strategy.platform === "NT8" ? "info" : "accent"}>{strategy.platform}</Badge>
            <Badge>{strategy.instrument}</Badge>
            <Badge>{strategy.assetClass === "futures" ? "CME futures" : "CFD / FX"}</Badge>
            {strategy.tradeRowsAvailable ? <Badge tone="positive">Trade ledger</Badge> : <Badge tone="warning">Aggregate only</Badge>}
          </div>
          <h1 className="mt-3 text-2xl font-semibold tracking-[-0.03em] md:text-[30px]">{strategy.name}</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
            {strategy.profile?.summary || "A parsed strategy export with historical results and source-quality checks."}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-subtle-foreground">
            <span className="font-mono">{strategy.key}</span>
            <CopyButton value={strategy.key} label="Copy strategy ID" />
            <span>·</span><span>{strategy.firstDate} → {strategy.lastDate}</span>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Link href={`/research?new=1&strategy=${encodeURIComponent(strategy.key)}`}><Button variant="secondary"><BookOpen className="size-4" /> Research this strategy</Button></Link>
          <Link href="/portfolio?new=1"><Button variant="primary">Add to a book <ArrowRight className="size-4" /></Button></Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        <StatBlock label="Net PnL" value={formatMoney(strategy.netPnl, { compact: true, sign: true })} tone={strategy.netPnl >= 0 ? "positive" : "negative"} />
        <StatBlock label="Max drawdown" value={formatMoney(strategy.maxDrawdown, { compact: true })} />
        <StatBlock label="Daily profit factor" value={strategy.profitFactor.toFixed(2)} />
        <StatBlock label="Daily Sharpe" value={strategy.sharpe.toFixed(2)} />
        <StatBlock label="Closed trades" value={strategy.closedTrades.toLocaleString()} />
        <StatBlock label="Return / max DD" value={`${strategy.returnToDrawdown.toFixed(1)}×`} />
      </div>

      {strategy.compounding ? (
        <div className="rounded-xl border border-warning/30 bg-[var(--warning-soft)] px-4 py-3 text-xs leading-5 text-warning">
          This export sizes from account balance. Its cash curve is a compounding tester run, so use the normalized R view before comparing it with fixed-size strategies.
        </div>
      ) : null}

      <StrategyTabsLayout
        tradeCount={trades.length}
        results={<StrategyResults strategy={strategy} series={series} />}
        trades={<TradesTable trades={trades} strategy={strategy} />}
        chart={<PricePanel strategy={strategy} candle={candle} />}
        methodology={<MethodologyPanel strategy={strategy} />}
        research={<ResearchPanel strategy={strategy} related={related} family={family} />}
      />
    </div>
  );
}

function StatBlock({ label, value, tone }: { label: string; value: string; tone?: "positive" | "negative" }) {
  return (
    <Card className="p-4">
      <div className="text-[10px] uppercase tracking-[0.06em] text-subtle-foreground">{label}</div>
      <div className={`mt-1.5 truncate text-lg font-semibold tracking-[-0.02em] tabular ${tone === "positive" ? "text-positive" : tone === "negative" ? "text-negative" : ""}`}>{value}</div>
    </Card>
  );
}

function PricePanel({ strategy, candle }: { strategy: Strategy; candle: CandleWindow | null }) {
  if (!candle) {
    return (
      <Card>
        <div className="flex flex-col items-center px-6 py-14 text-center">
          <div className="rounded-xl border border-border bg-muted p-3"><Database className="size-5 text-muted-foreground" /></div>
          <h3 className="mt-4 text-sm font-semibold">Price chart is unavailable for this export</h3>
          <p className="mt-2 max-w-lg text-xs leading-5 text-muted-foreground">
            {strategy.tradeRowsAvailable
              ? "A matching candle window is not available for this instrument and period in the bundled archive."
              : "This export has aggregate results but no completed-trade rows. A price chart without exact entry and exit records would imply information that is not available."}
          </p>
          <div className="mt-5"><Badge>{strategy.instrument}</Badge></div>
        </div>
      </Card>
    );
  }
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Genuine OHLC with recorded trade markers</CardTitle>
          <CardDescription>Five-minute window ending after the most recent recorded trade in the 2026 archive.</CardDescription>
        </div>
        <Badge tone="positive">Recorded markers</Badge>
      </CardHeader>
      <CardContent><CandleChart data={candle} /></CardContent>
    </Card>
  );
}

function MethodologyPanel({ strategy }: { strategy: Strategy }) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card>
        <CardHeader><div><CardTitle>Data lineage</CardTitle><CardDescription>What was parsed and how it was checked</CardDescription></div><FileCheck2 className="size-4 text-muted-foreground" /></CardHeader>
        <CardContent className="divide-y divide-border py-1">
          <KeyValue label="Source file" value={<span className="font-mono text-[11px]">{strategy.sourceFile}</span>} />
          <KeyValue label="Parser" value={strategy.quality.parser || "Parsed export"} />
          <KeyValue label="Instruments" value={strategy.instrument} />
          <KeyValue label="Timezone" value={strategy.quality.timezone || "As exported"} />
          <KeyValue label="Profit semantics" value={strategy.quality.profit_semantics || "See source report"} />
          <KeyValue label="First / last record" value={`${strategy.firstDate} / ${strategy.lastDate}`} />
          <KeyValue label="Status" value={<Badge tone="positive">{strategy.status}</Badge>} />
          {strategy.quality.balance_reconciliation ? (
            <KeyValue
              label="Balance reconciliation"
              value={strategy.quality.balance_reconciliation.matches_within_5c ? "Matched within $0.05" : "Difference requires review"}
              hint={`Initial ${formatMoney(strategy.quality.balance_reconciliation.initial_deposit)} · final ${formatMoney(strategy.quality.balance_reconciliation.final_balance)}`}
            />
          ) : null}
          {strategy.quality.cumulative_net_profit_check ? (
            <KeyValue
              label="Cumulative profit check"
              value={strategy.quality.cumulative_net_profit_check.matches_within_5c ? "Matched within $0.05" : "Difference requires review"}
              hint={`Sum ${formatMoney(strategy.quality.cumulative_net_profit_check.sum_profit_column)}`}
            />
          ) : null}
        </CardContent>
      </Card>
      <div className="space-y-5">
        <Card>
          <CardHeader><div><CardTitle>Implementation parameters</CardTitle><CardDescription>{strategy.profile?.variant || "No settings block in the export"}</CardDescription></div></CardHeader>
          <CardContent>
            {strategy.profile?.parameters.length ? (
              <div className="divide-y divide-border">
                {strategy.profile.parameters.map((parameter) => <KeyValue key={parameter.name} label={parameter.name} value={parameter.value} />)}
              </div>
            ) : (
              <p className="text-xs leading-5 text-muted-foreground">The historical export did not include a settings block. Current defaults are not attributed to this result.</p>
            )}
            {strategy.profile?.parameterNote ? <p className="mt-3 border-t border-border pt-3 text-[11px] leading-5 text-warning">{strategy.profile.parameterNote}</p> : null}
            {strategy.profile?.sourceNote ? <p className="mt-2 text-[11px] leading-5 text-subtle-foreground">{strategy.profile.sourceNote}</p> : null}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><div><CardTitle>Evidence coverage</CardTitle></div></CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            <Coverage label="Aggregate performance" available />
            <Coverage label="Normalized R ledger" available={strategy.normalizedAvailable} />
            <Coverage label="Completed-trade rows" available={strategy.tradeRowsAvailable} />
            <Coverage label="OHLC with exact markers" available={strategy.candleAvailable} />
            <Coverage label="Strategy profile" available={Boolean(strategy.profile)} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ResearchPanel({ strategy, related, family }: { strategy: Strategy; related: Strategy[]; family: Strategy[] }) {
  return (
    <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="space-y-5">
        <Card>
          <CardHeader><div><CardTitle>Strategy thesis and rules</CardTitle><CardDescription>Source-backed implementation notes</CardDescription></div></CardHeader>
          <CardContent>
            {strategy.profile ? (
              <>
                <p className="text-sm leading-6 text-muted-foreground">{strategy.profile.thesis}</p>
                <ul className="mt-5 space-y-3">
                  {strategy.profile.rules.map((rule, index) => (
                    <li key={index} className="flex gap-3 text-xs leading-5 text-muted-foreground">
                      <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-accent-soft text-[10px] font-semibold text-accent">{index + 1}</span>
                      {rule}
                    </li>
                  ))}
                </ul>
              </>
            ) : <p className="text-xs leading-5 text-muted-foreground">No reviewed strategy profile is available for this export yet.</p>}
            <div className="mt-6 border-t border-border pt-4">
              <Link href={`/research?new=1&strategy=${encodeURIComponent(strategy.key)}`}><Button variant="primary">Open a research case <ArrowRight className="size-4" /></Button></Link>
            </div>
          </CardContent>
        </Card>
        {family.length ? (
          <Card>
            <CardHeader><div><CardTitle>Related configurations</CardTitle><CardDescription>Same strategy family, separate configuration records</CardDescription></div></CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border">
                {family.map((item) => (
                  <Link key={item.slug} href={`/strategies/${item.slug}`} className="flex items-center justify-between px-5 py-3 text-xs transition hover:bg-muted/50">
                    <span>{item.name}</span><span className="text-muted-foreground">{item.platform} · {formatMoney(item.netPnl, { compact: true })}</span>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        ) : null}
      </div>
      <Card>
        <CardHeader><div><CardTitle>Canonical identity</CardTitle><CardDescription>One strategy, platform-specific evidence</CardDescription></div><GitBranch className="size-4 text-muted-foreground" /></CardHeader>
        <CardContent className="space-y-4 text-xs leading-5 text-muted-foreground">
          <p>The canonical key is <span className="font-mono text-foreground">{strategy.key}</span>. Research cases and books reference this key, so the same record follows the strategy across the workspace.</p>
          <p>Platform: <span className="text-foreground">{strategy.platform}</span><br />Implementation instrument: <span className="text-foreground">{strategy.instrument}</span><br />Asset class: <span className="text-foreground">{strategy.assetClass === "futures" ? "CME futures" : "CFD / FX"}</span></p>
          {related.length ? (
            <div>
              <div className="mb-2 font-medium text-foreground">Cross-platform implementations</div>
              {related.map((item) => <Link key={item.slug} href={`/strategies/${item.slug}`} className="block py-1 text-accent hover:underline">{item.platform} · {item.name} ({item.instrument})</Link>)}
            </div>
          ) : <p>No same-name implementation on the other platform is present in this export set.</p>}
          <p className="border-t border-border pt-3 text-[11px]">A matching name does not make CME futures and CFD results interchangeable. Compare the instrument and methodology first.</p>
        </CardContent>
      </Card>
    </div>
  );
}

function Coverage({ label, available }: { label: string; available: boolean }) {
  return <div className="flex items-center justify-between"><span className="text-muted-foreground">{label}</span>{available ? <Badge tone="positive">Available</Badge> : <Badge>Unavailable</Badge>}</div>;
}
