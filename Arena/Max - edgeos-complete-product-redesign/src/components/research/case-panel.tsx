"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Case = {
  id: number;
  slug: string;
  title: string;
  thesis: string;
  falsification: string;
  status: string;
  notes: Array<{ at: string; body: string }>;
  conclusion: string | null;
  limitations: string | null;
};

export function CasePanel({ initial }: { initial: Case }) {
  const router = useRouter();
  const [status, setStatus] = useState(initial.status);
  const [note, setNote] = useState("");
  const [conclusion, setConclusion] = useState(initial.conclusion ?? "");
  const [limitations, setLimitations] = useState(initial.limitations ?? "");
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const save = async (patch: Record<string, unknown>, success: string) => {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/research", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: initial.slug, ...patch }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error ?? "Could not save.");
        return;
      }
      setStatus(data.case.status);
      setMessage(success);
      router.refresh();
    } catch {
      setMessage("Could not reach the server.");
    } finally {
      setBusy(false);
      window.setTimeout(() => setMessage(null), 2500);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="label">Status</span>
        <div className="seg" role="group" aria-label="Case status">
          {["open", "concluded", "abandoned"].map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={status === s}
              onClick={() => {
                setStatus(s);
                save({ status: s }, "Status updated.");
              }}
            >
              {s}
            </button>
          ))}
        </div>
        <span className="ml-auto text-[12.5px] text-faint" aria-live="polite">
          {message ?? (busy ? "Saving…" : "")}
        </span>
      </div>

      <section>
        <h2 className="label border-b border-line pb-2">Notes</h2>
        <ul className="mt-3 space-y-3">
          {(initial.notes ?? []).length === 0 ? (
            <li className="text-[13px] text-faint">
              No notes yet. Add the observation you do not want to forget.
            </li>
          ) : (
            (initial.notes ?? []).map((n, i) => (
              <li key={i} className="rounded-md border border-line bg-surface-2 px-3 py-2.5">
                <div className="font-mono text-[11px] text-faint">{n.at.slice(0, 16).replace("T", " ")}</div>
                <p className="mt-1 whitespace-pre-wrap text-[13px] leading-relaxed">{n.body}</p>
              </li>
            ))
          )}
        </ul>
        <div className="mt-3 flex gap-2">
          <input
            className="field"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add a note"
            aria-label="New note"
            maxLength={2000}
          />
          <button
            type="button"
            className="btn"
            disabled={note.trim().length < 3 || busy}
            onClick={async () => {
              await save({ note }, "Note added.");
              setNote("");
            }}
          >
            Add
          </button>
        </div>
      </section>

      <section>
        <h2 className="label border-b border-line pb-2">Conclusion</h2>
        <textarea
          className="field mt-3"
          rows={4}
          value={conclusion}
          onChange={(e) => setConclusion(e.target.value)}
          placeholder="What did the evidence show? Write it even if it killed the idea."
          aria-label="Conclusion"
        />
        <label className="label mt-4 block" htmlFor="case-limitations">
          Limitations of that conclusion
        </label>
        <textarea
          id="case-limitations"
          className="field mt-1.5"
          rows={3}
          value={limitations}
          onChange={(e) => setLimitations(e.target.value)}
          placeholder="Sample period, instrument, data source, anything that would change the answer."
        />
        <div className="mt-3 flex items-center gap-3">
          <button
            type="button"
            className="btn btn-primary"
            disabled={busy}
            onClick={() => save({ conclusion, limitations }, "Conclusion saved.")}
          >
            Save conclusion
          </button>
          <button
            type="button"
            className="btn"
            disabled={busy}
            onClick={async () => {
              if (!window.confirm("Delete this case? The original exports are untouched.")) return;
              await fetch(`/api/research?slug=${encodeURIComponent(initial.slug)}`, { method: "DELETE" });
              router.push("/workspace/research");
              router.refresh();
            }}
          >
            Delete case
          </button>
        </div>
      </section>
    </div>
  );
}
