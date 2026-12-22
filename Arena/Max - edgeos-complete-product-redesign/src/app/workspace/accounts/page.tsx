import { AlertTriangle, Check } from "lucide-react";
import { listAccounts } from "@/lib/queries";
import { getPrefs } from "@/lib/server-prefs";
import { money, relativeTime, utcStamp } from "@/lib/format";
import { EmptyState, EvidenceTag, SectionHeading, Stat } from "@/components/ui/kit";

export const dynamic = "force-dynamic";
export const metadata = { title: "Accounts" };

export default async function AccountsPage() {
  const [accounts, prefs] = await Promise.all([listAccounts(), getPrefs()]);

  const byCurrency = new Map<string, { equity: number; balance: number; n: number }>();
  for (const a of accounts) {
    const cur = a.currency ?? "unknown";
    const entry = byCurrency.get(cur) ?? { equity: 0, balance: 0, n: 0 };
    if (a.equity !== null) entry.equity += a.equity;
    if (a.balance !== null) entry.balance += a.balance;
    entry.n += 1;
    byCurrency.set(cur, entry);
  }

  const gaps = accounts.filter((a) => a.possibleGap);
  const unresolvedTz = accounts.filter((a) => a.brokerTzStatus !== "resolved");
  const fullHistory = accounts.filter((a) => (a.historyCoverage ?? "").includes("full"));

  return (
    <div className="mx-auto max-w-[1500px] space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Accounts</h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
            Balances and equity exactly as the provider returned them, with the sync conditions
            beside them. A snapshot is only as current as its last successful sync.
          </p>
        </div>
        <EvidenceTag kind="snapshot" />
      </div>

      <section className="panel grid grid-cols-2 gap-x-6 gap-y-5 px-4 py-4 sm:grid-cols-3 lg:grid-cols-5 sm:px-5">
        <Stat label="Connected accounts" value={String(accounts.length)} hint={`${accounts.filter((a) => a.demo).length} demo · ${accounts.filter((a) => !a.demo).length} live`} />
        {[...byCurrency.entries()].map(([cur, v]) => (
          <Stat
            key={cur}
            label={`Equity ${cur}`}
            value={money(v.equity, prefs.numbers)}
            hint={`${v.n} account${v.n > 1 ? "s" : ""} · never mixed with other currencies`}
            metricKey="equity"
          />
        ))}
        <Stat
          label="Flagged for a gap"
          value={String(gaps.length)}
          hint="history may be discontinuous"
          tone={gaps.length ? "warn" : "muted"}
          metricKey="possibleGap"
        />
        <Stat
          label="Timezone unresolved"
          value={String(unresolvedTz.length)}
          hint="session boundaries unplaced"
          tone={unresolvedTz.length ? "warn" : "muted"}
        />
      </section>

      <section className="panel overflow-hidden">
        <div className="border-b border-line px-4 py-3 sm:px-5">
          <SectionHeading
            title="Account snapshots"
            description="Every figure below is a stored reading from the provider, not a live value."
          />
        </div>
        <div className="overflow-x-auto scrollbar-thin">
          <table className="data-table">
            <thead>
              <tr>
                <th>Account</th>
                <th>Type</th>
                <th className="text-right">Balance</th>
                <th className="text-right">Equity</th>
                <th className="text-right">Floating P&L</th>
                <th>Source</th>
                <th>Last sync</th>
                <th>Coverage</th>
                <th>Flags</th>
              </tr>
            </thead>
            <tbody>
              {accounts.map((a) => (
                <tr key={a.id}>
                  <td>
                    <div className="font-mono text-[13px]">{a.id}</div>
                    <div className="font-mono text-[10.5px] text-faint">
                      {a.maskedBrokerId ?? "—"} · {a.currency ?? "—"}
                    </div>
                  </td>
                  <td>
                    <span className={`tag ${a.demo ? "tag-warn" : "tag-accent"}`}>
                      {a.demo ? "demo" : "live"}
                    </span>
                  </td>
                  <td className="num">{money(a.balance, prefs.numbers)}</td>
                  <td className="num font-medium">{money(a.equity, prefs.numbers)}</td>
                  <td className={`num ${ (a.profit ?? 0) >= 0 ? "text-pos" : "text-neg"}`}>
                    {money(a.profit, prefs.numbers)}
                  </td>
                  <td>
                    <div className="text-[12.5px]">{a.sourceMethod ?? "—"}</div>
                    <div className="text-[10.5px] text-faint">{a.sourceMethodProvenance ?? ""}</div>
                  </td>
                  <td>
                    <div className="font-mono text-[12px]">{utcStamp(a.lastSuccessfulSyncUtc, prefs.clock)}</div>
                    <div className="text-[10.5px] text-faint">
                      {relativeTime(a.lastSuccessfulSyncUtc, prefs.clock)} · provider said{" "}
                      {a.providerLastUpdateText ?? "—"}
                    </div>
                  </td>
                  <td className="max-w-[14rem] text-[12px] text-muted" title={a.historyCoverage ?? ""}>
                    {a.historyCoverage ?? "—"}
                  </td>
                  <td>
                    <div className="flex flex-wrap gap-1">
                      {a.possibleGap ? (
                        <span className="tag tag-warn">gap</span>
                      ) : (
                        <span className="tag tag-pos">
                          <Check size={10} /> continuous
                        </span>
                      )}
                      {a.brokerTzStatus !== "resolved" ? (
                        <span className="tag tag-warn">no tz</span>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="border-t border-line px-4 py-2.5 text-[11.5px] leading-relaxed text-faint">
          Attribution on each account reads “{accounts[0]?.attribution ?? "—"}”. Where an account
          reports no attribution, EdgeOS does not guess which strategy produced a trade: it uses the
          order comment when one is present.
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="panel px-4 py-4 sm:px-5">
          <SectionHeading
            title="Account rules and limits"
            description="Drawdown caps, daily loss limits and consistency rules."
          />
          <div className="mt-4">
            <EmptyState
              title="No rule set in this dataset"
              body={
                <>
                  The account export carries balances, equity, coverage and activity, but no
                  prop-firm rule block: no maximum daily loss, no trailing drawdown, no consistency
                  threshold. Until those are recorded, EdgeOS will not mark a strategy as suitable
                  or unsuitable for an account, because that judgement would be invented.
                </>
              }
              compact
            />
          </div>
        </section>

        <section className="panel px-4 py-4 sm:px-5">
          <SectionHeading
            title="Data completeness"
            description="What the sync actually returned, and what that limits."
          />
          <ul className="mt-3 space-y-2.5 text-[13px] leading-relaxed text-muted">
            <li className="flex gap-2.5">
              <AlertTriangle size={15} className="mt-0.5 shrink-0 text-warn" />
              <span>
                {fullHistory.length} of {accounts.length} accounts returned full history. The rest
                returned only the provider's most recent transactions, so account-level statistics
                built on them would be incomplete.
              </span>
            </li>
            <li className="flex gap-2.5">
              <AlertTriangle size={15} className="mt-0.5 shrink-0 text-warn" />
              <span>
                {unresolvedTz.length} accounts have an unresolved broker timezone. Day boundaries on
                those accounts are the provider's, not a verified exchange clock.
              </span>
            </li>
            <li className="flex gap-2.5">
              <Check size={15} className="mt-0.5 shrink-0 text-pos" />
              <span>
                Open orders and recent history are stored with them, so strategy attribution from
                order comments stays attached to the account that reported it.
              </span>
            </li>
            <li className="flex gap-2.5">
              <Check size={15} className="mt-0.5 shrink-0 text-pos" />
              <span>
                {accounts.reduce((a, acc) => a + (acc.openOrders?.length ?? 0), 0)} open orders and{" "}
                {accounts.reduce((a, acc) => a + (acc.recentHistory?.length ?? 0), 0)} recent
                history rows are available for inspection.
              </span>
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
