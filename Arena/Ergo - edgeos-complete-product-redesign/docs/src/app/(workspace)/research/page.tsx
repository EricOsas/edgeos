import { getCatalog } from "@/lib/data";
import { listResearch } from "@/lib/server-data";
import { PageHeader, Badge } from "@/components/ui";
import { ResearchWorkspace } from "@/components/research-workspace";

export const dynamic = "force-dynamic";
export const metadata = { title: "Research" };

export default async function ResearchPage({ searchParams }: { searchParams: Promise<{ new?: string; strategy?: string }> }) {
  const params = await searchParams;
  const [cases, strategies] = await Promise.all([listResearch(), Promise.resolve(getCatalog())]);
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={<Badge tone="info">Evidence-first research</Badge>}
        title="Research"
        description="Turn a hypothesis into a traceable case. Record what would falsify it, attach the exact Library implementation, and keep the conclusion next to its limitations."
      />
      <ResearchWorkspace cases={cases} strategies={strategies} initialNew={params.new === "1"} initialStrategy={params.strategy || ""} />
    </div>
  );
}
