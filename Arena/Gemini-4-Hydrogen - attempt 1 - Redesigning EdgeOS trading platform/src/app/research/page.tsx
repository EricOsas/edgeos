import { Suspense } from "react";
import { ResearchWorkspace } from "@/components/ResearchWorkspace";

export const dynamic = "force-dynamic";

export default function ResearchPage() {
  return (
    <Suspense fallback={<div className="site-container py-12 text-xs text-[var(--muted)]">Loading Research Workspace...</div>}>
      <ResearchWorkspace />
    </Suspense>
  );
}
