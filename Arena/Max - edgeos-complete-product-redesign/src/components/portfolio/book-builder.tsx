"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { EquityChart, type EquityPoint } from "@/components/charts/equity-chart";
import { money, percent, ratio } from "@/lib/format";
import { usePreferences } from "@/components/theme/preferences-provider";
import { EmptyState } from "@/components/ui/kit";

type Option = { key: string; label: string; net: number | null; dd: number | null; hasCurve: boolean };

type Preview = {
  method: string;
  curve: EquityPoint[];
  stats: { final: number; maxDrawdown: number; points: number; from: string; to: string };
  sleeves: Array<{ key: string; weight: number; standaloneNet: number | null; standaloneMaxDd: number | null; instrument: string; platform: string }>;
  correlation: { labels: string[]; matrix: number[][] };
  warnings: string[];
};

export function BookBuilder({ options }: { options: Option[] }) {
  const { prefs } = usePreferences();
  const router = useRouter();
  const [rows, setRows] = useState<{ key: string; weight: number }[]>([]);
  const [name, setName] = useState("");
  const [objective, setObjective] = useState("");
  const [preview, setPreview] = useState<Preview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (rows.length === 0) {
      setPreview(null);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch("/api/books", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sleeves: rows }),
          signal: controller.signal,
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error ?? "Preview failed.");
          return;
        }
        setError(null);
        setPreview(data);
      } catch {
        if (!controller.signal.aborted) setError("Preview could not be computed.");
      }
    }, 250);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [rows]);

  const add = (key: string) => {
    if (!key || rows.some((r) => r.key === key)) return;
    setRows((r) => [...r, { key, weight: 100 / (r.length + 1) }]);
  };

  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/books", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, objective, sleeves: rows }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not save the book.");
        return;
      }
      setSaved(true);
      setName("");
      setObjective("");
      setRows([]);
      setPreview(null);
      router.refresh();
      window.setTimeout(() => setSaved(false), 2500);
    } catch {
      setError("Could not reach the server.");
    } finally {
      setBusy(false);
    }
  };

  const total = rows.reduce((a, r) => a + r.weight, 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-[14rem] flex-1">
          <label className="label" htmlFor="book-name">
            Book name
          </label>
          <input
            id="book-name"
            className="field mt-1.5"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Overnight book"
            maxLength={60}
          />
        </div>
        <div className="min-w-[16rem] flex-[2]">
          <label className="label" htmlFor="book-objective">
            Objective and constraints
          </label>
          <input
            id="book-objective"
            className="field mt-1.5"
            value={objective}
            onChange={(e) => setObjective(e.target.value)}
            placeholder="What this book is for, and what it must not do"
            maxLength={200}
          />
        </div>
        <div className="min-w-[14rem] flex-1">
          <label className="label" htmlFor="book-add">
            Add a sleeve
          </label>
          <select
            id="book-add"
            className="field mt-1.5"
            value=""
            onChange={(e) => add(e.target.value)}
          >
            <option value="">Choose an implementation…</option>
            {options
              .filter((o) => !rows.some((r) => r.key === o.key))
              .map((o) => (
                <option key={o.key} value={o.key}>
                  {o.label}
                </option>
              ))}
          </select>
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          title="No sleeves yet"
          body="Add two or more implementations to see how their recorded curves behave together. Weights are shares of historical risk, not money at a broker."
          compact
        />
      ) : (
        <>
          <div className="panel overflow-hidden">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Implementation</th>
                  <th className="text-right">Standalone net</th>
                  <th className="text-right">Standalone max DD</th>
                  <th className="w-[13rem]">Weight %</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const opt = options.find((o) => o.key === row.key);
                  return (
                    <tr key={row.key}>
                      <td>
                        <div className="text-[13px] font-medium">{opt?.label ?? row.key}</div>
                        <div className="font-mono text-[10.5px] text-faint">{row.key}</div>
                      </td>
                      <td className={`num ${ (opt?.net ?? 0) >= 0 ? "text-pos" : "text-neg"}`}>
                        {money(opt?.net, prefs.numbers)}
                      </td>
                      <td className="num text-neg">{money(opt?.dd, prefs.numbers)}</td>
                      <td>
                        <div className="flex items-center gap-2">
                          <input
                            type="range"
                            min={0}
                            max={100}
                            step={1}
                            value={Math.round(row.weight)}
                            aria-label={`Weight for ${row.key}`}
                            onChange={(e) =>
                              setRows((r) =>
                                r.map((x) => (x.key === row.key ? { ...x, weight: Number(e.target.value) } : x)),
                              )
                            }
                            className="w-full accent-[var(--accent)]"
                          />
                          <span className="w-10 shrink-0 text-right font-mono text-[12px] tabular-nums">
                            {Math.round(row.weight)}%
                          </span>
                        </div>
                      </td>
                      <td className="text-right">
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          aria-label={`Remove ${row.key}`}
                          onClick={() => setRows((r) => r.filter((x) => x.key !== row.key))}
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="flex items-center justify-between border-t border-line px-4 py-2.5 text-[12.5px]">
              <span className={Math.abs(total - 100) > 0.5 ? "text-warn" : "text-faint"}>
                Total {Math.round(total)}% {Math.abs(total - 100) > 0.5 ? "· normalised on save" : ""}
              </span>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={rows.length === 0 || name.trim().length < 3 || busy}
                onClick={save}
              >
                <Plus size={14} />
                {busy ? "Saving…" : "Save book"}
              </button>
            </div>
          </div>

          {error ? (
            <div className="rounded-md border border-neg/40 bg-surface-2 px-3 py-2.5 text-[13px] text-neg" role="alert">
              {error}
            </div>
          ) : null}
          {saved ? (
            <div className="rounded-md border border-pos/40 bg-surface-2 px-3 py-2.5 text-[13px] text-pos" role="status">
              Book saved. It appears in the list below.
            </div>
          ) : null}

          {preview ? (
            <div className="space-y-4">
              <div className="panel px-4 py-4 sm:px-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-sm font-semibold">Combined historical behaviour</h3>
                  <div className="flex gap-5 text-[13px]">
                    <span>
                      <span className="label mr-1.5">Net</span>
                      <span className="font-mono tabular-nums">{preview.stats.final.toFixed(1)} u</span>
                    </span>
                    <span>
                      <span className="label mr-1.5">Max DD</span>
                      <span className="font-mono tabular-nums text-neg">
                        {preview.stats.maxDrawdown.toFixed(2)} u
                      </span>
                    </span>
                    <span>
                      <span className="label mr-1.5">Window</span>
                      <span className="font-mono text-faint">
                        {preview.stats.from} → {preview.stats.to}
                      </span>
                    </span>
                  </div>
                </div>
                <div className="mt-3">
                  <EquityChart points={preview.curve} height={240} showDrawdown={false} />
                </div>
                <p className="mt-2 text-[11.5px] leading-relaxed text-faint">{preview.method}</p>
                {preview.warnings.length ? (
                  <ul className="mt-2 space-y-1 text-[12px] text-warn">
                    {preview.warnings.map((w) => (
                      <li key={w}>{w}</li>
                    ))}
                  </ul>
                ) : null}
              </div>

              <div className="panel px-4 py-4 sm:px-5">
                <h3 className="text-sm font-semibold">Daily P&L correlation</h3>
                <p className="mt-1 text-[12.5px] text-muted">
                  Days without activity count as zero, so a strategy that did not trade reads as
                  flat rather than missing.
                </p>
                <div className="mt-3 overflow-x-auto scrollbar-thin">
                  <table className="data-table w-auto">
                    <thead>
                      <tr>
                        <th />
                        {preview.correlation.labels.map((l) => (
                          <th key={l} className="max-w-[7rem] truncate" title={l}>
                            {l.split("::")[1] ?? l}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {preview.correlation.matrix.map((row, i) => (
                        <tr key={preview.correlation.labels[i]}>
                          <td className="max-w-[10rem] truncate font-mono text-[11.5px]" title={preview.correlation.labels[i]}>
                            {preview.correlation.labels[i]}
                          </td>
                          {row.map((v, j) => (
                            <td
                              key={j}
                              className={`num text-[12.5px] ${i === j ? "text-faint" : Math.abs(v) > 0.5 ? "text-warn" : ""}`}
                              style={{
                                background:
                                  i === j
                                    ? "transparent"
                                    : `color-mix(in srgb, var(--accent) ${Math.round(Math.abs(v) * 22)}%, transparent)`,
                              }}
                            >
                              {v.toFixed(2)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}

export function bookWeightPercent(weights: number[]) {
  const total = weights.reduce((a, b) => a + b, 0) || 1;
  return weights.map((w) => percent((w / total) * 100, 0));
}

export function pf(v: number | null) {
  return ratio(v);
}
