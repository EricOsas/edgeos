"use client";

import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Download, Search, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { EmptyState, SectionHeader } from "./ui";
import type { StrategyStream } from "@/lib/strategies";
import { duration, money, number, signedMoney } from "@/lib/format";

type Trade = { id: string; side: string; entryTimestamp: string; exitTimestamp: string; quantity: number; nativePnl: number; grossPnl: number; commission: number; swap: number; mae: number | null; mfe: number | null; sourceFile: string; pairingWarning: string; durationSeconds: number; rMultiple: number; livePnl: number; riskUnit: number };
type Response = { rows: Trade[]; total: number; page: number; pages: number; evidence: string; source: string; error?: string };

export function TradeLedger({ strategy }: { strategy: StrategyStream }) {
  const [outcome, setOutcome] = useState("all");
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Response | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<Trade | null>(null);

  const load = useCallback(() => {
    setLoading(true); setError("");
    fetch(`/api/trades?id=${encodeURIComponent(strategy.id)}&outcome=${outcome}&q=${encodeURIComponent(submitted)}&page=${page}&limit=40`).then(async (response) => { const body = await response.json(); if (!response.ok) throw new Error(body.error); return body as Response; }).then(setData).catch((reason: Error) => setError(reason.message)).finally(() => setLoading(false));
  }, [strategy.id, outcome, submitted, page]);
  useEffect(load, [load]);
  useEffect(() => { setPage(1); }, [outcome, submitted]);

  const exportPage = () => {
    if (!data?.rows.length) return;
    const headers = ["entry_timestamp", "exit_timestamp", "side", "quantity", "duration_seconds", "native_pnl", "normalized_pnl", "r_multiple", "gross_pnl", "commission", "swap", "mae", "mfe", "source_file", "pairing_warning"];
    const rows = data.rows.map((trade) => [trade.entryTimestamp, trade.exitTimestamp, trade.side, trade.quantity, trade.durationSeconds, trade.nativePnl, trade.livePnl, trade.rMultiple, trade.grossPnl, trade.commission, trade.swap, trade.mae ?? "", trade.mfe ?? "", trade.sourceFile, trade.pairingWarning]);
    const csv = [headers, ...rows].map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); const anchor = document.createElement("a"); anchor.href = url; anchor.download = `${strategy.id}-trades-page-${page}.csv`; anchor.click(); URL.revokeObjectURL(url);
  };

  return <section>
    <SectionHeader label="Completed trades" title="Normalized trade ledger" copy="Every row comes from the completed-trade export. Select a trade for costs, excursions, duration and pairing notes." action={<button className="btn btn-sm" onClick={exportPage} disabled={!data?.rows.length}><Download size={12} />Export page</button>} />
    <div className="panel mb-3 flex flex-col gap-2 p-2.5 sm:flex-row sm:items-center">
      <div className="segmented">{["all", "winners", "losers"].map((item) => <button key={item} data-active={outcome === item} onClick={() => setOutcome(item)}>{item === "all" ? "All" : item === "winners" ? "Winners" : "Losers"}</button>)}</div>
      <form className="relative ml-auto w-full sm:w-[280px]" onSubmit={(event) => { event.preventDefault(); setSubmitted(query); }}><Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" /><input className="input !pl-8" placeholder="Date, side or source file" value={query} onChange={(event) => setQuery(event.target.value)} /></form>
    </div>
    {error ? <EmptyState title="Trade records unavailable" copy={`${error} No trades have been reconstructed from aggregate statistics.`} action={<button className="btn" onClick={load}>Try again</button>} /> : <div className="panel table-scroll relative min-h-[300px]">
      <table className="data-table min-w-[900px]"><thead><tr><th>Exit timestamp</th><th>Side</th><th className="text-right">Qty</th><th className="text-right">Duration</th><th className="text-right">Native P&L</th><th className="text-right">Normalized P&L</th><th className="text-right">R multiple</th><th>Source</th></tr></thead><tbody>{data?.rows.map((trade) => <tr key={trade.id} className="cursor-pointer" onClick={() => setSelected(trade)}><td><div className="data-cell primary-cell">{trade.exitTimestamp}</div><div className="data-cell text-[9px] text-muted">Entered {trade.entryTimestamp}</div></td><td><span className={`badge ${trade.side === "Long" ? "badge-accent" : ""}`}>{trade.side}</span></td><td className="data-cell text-right">{trade.quantity}</td><td className="data-cell text-right">{duration(trade.durationSeconds)}</td><td className={`data-cell text-right ${trade.nativePnl >= 0 ? "text-accent" : "text-danger"}`}>{signedMoney(trade.nativePnl, 2)}</td><td className={`data-cell text-right ${trade.livePnl >= 0 ? "text-accent" : "text-danger"}`}>{signedMoney(trade.livePnl, 2)}</td><td className={`data-cell text-right ${trade.rMultiple >= 0 ? "text-accent" : "text-danger"}`}>{trade.rMultiple >= 0 ? "+" : ""}{number(trade.rMultiple, 3)}R</td><td><span className="block max-w-[190px] truncate text-[10px]" title={trade.sourceFile}>{trade.sourceFile}</span>{trade.pairingWarning && <span className="badge badge-warning mt-1">Pairing note</span>}</td></tr>)}</tbody></table>
      {loading && <div className="absolute inset-0 grid place-items-center bg-[var(--bg-elevated)]/75 backdrop-blur-sm"><div className="h-5 w-5 animate-spin rounded-full border border-[var(--line-strong)] border-t-[var(--accent)]" /></div>}
      {!loading && !data?.rows.length && <EmptyState title="No trades in this view" copy="Change the outcome or search filter. No placeholder records are shown." />}
      <div className="flex items-center gap-3 border-t border-[var(--line)] px-3 py-2.5"><span className="text-[10px] text-muted">{data?.total.toLocaleString() ?? "—"} completed trades</span><div className="ml-auto flex items-center gap-2"><button className="icon-btn !h-7 !w-7" disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}><ChevronLeft size={13} /></button><span className="data-cell text-[10px]">{page} / {data?.pages ?? 1}</span><button className="icon-btn !h-7 !w-7" disabled={page >= (data?.pages ?? 1)} onClick={() => setPage((value) => value + 1)}><ChevronRight size={13} /></button></div></div>
    </div>}
    {data && <div className="mt-3 text-[10px] text-muted">{data.evidence} · {data.source}</div>}

    <AnimatePresence>{selected && <>
      <motion.div className="drawer-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelected(null)} />
      <motion.div role="dialog" aria-modal="true" className="modal-panel fixed left-1/2 top-1/2 z-[90] max-h-[88vh] w-[min(600px,calc(100vw-24px))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[14px]" initial={{ opacity: 0, scale: .97, x: "-50%", y: "-48%" }} animate={{ opacity: 1, scale: 1, x: "-50%", y: "-50%" }} exit={{ opacity: 0, scale: .98, x: "-50%", y: "-48%" }}>
        <div className="flex items-start gap-3 border-b border-[var(--line)] p-4"><div><div className="section-label">Completed trade · {selected.side}</div><h3 className="mt-1 text-base font-medium">{selected.exitTimestamp}</h3><div className="mt-1 text-[10px] text-muted">{strategy.name} · {strategy.platform} · {strategy.instrument}</div></div><button className="icon-btn ml-auto" onClick={() => setSelected(null)}><X size={15} /></button></div>
        <div className="grid grid-cols-2 gap-px bg-[var(--line)] sm:grid-cols-3">{[["Entry", selected.entryTimestamp], ["Exit", selected.exitTimestamp], ["Duration", duration(selected.durationSeconds)], ["Quantity", String(selected.quantity)], ["Native P&L", signedMoney(selected.nativePnl, 2)], ["Normalized P&L", signedMoney(selected.livePnl, 2)], ["R multiple", `${number(selected.rMultiple, 4)}R`], ["Gross P&L", signedMoney(selected.grossPnl, 2)], ["Commission", money(selected.commission, 2)], ["Swap", money(selected.swap, 2)], ["MAE", selected.mae === null ? "Unavailable" : money(selected.mae, 2)], ["MFE", selected.mfe === null ? "Unavailable" : money(selected.mfe, 2)]].map(([label, value]) => <div key={label} className="bg-[var(--bg-elevated)] p-3.5"><div className="text-[9px] uppercase tracking-wider text-muted">{label}</div><div className="data-cell mt-1 break-words text-[11px] text-[var(--text)]">{value}</div></div>)}</div>
        <div className="p-4"><div className="section-label">Source and completeness</div><p className="mt-2 break-words text-[11px] text-soft">{selected.sourceFile}</p>{selected.pairingWarning ? <div className="notice notice-warning mt-3">{selected.pairingWarning}</div> : <div className="notice mt-3">No pairing warning is recorded for this row.</div>}<div className="notice mt-2">The normalized ledger has no entry or exit price fields. EdgeOS does not invent them or draw approximate execution markers on a candlestick chart.</div></div>
      </motion.div>
    </>}</AnimatePresence>
  </section>;
}
