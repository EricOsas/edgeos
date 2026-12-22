"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Bar } from "@/lib/candles";
import { Segmented, Skeleton, EmptyState } from "@/components/ui/kit";
import { usePreferences } from "@/components/theme/preferences-provider";

export type Marker = {
  t: number;
  kind: "entry" | "exit";
  side: string;
  pnl?: number;
  label?: string;
};

type Props = {
  symbol: string;
  markers?: Marker[];
  height?: number;
  /** Trade records carry no fill price, so markers sit on their own time lane. */
  note?: string;
};

const AXIS_W = 68;
const PAD_TOP = 12;
const PAD_BOTTOM = 18;

type Range = "1m" | "3m" | "ytd" | "all";

async function fetchCandles(params: Record<string, string>) {
  const qs = new URLSearchParams(params).toString();
  const res = await fetch(`/api/candles?${qs}`);
  if (!res.ok) throw new Error(`candles ${res.status}`);
  return res.json() as Promise<{
    available: boolean;
    bars: Bar[];
    coverage: { first: string; last: string; years: string[]; source: string };
    meta: { attribution: string; decimals: number; venue: string; kind: string } | null;
    truncated: boolean;
    timeframe: string;
  }>;
}

/**
 * Genuine OHLC candles plus a separate marker lane.
 * The marker lane exists because strategy exports record entry and exit times
 * but no fill price: aligning markers to a price would be a fabrication.
 */
