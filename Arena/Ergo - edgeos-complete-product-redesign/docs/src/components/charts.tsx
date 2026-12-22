"use client";

import { useMemo, useRef, useState } from "react";
import type { CandleWindow } from "@/lib/data-types";
import type { CurvePoint } from "@/lib/analytics";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useSettings } from "@/components/theme-provider";

function sample<T>(items: T[], max = 420) {
  if (items.length <= max) return items;
  const step = (items.length - 1) / (max - 1);
  return Array.from({ length: max }, (_, i) => items[Math.round(i * step)]);
}

function valueLabel(value: number, format: "money" | "r" | "number") {
  if (format === "r") return `${value >= 0 ? "+" : ""}${value.toFixed(2)}R`;
  if (format === "money") {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      notation: Math.abs(value) >= 100000 ? "compact" : "standard",
      maximumFractionDigits: Math.abs(value) >= 100000 ? 2 : 0,
    }).format(value);
  }
  return value.toFixed(2);
}

export function Sparkline({ values, className, tone }: { values: number[]; className?: string; tone?: "positive" | "negative" | "accent" }) {
  if (values.length < 2) return <div className={cn("h-8", className)} />;
  const width = 120;
  const height = 32;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const points = values.map((value, index) => {
    const x = (index / (values.length - 1)) * width;
    const y = height - 2 - ((value - min) / range) * (height - 4);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const color = tone === "positive" ? "var(--positive)" : tone === "negative" ? "var(--negative)" : "rgb(var(--accent-rgb))";
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={cn("h-8 w-full", className)} preserveAspectRatio="none" aria-hidden>
      <polyline points={points.join(" ")} fill="none" stroke={color} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function SeriesChart({
  points,
  mode = "equity",
  format = "money",
  height = 300,
  emptyLabel = "No series data available",
}: {
  points: CurvePoint[];
  mode?: "equity" | "drawdown" | "daily";
  format?: "money" | "r" | "number";
  height?: number;
  emptyLabel?: string;
}) {
  const { settings } = useSettings();
  const [hover, setHover] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const data = useMemo(() => sample(points), [points]);

  if (!points.length) {
    return <div className="grid place-items-center text-xs text-muted-foreground" style={{ height }}>{emptyLabel}</div>;
  }

  const width = 900;
  const margin = { top: 14, right: 14, bottom: 28, left: 62 };
  const plotW = width - margin.left - margin.right;
  const plotH = height - margin.top - margin.bottom;
  const values = data.map((point) => (mode === "equity" ? point.value : mode === "drawdown" ? point.drawdown : point.daily));
  let min = Math.min(...values, 0);
  let max = Math.max(...values, 0);
  if (min === max) { min -= 1; max += 1; }
  const pad = (max - min) * 0.08;
  min -= pad;
  max += pad;
  const x = (index: number) => margin.left + (index / Math.max(1, data.length - 1)) * plotW;
  const y = (value: number) => margin.top + ((max - value) / (max - min)) * plotH;
  const line = data.map((point, index) => `${index === 0 ? "M" : "L"}${x(index).toFixed(2)},${y(values[index]).toFixed(2)}`).join(" ");
  const area = `${line} L${x(data.length - 1)},${y(Math.max(min, 0))} L${x(0)},${y(Math.max(min, 0))} Z`;
  const baseline = y(Math.max(min, Math.min(max, 0)));
  const ticks = Array.from({ length: 4 }, (_, i) => max - ((max - min) * i) / 3);
  const hoverPoint = hover != null ? data[hover] : null;
  const hoverValue = hover != null ? values[hover] : null;

  return (
    <div ref={containerRef} className="relative w-full select-none">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full touch-none"
        style={{ height }}
        preserveAspectRatio="none"
        role="img"
        aria-label={`${mode} chart, ${points.length} observations`}
        onPointerLeave={() => setHover(null)}
        onPointerMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          const ratio = (event.clientX - rect.left) / rect.width;
          const index = Math.round(ratio * (data.length - 1));
          setHover(Math.max(0, Math.min(data.length - 1, index)));
        }}
      >
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={margin.left} x2={width - margin.right} y1={y(tick)} y2={y(tick)} stroke="var(--grid)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <text x={margin.left - 8} y={y(tick) + 3} textAnchor="end" fontSize="10" fill="var(--text-subtle)" vectorEffect="non-scaling-stroke">
              {valueLabel(tick, format)}
            </text>
          </g>
        ))}
        <line x1={margin.left} x2={width - margin.right} y1={baseline} y2={baseline} stroke="var(--border-strong)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        {mode !== "daily" && settings.chartStyle === "area" ? (
          <path d={area} fill={mode === "drawdown" ? "var(--negative)" : "rgb(var(--accent-rgb))"} opacity="0.09" />
        ) : null}
        {mode === "daily" ? (
          data.map((point, index) => {
            const zero = y(0);
            const top = values[index] >= 0 ? y(values[index]) : zero;
            const barHeight = Math.max(1, Math.abs(y(values[index]) - zero));
            return (
              <rect
                key={`${point.date}-${index}`}
                x={x(index) - Math.max(1, plotW / data.length / 2.6)}
                y={top}
                width={Math.max(1.5, plotW / data.length - 1)}
                height={barHeight}
                fill={values[index] >= 0 ? "var(--positive)" : "var(--negative)"}
                opacity="0.75"
              />
            );
          })
        ) : (
          <path d={line} fill="none" stroke={mode === "drawdown" ? "var(--negative)" : "rgb(var(--accent-rgb))"} strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
        )}
        {hoverPoint ? (
          <g>
            <line x1={x(hover!)} x2={x(hover!)} y1={margin.top} y2={height - margin.bottom} stroke="var(--border-strong)" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
            <circle cx={x(hover!)} cy={y(hoverValue!)} r="3.5" fill="var(--surface)" stroke={mode === "drawdown" ? "var(--negative)" : "rgb(var(--accent-rgb))"} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          </g>
        ) : null}
        <text x={margin.left} y={height - 7} fontSize="10" fill="var(--text-subtle)">{formatDate(data[0].date, "iso")}</text>
        <text x={width - margin.right} y={height - 7} textAnchor="end" fontSize="10" fill="var(--text-subtle)">{formatDate(data[data.length - 1].date, "iso")}</text>
      </svg>
      {hoverPoint ? (
        <div
          className="chart-tooltip pointer-events-none absolute top-2 z-10 rounded-lg border border-border px-3 py-2 text-[11px]"
          style={{ left: `clamp(8px, ${(hover! / Math.max(1, data.length - 1)) * 100}%, calc(100% - 160px))` }}
        >
          <div className="font-medium text-foreground">{formatDate(hoverPoint.date, "iso")}</div>
          <div className="mt-1 text-muted-foreground">
            {mode === "equity" ? "Equity" : mode === "drawdown" ? "Drawdown" : "Daily"}: <span className="font-medium text-foreground tabular">{valueLabel(hoverValue!, format)}</span>
          </div>
          {mode === "equity" ? <div className="text-muted-foreground">Daily: <span className="tabular">{valueLabel(hoverPoint.daily, format)}</span></div> : null}
        </div>
      ) : null}
    </div>
  );
}

