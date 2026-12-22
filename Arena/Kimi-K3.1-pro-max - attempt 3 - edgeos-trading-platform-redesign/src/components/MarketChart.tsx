"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, Expand, Pause, Play, RotateCcw } from "lucide-react";
import { AreaSeries, CandlestickSeries, ColorType, CrosshairMode, HistogramSeries, LineSeries, createChart, type IChartApi, type ISeriesApi, type UTCTimestamp } from "lightweight-charts";
import { useTheme } from "./ThemeProvider";

type Bar = { time: number; open: number; high: number; low: number; close: number; volume: number };
type MarketResponse = { bars: Bar[]; sma20: { time: number; value: number }[]; meta: { shortName?: string; fullExchangeName?: string; exchangeName?: string; currency?: string; regularMarketPrice?: number }; source: string; attribution: string; evidence: string };
type Interval = "1d" | "1wk" | "1h";
type Range = "1M" | "3M" | "6M" | "1Y" | "ALL";

export function MarketChart({ initialSymbol = "NQ=F", compact = false, allowSymbolSwitch = true }: { initialSymbol?: "NQ=F" | "GC=F"; compact?: boolean; allowSymbolSwitch?: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleRef = useRef<ISeriesApi<"Candlestick"> | null>(null);
  const smaRef = useRef<ISeriesApi<"Line"> | null>(null);
  const volumeRef = useRef<ISeriesApi<"Histogram"> | null>(null);
  const { preferences } = useTheme();
  const [symbol, setSymbol] = useState(initialSymbol);
  const [interval, setIntervalValue] = useState<Interval>("1d");
  const [range, setRange] = useState<Range>("6M");
  const [data, setData] = useState<MarketResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [date, setDate] = useState("2026-12-01");
  const [notice, setNotice] = useState("");
  const [legend, setLegend] = useState<Bar | null>(null);
  const [replayIndex, setReplayIndex] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [showSma, setShowSma] = useState(true);
  const [showVolume, setShowVolume] = useState(true);
  const bars = data?.bars ?? [];
  const visibleBars = replayIndex === null ? bars : bars.slice(0, replayIndex);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError(""); setPlaying(false); setReplayIndex(null);
    fetch(`/api/market?symbol=${encodeURIComponent(symbol)}&interval=${interval}`, { signal: controller.signal })
      .then(async (response) => { const body = await response.json(); if (!response.ok) throw new Error(body.error); return body as MarketResponse; })
      .then((body) => { setData(body); setLegend(body.bars.at(-1) ?? null); })
      .catch((reason: unknown) => { if (reason instanceof Error && reason.name !== "AbortError") setError(reason.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [symbol, interval, reloadKey]);

  useEffect(() => {
    if (!playing || replayIndex === null || !bars.length) return;
    if (replayIndex >= bars.length) { setPlaying(false); return; }
    const timer = window.setTimeout(() => setReplayIndex((index) => Math.min(bars.length, (index ?? bars.length) + Math.max(1, preferences.chartReplaySpeed))), 320);
    return () => window.clearTimeout(timer);
  }, [playing, replayIndex, bars.length, preferences.chartReplaySpeed]);

  useEffect(() => {
    if (!containerRef.current || !visibleBars.length) return;
    const styles = getComputedStyle(document.documentElement);
    const accent = styles.getPropertyValue("--accent").trim();
    const text = styles.getPropertyValue("--text-soft").trim();
    const muted = styles.getPropertyValue("--muted").trim();
    const line = styles.getPropertyValue("--line").trim();
    const chart = createChart(containerRef.current, {
      width: containerRef.current.clientWidth,
      height: compact ? 300 : window.innerWidth < 640 ? 330 : 420,
      layout: { background: { type: ColorType.Solid, color: "transparent" }, textColor: muted, fontSize: 10, attributionLogo: false },
      grid: { vertLines: { color: line }, horzLines: { color: line } },
      crosshair: { mode: CrosshairMode.Normal, vertLine: { color: accent, width: 1, style: 3, labelBackgroundColor: accent }, horzLine: { color: accent, width: 1, style: 3, labelBackgroundColor: accent } },
      rightPriceScale: { borderColor: line, scaleMargins: { top: .12, bottom: showVolume ? .22 : .06 } },
      timeScale: { borderColor: line, timeVisible: interval === "1h", secondsVisible: false, rightOffset: 4, barSpacing: 8, minBarSpacing: 1 },
      localization: { priceFormatter: (price: number) => price.toLocaleString("en-US", { maximumFractionDigits: 2 }) },
      handleScroll: { mouseWheel: true, pressedMouseMove: true, horzTouchDrag: true, vertTouchDrag: false },
      handleScale: { axisPressedMouseMove: true, mouseWheel: true, pinch: true },
    });
    chartRef.current = chart;
    const candles = chart.addSeries(CandlestickSeries, {
      upColor: accent, downColor: "transparent", borderUpColor: accent, borderDownColor: accent,
      wickUpColor: accent, wickDownColor: accent, priceLineColor: accent, priceLineStyle: 2, priceLineWidth: 1,
    });
    candleRef.current = candles;
    candles.setData(visibleBars.map((bar) => ({ ...bar, time: bar.time as UTCTimestamp })));
    const sma = chart.addSeries(LineSeries, { color: text, lineWidth: 1, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false, visible: showSma });
    smaRef.current = sma;
    const endTime = visibleBars.at(-1)?.time;
    sma.setData((data?.sma20 ?? []).filter((point) => point.time <= (endTime ?? Infinity)).map((point) => ({ time: point.time as UTCTimestamp, value: point.value })));
    const volume = chart.addSeries(HistogramSeries, { color: accent, priceFormat: { type: "volume" }, priceScaleId: "volume", lastValueVisible: false, priceLineVisible: false, visible: showVolume });
    volumeRef.current = volume;
    chart.priceScale("volume").applyOptions({ scaleMargins: { top: .82, bottom: 0 } });
    volume.setData(visibleBars.map((bar) => ({ time: bar.time as UTCTimestamp, value: bar.volume, color: bar.close >= bar.open ? accent : `${accent}66` })));
    chart.subscribeCrosshairMove((param) => {
      const value = param.seriesData.get(candles) as { open: number; high: number; low: number; close: number } | undefined;
      if (value && param.time) {
        const original = visibleBars.find((bar) => bar.time === param.time);
        setLegend(original ?? { ...value, volume: 0, time: Number(param.time) });
      } else setLegend(visibleBars.at(-1) ?? null);
    });
    const observer = new ResizeObserver(() => { if (containerRef.current) chart.applyOptions({ width: containerRef.current.clientWidth }); });
    observer.observe(containerRef.current);
    applyVisibleRange(chart, range, visibleBars.length, interval);
    return () => { observer.disconnect(); chart.remove(); chartRef.current = null; };
    // The chart is intentionally recreated when evidence, theme or display options change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, replayIndex, interval, compact, preferences.theme, preferences.accent, showSma, showVolume]);

  const applyRange = useCallback((next: Range) => {
    setRange(next);
    if (chartRef.current) applyVisibleRange(chartRef.current, next, visibleBars.length, interval);
  }, [visibleBars.length, interval]);

  const goToDate = () => {
    if (!bars.length || !chartRef.current || !date) return;
    const target = Math.floor(new Date(`${date}T12:00:00Z`).getTime() / 1000);
    let index = bars.findIndex((bar) => bar.time >= target);
    if (index < 0) index = bars.length - 1;
    setReplayIndex(null); setPlaying(false);
    window.setTimeout(() => chartRef.current?.timeScale().setVisibleLogicalRange({ from: Math.max(0, index - 45), to: Math.min(bars.length + 3, index + 45) }), 20);
    setNotice(`Moved to ${bars[index] ? new Date(bars[index].time * 1000).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }) : date}`);
  };

  const shift = (direction: number) => {
    const scale = chartRef.current?.timeScale();
    const visible = scale?.getVisibleLogicalRange();
    if (!scale || !visible) return;
    const width = visible.to - visible.from;
    const offset = direction * width * .8;
    scale.setVisibleLogicalRange({ from: Math.max(-2, visible.from + offset), to: Math.min(visibleBars.length + 4, visible.to + offset) });
  };

  const toggleReplay = () => {
    if (playing) { setPlaying(false); return; }
    if (replayIndex === null) setReplayIndex(Math.max(20, bars.length - 240));
    else if (replayIndex >= bars.length) setReplayIndex(20);
    setPlaying(true); setNotice("Replaying recorded bars. No new prices are generated.");
  };

  const resetReplay = () => { setPlaying(false); setReplayIndex(null); setNotice("Showing the complete record"); };
  const latest = legend ?? visibleBars.at(-1);

  return (
    <div className="chart-shell">
      <div className="chart-toolbar">
        {allowSymbolSwitch && <div className="segmented">{(["NQ=F", "GC=F"] as const).map((item) => <button key={item} data-active={symbol === item} onClick={() => setSymbol(item)}>{item === "NQ=F" ? "NQ" : "GC"}</button>)}</div>}
        <div className="segmented">{(["1h", "1d", "1wk"] as Interval[]).map((item) => <button key={item} data-active={interval === item} onClick={() => setIntervalValue(item)}>{item === "1wk" ? "1W" : item.toUpperCase()}</button>)}</div>
        <div className="segmented hide-mobile">{(["1M", "3M", "6M", "1Y", "ALL"] as Range[]).map((item) => <button key={item} data-active={range === item} onClick={() => applyRange(item)}>{item}</button>)}</div>
        <span className="mx-0.5 h-5 w-px bg-[var(--line)] hide-mobile" />
        <button className="icon-btn !h-7 !w-7" onClick={() => shift(-1)} title="Earlier bars" aria-label="Earlier bars"><ArrowLeft size={13} /></button>
        <button className="icon-btn !h-7 !w-7" onClick={() => shift(1)} title="Later bars" aria-label="Later bars"><ArrowRight size={13} /></button>
        <button className="icon-btn !h-7 !w-7" onClick={() => chartRef.current?.timeScale().fitContent()} title="Fit all bars" aria-label="Fit all bars"><Expand size={13} /></button>
        <div className="ml-auto flex items-center gap-1.5">
          <CalendarDays size={13} className="text-muted hide-mobile" />
          <input className="input calendar-input" type="date" aria-label="Go to date" value={date} onChange={(event) => setDate(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") goToDate(); }} />
          <button className="btn btn-sm" onClick={goToDate}>Go</button>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-1.5 border-b border-[var(--line)] px-2.5 py-1.5">
        <button className="btn btn-sm btn-ghost" data-active={showSma} onClick={() => setShowSma((value) => !value)}>SMA 20</button>
        <button className="btn btn-sm btn-ghost" onClick={() => setShowVolume((value) => !value)}>Volume</button>
        <span className="flex-1" />
        {replayIndex !== null && <button className="btn btn-sm btn-ghost" onClick={resetReplay}><RotateCcw size={12} />Reset</button>}
        <button className="btn btn-sm" onClick={toggleReplay} disabled={!bars.length}>{playing ? <Pause size={12} /> : <Play size={12} />}{playing ? "Pause" : replayIndex !== null ? "Resume" : "Replay"}</button>
      </div>
      <div className="relative">
        <div className="chart-legend">
          <span className="font-semibold text-[var(--text)]">{data?.meta.shortName ?? symbol} · {interval.toUpperCase()}</span>
          {latest && <><span>O <b className="font-normal text-[var(--text)]">{latest.open.toFixed(2)}</b></span><span>H <b className="font-normal text-[var(--text)]">{latest.high.toFixed(2)}</b></span><span>L <b className="font-normal text-[var(--text)]">{latest.low.toFixed(2)}</b></span><span>C <b className="font-normal text-accent">{latest.close.toFixed(2)}</b></span></>}
        </div>
        <div ref={containerRef} className={`chart-canvas ${compact ? "compact" : ""}`} />
        {loading && <div className="absolute inset-0 grid place-items-center bg-[var(--bg-elevated)]/85 backdrop-blur-sm"><div className="text-center"><div className="mx-auto mb-3 h-5 w-5 animate-spin rounded-full border border-[var(--line-strong)] border-t-[var(--accent)]" /><span className="text-xs text-soft">Loading recorded OHLC bars</span></div></div>}
        {!loading && error && <div className="absolute inset-0 grid place-items-center bg-[var(--bg-elevated)] p-6 text-center"><div><div className="text-sm font-medium">Market history is unavailable</div><p className="mx-auto mt-2 max-w-md text-xs text-soft">{error}. No substitute bars have been generated.</p><button className="btn mt-4" onClick={() => setReloadKey((key) => key + 1)}>Try again</button></div></div>}
      </div>
      <div className="chart-footer"><span>{data ? `${data.source} · ${data.attribution} · ${data.meta.fullExchangeName ?? data.meta.exchangeName ?? ""}` : "Recorded market history"}<br />{data?.evidence}</span><span className="shrink-0 text-accent">{notice || (replayIndex !== null ? `${replayIndex} / ${bars.length} bars` : `${bars.length.toLocaleString()} bars loaded`)}</span></div>
    </div>
  );
}

function applyVisibleRange(chart: IChartApi, range: Range, length: number, interval: Interval) {
  if (range === "ALL") { chart.timeScale().fitContent(); return; }
  const daily: Record<Exclude<Range, "ALL">, number> = { "1M": 22, "3M": 66, "6M": 126, "1Y": 252 };
  const multiplier = interval === "1wk" ? 5 / 52 : interval === "1h" ? 6 : 1;
  const count = Math.max(8, Math.round(daily[range] * multiplier));
  chart.timeScale().setVisibleLogicalRange({ from: Math.max(0, length - count), to: length + 3 });
}
