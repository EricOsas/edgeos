import type { ReactNode } from "react";
import { WorkspaceShell } from "@/components/shell";
import { getProvenance } from "@/lib/data";
import { formatDate } from "@/lib/format";

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  const provenance = getProvenance();
  return (
    <WorkspaceShell dataStatus={`Evidence ${formatDate(provenance.strategiesGeneratedAt)}`}>
      {children}
    </WorkspaceShell>
  );
}
