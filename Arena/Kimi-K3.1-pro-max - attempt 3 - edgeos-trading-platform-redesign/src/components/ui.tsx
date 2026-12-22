import type { ReactNode } from "react";
import { ArrowUpRight, Database, Info } from "lucide-react";

export function PageHeader({ title, description, actions, eyebrow }: { title: string; description?: string; actions?: ReactNode; eyebrow?: string }) {
  return (
    <header className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div className="min-w-0">
        {eyebrow && <div className="section-label mb-1.5">{eyebrow}</div>}
        <h1 className="page-title">{title}</h1>
        {description && <p className="page-description">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export function SectionHeader({ label, title, copy, action }: { label?: string; title: string; copy?: string; action?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div>{label && <div className="section-label">{label}</div>}<h2 className="section-title">{title}</h2>{copy && <p className="section-copy">{copy}</p>}</div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function EvidenceNote({ children, href, label = "Source record" }: { children: ReactNode; href?: string; label?: string }) {
  return (
    <div className="notice mt-3">
      <Database size={14} className="mt-0.5 shrink-0 text-accent" />
      <div className="flex-1">{children}</div>
      {href && <a href={href} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center gap-1 text-accent hover:underline">{label}<ArrowUpRight size={12} /></a>}
    </div>
  );
}

export function EmptyState({ title, copy, action }: { title: string; copy: string; action?: ReactNode }) {
  return <div className="empty-state"><div><Info size={20} className="mx-auto mb-3 text-muted" /><div className="font-medium text-[var(--text)]">{title}</div><p className="mx-auto mt-1 max-w-md text-xs">{copy}</p>{action && <div className="mt-4">{action}</div>}</div></div>;
}

export function Metric({ label, value, note, tone }: { label: string; value: ReactNode; note?: string; tone?: "accent" | "danger" }) {
  return <div className="kpi"><div className="kpi-label">{label}</div><div className={`kpi-value metric ${tone === "accent" ? "text-accent" : tone === "danger" ? "text-danger" : ""}`}>{value}</div>{note && <div className="kpi-note">{note}</div>}</div>;
}
