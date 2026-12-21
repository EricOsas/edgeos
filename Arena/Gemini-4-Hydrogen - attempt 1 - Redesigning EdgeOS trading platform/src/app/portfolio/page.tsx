import { Suspense } from "react";
import { PortfolioWorkspace } from "@/components/PortfolioWorkspace";

export const dynamic = "force-dynamic";

export default function PortfolioPage() {
  return (
    <Suspense fallback={<div className="site-container py-12 text-xs text-[var(--muted)]">Loading Portfolio...</div>}>
      <PortfolioWorkspace />
    </Suspense>
  );
}
