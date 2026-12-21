"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AreaSeries,
  ColorType,
  CrosshairMode,
  HistogramSeries,
  createChart,
  type Time,
} from "lightweight-charts";

export type EquityPoint = {
  date: string;
  equity: number;
  drawdown: number;
  equityR?: number;
  drawdownR?: number;
};

export function EquityCurveChart({
  points,
  title,
  subtitle,
  height = 360,
  allowR = true,
  initialUnit = "usd",
}: {
  points: EquityPoint[];
  title?: string;
  subtitle?: string;
  height?: number;
  allowR?: boolean;
  initialUnit?: "usd" | "r";
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [range, setRange] = useState<"ALL" | "1Y" | "6M" | "3M" | "1M">("ALL");
  const [unit, setUnit] = useState<"usd" | "r">(initialUnit);
  const [hover, setHover] = useState<{
    date: string;
    eq: number;
    dd: number;
  } | null>(null);

  const visiblePoints = useMemo(() => {
    if (!points.length || range === "ALL") return points;
    const last = new Date(points[points.length - 1].date + "T00:00:00Z");
    const months = { "1Y": 12, "6M": 6, "3M": 3, "1M": 1 }[range];
    last.setUTCMonth(last.getUTCMonth() - months);
    const cutoff = last.toISOString().slice(0, 10);
    const sliced = points.filter((p) => p.date >= cutoff);
    if (!sliced.length) return points;
    // Re-base to range start so range returns are clear
    const baseEq = sliced[0].equity;
    const baseR = sliced[0].equityR ?? 0;
    let peak = 0;
    let peakR = 0;
    return sliced.map((p) => {
      const eq = p.equity - baseEq;
      peak = Math.max(peak, eq);
      const eqR = (p.equityR ?? 0) - baseR;
      peakR = Math.max(peakR, eqR);
      return {
        date: p.date,
        equity: Math.round(eq * 100) / 100,
        drawdown: Math.round((eq - peak) * 100) / 100,
        equityR: Math.round(eqR * 100) / 100,
        drawdownR: Math.round((eqR - peakR) * 100) / 100,
      };
    });
  }, [points, range]);

  const latest = visiblePoints[visiblePoints.length - 1];
  const display = hover ?? (
    latest
      ? {
          date: latest.date,
          eq: unit === "r" ? (latest.equityR ?? 0) : latest.equity,
          dd: unit === "r" ? (latest.drawdownR ?? 0) : latest.drawdown,
        }
      : null
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !visiblePoints.length) return;

    const chart = createChart(el, {
      width: el.clientWidth,
      height,
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: "#94a3b8",
        fontFamily: "var(--font-mono), monospace",
        fontSize: 10,
      },
      grid: {
        vertLines: { color: "rgba(255,255,255,0.04)" },
        horzLines: { color: "rgba(255,255,255,0.05)" },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: { color: "rgba(52,211,153,0.4)", labelBackgroundColor: "#0f172a" },
        horzLine: { color: "rgba(52,211,153,0.4)", labelBackgroundColor: "#0f172a" },
      },
      rightPriceScale: {
        borderColor: "rgba(255,255,255,0.08)",
      },
      timeScale: {
        borderColor: "rgba(255,255,255,0.08)",
        timeVisible: false,
      },
    });

    const eqSeries = chart.addSeries(
      AreaSeries,
      {
        lineColor: "#34d399",
        topColor: "rgba(52, 211, 153, 0.28)",
        bottomColor: "rgba(52, 211, 153, 0.01)",
        lineWidth: 2,
        priceFormat: {
          type: "custom",
          formatter: (val: number) =>
            unit === "r"
              ? `${val.toFixed(1)}R`
              : `$${Math.round(val).toLocaleString("en-US")}`,
        },
      },
      0
    );

    const ddSeries = chart.addSeries(
      HistogramSeries,
      {
        color: "rgba(251, 113, 133, 0.65)",
        priceFormat: {
          type: "custom",
          formatter: (val: number) =>
            unit === "r"
              ? `${val.toFixed(1)}R`
              : `$${Math.round(val).toLocaleString("en-US")}`,
        },
      },
      1
    );

    const eqData = visiblePoints.map((p) => ({
      time: p.date as Time,
      value: unit === "r" ? (p.equityR ?? 0) : p.equity,
    }));
    const ddData = visiblePoints.map((p) => ({
      time: p.date as Time,
      value: unit === "r" ? (p.drawdownR ?? 0) : p.drawdown,
      color: "rgba(251, 113, 133, 0.62)",
    }));

    eqSeries.setData(eqData);
    ddSeries.setData(ddData);

    const panes = chart.panes();
    if (panes[0] && panes[1]) {
      panes[0].setStretchFactor(3);
      panes[1].setStretchFactor(1);
    }

    chart.timeScale().fitContent();

    chart.subscribeCrosshairMove((param) => {
      if (!param.time || !param.seriesData) {
        setHover(null);
        return;
      }
      const eqPoint = param.seriesData.get(eqSeries) as { value?: number } | undefined;
      const ddPoint = param.seriesData.get(ddSeries) as { value?: number } | undefined;
      if (eqPoint?.value !== undefined) {
        setHover({
          date: String(param.time),
          eq: eqPoint.value,
          dd: ddPoint?.value ?? 0,
        });
      }
    });

    const observer = new ResizeObserver(() => {
      if (containerRef.current) {
        chart.applyOptions({ width: containerRef.current.clientWidth });
      }
    });
    observer.observe(el);

    return () => {
      observer.disconnect();
      chart.remove();
    };
  }, [visiblePoints, height, unit]);

  const fmtVal = (v: number) =>
    unit === "r"
      ? `${v >= 0 ? "+" : ""}${v.toFixed(1)}R`
      : `${v >= 0 ? "+" : "-"}$${Math.abs(v).toLocaleString("en-US", {
          maximumFractionDigits: 0,
        })}`;

  return (
    <div className="panel p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-4 sm:flex-row sm:items-center">
        <div>
          {title && <p className="eyebrow">{title}</p>}
          {subtitle && (
            <p className="mt-1 text-xs text-[var(--muted)]">{subtitle}</p>
          )}
          {display && (
            <div className="mt-2.5 flex flex-wrap items-baseline gap-4">
              <span className="mono text-2xl font-semibold tracking-tight text-white">
                {fmtVal(display.eq)}
              </span>
              <span className="mono text-xs text-[var(--danger)]">
                DD {fmtVal(display.dd)}
              </span>
              <span className="mono text-[10px] text-[var(--dim)]">
                {display.date}
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {allowR && (
            <div className="tab-list">
              <button
                onClick={() => setUnit("usd")}
                className={`tab ${unit === "usd" ? "tab-active" : ""}`}
              >
                USD
              </button>
              <button
                onClick={() => setUnit("r")}
                className={`tab ${unit === "r" ? "tab-active" : ""}`}
              >
                R-Multiple
              </button>
            </div>
          )}
          <div className="tab-list">
            {(["1M", "3M", "6M", "1Y", "ALL"] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`tab ${range === r ? "tab-active" : ""}`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div ref={containerRef} className="mt-4 w-full" style={{ height }} />

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[10px] text-[var(--dim)]">
        <span className="mono">
          Top pane: Cumulative closed-trade equity · Bottom pane: Underwater drawdown
        </span>
        <span className="mono">{visiblePoints.length} active dates</span>
      </div>
    </div>
  );
}
