import { getAccounts, getCatalog, getPropFirms } from "@/lib/data";
import { PageHeader, Badge } from "@/components/ui";
import { AccountsWorkspace } from "@/components/accounts-workspace";
import { formatDateTime } from "@/lib/format";

export const metadata = { title: "Accounts" };

export default function AccountsPage() {
  const document = getAccounts();
  const firms = getPropFirms();
  const catalog = getCatalog();
  const strategyLinks: Record<string, string> = {};
  for (const firm of firms) {
    for (const name of firm.recommendedBook) {
      const match = catalog.find((strategy) => strategy.name === name) || (name === "Gold X9" ? catalog.find((strategy) => strategy.name === "Gold X9 (Low)") : null);
      if (match) strategyLinks[name] = `/strategies/${match.slug}`;
    }
  }

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow={<Badge tone="info">Read-only account evidence</Badge>}
        title="Accounts & Prop Firms"
        description="Review historical account snapshots and the rule models used for prop-firm research. Suitability depends on the account, its current stage and the evidence available."
      />
      <div className="flex items-start gap-3 rounded-xl border border-warning/30 bg-[var(--warning-soft)] px-4 py-3 text-xs leading-5 text-warning">
        <span className="mt-0.5">⚠</span>
        <div>
          <span className="font-medium">This is not a live account monitor.</span> The latest publisher snapshot is {formatDateTime(document.generatedAtUtc)}. Balances, orders and equity may have changed. Direct MT5 connectivity and complete history are not available in this deployment.
        </div>
      </div>
      <AccountsWorkspace document={document} firms={firms} strategyLinks={strategyLinks} />
    </div>
  );
}
