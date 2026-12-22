"use client";

import type { ReactNode } from "react";
import { metric } from "@/lib/metrics";

export function SectionHeading({
  title,
  description,
  actions,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        {description ? (
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function Stat({
  label,
  value,
  hint,
  tone,
  metricKey,
  align = "left",
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  tone?: "pos" | "neg" | "warn" | "muted";
  metricKey?: string;
  align?: "left" | "right";
}) {
  const toneClass =
    tone === "pos" ? "text-pos" : tone === "neg" ? "text-neg" : tone === "warn" ? "text-warn" : "";
  return (
    <div className={align === "right" ? "text-right" : ""}>
      <div className="flex items-center gap-1.5">
        <span className="label">{label}</span>
        {metricKey ? <MetricTip metricKey={metricKey} /> : null}
      </div>
      <div className={`mt-1 font-mono text-xl font-medium tabular-nums ${toneClass}`}>{value}</div>
      {hint ? <div className="mt-0.5 text-xs text-faint">{hint}</div> : null}
    </div>
  );
}

/** Hover or focus the question mark for the definition behind a figure. */
export function MetricTip({ metricKey }: { metricKey: string }) {
  const def = metric(metricKey);
  if (!def) return null;
  return (
    <span className="group relative inline-flex">
      <button
        type="button"
        aria-label={`What is ${def.label}?`}
        className="grid h-3.5 w-3.5 place-items-center rounded-full border border-line text-[9px] font-semibold text-faint transition-colors hover:border-accent hover:text-accent"
      >
        ?
      </button>
      <span
        role="tooltip"
        className="pointer-events-none absolute left-1/2 top-full z-40 mt-2 hidden w-64 -translate-x-1/2 rounded-md border border-line bg-raised p-3 text-left text-xs font-normal normal-case leading-relaxed text-muted shadow-[var(--shadow-md)] group-hover:block group-focus-within:block"
      >
        <span className="block font-medium text-ink">{def.label}</span>
        <span className="mt-1 block">{def.definition}</span>
        {def.caveat ? (
          <span className="mt-1.5 block border-t border-line pt-1.5 text-faint">{def.caveat}</span>
        ) : null}
      </span>
    </span>
  );
}

export function EmptyState({
  title,
  body,
  action,
  compact,
}: {
  title: string;
  body: ReactNode;
  action?: ReactNode;
  compact?: boolean;
}) {
  return (
    <div
      className={`rounded-lg border border-dashed border-line-strong bg-surface-2 ${compact ? "px-4 py-6" : "px-6 py-10"}`}
    >
      <div className="mx-auto max-w-lg text-center">
        <h3 className="text-sm font-semibold">{title}</h3>
        <div className="mt-1.5 text-sm leading-relaxed text-muted">{body}</div>
        {action ? <div className="mt-4 flex justify-center gap-2">{action}</div> : null}
      </div>
    </div>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-md bg-[color-mix(in_srgb,var(--line)_70%,transparent)] ${className}`}
      style={{ animationDuration: "1.4s" }}
    />
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label?: string;
}) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          aria-pressed={value === opt.value}
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

/** Evidence type chips. The product never presents one evidence type as another. */
export function EvidenceTag({ kind }: { kind: "export" | "snapshot" | "planned" | "missing" | "user" }) {
  const map = {
    export: { cls: "tag-accent", text: "Historical export" },
    snapshot: { cls: "tag-warn", text: "Account snapshot" },
    planned: { cls: "", text: "Planned — not evidence" },
    missing: { cls: "tag-neg", text: "No data" },
    user: { cls: "tag-pos", text: "Your record" },
  } as const;
  const item = map[kind];
  return <span className={`tag ${item.cls}`}>{item.text}</span>;
}

export function Toolbar({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-2.5">{children}</div>
  );
}
