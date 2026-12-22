"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AreaSeries, ColorType, CrosshairMode, createChart, type IChartApi, type Time } from "lightweight-charts";
import { CalendarDays, Expand } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { money } from "@/lib/format";

export type EquityPoint = { date: string; equity: number; drawdown: number; dailyPnl: number };
export type EquityResponse = {
  points: EquityPoint[];
  metrics: { netPnl: number; maxDrawdown: number; dailyPf: number | null; dailySharpe: number | null; positiveMonths: number | null; worstDay: number; activeDays: number };
  episodes: { peakDate: string; troughDate: string; recoveryDate: string | null; depth: number; durationDays: number }[];
  evidence: string;
  strategies: { id: string; name: string; platform: string }[];
};
type Range = "1Y" | "3Y" | "ALL";

export function EvidenceCurve({ ids, weights, compact = false, onLoad, showModes = true }: { ids: string[]; weights?: number[]; compact?: boolean; onLoad?: (data: EquityResponse) => void; showModes?: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const loadedRef = useRef(onLoad);
  loadedRef.current = onLoad;
  const { preferences } = useTheme();
  const [data, setData] = useState<EquityResponse | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<"equity" | "drawdown">("equity");
  const [range, setRange] = useState<Range>("ALL");
  const [date, setDate] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const key = ids.join(",");
  const weightKey = weights?.join(",") ?? "";

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError("");
    fetch(`/api/equity?ids=${encodeURIComponent(ids.join(","))}${weights?.length ? `&weights=${weights.join(",")}` : ""}`, { signal: controller.signal })
      .then(async (response) => { const body = await response.json(); if (!response.ok) throw new Error(body.error); return body as EquityResponse; })
      .then((body) => { setData(body); loadedRef.current?.(body); })
      .catch((reason: unknown) => { if (reason instanceof Error && reason.name !== "AbortError") setError(reason.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, weightKey, reloadKey]);

  const filtered = useCallback(() => {
    if (!data) return [];
    if (range === "ALL") return data.points;
    const end = new Date(`${data.points.at(-1)?.date}T00:00:00Z`);
    end.setUTCFullYear(end.getUTCFullYear() - (range === "1Y" ? 1 : 3));
    const cutoff = end.toISOString().slice(0, 10);
    return data.points.filter((point) => point.date >= cutoff);
  }, [data, range]);

  useEffect(() => {
    const points = filtered();
    if (!containerRef.current || !points.length) return;
    const styles = getComputedStyle(document.documentElement);
    const accent = styles.getPropertyValue("--accent").trim();
    const muted = styles.getPropertyValue("--muted").trim();
    const line = styles.getPropertyValue("--line").trim();
    const chart = createChart(containerRef.current, {
      width: containerRef.current.clientWidth, height: compact ? 240 : 310,
      layout: { background: { type: ColorType.Solid, color: "transparent" }, textColor: muted, fontSize: 10, attributionLogo: false },
      grid: { vertLines: { color: line }, horzLines: { color: line } },
      crosshair: { mode: CrosshairMode.Normal, vertLine: { color: accent, labelBackgroundColor: accent }, horzLine: { color: accent, labelBackgroundColor: accent } },
      rightPriceScale: { borderColor: line }, timeScale: { borderColor: line, rightOffset: 3, minBarSpacing: .1 },
      localization: { priceFormatter: (value: number) => money(value) },
    });
    chartRef.current = chart;
    const series = chart.addSeries(AreaSeries, { lineColor: accent, topColor: `${accent}38`, bottomColor: `${accent}03`, lineWidth: 2, priceLineColor: accent, priceLineStyle: 2, crosshairMarkerRadius: 3 });
    series.setData(points.map((point) => ({ time: point.date as Time, value: mode === "equity" ? point.equity : point.drawdown })));
    chart.timeScale().fitContent();
    const observer = new ResizeObserver(() => { if (containerRef.current) chart.applyOptions({ width: containerRef.current.clientWidth }); });
    observer.observe(containerRef.current);
    return () => { observer.disconnect(); chart.remove(); chartRef.current = null; };
  }, [filtered, mode, compact, preferences.theme, preferences.accent]);

  const goToDate = () => {
    if (!date || !data || !chartRef.current) return;
    const index = data.points.findIndex((point) => point.date >= date);
    if (index < 0) return;
    chartRef.current.timeScale().setVisibleLogicalRange({ from: Math.max(0, index - 70), to: Math.min(data.points.length + 2, index + 70) });
  };

  return (
    <div className="chart-shell">
      <div className="chart-toolbar">
        <div className="mr-1 min-w-0"><div className="truncate text-xs font-medium">{mode === "equity" ? "Cumulative net P&L" : "Drawdown from running peak"}</div><div className="truncate text-[10px] text-muted">{data?.strategies.map((item) => item.name).join(" + ") || "Published strategy record"}</div></div>
        {showModes && <div className="segmented"><button data-active={mode === "equity"} onClick={() => setMode("equity")}>Equity</button><button data-active={mode === "drawdown"} onClick={() => setMode("drawdown")}>Drawdown</button></div>}
        <div className="segmented">{(["1Y", "3Y", "ALL"] as Range[]).map((item) => <button key={item} data-active={range === item} onClick={() => setRange(item)}>{item}</button>)}</div>
        <button className="icon-btn !h-7 !w-7" aria-label="Fit curve" onClick={() => chartRef.current?.timeScale().fitContent()}><Expand size={13} /></button>
        <div className="ml-auto flex items-center gap-1.5"><CalendarDays size={13} className="text-muted hide-mobile" /><input className="input calendar-input" type="date" value={date} onChange={(event) => setDate(event.target.value)} aria-label="Go to equity date" /><button className="btn btn-sm" onClick={goToDate} disabled={!date}>Go</button></div>
      </div>
      <div className="relative">
        <div ref={containerRef} style={{ height: compact ? 240 : 310 }} />
        {loading && <div className="absolute inset-0 grid place-items-center bg-[var(--bg-elevated)]/85"><div className="skeleton h-2 w-40" /></div>}
        {!loading && error && <div className="absolute inset-0 grid place-items-center bg-[var(--bg-elevated)] p-6 text-center"><div><div className="text-sm font-medium">Curve unavailable</div><p className="mx-auto mt-2 max-w-lg text-xs text-soft">{error}. No points have been inferred from summary statistics.</p><button className="btn mt-4" onClick={() => setReloadKey((key) => key + 1)}>Try again</button></div></div>}
      </div>
      <div className="chart-footer"><span>{data?.evidence ?? "Published export-based equity record"}<br />Daily points are timestamped at exit. No live or simulated execution is mixed into this curve.</span><span className="metric shrink-0 text-accent">{data ? `${data.points.length.toLocaleString()} active days` : ""}</span></div>
    </div>
  );
}
