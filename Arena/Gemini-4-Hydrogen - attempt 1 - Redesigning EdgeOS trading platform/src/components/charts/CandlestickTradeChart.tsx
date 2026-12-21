"use client";

import { useEffect, useRef, useState } from "react";
import {
  CandlestickSeries,
  ColorType,
  CrosshairMode,
  HistogramSeries,
  createChart,
  createSeriesMarkers,
  type SeriesMarker,
  type Time,
} from "lightweight-charts";
import { Loader2 } from "lucide-react";

type CandleBar = {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
};

type TradeMarker = {
  time: number;
  kind: "entry" | "exit";
  side: string;
  pnl: number;
  rMultiple: number;
  tradeId: number;
  timestamp: string;
};

export function CandlestickTradeChart({
  symbol,
  strategyId,
  initialFocusDate,
  height = 430,
}: {
  symbol: string;
  strategyId?: string;
  initialFocusDate?: string;
  height?: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [tf, setTf] = useState<"5m" | "15m" | "1h" | "4h" | "1d">("1h");
  const [year, setYear] = useState<number>(
    initialFocusDate ? Number(initialFocusDate.slice(0, 4)) || 2026 : 2026
  );
  const [focusDate, setFocusDate] = useState<string | undefined>(initialFocusDate);
  const [loading, setLoading] = useState(true);
  const [bars, setBars] = useState<CandleBar[]>([]);
  const [markers, setMarkers] = useState<TradeMarker[]>([]);
  const [attribution, setAttribution] = useState("");
  const [hoverInfo, setHoverInfo] = useState<string | null>(null);

  useEffect(() => {
    if (initialFocusDate) {
      setFocusDate(initialFocusDate);
      const y = Number(initialFocusDate.slice(0, 4));
      if (y >= 2018 && y <= 2026) setYear(y);
    }
  }, [initialFocusDate]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const qs = new URLSearchParams({
      symbol,
      tf,
      year: String(year),
      limit: tf === "5m" ? "650" : "480",
    });
    if (strategyId) qs.set("strategyId", strategyId);
    if (focusDate) qs.set("focusDate", focusDate);

    fetch(`/api/candles?${qs.toString()}`)
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        setBars(data.bars ?? []);
        setMarkers(data.markers ?? []);
        setAttribution(data.attribution ?? "");
      })
      .catch(() => {
        if (!cancelled) {
          setBars([]);
          setMarkers([]);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [symbol, strategyId, tf, year, focusDate]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !bars.length) return;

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
      },
      rightPriceScale: {
        borderColor: "rgba(255,255,255,0.08)",
      },
      timeScale: {
        borderColor: "rgba(255,255,255,0.08)",
        timeVisible: true,
        secondsVisible: false,
      },
    });

    const candleSeries = chart.addSeries(
      CandlestickSeries,
      {
        upColor: "#34d399",
        downColor: "#fb7185",
        borderUpColor: "#34d399",
        borderDownColor: "#fb7185",
        wickUpColor: "#34d399",
        wickDownColor: "#fb7185",
      },
      0
    );

    const volSeries = chart.addSeries(
      HistogramSeries,
      {
        color: "rgba(56, 189, 248, 0.3)",
        priceFormat: { type: "volume" },
      },
      1
    );

    candleSeries.setData(
      bars.map((b) => ({
        time: b.time as Time,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
      }))
    );

    volSeries.setData(
      bars.map((b) => ({
        time: b.time as Time,
        value: b.volume,
        color:
          b.close >= b.open
            ? "rgba(52, 211, 153, 0.35)"
            : "rgba(251, 113, 133, 0.35)",
      }))
    );

    if (markers.length) {
      const seriesMarkers: SeriesMarker<Time>[] = markers.map((m) => {
        const isLong = m.side.toLowerCase().includes("long") || m.side.toLowerCase() === "buy";
        if (m.kind === "entry") {
          return {
            time: m.time as Time,
            position: isLong ? "belowBar" : "aboveBar",
            color: isLong ? "#38bdf8" : "#f59e0b",
            shape: isLong ? "arrowUp" : "arrowDown",
            text: isLong ? "IN L" : "IN S",
          };
        }
        return {
          time: m.time as Time,
          position: m.pnl >= 0 ? "aboveBar" : "belowBar",
          color: m.pnl >= 0 ? "#34d399" : "#fb7185",
          shape: "circle",
          text: `${m.rMultiple >= 0 ? "+" : ""}${m.rMultiple.toFixed(1)}R`,
        };
      });
      createSeriesMarkers(candleSeries, seriesMarkers);
    }

    const panes = chart.panes();
    if (panes[0] && panes[1]) {
      panes[0].setStretchFactor(4);
      panes[1].setStretchFactor(1);
    }

    chart.timeScale().fitContent();

    chart.subscribeCrosshairMove((param) => {
      if (!param.time || !param.seriesData) {
        setHoverInfo(null);
        return;
      }
      const c = param.seriesData.get(candleSeries) as
        | { open: number; high: number; low: number; close: number }
        | undefined;
      if (c) {
        const dt = new Date(Number(param.time) * 1000)
          .toISOString()
          .replace("T", " ")
          .slice(0, 16);
        setHoverInfo(
          `${dt} NY · O ${c.open} · H ${c.high} · L ${c.low} · C ${c.close}`
        );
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
  }, [bars, markers, height]);

  return (
    <div className="panel p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-4 lg:flex-row lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="tag tag-cyan">{symbol}</span>
            <span className="tag">EOC1 Genuine OHLC</span>
            <span className="mono text-[10px] text-[var(--muted)]">
              {markers.length} entry/exit markers in view
            </span>
          </div>
          <p className="mono mt-2 text-[11px] text-[var(--muted)]">
            {hoverInfo ??
              "Hover candles for exact NY wall-clock OHLC · Blue/Amber arrows = entries · Green/Red dots = exits"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={year}
            onChange={(e) => {
              setFocusDate(undefined);
              setYear(Number(e.target.value));
            }}
            aria-label="Candle archive year"
            className="field !w-auto !py-1.5 !text-xs"
          >
            {[2026, 2025, 2024, 2023, 2022, 2021, 2020].map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          <div className="tab-list">
            {(["5m", "15m", "1h", "4h", "1d"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTf(t)}
                className={`tab ${tf === t ? "tab-active" : ""}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="relative mt-4" style={{ height }}>
        {loading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center rounded-xl bg-[#07090d]/70 backdrop-blur-sm">
            <Loader2 className="animate-spin text-[var(--signal)]" size={24} />
          </div>
        )}
        <div ref={containerRef} className="h-full w-full" />
      </div>

      {attribution && (
        <p className="mono mt-3 text-[10px] text-[var(--dim)]">
          {attribution} Source feeds remain separate (USTEC != CME NQ).
        </p>
      )}
    </div>
  );
}
