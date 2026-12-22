"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp } from "lucide-react";
import { money, percent, ratio } from "@/lib/format";
import { usePreferences } from "@/components/theme/preferences-provider";

export type ResultRow = {
  key: string;
  slug: string;
  strategy: string;
  variant: string | null;
  platform: string;
  instrument: string;
  kind: string;
  period: string;
  net: number | null;
  dd: number | null;
  pf: number | null;
  sharpe: number | null;
  trades: number | null;
  tradesAvailable: boolean;
};

type SortKey = "strategy" | "platform" | "period" | "net" | "dd" | "pf" | "trades";

const COLUMNS: { key: SortKey; label: string; numeric?: boolean }[] = [
  { key: "strategy", label: "Strategy" },
  { key: "platform", label: "Platform" },
  { key: "period", label: "Period" },
  { key: "net", label: "Net P&L", numeric: true },
  { key: "dd", label: "Max DD", numeric: true },
  { key: "pf", label: "PF", numeric: true },
  { key: "trades", label: "Trades", numeric: true },
];

export function ResultsTable({ rows }: { rows: ResultRow[] }) {
  const { prefs } = usePreferences();
  const [sort, setSort] = useState<SortKey>("net");
  const [dir, setDir] = useState<"asc" | "desc">("desc");
  const [platform, setPlatform] = useState<"all" | "MT5" | "NT8">("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const out = rows.filter(
      (r) =>
        (platform === "all" || r.platform === platform) &&
        (q === "" ||
          r.strategy.toLowerCase().includes(q) ||
          r.instrument.toLowerCase().includes(q) ||
          r.key.toLowerCase().includes(q)),
    );
    out.sort((a, b) => {
      const av = a[sort];
      const bv = b[sort];
      if (av === null || av === undefined) return 1;
      if (bv === null || bv === undefined) return -1;
      const cmp =
        typeof av === "number" && typeof bv === "number"
          ? av - bv
          : String(av).localeCompare(String(bv));
      return dir === "asc" ? cmp : -cmp;
    });
    return out;
  }, [rows, sort, dir, platform, query]);

  const toggle = (key: SortKey) => {
    if (key === sort) setDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSort(key);
      setDir(key === "strategy" || key === "platform" || key === "period" ? "asc" : "desc");
    }
  };

  return (
    <div className="panel overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-2.5">
        <div className="seg" role="group" aria-label="Filter by platform">
          {(["all", "MT5", "NT8"] as const).map((p) => (
            <button key={p} type="button" aria-pressed={platform === p} onClick={() => setPlatform(p)}>
              {p === "all" ? "All platforms" : p}
            </button>
          ))}
        </div>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by strategy or instrument"
          className="field ml-auto max-w-[15rem]"
          aria-label="Filter results"
        />
        <span className="font-mono text-[11px] text-faint">
          {filtered.length}/{rows.length}
        </span>
      </div>

      <div className="max-h-[30rem] overflow-auto scrollbar-thin">
        <table className="data-table">
          <thead>
            <tr>
              {COLUMNS.map((col) => (
                <th
                  key={col.key}
                  aria-sort={sort === col.key ? (dir === "asc" ? "ascending" : "descending") : "none"}
                  className={col.numeric ? "text-right" : ""}
                >
                  <button
                    type="button"
                    onClick={() => toggle(col.key)}
                    className="inline-flex items-center gap-1 uppercase tracking-wider transition-colors hover:text-ink"
                  >
                    {col.label}
                    {sort === col.key ? (
                      dir === "asc" ? <ChevronUp size={11} /> : <ChevronDown size={11} />
                    ) : (
                      <span className="w-[11px]" />
                    )}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.key}>
                <td>
                  <Link href={`/workspace/library/${r.slug}`} className="link font-medium">
                    {r.strategy}
                  </Link>
                  {r.variant ? <span className="ml-1.5 text-xs text-faint">{r.variant}</span> : null}
                  <div className="mt-0.5 font-mono text-[10.5px] text-faint">{r.instrument}</div>
                </td>
                <td>
                  <span className="tag">{r.platform}</span>
                </td>
                <td className="font-mono text-[11.5px] text-muted">{r.period}</td>
                <td className={`num ${r.net !== null ? (r.net >= 0 ? "text-pos" : "text-neg") : "text-faint"}`}>
                  {money(r.net, prefs.numbers)}
                </td>
                <td className="num text-neg">{money(r.dd, prefs.numbers)}</td>
                <td className="num">{ratio(r.pf)}</td>
                <td className="num">
                  {r.trades !== null ? r.trades.toLocaleString() : "—"}
                  <span className="ml-1 text-[10px] text-faint">{r.tradesAvailable ? "rows" : "events"}</span>
                </td>
              </tr>
            ))}
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-sm text-faint">
                  No implementation matches that filter.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      <div className="border-t border-line px-4 py-2 text-[11.5px] leading-relaxed text-faint">
        Net P&L, drawdown and profit factor are copied from the export for each implementation.
        They are not summed across platforms: the MT5 and NinjaTrader runs are separate records of
        the same strategy, and adding them together would invent a result.{" "}
        {percent(rows.filter((r) => r.tradesAvailable).length / Math.max(rows.length, 1) * 100, 0)}{" "}
        of implementations carry trade-level rows.
      </div>
    </div>
  );
}
