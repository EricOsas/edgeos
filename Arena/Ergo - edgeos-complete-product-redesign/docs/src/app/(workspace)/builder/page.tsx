import { getCatalog } from "@/lib/data";
import { listDrafts } from "@/lib/server-data";
import { PageHeader, Badge } from "@/components/ui";
import { BuilderWorkspace } from "@/components/builder-workspace";

export const dynamic = "force-dynamic";
export const metadata = { title: "AI Builder" };

export default async function BuilderPage() {
  const drafts = await listDrafts();
  const catalog = getCatalog();
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={<Badge tone="accent">Structured strategy development</Badge>}
        title="AI Builder"
        description="Turn an idea into a testable brief: market, logic, risk, parameters and the condition that would falsify it. Save the draft, then continue it as a research case."
      />
      <BuilderWorkspace
        drafts={drafts}
        strategies={catalog.map((strategy) => ({ key: strategy.key, name: strategy.name, platform: strategy.platform }))}
        aiConfigured={Boolean(process.env.COARENA_API_KEY)}
      />
    </div>
  );
}
