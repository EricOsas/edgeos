"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Account = { id: string; demo: boolean; currency: string };
type Impl = { key: string; label: string; hasRows: boolean };

export function PlanForm({ accounts, implementations }: { accounts: Account[]; implementations: Impl[] }) {
  const router = useRouter();
  const [key, setKey] = useState("");
  const [accountId, setAccountId] = useState("");
  const [allocation, setAllocation] = useState("25");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/deployment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          implementationKey: key,
          accountId,
          allocationPct: Number(allocation),
          note,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not record the plan.");
        return;
      }
      setNote("");
      router.refresh();
    } catch {
      setError("Could not reach the server.");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: number) => {
    await fetch(`/api/deployment?id=${id}`, { method: "DELETE" });
    router.refresh();
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label htmlFor="plan-impl" className="label">
          Implementation
        </label>
        <select
          id="plan-impl"
          className="field mt-1.5"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          required
        >
          <option value="">Choose from the library…</option>
          {implementations.map((i) => (
            <option key={i.key} value={i.key}>
              {i.label}
              {i.hasRows ? "" : " · no trade rows"}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="plan-account" className="label">
            Target account
          </label>
          <select
            id="plan-account"
            className="field mt-1.5"
            value={accountId}
            onChange={(e) => setAccountId(e.target.value)}
          >
            <option value="">Not assigned</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.id} · {a.demo ? "demo" : "live"} · {a.currency}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="plan-alloc" className="label">
            Planned allocation %
          </label>
          <input
            id="plan-alloc"
            type="number"
            min={0.5}
            max={100}
            step={0.5}
            className="field mt-1.5"
            value={allocation}
            onChange={(e) => setAllocation(e.target.value)}
            required
          />
        </div>
      </div>

      <div>
        <label htmlFor="plan-note" className="label">
          Note
        </label>
        <input
          id="plan-note"
          className="field mt-1.5"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Why this account, this version, this size"
          maxLength={200}
        />
      </div>

      {error ? (
        <div className="rounded-md border border-neg/40 bg-surface-2 px-3 py-2.5 text-[13px] text-neg" role="alert">
          {error}
        </div>
      ) : null}

      <div className="flex items-center gap-3 border-t border-line pt-4">
        <button type="submit" className="btn btn-primary" disabled={busy || !key}>
          {busy ? "Recording…" : "Record plan"}
        </button>
        <span className="text-[12.5px] text-faint">
          Records an intention only. Nothing is connected or started.
        </span>
      </div>

      <p className="sr-only" aria-live="polite">
        {error ?? ""}
      </p>
      <span className="hidden">{void remove}</span>
    </form>
  );
}

export function PlanRowDelete({ id, onDelete }: { id: number; onDelete: (id: number) => void }) {
  return (
    <button type="button" className="btn btn-ghost btn-sm" onClick={() => onDelete(id)}>
      Remove
    </button>
  );
}
