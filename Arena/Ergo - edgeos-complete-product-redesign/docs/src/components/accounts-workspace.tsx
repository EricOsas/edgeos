"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Clock3, Landmark, ShieldAlert } from "lucide-react";
import type { AccountSnapshot, AccountsDocument, PropFirm } from "@/lib/data-types";
import { formatDate, formatDateTime, formatMoney } from "@/lib/format";
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, KeyValue, Stat } from "@/components/ui";
import { Dialog } from "@/components/overlays";

export function AccountsWorkspace({ document, firms, strategyLinks }: { document: AccountsDocument; firms: PropFirm[]; strategyLinks: Record<string, string> }) {
  const [account, setAccount] = useState<AccountSnapshot | null>(null);
  const [firm, setFirm] = useState<PropFirm | null>(null);
  const real = document.accounts.filter((item) => !item.demo);
  const usd = document.accounts.filter((item) => item.currency === "USD");
  const usdEquity = usd.reduce((sum, item) => sum + item.equity, 0);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card className="p-4"><Stat label="Account records" value={document.accounts.length} hint={`${real.length} real · ${document.accounts.length - real.length} demo`} /></Card>
        <Card className="p-4"><Stat label="USD account equity" value={formatMoney(usdEquity, { compact: true })} hint={`${usd.length} USD-denominated accounts`} /></Card>
        <Card className="p-4"><Stat label="Open orders" value={document.accounts.reduce((sum, item) => sum + item.openOrders, 0)} hint="Pending orders in the snapshot" /></Card>
        <Card className="p-4"><Stat label="Open trades" value={document.accounts.reduce((sum, item) => sum + item.openTrades, 0)} hint="Open positions in the snapshot" /></Card>
      </div>

      <Card>
        <CardHeader>
          <div><CardTitle>Account snapshots</CardTitle><CardDescription>Read-only Myfxbook EA Publisher records, with masked broker identifiers</CardDescription></div>
          <Badge tone={document.state === "connected" ? "positive" : "warning"}>{document.state}</Badge>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-xs">
            <thead>
              <tr className="border-b border-border bg-subtle text-[10px] uppercase tracking-[0.06em] text-subtle-foreground">
                <th className="px-5 py-3 font-medium">Account</th>
                <th className="px-3 py-3 font-medium">Type</th>
                <th className="px-3 py-3 text-right font-medium">Balance</th>
                <th className="px-3 py-3 text-right font-medium">Equity</th>
                <th className="px-3 py-3 text-right font-medium">Profit</th>
                <th className="px-3 py-3 font-medium">Activity</th>
                <th className="px-3 py-3 font-medium">Coverage</th>
                <th className="px-5 py-3 text-right font-medium">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {document.accounts.map((item) => (
                <tr key={item.id} className="density-row hover:bg-muted/50">
                  <td className="px-5"><div className="font-medium">{item.maskedBrokerId}</div><div className="text-[10px] text-subtle-foreground">{item.currency} · {item.sourceMethod}</div></td>
                  <td className="px-3"><Badge tone={item.demo ? "info" : "neutral"}>{item.demo ? "Demo" : "Real"}</Badge></td>
                  <td className="px-3 text-right tabular">{formatMoney(item.balance, { currency: item.currency === "USC" ? "USD" : item.currency })}{item.currency === "USC" ? " ¢" : ""}</td>
                  <td className="px-3 text-right font-medium tabular">{formatMoney(item.equity, { currency: item.currency === "USC" ? "USD" : item.currency })}{item.currency === "USC" ? " ¢" : ""}</td>
                  <td className={`px-3 text-right tabular ${item.profit >= 0 ? "text-positive" : "text-negative"}`}>{item.profit >= 0 ? "+" : ""}{item.profit.toFixed(2)}</td>
                  <td className="px-3 text-muted-foreground">{item.openTrades} open · {item.openOrders} orders</td>
                  <td className="px-3"><div className="text-muted-foreground">{item.historyCoverage.replace(/-/g, " ")}</div><div className="text-[10px] text-subtle-foreground">Timezone {item.brokerTimezoneStatus}</div></td>
                  <td className="px-5 text-right"><Button size="sm" variant="ghost" onClick={() => setAccount(item)}>Inspect</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-border px-5 py-3 text-[11px] text-subtle-foreground">
          <span className="inline-flex items-center gap-1.5"><Clock3 className="size-3.5" /> Last successful sync {formatDateTime(document.generatedAtUtc)}</span>
          <span>Provider timestamps: {document.accounts[0]?.providerLastUpdateText || "—"}</span>
          <span>Attribution: {document.accounts[0]?.attribution || "Unattributed"}</span>
        </div>
      </Card>

      <section>
        <div className="mb-4">
          <h2 className="text-base font-semibold">Prop-firm research and suitability</h2>
          <p className="mt-1 text-xs text-muted-foreground">Each program keeps its own targets, loss limits, payout conditions and deployment status. A strong standalone strategy can still be unsuitable here.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {firms.map((item) => (
            <Card key={item.slug} className="flex flex-col p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="grid size-9 place-items-center rounded-lg bg-accent-soft text-accent"><Landmark className="size-4" /></div>
                <Badge tone={item.status === "deployed" ? "positive" : item.status === "forward-evidence" ? "info" : "neutral"}>{item.statusLabel}</Badge>
              </div>
              <h3 className="mt-3 text-sm font-semibold">{item.name}</h3>
              <div className="mt-1 text-[11px] text-muted-foreground">{formatMoney(item.accountSize)} · {item.platform}</div>
              <div className="mt-4 flex-1">
                <div className="text-[10px] uppercase tracking-[0.06em] text-subtle-foreground">Research book</div>
                <div className="mt-1.5 space-y-1">
                  {item.recommendedBook.length ? item.recommendedBook.map((name) => (
                    strategyLinks[name] ? <Link key={name} href={strategyLinks[name]} className="block text-xs text-accent hover:underline">{name}</Link> : <div key={name} className="text-xs text-muted-foreground">{name}</div>
                  )) : <div className="text-xs text-muted-foreground">See rule model and book report</div>}
                </div>
              </div>
              <p className="mt-4 text-[11px] leading-4 text-muted-foreground">{item.recommendedNote}</p>
              <Button className="mt-4 w-full" size="sm" variant="secondary" onClick={() => setFirm(item)}>Rules and assumptions</Button>
            </Card>
          ))}
        </div>
      </section>

      <Card>
        <CardHeader>
          <div><CardTitle>How to read account suitability</CardTitle><CardDescription>The account rules and the strategy evidence answer different questions</CardDescription></div>
          <ShieldAlert className="size-4 text-warning" />
        </CardHeader>
        <CardContent className="grid gap-5 md:grid-cols-3">
          <Principle title="Separate evidence types" description="Backtests, simulated challenge paths, weekly demo/live captures and broker account snapshots are labelled independently. One cannot prove another." />
          <Principle title="Respect the binding constraint" description="Daily loss, static drawdown, minimum lot size, activity and payout rules can change the result even when the strategy's standalone metrics look strong." />
          <Principle title="Verify the current state" description="A deployment record shows what was verified at a point in time. This workspace does not maintain a terminal connection or confirm current positions." />
        </CardContent>
      </Card>

      <Dialog open={Boolean(account)} onClose={() => setAccount(null)} title={`Account ${account?.maskedBrokerId || ""}`} description="Historical read-only snapshot. No credentials or broker identifiers are stored in this workspace." width="max-w-2xl">
        {account ? (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              <Stat label="Balance" value={formatMoney(account.balance, { currency: account.currency === "USC" ? "USD" : account.currency })} />
              <Stat label="Equity" value={formatMoney(account.equity, { currency: account.currency === "USC" ? "USD" : account.currency })} />
              <Stat label="Profit" value={`${account.profit >= 0 ? "+" : ""}${account.profit.toFixed(2)}`} tone={account.profit >= 0 ? "positive" : "negative"} />
              <Stat label="Currency" value={account.currency} />
            </div>
            <div className="divide-y divide-border rounded-xl border border-border px-4">
              <KeyValue label="Account type" value={account.demo ? "Demo" : "Real"} />
              <KeyValue label="Source" value={`${account.sourceMethod} (${account.attribution})`} />
              <KeyValue label="Provider update" value={account.providerLastUpdateText} />
              <KeyValue label="Last successful sync" value={formatDateTime(account.lastSuccessfulSyncUtc)} />
              <KeyValue label="History coverage" value={account.historyCoverage.replace(/-/g, " ")} />
              <KeyValue label="Possible gap" value={account.possibleGap ? "Yes — verify before use" : "Not flagged in snapshot"} />
              <KeyValue label="Broker timezone" value={account.brokerTimezoneStatus} />
              <KeyValue label="Open trades / orders" value={`${account.openTrades} / ${account.openOrders}`} />
            </div>
            <div>
              <h4 className="text-xs font-semibold">Recent provider history</h4>
              {account.recentHistory.length ? (
                <div className="mt-2 overflow-x-auto rounded-xl border border-border">
                  <table className="w-full min-w-[560px] text-left text-[11px]">
                    <thead><tr className="border-b border-border bg-subtle text-subtle-foreground"><th className="px-3 py-2 font-medium">Time</th><th className="px-3 py-2 font-medium">Symbol</th><th className="px-3 py-2 font-medium">Action</th><th className="px-3 py-2 text-right font-medium">Price</th><th className="px-3 py-2 text-right font-medium">Profit</th></tr></thead>
                    <tbody className="divide-y divide-border">
                      {account.recentHistory.map((row, index) => (
                        <tr key={index}><td className="px-3 py-2 text-muted-foreground">{String(row.timeText || "—")}</td><td className="px-3 py-2">{String(row.symbol || "—")}</td><td className="px-3 py-2">{String(row.action || "—")}</td><td className="px-3 py-2 text-right tabular">{String(row.price ?? "—")}</td><td className={`px-3 py-2 text-right tabular ${Number(row.profit) >= 0 ? "text-positive" : "text-negative"}`}>{String(row.profit ?? "—")}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : <p className="mt-2 text-xs text-muted-foreground">No recent provider transactions in the snapshot.</p>}
              <p className="mt-2 text-[10px] leading-4 text-subtle-foreground">Comments and magic fields are partially unavailable in the source feed. Profit is shown as supplied and is not re-attributed to a strategy.</p>
            </div>
          </div>
        ) : null}
      </Dialog>

      <Dialog open={Boolean(firm)} onClose={() => setFirm(null)} title={firm?.name || "Account rules"} description={`${firm?.statusLabel || ""} · Rules checked ${String(firm?.rules.rules_checked_date || "see source")}`} width="max-w-3xl">
        {firm ? (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              <Stat label="Account size" value={formatMoney(firm.accountSize)} />
              <Stat label="Platform" value={firm.platform} />
              <Stat label="Status" value={firm.status === "simulation" ? "Simulation" : firm.status === "deployed" ? "Deployed" : "Evidence"} />
            </div>
            <div className="divide-y divide-border rounded-xl border border-border px-4">
              {Object.entries(firm.rules)
                .filter(([key, value]) => ["string", "number", "boolean"].includes(typeof value) && !["account"].includes(key))
                .map(([key, value]) => <KeyValue key={key} label={humanize(key)} value={formatRuleValue(key, value)} />)}
            </div>
            {Array.isArray(firm.rules.model_assumptions) ? (
              <div>
                <h4 className="text-xs font-semibold">Model assumptions and limits</h4>
                <ul className="mt-2 space-y-2">
                  {(firm.rules.model_assumptions as string[]).map((assumption, index) => <li key={index} className="flex gap-2 text-[11px] leading-5 text-muted-foreground"><span className="text-accent">·</span>{assumption}</li>)}
                </ul>
              </div>
            ) : null}
            <div className="flex items-center justify-between border-t border-border pt-4">
              <span className="text-[11px] text-muted-foreground">Rules checked {String(firm.rules.rules_checked_date || "see source")}</span>
              <a href={firm.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline">Open source research <ArrowUpRight className="size-3.5" /></a>
            </div>
          </div>
        ) : null}
      </Dialog>
    </div>
  );
}

function humanize(key: string) {
  return key.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatRuleValue(key: string, value: unknown) {
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "number") {
    if (key.includes("pct") || key.includes("split")) return `${(Number(value) * 100).toFixed(1)}%`;
    if (key.includes("usd") || key.includes("balance") || key.includes("target") || key.includes("loss") || key.includes("risk")) return formatMoney(Number(value));
    return String(value);
  }
  return String(value);
}

function Principle({ title, description }: { title: string; description: string }) {
  return <div><h3 className="text-xs font-semibold">{title}</h3><p className="mt-1.5 text-[11px] leading-5 text-muted-foreground">{description}</p></div>;
}
