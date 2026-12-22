"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { usePreferences } from "@/components/theme/preferences-provider";
import { money } from "@/lib/format";

export type EquityPoint = { d: string; v: number };

type Props = {
  points: EquityPoint[];
  height?: number;
  showDrawdown?: boolean;
  title?: string;
  emptyLabel?: string;
};

const PADDING_TOP = 14;
const PADDING_BOTTOM = 22;
const AXIS_W = 76;

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [width, setWidth] = useState(640);
  useLayoutEffect(() => {
    if (!ref.current) return;
    const el = ref.current;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w && w > 0) setWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ref, width };
}

/** Equity curve with an optional drawdown strip. Both series come from the export. */
export function EquityChart({ points, height = 260, showDrawdown = true, title, emptyLabel }: Props) {
  const { prefs, resolvedTheme } = usePreferences();
  const { ref, width } = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);

  const sliced = useMemo(() => {
    if (prefs.range === "all" || points.length === 0) return points;
    const last = new Date(points[points.length - 1].d);
    if (Number.isNaN(last.getTime())) return points;
    const from = new Date(last);
    if (prefs.range === "1m") from.setMonth(from.getMonth() - 1);
    else if (prefs.range === "3m") from.setMonth(from.getMonth() - 3);
    else if (prefs.range === "ytd") from.setFullYear(last.getFullYear(), 0, 1);
    const filtered = points.filter((p) => new Date(p.d) >= from);
    return filtered.length > 1 ? filtered : points;
  }, [points, prefs.range]);

  const ddHeight = showDrawdown ? Math.round(height * 0.32) : 0;
  const chartW = Math.max(width - AXIS_W, 120);
  const chartH = height - PADDING_TOP - PADDING_BOTTOM;

  const geometry = useMemo(() => {
    if (sliced.length < 2) return null;
    const values = sliced.map((p) => p.v);
    let min = Math.min(...values);
    let max = Math.max(...values);
    const span = max - min || 1;
    min -= span * 0.06;
    max += span * 0.06;

    const x = (i: number) => (i / (sliced.length - 1)) * chartW;
    const y = (v: number) => PADDING_TOP + chartH - ((v - min) / (max - min)) * chartH;

    const line = sliced.map((p, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(2)},${y(p.v).toFixed(2)}`).join(" ");
    const area = `${line} L${x(sliced.length - 1).toFixed(2)},${(PADDING_TOP + chartH).toFixed(2)} L0,${(PADDING_TOP + chartH).toFixed(2)} Z`;

    let peak = -Infinity;
    const drawdowns = values.map((v) => {
      peak = Math.max(peak, v);
      return peak === 0 ? 0 : ((v - peak) / peak) * 100;
    });
    const worstDd = Math.min(...drawdowns, 0);
    const ddTop = PADDING_TOP + chartH + (showDrawdown ? 16 : 0);
    const ddY = (pct: number) => ddTop + (worstDd === 0 ? 0 : (pct / worstDd) * (ddHeight - 8));
    const ddLine = drawdowns
      .map((pct, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(2)},${ddY(pct).toFixed(2)}`)
      .join(" ");
    const ddArea = `${ddLine} L${x(drawdowns.length - 1).toFixed(2)},${ddY(0).toFixed(2)} L0,${ddY(0).toFixed(2)} Z`;

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => {
      const v = min + (max - min) * t;
      return { v, y: y(v) };
    });
    const xTicks = [0, 0.33, 0.66, 1].map((t) => {
      const i = Math.round(t * (sliced.length - 1));
      return { i, x: x(i), label: sliced[i].d };
    });

    return { x, y, line, area, ddLine, ddArea, ddY, worstDd, yTicks, xTicks, min, max };
  }, [sliced, chartW, chartH, ddHeight, showDrawdown]);

  if (!geometry) {
    return (
      <div
        ref={ref}
        className="grid place-items-center rounded-md border border-dashed border-line text-sm text-faint"
        style={{ height }}
      >
        {emptyLabel ?? "Not enough recorded history for this range."}
      </div>
    );
  }

  const hoverPoint = hover !== null ? sliced[hover] : null;
  const hoverDd = hover !== null ? null : null;

  return (
    <div ref={ref} className="relative select-none">
      {title ? <div className="label mb-2">{title}</div> : null}
      <svg
        width={width}
        height={height}
        role="img"
        aria-label={`Equity curve from ${sliced[0].d} to ${sliced[sliced.length - 1].d}`}
        onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const px = e.clientX - rect.left;
          const ratio = Math.min(Math.max(px / chartW, 0), 1);
          setHover(Math.round(ratio * (sliced.length - 1)));
        }}
      >
        <defs>
          <linearGradient id="eqFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id="ddFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--neg)" stopOpacity="0.06" />
            <stop offset="100%" stopColor="var(--neg)" stopOpacity="0.3" />
          </linearGradient>
        </defs>

        {geometry.yTicks.map((tick) => (
          <g key={tick.y}>
            <line
              x1={0}
              x2={chartW}
              y1={tick.y}
              y2={tick.y}
              stroke="var(--chart-grid)"
              strokeWidth={1}
            />
            <text
              x={chartW + 8}
              y={tick.y + 3.5}
              fontSize={10.5}
              fontFamily="var(--font-mono)"
              fill="var(--faint)"
            >
              {money(tick.v, prefs.numbers)}
            </text>
          </g>
        ))}

        <path d={geometry.area} fill="url(#eqFill)" />
        <path
          d={geometry.line}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={1.75}
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {showDrawdown ? (
          <g>
            <text x={0} y={geometry.ddY(0) - 5} fontSize={10} fontFamily="var(--font-mono)" fill="var(--faint)">
              drawdown {geometry.worstDd.toFixed(1)}%
            </text>
            <path d={geometry.ddArea} fill="url(#ddFill)" />
            <path
              d={geometry.ddLine}
              fill="none"
              stroke="var(--neg)"
              strokeWidth={1.25}
              strokeLinejoin="round"
            />
          </g>
        ) : null}

        {geometry.xTicks.map((tick) => (
          <text
            key={tick.i}
            x={Math.min(Math.max(tick.x, 2), chartW - 44)}
            y={height - 6}
            fontSize={10.5}
            fontFamily="var(--font-mono)"
            fill="var(--faint)"
          >
            {tick.label}
          </text>
        ))}

        {hover !== null ? (
          <g>
            <line
              x1={geometry.x(hover)}
              x2={geometry.x(hover)}
              y1={PADDING_TOP}
              y2={showDrawdown ? geometry.ddY(0) : PADDING_TOP + chartH}
              stroke="var(--line-strong)"
              strokeWidth={1}
              strokeDasharray="3 3"
            />
            <circle
              cx={geometry.x(hover)}
              cy={geometry.y(sliced[hover].v)}
              r={3.5}
              fill="var(--surface)"
              stroke="var(--accent)"
              strokeWidth={2}
            />
          </g>
        ) : null}
      </svg>

      {hoverPoint ? (
        <div
          className="pointer-events-none absolute top-0 rounded-md border border-line bg-raised px-2.5 py-1.5 text-[11px] shadow-[var(--shadow-md)]"
          style={{
            left: Math.min(Math.max(geometry.x(hover!) - 60, 0), Math.max(chartW - 130, 0)),
          }}
        >
          <div className="font-mono text-faint">{hoverPoint.d}</div>
          <div className="font-mono font-medium tabular-nums">{money(hoverPoint.v, prefs.numbers)}</div>
        </div>
      ) : null}
      <div className="sr-only" aria-live="polite">
        {hoverDd}
      </div>
      <p className="mt-1.5 text-[11px] text-faint">
        {sliced[0].d} → {sliced[sliced.length - 1].d} · {sliced.length.toLocaleString()} recorded points ·{" "}
        {resolvedTheme === "dark" ? "dark" : "light"} theme · source clock
      </p>
    </div>
  );
}

/** Small inline curve for list rows. */
export function Sparkline({ points, width = 120, height = 32 }: { points: EquityPoint[]; width?: number; height?: number }) {
  if (points.length < 2) return null;
  const values = points.map((p) => p.v);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const d = points
    .map((p, i) => {
      const x = (i / (points.length - 1)) * width;
      const y = height - ((p.v - min) / span) * (height - 4) - 2;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg width={width} height={height} aria-hidden="true" className="overflow-visible">
      <path d={d} fill="none" stroke="var(--accent)" strokeWidth={1.5} strokeLinejoin="round" />
    </svg>
  );
}
