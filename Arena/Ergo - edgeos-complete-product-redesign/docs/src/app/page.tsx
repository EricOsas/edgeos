import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpenCheck, ChartCandlestick, Check, FlaskConical, Layers3, ShieldCheck } from "lucide-react";
import { PublicFooter, PublicHeader } from "@/components/public-chrome";
import { Button, Card } from "@/components/ui";
import { SeriesChart, CandleChart } from "@/components/charts";
import { getCatalog, getCandleWindow, getProvenance, getSeries, getStrategy } from "@/lib/data";
import { buildNormalizedCurve } from "@/lib/analytics";
import { formatMoney, formatNumber } from "@/lib/format";

export default function LandingPage() {
  const catalog = getCatalog();
  const provenance = getProvenance();
  const featured = getStrategy("nt8-sigma-orb")!;
  const curve = buildNormalizedCurve(getSeries(featured.slug));
  const candle = getCandleWindow("nt8-sigma-orb");
  const tradeLedgers = catalog.filter((s) => s.tradeRowsAvailable).length;
  const mt5 = catalog.filter((s) => s.platform === "MT5").length;
  const nt8 = catalog.filter((s) => s.platform === "NT8").length;

  return (
    <div className="min-h-screen bg-background">
      <PublicHeader />
      <main>
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[560px] surface-grid fade-mask-b opacity-50" aria-hidden />
          <div className="relative mx-auto max-w-[1200px] px-5 pb-16 pt-16 md:px-8 md:pb-24 md:pt-24">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-[11px] font-medium text-muted-foreground">
                <span className="size-1.5 rounded-full bg-positive" />
                {catalog.length} parsed exports · {tradeLedgers} trade-level ledgers · MT5 + NinjaTrader 8
              </div>
              <h1 className="text-balance mt-6 text-[clamp(2.5rem,6vw,4.6rem)] font-semibold leading-[1.02] tracking-[-0.045em]">
                Trading research, with the evidence attached.
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">
                EdgeOS keeps each strategy, its test results, the account rules it must survive and the deployment record in one place. You can see where a number came from before you act on it.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/overview"><Button size="lg" variant="primary">Open the workspace <ArrowRight className="size-4" /></Button></Link>
                <Link href="/strategies"><Button size="lg" variant="secondary">Browse {catalog.length} strategies</Button></Link>
              </div>
              <p className="mt-5 text-xs text-subtle-foreground">Research and monitoring only. EdgeOS does not place or manage live orders.</p>
            </div>

            <div className="mt-14 overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-md)]">
              <div className="flex items-center justify-between border-b border-border bg-subtle px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="size-2.5 rounded-full bg-negative/50" />
                  <span className="size-2.5 rounded-full bg-warning/50" />
                  <span className="size-2.5 rounded-full bg-positive/50" />
                  <span className="ml-3 text-[11px] text-muted-foreground">Workspace / Strategy Library / {featured.name}</span>
                </div>
                <span className="hidden text-[11px] text-subtle-foreground sm:block">NT8 · {featured.instrument} · normalized R</span>
              </div>
              <div className="grid gap-0 lg:grid-cols-[1fr_280px]">
                <div className="border-b border-border p-5 lg:border-b-0 lg:border-r">
                  <div className="mb-4 flex items-end justify-between">
                    <div>
                      <div className="text-xs text-muted-foreground">Cumulative normalized result</div>
                      <div className="mt-1 text-2xl font-semibold tracking-[-0.02em] tabular">
                        +{curve[curve.length - 1]?.value.toFixed(1)}R
                      </div>
                    </div>
                    <div className="text-right text-[11px] text-muted-foreground">
                      {formatNumber(featured.closedTrades, 0)} closed trades<br />{featured.firstDate} → {featured.lastDate}
                    </div>
                  </div>
                  <SeriesChart points={curve} format="r" height={260} />
                </div>
                <div className="space-y-5 bg-subtle p-5">
                  <PreviewStat label="Daily profit factor" value={featured.profitFactor.toFixed(2)} />
                  <PreviewStat label="Daily Sharpe (252)" value={featured.sharpe.toFixed(2)} />
                  <PreviewStat label="Max drawdown (export)" value={formatMoney(featured.maxDrawdown, { compact: true })} />
                  <PreviewStat label="Positive months" value={`${featured.positiveMonthShare}%`} />
                  <div className="rounded-lg border border-border bg-surface p-3 text-[11px] leading-5 text-muted-foreground">
                    One canonical strategy record, with its NinjaTrader implementation, normalized trade ledger and research notes attached.
                  </div>
                </div>
              </div>
            </div>

            <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-border pt-8 md:grid-cols-4">
              <Fact label="MT5 exports" value={String(mt5)} note="CFD and FX" />
              <Fact label="NinjaTrader exports" value={String(nt8)} note="CME futures" />
              <Fact label="Trade ledgers" value={String(tradeLedgers)} note="Entry and exit records" />
              <Fact label="Prop-firm models" value="4" note="Rules and Monte Carlo research" />
            </dl>
          </div>
        </section>

        <section id="product" className="border-t border-border bg-subtle py-20 md:py-28">
          <div className="mx-auto max-w-[1200px] px-5 md:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-accent">One workspace</p>
              <h2 className="text-balance mt-3 text-3xl font-semibold tracking-[-0.035em] md:text-4xl">From a first hypothesis to an account decision.</h2>
              <p className="mt-4 text-sm leading-6 text-muted-foreground md:text-base">
                The Library, Research, Portfolio and Accounts areas share the same strategy identities. A strategy you inspect in the Library is the same record when you add it to a book or evaluate it against a prop-firm rule set.
              </p>
            </div>
            <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              <Feature icon={<BookOpenCheck className="size-5" />} title="A library with provenance" description="Each strategy record includes its platform, instrument, export file, parser, date range, reconciliation checks and available trade rows." />
              <Feature icon={<ChartCandlestick className="size-5" />} title="Trade-level inspection" description="Recorded entries and exits sit on genuine five-minute OHLC candles. Where a ledger is unavailable, the chart says so instead of guessing." />
              <Feature icon={<FlaskConical className="size-5" />} title="Research cases" description="Write the thesis and the condition that would falsify it. Attach an exact strategy, notes and a conclusion that records limitations." />
              <Feature icon={<Layers3 className="size-5" />} title="Books, not rankings" description="Combine sleeves using normalized daily R, inspect correlation and drawdown, then compare the result with the account it is meant for." />
              <Feature icon={<ShieldCheck className="size-5" />} title="Account-specific rules" description="Evaluation targets, static floors, daily pauses and payout conditions are kept per firm. A good strategy can still be the wrong fit." />
              <Feature icon={<SparklesIcon />} title="Controlled AI assistance" description="The Builder helps structure a hypothesis, rules and falsification criteria. Deterministic results stay separate from AI commentary." />
            </div>
          </div>
        </section>

        {candle ? (
          <section className="py-20 md:py-28">
            <div className="mx-auto max-w-[1200px] px-5 md:px-8">
              <div className="grid items-center gap-12 lg:grid-cols-[0.8fr_1.2fr]">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-accent">Evidence before presentation</p>
                  <h2 className="text-balance mt-3 text-3xl font-semibold tracking-[-0.035em]">Markers only where the trade record exists.</h2>
                  <p className="mt-4 text-sm leading-6 text-muted-foreground">
                    This is {featured.name} on {candle.instrument}. The candles come from the repository NinjaTrader CME export; entries and exits come from the completed-trade ledger. The two are aligned by timestamp, not reconstructed from aggregate statistics.
                  </p>
                  <ul className="mt-6 space-y-3 text-sm">
                    {["CME futures and CFD feeds remain distinct", "Source, timezone convention and parser are recorded", "Unavailable ledgers stay unavailable"].map((item) => (
                      <li key={item} className="flex items-start gap-2.5"><Check className="mt-0.5 size-4 shrink-0 text-positive" /><span className="text-muted-foreground">{item}</span></li>
                    ))}
                  </ul>
                  <Link href={`/strategies/${featured.slug}`} className="mt-7 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline">
                    Inspect the strategy <ArrowUpRight className="size-4" />
                  </Link>
                </div>
                <Card className="p-4 md:p-5">
                  <CandleChart data={candle} />
                </Card>
              </div>
            </div>
          </section>
        ) : null}

        <section id="workflow" className="border-y border-border bg-subtle py-20 md:py-28">
          <div className="mx-auto max-w-[1200px] px-5 md:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-accent">Research workflow</p>
              <h2 className="text-balance mt-3 text-3xl font-semibold tracking-[-0.035em]">A decision trail, not a dashboard collection.</h2>
            </div>
            <ol className="mt-12 grid gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-5">
              {[
                ["01", "Frame the idea", "State the behaviour you expect and why it might exist."],
                ["02", "Set the failure test", "Write what would falsify the idea before looking at more results."],
                ["03", "Inspect the evidence", "Review the export, trade rows, costs, drawdown and data gaps."],
                ["04", "Build the book", "Check sleeve interaction, normalized R and account constraints."],
                ["05", "Record deployment", "Separate a configured plan from a verified running implementation."],
              ].map(([number, title, description]) => (
                <li key={number} className="bg-surface p-5">
                  <div className="font-mono text-[11px] text-accent">{number}</div>
                  <h3 className="mt-4 text-sm font-semibold">{title}</h3>
                  <p className="mt-2 text-xs leading-5 text-muted-foreground">{description}</p>
                </li>
              ))}
            </ol>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/builder"><Button variant="secondary">Start in the Builder <ArrowRight className="size-4" /></Button></Link>
              <Link href="/research"><Button variant="ghost">Open research cases</Button></Link>
            </div>
          </div>
        </section>

        <section className="py-20 md:py-28">
          <div className="mx-auto max-w-[1200px] px-5 md:px-8">
            <div className="rounded-2xl border border-border bg-surface px-6 py-10 md:px-12 md:py-14">
              <div className="max-w-2xl">
                <h2 className="text-balance text-3xl font-semibold tracking-[-0.035em]">Use the research before you use the capital.</h2>
                <p className="mt-4 text-sm leading-6 text-muted-foreground">
                  Open the Library to inspect a strategy, or start a research case to test an idea of your own. The workspace is already populated with the parsed exports and prop-firm research from Portfolio Research.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link href="/overview"><Button size="lg" variant="primary">Enter EdgeOS <ArrowRight className="size-4" /></Button></Link>
                  <Link href="https://github.com/EricOsas/edgeos"><Button size="lg" variant="secondary">View source records</Button></Link>
                </div>
                <p className="mt-5 text-[11px] text-subtle-foreground">
                  Evidence snapshot generated {provenance.generatedAt}. Account snapshots are historical and marked with their sync time.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}

function PreviewStat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-[0.08em] text-subtle-foreground">{label}</div>
      <div className="mt-1 text-lg font-semibold tracking-[-0.02em] tabular">{value}</div>
    </div>
  );
}

function Fact({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div>
      <dt className="text-[11px] text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-2xl font-semibold tracking-[-0.03em] tabular">{value}</dd>
      <dd className="mt-1 text-[11px] text-subtle-foreground">{note}</dd>
    </div>
  );
}

function Feature({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <Card className="p-5">
      <div className="grid size-10 place-items-center rounded-lg bg-accent-soft text-accent">{icon}</div>
      <h3 className="mt-4 text-sm font-semibold">{title}</h3>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">{description}</p>
    </Card>
  );
}

function SparklesIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m12 3 1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3Z" />
      <path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z" />
    </svg>
  );
}
