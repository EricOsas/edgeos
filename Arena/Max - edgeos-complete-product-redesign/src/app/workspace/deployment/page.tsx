import Link from "next/link";
import { listAccounts, listDeploymentPlans, listStrategies, observedStrategyMentions } from "@/lib/queries";
import { getPrefs } from "@/lib/server-prefs";
import { money, percent, relativeTime, utcStamp } from "@/lib/format";
import { PlanForm } from "@/components/deployment/plan-form";
import { EmptyState, EvidenceTag, SectionHeading, Stat } from "@/components/ui/kit";

export const dynamic = "force-dynamic";
export const metadata = { title: "Deployment" };

export default async function DeploymentPage() {
  const [plans, accounts, strategies, prefs] = await Promise.all([
    listDeploymentPlans(),
    listAccounts(),
    listStrategies(),
    getPrefs(),
  ]);

  const impls = strategies.flatMap((s) => s.implementations.map((i) => ({ ...i, name: s.name, slug: s.slug })));

  // Observed evidence: order comments and history rows that name a strategy.
  const observed = new Map<string, { account: string; kind: string; time: string; comment: string }[]>();
  for (const account of accounts) {
    for (const mention of observedStrategyMentions(account)) {
      const list = observed.get(mention.strategy) ?? [];
      list.push({ account: account.id, kind: mention.kind, time: mention.time, comment: mention.comment });
      observed.set(mention.strategy, list);
    }
  }

  const observedNames = [...observed.keys()].sort();
  const planAllocation = plans.reduce((a, p) => a + (p.allocationPct ?? 0), 0);

  return (
    <div className="mx-auto max-w-[1500px] space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Deployment</h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
            Two separate things live on this page. A plan is an intention you recorded. Observed
            activity is what an account actually reported. They are never merged into one status.
          </p>
        </div>
        <div className="flex gap-2">
          <EvidenceTag kind="planned" />
          <EvidenceTag kind="snapshot" />
        </div>
      </div>

      <section className="panel grid grid-cols-2 gap-x-6 gap-y-5 px-4 py-4 sm:grid-cols-4 sm:px-5">
        <Stat label="Planned deployments" value={String(plans.length)} hint="intentions, not activity" />
        <Stat label="Planned allocation" value={percent(planAllocation)} hint="sum of recorded plans" />
        <Stat label="Strategies observed in accounts" value={String(observedNames.length)} hint="from order comments" />
        <Stat
          label="Accounts reporting"
          value={String(accounts.length)}
          hint={`newest sync ${relativeTime(accounts.map((a) => a.lastSuccessfulSyncUtc).sort().pop(), prefs.clock)}`}
        />
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
        <section className="panel h-fit px-4 py-4 sm:px-5">
          <SectionHeading
            title="Plan a deployment"
            description="Records what you intend to run, where, and at what allocation. Saving a plan does not connect anything or start anything."
          />
          <div className="mt-4">
            <PlanForm
              accounts={accounts.map((a) => ({ id: a.id, demo: a.demo, currency: a.currency ?? "" }))}
              implementations={impls.map((i) => ({
                key: i.key,
                label: `${i.name} · ${i.platform} · ${i.instrument}`,
                hasRows: i.tradesAvailable,
              }))}
            />
          </div>
        </section>

        <div className="space-y-5">
          <section className="panel overflow-hidden">
            <div className="border-b border-line px-4 py-3 sm:px-5">
              <SectionHeading
                title="Planned"
                description="Intentions recorded in this workspace. None of these is evidence that a strategy is running."
                actions={<EvidenceTag kind="planned" />}
              />
            </div>
            {plans.length === 0 ? (
              <div className="p-4">
                <EmptyState
                  title="Nothing planned yet"
                  body="A plan appears here once you record one. The workspace does not assume that a connected account means a strategy is deployed on it."
                  compact
                />
              </div>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Implementation</th>
                    <th>Account</th>
                    <th className="text-right">Allocation</th>
                    <th>Recorded</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {plans.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <div className="font-mono text-[12px]">{p.impl?.key ?? "—"}</div>
                        {p.note ? <div className="text-[11.5px] text-faint">{p.note}</div> : null}
                      </td>
                      <td className="font-mono text-[12px]">{p.accountId ?? "unassigned"}</td>
                      <td className="num">{percent(p.allocationPct)}</td>
                      <td className="text-[12px] text-muted">
                        {relativeTime(p.createdAt.toISOString(), prefs.clock)}
                      </td>
                      <td className="text-right">
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={async () => {
                            await fetch(`/api/deployment?id=${p.id}`, { method: "DELETE" });
                            window.location.reload();
                          }}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>

          <section className="panel overflow-hidden">
            <div className="border-b border-line px-4 py-3 sm:px-5">
              <SectionHeading
                title="Observed in account activity"
                description="Strategy names taken from order and history comments reported by the provider."
                actions={<EvidenceTag kind="snapshot" />}
              />
            </div>
            {observedNames.length === 0 ? (
              <div className="p-4">
                <EmptyState
                  title="No attributable activity"
                  body="The account snapshots did not include comments naming a strategy, so nothing can be attributed. EdgeOS does not infer attribution from instrument or timing."
                  compact
                />
              </div>
            ) : (
              <div className="max-h-[26rem] overflow-y-auto scrollbar-thin">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Comment names</th>
                      <th className="text-right">Entries</th>
                      <th>Accounts</th>
                      <th>Most recent</th>
                      <th>In library</th>
                    </tr>
                  </thead>
                  <tbody>
                    {observedNames.map((name) => {
                      const list = observed.get(name) ?? [];
                      const matched = impls.find(
                        (i) => i.name.toLowerCase() === name.toLowerCase() || name.toLowerCase().startsWith(i.name.toLowerCase()),
                      );
                      const times = list.map((x) => x.time).filter(Boolean);
                      return (
                        <tr key={name}>
                          <td className="text-[13px] font-medium">{name}</td>
                          <td className="num">{list.length}</td>
                          <td className="font-mono text-[12px]">{[...new Set(list.map((x) => x.account))].join(", ")}</td>
                          <td className="font-mono text-[12px] text-muted">{times.sort().pop() ?? "—"}</td>
                          <td>
                            {matched ? (
                              <Link href={`/workspace/library/${matched.slug}`} className="link text-[12.5px]">
                                {matched.key}
                              </Link>
                            ) : (
                              <span className="text-[12.5px] text-faint">not in library</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </div>

      <section className="panel px-4 py-4 sm:px-5">
        <SectionHeading
          title="What this page will not do"
          description="Limits worth stating plainly, because a deployment screen is easy to misread."
        />
        <ul className="mt-3 grid gap-2.5 text-[13px] leading-relaxed text-muted md:grid-cols-2">
          <li>· It does not place or modify orders. EdgeOS has no execution path.</li>
          <li>· It does not treat a connected account as proof that a strategy is running on it.</li>
          <li>· It does not merge planned allocations with observed fills into a single number.</li>
          <li>· It does not claim live performance: the freshest figure here is a stored snapshot.</li>
          <li>
            · It does not assume an account's balance is current beyond{" "}
            {utcStamp(accounts[0]?.lastSuccessfulSyncUtc, prefs.clock)}.
          </li>
          <li>· Futures and CFD instruments stay labelled separately, including in attribution.</li>
        </ul>
      </section>
    </div>
  );
}
