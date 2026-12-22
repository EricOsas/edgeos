import type { Metadata } from "next";
import { WorkspaceChrome } from "@/components/shell/workspace-chrome";
import { EvidenceNotice } from "@/components/shell/evidence-notice";
import { listStrategies } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Workspace",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  const strategies = await listStrategies();

  const strategyLinks = strategies.map((s) => ({
    slug: s.slug,
    name: s.name,
    platforms: s.implementations.map((i) => i.platform).join(" · "),
  }));

  return (
    <WorkspaceChrome strategyLinks={strategyLinks}>
      <EvidenceNotice />
      {children}
    </WorkspaceChrome>
  );
}
