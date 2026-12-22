import Link from "next/link";
import { and, desc, eq, sql } from "drizzle-orm";
import { AlertTriangle, ArrowRight, ArrowUpRight, BookOpen, CheckCircle2, Clock3, FileWarning, Landmark, Layers3, Library, ShieldCheck } from "lucide-react";
import { db } from "@/db";
import { researchCases, strategyDrafts } from "@/db/schema";
import { getAccounts, getCatalog, getDeployments, getSeries, getStrategy } from "@/lib/data";
import { formatDate, formatDateTime, formatMoney } from "@/lib/format";
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, PageHeader, Stat, StatusDot } from "@/components/ui";
import { Sparkline } from "@/components/charts";
import { OverviewMonitor } from "@/components/overview-workspace";

export const dynamic = "force-dynamic";

export const metadata = { title: "Overview" };

export default async function OverviewPage() {
  const catalog = getCatalog();
  const accounts = getAccounts();
  const deployments = getDeployments();
  const [cases, draftCount] = await Promise.all([
    db.select().from(researchCases).orderBy(desc(researchCases.updatedAt)).limit(5),
    db.select({ count: sql<number>`count(*)::int` }).from(strategyDrafts),
  ]);
  const openCases = await db.select({ count: sql<number>`count(*)::int` }).from(researchCases).where(eq(researchCases.status, "open"));

  const monitored = catalog
    .filter((strategy) => strategy.normalizedAvailable && strategy.tradeRowsAvailable)
    .sort((a, b) => b.sharpe - a.sharpe)
    .slice(0, 6);
  const monitorStrategies = catalog.filter((strategy) => strategy.normalizedAvailable && strategy.tradeRowsAvailable);
  const defaultSeries = getSeries("nt8-sigma-orb");
  const realAccounts = accounts.accounts.filter((account) => !account.demo);
  const defaultStrategy = getStrategy("nt8-sigma-orb")!;
  const moneta = deployments.find((deployment) => deployment.status === "running");

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow={<><StatusDot tone="positive" /> Evidence-backed workspace</>}
        title="Overview"
        description="What has changed, what the evidence covers, and what needs your attention before the next research or deployment decision."
        actions={<Link href="/research?new=1"><Button variant="primary">New research case</Button></Link>}
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card className="p-4"><Stat label="Strategy exports" value={catalog.length} hint={`${catalog.filter((s) => s.platform === "MT5").length} MT5 · ${catalog.filter((s) => s.platform === "NT8").length} NT8`} /></Card>
        <Card className="p-4"><Stat label="Trade-level ledgers" value={catalog.filter((s) => s.tradeRowsAvailable).length} hint={`${catalog.length - catalog.filter((s) => s.tradeRowsAvailable).length} exports have aggregate results only`} /></Card>
        <Card className="p-4"><Stat label="Open research" value={openCases[0]?.count || 0} hint={`${draftCount[0]?.count || 0} builder drafts`} /></Card>
        <Card className="p-4"><Stat label="Account snapshots" value={accounts.accounts.length} hint={`${realAccounts.length} real · ${accounts.accounts.length - realAccounts.length} demo · historical`} /></Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <OverviewMonitor strategies={monitorStrategies} selectedSlug={defaultStrategy.slug} seriesBySlug={{ [defaultStrategy.slug]: defaultSeries }} />
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Needs attention</CardTitle>
              <CardDescription>Evidence gaps and operational checks</CardDescription>
            </div>
            <AlertTriangle className="size-4 text-warning" />
          </CardHeader>
          <CardContent className="space-y-1 p-0">
            <Attention
              icon={<Clock3 className="size-4" />}
              title="Account snapshot is historical"
              description={`Last successful provider sync ${formatDateTime(accounts.generatedAtUtc)}. This workspace is not a live account feed.`}
              href="/accounts"
              tone="warning"
            />
            <Attention
              icon={<FileWarning className="size-4" />}
              title="Some exports have no trade rows"
              description={`${catalog.length - catalog.filter((s) => s.tradeRowsAvailable).length} strategies retain aggregate results only. Trade markers cannot be reconstructed for them.`}
              href="/strategies?availability=aggregate"
              tone="warning"
            />
            <Attention
              icon={<Landmark className="size-4" />}
              title="Broker timezone is unresolved"
              description="Account session boundaries are not reconstructed. Check the broker timezone before comparing daily limits."
              href="/accounts"
              tone="neutral"
            />
            {moneta ? (
              <Attention
                icon={<RocketIcon />}
                title="Deployment record needs confirmation"
                description={`${moneta.name}: terminal journal verified ${formatDate(moneta.verifiedAt)}. The current terminal state is not streamed here.`}
                href="/deployments"
                tone="neutral"
              />
            ) : null}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Strategy health</CardTitle>
              <CardDescription>Highest daily Sharpe among exports with trade rows and normalized ledgers</CardDescription>
            </div>
            <Link href="/strategies" className="text-xs font-medium text-accent hover:underline">View library</Link>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead>
                <tr className="border-b border-border text-[10px] uppercase tracking-[0.06em] text-subtle-foreground">
                  <th className="px-5 py-3 font-medium">Strategy</th>
                  <th className="px-3 py-3 font-medium">Instrument</th>
                  <th className="px-3 py-3 text-right font-medium">Daily Sharpe</th>
                  <th className="px-3 py-3 text-right font-medium">Max DD</th>
                  <th className="px-3 py-3 text-right font-medium">Positive months</th>
                  <th className="px-5 py-3 font-medium">Curve</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {monitored.map((strategy) => {
                  const series = getSeries(strategy.slug).normalized;
                  let running = 0;
                  const values = series.slice(-120).map(([, r]) => (running += r));
                  return (
                    <tr key={strategy.slug} className="density-row transition hover:bg-muted/60">
                      <td className="px-5">
                        <Link href={`/strategies/${strategy.slug}`} className="font-medium text-foreground hover:text-accent">{strategy.name}</Link>
                        <div className="text-[10px] text-subtle-foreground">{strategy.platform} · {strategy.closedTrades.toLocaleString()} closed</div>
                      </td>
                      <td className="px-3 text-muted-foreground">{strategy.instrument}</td>
                      <td className="px-3 text-right tabular">{strategy.sharpe.toFixed(2)}</td>
                      <td className="px-3 text-right tabular">{formatMoney(strategy.maxDrawdown, { compact: true })}</td>
                      <td className="px-3 text-right tabular">{strategy.positiveMonthShare}%</td>
                      <td className="w-36 px-5"><Sparkline values={values} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Research in progress</CardTitle>
                <CardDescription>Recent cases and conclusions</CardDescription>
              </div>
              <FlaskIcon />
            </CardHeader>
            <CardContent className="p-0">
              {cases.length === 0 ? (
                <div className="px-5 py-8 text-center">
                  <p className="text-xs text-muted-foreground">No research cases yet. Start with a thesis and a falsification condition.</p>
                  <Link href="/research?new=1" className="mt-3 inline-block text-xs font-medium text-accent">Create the first case →</Link>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {cases.map((item) => (
                    <Link key={item.id} href={`/research/${item.id}`} className="block px-5 py-3.5 transition hover:bg-muted/60">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-medium">{item.title}</span>
                        <Badge tone={item.status === "concluded" ? "positive" : item.status === "open" ? "accent" : "neutral"}>{item.status}</Badge>
                      </div>
                      <div className="mt-1 text-[11px] text-subtle-foreground">Updated {formatDate(item.updatedAt.toISOString())}</div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Accounts</CardTitle>
                <CardDescription>Historical publisher snapshot</CardDescription>
              </div>
              <Link href="/accounts" className="text-xs font-medium text-accent">All accounts</Link>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border">
                {accounts.accounts.slice(0, 4).map((account) => (
                  <div key={account.id} className="flex items-center justify-between px-5 py-3">
                    <div>
                      <div className="text-xs font-medium">{account.maskedBrokerId}</div>
                      <div className="text-[10px] text-subtle-foreground">{account.demo ? "Demo" : "Real"} · {account.currency}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-medium tabular">{formatMoney(account.equity, { currency: account.currency === "USC" ? "USD" : account.currency })}{account.currency === "USC" ? " ¢" : ""}</div>
                      <div className={`text-[10px] tabular ${account.profit >= 0 ? "text-positive" : "text-negative"}`}>{account.profit >= 0 ? "+" : ""}{account.profit.toFixed(2)}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="border-t border-border px-5 py-3 text-[10px] leading-4 text-subtle-foreground">
                Synced {formatDateTime(accounts.generatedAtUtc)}. Balances are not current.
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Attention({ icon, title, description, href, tone }: { icon: React.ReactNode; title: string; description: string; href: string; tone: "warning" | "neutral" }) {
  return (
    <Link href={href} className="flex gap-3 border-b border-border px-5 py-4 transition last:border-b-0 hover:bg-muted/50">
      <div className={`mt-0.5 ${tone === "warning" ? "text-warning" : "text-muted-foreground"}`}>{icon}</div>
      <div className="min-w-0">
        <div className="text-xs font-medium">{title}</div>
        <p className="mt-1 text-[11px] leading-5 text-muted-foreground">{description}</p>
      </div>
      <ArrowUpRight className="ml-auto size-3.5 shrink-0 text-subtle-foreground" />
    </Link>
  );
}

function RocketIcon() { return <ShieldCheck className="size-4" />; }
function FlaskIcon() { return <BookOpen className="size-4 text-muted-foreground" />; }
