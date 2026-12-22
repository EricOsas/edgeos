import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Clock3, FileCheck2, Radio, Rocket } from "lucide-react";
import { getDeployments } from "@/lib/data";
import { formatDate, formatDateTime } from "@/lib/format";
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui";

export const metadata = { title: "Deployments" };

const STATUS_TONES = { running: "positive", evidence: "info", planned: "neutral" } as const;

export default function DeploymentsPage() {
  const deployments = getDeployments();
  const running = deployments.filter((item) => item.status === "running");

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-4 border-b border-border pb-5 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground"><Radio className="size-3.5" /> Deployment evidence</div>
          <h1 className="text-2xl font-semibold tracking-[-0.025em] md:text-[28px]">Deployments</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">Keep a selected strategy, its configured implementation and the evidence that it is running as separate facts. A saved plan is not an execution record.</p>
        </div>
        <Link href="/portfolio"><Button variant="secondary">Review books</Button></Link>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-border bg-subtle px-4 py-3 text-xs leading-5 text-muted-foreground">
        <Radio className="mt-0.5 size-4 shrink-0 text-accent" />
        <div><span className="font-medium text-foreground">Monitoring is evidence-based and historical.</span> EdgeOS does not maintain a terminal connection in this deployment. Status below reflects the linked deployment record, not a live heartbeat.</div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-5"><div className="text-[11px] uppercase tracking-[0.06em] text-subtle-foreground">Verified running</div><div className="mt-2 text-2xl font-semibold tabular">{running.length}</div><div className="mt-1 text-[11px] text-muted-foreground">Point-in-time terminal journal evidence</div></Card>
        <Card className="p-5"><div className="text-[11px] uppercase tracking-[0.06em] text-subtle-foreground">Forward evidence</div><div className="mt-2 text-2xl font-semibold tabular">{deployments.filter((item) => item.status === "evidence").length}</div><div className="mt-1 text-[11px] text-muted-foreground">Weekly captures and replay records</div></Card>
        <Card className="p-5"><div className="text-[11px] uppercase tracking-[0.06em] text-subtle-foreground">Research only</div><div className="mt-2 text-2xl font-semibold tabular">{deployments.filter((item) => item.status === "planned").length}</div><div className="mt-1 text-[11px] text-muted-foreground">No configured live deployment</div></Card>
      </div>

      <div className="space-y-5">
        {deployments.map((deployment) => (
          <Card key={deployment.id}>
            <CardHeader className="flex-col gap-3 md:flex-row md:items-center">
              <div className="flex items-start gap-3">
                <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent"><Rocket className="size-5" /></div>
                <div>
                  <div className="flex flex-wrap items-center gap-2"><CardTitle>{deployment.name}</CardTitle><Badge tone={STATUS_TONES[deployment.status]}>{deployment.statusLabel}</Badge></div>
                  <CardDescription>{deployment.firm} · {deployment.accountLabel}</CardDescription>
                </div>
              </div>
              <a href={deployment.evidenceUrl} target="_blank" rel="noreferrer"><Button size="sm" variant="secondary">Source record <ArrowUpRight className="size-3.5" /></Button></a>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
                <div>
                  {deployment.sleeves.length ? (
                    <div className="overflow-x-auto rounded-xl border border-border">
                      <table className="w-full min-w-[640px] text-left text-xs">
                        <thead><tr className="border-b border-border bg-subtle text-[10px] uppercase tracking-[0.06em] text-subtle-foreground"><th className="px-4 py-2.5 font-medium">Strategy</th><th className="px-3 py-2.5 font-medium">Implementation</th><th className="px-3 py-2.5 font-medium">Symbol / TF</th><th className="px-3 py-2.5 font-medium">Configured size</th><th className="px-4 py-2.5 font-medium">Magic</th></tr></thead>
                        <tbody className="divide-y divide-border">
                          {deployment.sleeves.map((sleeve) => (
                            <tr key={sleeve.magic}><td className="px-4 py-3 font-medium">{sleeve.strategy}</td><td className="px-3 py-3 font-mono text-[11px] text-muted-foreground">{sleeve.implementation}</td><td className="px-3 py-3">{sleeve.symbol} · {sleeve.timeframe}</td><td className="px-3 py-3 tabular">{sleeve.size}</td><td className="px-4 py-3 font-mono text-[11px]">{sleeve.magic}</td></tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : <p className="text-xs leading-5 text-muted-foreground">No running implementation is recorded for this entry.</p>}
                  <p className="mt-4 text-xs leading-5 text-muted-foreground">{deployment.note}</p>
                </div>
                <div className="rounded-xl border border-border bg-subtle p-4">
                  <div className="text-[10px] uppercase tracking-[0.06em] text-subtle-foreground">Verification</div>
                  <div className="mt-2 flex items-center gap-2 text-xs font-medium">
                    {deployment.verifiedAt ? <><CheckCircle2 className="size-4 text-positive" /> {formatDateTime(deployment.verifiedAt)}</> : <><Clock3 className="size-4 text-muted-foreground" /> Not verified running</>}
                  </div>
                  <div className="mt-4 space-y-2 border-t border-border pt-3 text-[11px] leading-5 text-muted-foreground">
                    <div className="flex justify-between gap-2"><span>Configured</span><span className="text-foreground">{deployment.sleeves.length ? "Recorded" : "No"}</span></div>
                    <div className="flex justify-between gap-2"><span>Running now</span><span className="text-foreground">Unverified</span></div>
                    <div className="flex justify-between gap-2"><span>Live PnL feed</span><span className="text-foreground">Not connected</span></div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader><div><CardTitle>Deployment gates</CardTitle><CardDescription>What must be true before a research book becomes an operational record</CardDescription></div><FileCheck2 className="size-4 text-muted-foreground" /></CardHeader>
        <CardContent className="grid gap-5 md:grid-cols-4">
          <Gate number="01" title="Exact implementation" description="Strategy version, symbol mapping, inputs, magic number and account are recorded." />
          <Gate number="02" title="Account fit" description="Risk, minimum size, daily limits and payout conditions are checked against the account stage." />
          <Gate number="03" title="Human approval" description="A person approves the plan. EdgeOS does not autonomously execute live orders." />
          <Gate number="04" title="Observed operation" description="Terminal or broker evidence verifies operation, with gaps and last-seen time visible." />
        </CardContent>
      </Card>
      <p className="text-[11px] text-subtle-foreground">Latest source evidence in this bundle: Moneta deployment record 20 Dec 2026; The5ers weekly captures through 19 Dec 2026.</p>
    </div>
  );
}

function Gate({ number, title, description }: { number: string; title: string; description: string }) {
  return <div><div className="font-mono text-[11px] text-accent">{number}</div><h3 className="mt-2 text-xs font-semibold">{title}</h3><p className="mt-1.5 text-[11px] leading-5 text-muted-foreground">{description}</p></div>;
}
