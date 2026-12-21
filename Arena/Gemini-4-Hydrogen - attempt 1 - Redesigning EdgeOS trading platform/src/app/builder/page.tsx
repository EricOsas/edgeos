import { Suspense } from "react";
import { BuilderWorkspace } from "@/components/BuilderWorkspace";

export const dynamic = "force-dynamic";

export default function BuilderPage() {
  return (
    <Suspense fallback={<div className="site-container py-12 text-xs text-[var(--muted)]">Loading AI Builder...</div>}>
      <BuilderWorkspace />
    </Suspense>
  );
}
