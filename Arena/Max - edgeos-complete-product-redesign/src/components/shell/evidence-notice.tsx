"use client";

import { X } from "lucide-react";
import { usePreferences } from "@/components/theme/preferences-provider";

const NOTE =
  "Everything in this workspace comes from EdgeOS exports and account snapshots loaded from the repository. Figures are historical results and account readings, never live trading performance.";

export function EvidenceNotice() {
  const { prefs, setPref } = usePreferences();
  if (!prefs.evidence) return null;

  return (
    <div
      className="mb-5 flex items-start gap-2.5 rounded-lg border border-line bg-surface-2 px-3.5 py-2.5 text-xs leading-relaxed text-muted"
      role="note"
    >
      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
      <span className="min-w-0 flex-1">{NOTE}</span>
      <button
        type="button"
        onClick={() => setPref("evidence", false)}
        className="btn btn-ghost btn-sm shrink-0"
        aria-label="Hide the evidence notice"
        title="You can turn it back on in Settings"
      >
        <X size={14} />
        Hide
      </button>
    </div>
  );
}