export function CandleChart({ symbol, markers = [], height = 300, note }: Props) {
  const { prefs } = usePreferences();
  const [tf, setTf] = useState<"5m" | "1h" | "1d">("1h");
  const [range, setRange] = useState<Range>(prefs.range);
  const [data, setData] = useState<Awaited<ReturnType<typeof fetchCandles>> | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [hover, setHover] = useState<number | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(720);

  useEffect(() => {
    setRange(prefs.range);
  }, [prefs.range]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w && w > 0) setWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setState("loading");
    fetchCandles({ symbol, tf, range })
      .then((d) => {
        if (controller.signal.aborted) return;
        setData(d);
        setState("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) setState("error");
      });
    return () => controller.abort();
  }, [symbol, tf, range]);

  const bars = data?.bars ?? [];
  const chartW = Math.max(width - AXIS_W, 120);
  const laneH = 34;
  const priceH = height - PAD_TOP - PAD_BOTTOM - laneH;

  const geo = useMemo(() => {
    if (bars.length < 2) return null;
    let min = Infinity;
    let max = -Infinity;
    for (const b of bars) {
      if (b.l < min) min = b.l;
      if (b.h > max) max = b.h;
    }
    const span = max - min || 1;
    min -= span * 0.05;
    max += span * 0.05;
    const step = chartW / bars.length;
    const bodyW = Math.max(Math.min(step * 0.62, 14), 1);
    const x = (i: number) => i * step + step / 2;
    const y = (v: number) => PAD_TOP + priceH - ((v - min) / (max - min)) * priceH;
    const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => {
      const v = min + (max - min) * t;
      return { v, y: y(v) };
    });
    const xTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => {
      const i = Math.min(Math.round(t * (bars.length - 1)), bars.length - 1);
      return { i, x: x(i) };
    });
    return { min, max, step, bodyW, x, y, ticks, xTicks };
  }, [bars, chartW, priceH]);

  const visibleMarkers = useMemo(() => {
    if (!geo || markers.length === 0) return [];
    const from = bars[0]?.t ?? 0;
    const to = bars[bars.length - 1]?.t ?? 0;
    const step = geo.step;
    return markers
      .filter((m) => m.t >= from && m.t <= to)
      .map((m) => {
        const idx = bars.findIndex((b) => b.t >= m.t);
        const i = idx === -1 ? bars.length - 1 : idx;
        return { ...m, x: i * step + step / 2 };
      })
      .sort((a, b) => a.x - b.x);
  }, [markers, bars, geo]);

  const hoverBar = hover !== null ? bars[hover] : null;

  if (state === "loading") {
    return (
      <div ref={wrapRef} style={{ height }} className="space-y-3">
        <Skeleton className="h-4 w-56" />
        <Skeleton className="w-full" />
      </div>
    );
  }

  if (state === "error" || !data || !data.available) {
    return (
      <div ref={wrapRef}>
        <EmptyState
          title="No candle history loaded for this instrument"
          body={
            note ??
            "This instrument has no downloaded candle file in the workspace. The strategy's own results are unaffected; only the price context is missing."
          }
          compact
        />
      </div>
    );
  }

  const decimals = data.meta?.decimals ?? 2;

  return (
    <div ref={wrapRef} className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="font-mono text-sm font-medium">{symbol}</span>
          <span className="tag">{data.meta?.venue ?? "unknown venue"}</span>
          <span className="tag">{tf} bars</span>
          {data.truncated ? <span className="tag tag-warn">window truncated to latest bars</span> : null}
        </div>
        <div className="flex items-center gap-2">
          <Segmented
            label="Timeframe"
            value={tf}
            onChange={setTf}
            options={[
              { value: "5m", label: "5m" },
              { value: "1h", label: "1h" },
              { value: "1d", label: "1D" },
            ]}
          />
          <Segmented
            label="Range"
            value={range}
            onChange={setRange}
            options={[
              { value: "1m", label: "1M" },
              { value: "3m", label: "3M" },
              { value: "ytd", label: "YTD" },
              { value: "all", label: "All" },
            ]}
          />
        </div>
      </div>

      <div className="flex h-6 items-center gap-3 font-mono text-[11px] tabular-nums text-muted">
        {hoverBar ? (
          <>
            <span className="text-faint">{new Date(hoverBar.t).toISOString().slice(0, 16).replace("T", " ")}</span>
            <span>O {hoverBar.o.toFixed(decimals)}</span>
            <span>H {hoverBar.h.toFixed(decimals)}</span>
            <span>L {hoverBar.l.toFixed(decimals)}</span>
            <span className={hoverBar.c >= hoverBar.o ? "text-pos" : "text-neg"}>
              C {hoverBar.c.toFixed(decimals)}
            </span>
          </>
        ) : (
          <span className="text-faint">
            {bars.length.toLocaleString()} bars · {data.coverage.first} → {data.coverage.last} · source clock
          </span>
        )}
      </div>

      <svg
        width={width}
        height={height}
        role="img"
        aria-label={`${symbol} candles with ${visibleMarkers.length} strategy markers`}
        onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const px = e.clientX - rect.left;
          if (!geo) return;
          const i = Math.floor(px / geo.step);
          setHover(i >= 0 && i < bars.length ? i : null);
        }}
      >
        {geo ? (
          <>
            {geo.ticks.map((t) => (
              <g key={t.y}>
                <line x1={0} x2={chartW} y1={t.y} y2={t.y} stroke="var(--chart-grid)" strokeWidth={1} />
                <text
                  x={chartW + 8}
                  y={t.y + 3.5}
                  fontSize={10.5}
                  fontFamily="var(--font-mono)"
                  fill="var(--faint)"
                >
                  {t.v.toFixed(decimals)}
                </text>
              </g>
            ))}

            {bars.map((b, i) => {
              const up = b.c >= b.o;
              const color = up ? "var(--pos)" : "var(--neg)";
              const x = geo.x(i);
              const yTop = geo.y(Math.max(b.o, b.c));
              const yBottom = geo.y(Math.min(b.o, b.c));
              return (
                <g key={b.t}>
                  <line x1={x} x2={x} y1={geo.y(b.h)} y2={geo.y(b.l)} stroke={color} strokeWidth={1} />
                  <rect
                    x={x - geo.bodyW / 2}
                    y={yTop}
                    width={geo.bodyW}
                    height={Math.max(yBottom - yTop, 1)}
                    fill={up ? "var(--surface)" : color}
                    stroke={color}
                    strokeWidth={1}
                  />
                </g>
              );
            })}

            {hover !== null && bars[hover] ? (
              <line
                x1={geo.x(hover)}
                x2={geo.x(hover)}
                y1={PAD_TOP}
                y2={PAD_TOP + priceH}
                stroke="var(--line-strong)"
                strokeDasharray="3 3"
                strokeWidth={1}
              />
            ) : null}

            {geo.xTicks.map((t) => (
              <text
                key={t.i}
                x={Math.min(Math.max(t.x - 26, 0), chartW - 52)}
                y={priceH + PAD_TOP + 14}
                fontSize={10.5}
                fontFamily="var(--font-mono)"
                fill="var(--faint)"
              >
                {new Date(bars[t.i].t).toISOString().slice(0, 10)}
              </text>
            ))}

            {/* marker lane */}
            <line
              x1={0}
              x2={chartW}
              y1={height - PAD_BOTTOM - laneH + 6}
              y2={height - PAD_BOTTOM - laneH + 6}
              stroke="var(--line)"
              strokeWidth={1}
            />
            <text
              x={chartW + 8}
              y={height - PAD_BOTTOM - laneH + 14}
              fontSize={9.5}
              fontFamily="var(--font-mono)"
              fill="var(--faint)"
            >
              trades
            </text>
            {visibleMarkers.map((m, i) => {
              const baseY = height - PAD_BOTTOM - laneH + 14;
              const isEntry = m.kind === "entry";
              const color = isEntry ? "var(--accent)" : m.pnl && m.pnl < 0 ? "var(--neg)" : "var(--pos)";
              return (
                <g key={`${m.t}-${i}`}>
                  {isEntry ? (
                    <path
                      d={`M${m.x},${baseY + 9} l4,-7 l-8,0 Z`}
                      fill={color}
                    />
                  ) : (
                    <path d={`M${m.x},${baseY - 2} l4,7 l-8,0 Z`} fill={color} opacity={0.85} />
                  )}
                </g>
              );
            })}
          </>
        ) : null}
      </svg>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-faint">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2 w-2 rotate-45 bg-accent" /> entry
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2 w-2 rotate-45 bg-pos" /> exit, profitable
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2 w-2 rotate-45 bg-neg" /> exit, losing
        </span>
        <span>{visibleMarkers.length} of {markers.length} recorded trades fall in this window</span>
      </div>
      <p className="text-[11px] leading-relaxed text-faint">
        {note ??
          "Markers use entry and exit times from the trade export. The export records no fill price, so markers sit on their own time lane rather than on the price axis."}{" "}
        Price context: {data.meta?.attribution ?? "source not declared"}{" "}
        {data.meta ? `· ${data.meta.kind} · ${data.meta.venue}` : ""}
      </p>
    </div>
  );
}