export function MonthlyBars({ data, format = "money" }: { data: Array<{ month: string; value: number }>; format?: "money" | "r" }) {
  const visible = data.slice(-36);
  if (!visible.length) return <div className="grid h-40 place-items-center text-xs text-muted-foreground">No monthly observations</div>;
  const max = Math.max(...visible.map((d) => Math.abs(d.value)), 1);
  return (
    <div className="flex h-44 items-stretch gap-1" role="img" aria-label="Monthly net result">
      {visible.map((item) => {
        const ratio = Math.abs(item.value) / max;
        return (
          <div key={item.month} className="group relative flex h-full flex-1 flex-col justify-center">
            <div className="relative h-[72px] w-full">
              <div className="absolute inset-x-0 top-1/2 h-px bg-border" />
              <div
                className={cn("absolute inset-x-0 rounded-sm", item.value >= 0 ? "bottom-1/2 bg-positive/75" : "top-1/2 bg-negative/75")}
                style={{ height: `${Math.max(2, ratio * 50)}%` }}
              />
            </div>
            <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded-md border border-border bg-raised px-2 py-1 text-[10px] shadow-[var(--shadow-md)] group-hover:block">
              {item.month}: <span className="tabular">{valueLabel(item.value, format)}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function CandleChart({ data }: { data: CandleWindow }) {
  const [count, setCount] = useState(180);
  const [hover, setHover] = useState<number | null>(null);
  const bars = data.bars.slice(-count);
  const width = 960;
  const height = 420;
  const margin = { top: 16, right: 64, bottom: 28, left: 12 };
  const plotW = width - margin.left - margin.right;
  const plotH = height - margin.top - margin.bottom - 46;
  const highs = bars.map((b) => b[2]);
  const lows = bars.map((b) => b[3]);
  let max = Math.max(...highs);
  let min = Math.min(...lows);
  const pad = (max - min) * 0.08 || 1;
  max += pad;
  min -= pad;
  const x = (index: number) => margin.left + (index / Math.max(1, bars.length - 1)) * plotW;
  const y = (price: number) => margin.top + ((max - price) / (max - min)) * plotH;
  const slot = plotW / Math.max(1, bars.length);
  const bodyWidth = Math.max(2, Math.min(10, slot * 0.62));

  const toMinutes = (timestamp: string) => Date.parse(timestamp.replace(" ", "T") + "Z") / 60000;
  const indexAt = (timestamp: string) => {
    const target = toMinutes(timestamp) * 60000;
    if (!bars.length || target < bars[0][0] * 60000 || target > bars[bars.length - 1][0] * 60000) return -1;
    const index = bars.findIndex((bar) => bar[0] * 60000 >= target);
    return index;
  };
  const visibleTrades = data.trades
    .map((trade) => ({
      ...trade,
      entryIndex: indexAt(trade.entry),
      exitIndex: indexAt(trade.exit),
    }))
    .filter((trade) => trade.entryIndex >= 0 || trade.exitIndex >= 0);

  const priceTicks = Array.from({ length: 5 }, (_, i) => max - ((max - min) * i) / 4);
  const hoverBar = hover != null ? bars[hover] : null;
  const volumeMax = Math.max(...bars.map((b) => b[5]), 1);

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
          <span className="font-medium text-foreground">{data.symbol}</span>
          <span>{data.timeframe}</span>
          <span>·</span>
          <span>{bars.length} bars</span>
        </div>
        <div className="flex items-center gap-1">
          {[80, 180, 360].map((value) => (
            <button
              key={value}
              onClick={() => setCount(value)}
              className={cn(
                "rounded-md px-2 py-1 text-[11px] transition",
                count === value ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {value}
            </button>
          ))}
          <button
            onClick={() => setCount(data.bars.length)}
            className={cn("rounded-md px-2 py-1 text-[11px] transition", count === data.bars.length ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground")}
          >
            All
          </button>
        </div>
      </div>
      <div className="relative">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full touch-none select-none"
          preserveAspectRatio="none"
          role="img"
          aria-label={`${data.symbol} five-minute candlestick chart with ${visibleTrades.length} recorded strategy trade markers`}
          onPointerLeave={() => setHover(null)}
          onPointerMove={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            const ratio = (event.clientX - rect.left) / rect.width;
            setHover(Math.max(0, Math.min(bars.length - 1, Math.round(ratio * (bars.length - 1)))));
          }}
        >
          {priceTicks.map((tick) => (
            <g key={tick}>
              <line x1={margin.left} x2={width - margin.right} y1={y(tick)} y2={y(tick)} stroke="var(--grid)" vectorEffect="non-scaling-stroke" />
              <text x={width - margin.right + 7} y={y(tick) + 3} fontSize="10" fill="var(--text-subtle)">{tick.toFixed(data.decimals)}</text>
            </g>
          ))}
          {bars.map((bar, index) => {
            const [minute, open, high, low, close, volume] = bar;
            const rising = close >= open;
            const color = rising ? "var(--positive)" : "var(--negative)";
            const cx = x(index);
            const volumeHeight = (volume / volumeMax) * 34;
            return (
              <g key={minute}>
                <rect x={cx - bodyWidth / 2} y={height - margin.bottom - volumeHeight} width={bodyWidth} height={volumeHeight} fill={color} opacity="0.14" />
                <line x1={cx} x2={cx} y1={y(high)} y2={y(low)} stroke={color} strokeWidth="1" vectorEffect="non-scaling-stroke" />
                <rect
                  x={cx - bodyWidth / 2}
                  y={y(Math.max(open, close))}
                  width={bodyWidth}
                  height={Math.max(1, Math.abs(y(open) - y(close)))}
                  fill={rising ? color : color}
                  opacity={rising ? 0.88 : 0.95}
                  rx="0.5"
                />
              </g>
            );
          })}
          {visibleTrades.map((trade, index) => {
            const entry = trade.entryIndex >= 0 ? bars[trade.entryIndex] : null;
            const exit = trade.exitIndex >= 0 ? bars[trade.exitIndex] : null;
            return (
              <g key={`${trade.entry}-${index}`}>
                {entry ? (
                  <g transform={`translate(${x(trade.entryIndex)},${y(entry[3]) + 12})`}>
                    <path d="M0 -6 L5 4 L-5 4 Z" fill={trade.side.toLowerCase().startsWith("l") || trade.side === "buy" ? "var(--positive)" : "var(--negative)"} />
                    <title>{`Entry ${trade.side} ${trade.quantity} @ ${entry[3].toFixed(data.decimals)} · ${trade.entry}`}</title>
                  </g>
                ) : null}
                {exit ? (
                  <g transform={`translate(${x(trade.exitIndex)},${y(exit[2]) - 10})`}>
                    <circle r="4" fill="var(--surface)" stroke="rgb(var(--accent-rgb))" strokeWidth="1.5" />
                    <title>{`Exit ${trade.exit} · net ${trade.netPnl}`}</title>
                  </g>
                ) : null}
              </g>
            );
          })}
          {hoverBar ? <line x1={x(hover!)} x2={x(hover!)} y1={margin.top} y2={height - margin.bottom} stroke="var(--border-strong)" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" /> : null}
          <text x={margin.left} y={height - 7} fontSize="10" fill="var(--text-subtle)">
            {new Date(bars[0][0] * 60000).toISOString().slice(0, 16).replace("T", " ")}
          </text>
          <text x={width - margin.right} y={height - 7} textAnchor="end" fontSize="10" fill="var(--text-subtle)">
            {new Date(bars[bars.length - 1][0] * 60000).toISOString().slice(0, 16).replace("T", " ")}
          </text>
        </svg>
        {hoverBar ? (
          <div className="chart-tooltip pointer-events-none absolute left-3 top-3 rounded-lg border border-border px-3 py-2 text-[11px]">
            <div className="font-medium">{new Date(hoverBar[0] * 60000).toISOString().slice(0, 16).replace("T", " ")}</div>
            <div className="mt-1 grid grid-cols-2 gap-x-3 text-muted-foreground tabular">
              <span>O {hoverBar[1].toFixed(data.decimals)}</span><span>H {hoverBar[2].toFixed(data.decimals)}</span>
              <span>L {hoverBar[3].toFixed(data.decimals)}</span><span>C {hoverBar[4].toFixed(data.decimals)}</span>
            </div>
          </div>
        ) : null}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5"><span className="inline-block size-0 w-0 border-x-4 border-b-[6px] border-x-transparent border-b-positive" /> Long entry</span>
        <span className="inline-flex items-center gap-1.5"><span className="inline-block size-0 w-0 border-x-4 border-b-[6px] border-x-transparent border-b-negative" /> Short entry</span>
        <span className="inline-flex items-center gap-1.5"><span className="inline-block size-2 rounded-full border border-accent bg-surface" /> Exit</span>
        <span>Markers come from recorded trade rows only.</span>
      </div>
      <p className="mt-2 text-[11px] leading-5 text-subtle-foreground">{data.attribution} Timestamps use a New York wall-clock convention.</p>
    </div>
  );
}

export function CorrelationView({ labels, matrix }: { labels: string[]; matrix: Array<number | null> }) {
  if (labels.length < 2) return <div className="py-8 text-center text-xs text-muted-foreground">Add at least two sleeves to compare daily R correlation.</div>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-separate border-spacing-1 text-[11px]">
        <thead>
          <tr>
            <th className="p-1" />
            {labels.map((label) => <th key={label} className="max-w-24 truncate p-1 font-medium text-muted-foreground" title={label}>{label}</th>)}
          </tr>
        </thead>
        <tbody>
          {labels.map((label, row) => (
            <tr key={label}>
              <th className="max-w-28 truncate p-1 text-right font-medium text-muted-foreground" title={label}>{label}</th>
              {labels.map((column, col) => {
                const value = matrix[row * labels.length + col];
                const alpha = value == null ? 0 : Math.min(0.5, Math.abs(value) * 0.55);
                return (
                  <td
                    key={column}
                    className="rounded-md p-2 text-center tabular"
                    style={{
                      background: value == null ? "var(--surface-muted)" : value >= 0 ? `rgb(var(--accent-rgb) / ${alpha})` : `rgb(180 35 24 / ${alpha})`,
                    }}
                    title={`${label} / ${column}: ${value == null ? "not available" : value.toFixed(2)}`}
                  >
                    {value == null ? "—" : value.toFixed(2)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-[11px] text-subtle-foreground">Pearson correlation of daily R across the combined date range, with flat days included as zero.</p>
    </div>
  );
}

export function ChartLegend({ items }: { items: Array<{ label: string; color: string }> }) {
  return (
    <div className="flex flex-wrap gap-4 text-[11px] text-muted-foreground">
      {items.map((item) => (
        <span key={item.label} className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full" style={{ background: item.color }} />
          {item.label}
        </span>
      ))}
    </div>
  );
}
