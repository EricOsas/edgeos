"use client";

import { useEffect, useRef } from "react";

type FanPoint = {
  week: number;
  p10: number;
  p25: number;
  p50: number;
  p75: number;
  p90: number;
};

type HistogramBin = {
  label: string;
  fromR: number;
  count: number;
};

export function MonteCarloFanChart({
  fan,
  samplePaths,
  ddHistogram,
  ruinBarrierR,
}: {
  fan: FanPoint[];
  samplePaths: number[][];
  ddHistogram: HistogramBin[];
  ruinBarrierR: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !fan.length) return;
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, w, h);

    const pad = { top: 20, right: 54, bottom: 28, left: 16 };
    const pw = w - pad.left - pad.right;
    const ph = h - pad.top - pad.bottom;

    const allVals = [
      ...fan.flatMap((p) => [p.p10, p.p90]),
      ...samplePaths.flat(),
      -ruinBarrierR,
      0,
    ];
    const minY = Math.min(...allVals);
    const maxY = Math.max(...allVals);
    const spanY = maxY - minY || 1;

    const xOf = (week: number) =>
      pad.left + (week / Math.max(1, fan.length - 1)) * pw;
    const yOf = (val: number) =>
      pad.top + ph - ((val - minY) / spanY) * ph;

    // Horizontal grid lines
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 1;
    ctx.font = "10px monospace";
    ctx.fillStyle = "#64748b";
    for (let i = 0; i <= 4; i++) {
      const val = minY + (spanY * i) / 4;
      const y = yOf(val);
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(pad.left + pw, y);
      ctx.stroke();
      ctx.fillText(`${val.toFixed(0)}R`, pad.left + pw + 6, y + 3);
    }

    // Zero baseline
    const yZero = yOf(0);
    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(pad.left, yZero);
    ctx.lineTo(pad.left + pw, yZero);
    ctx.stroke();
    ctx.setLineDash([]);

    // P10-P90 outer band
    ctx.fillStyle = "rgba(56, 189, 248, 0.12)";
    ctx.beginPath();
    fan.forEach((p, idx) => {
      const x = xOf(p.week);
      const y = yOf(p.p90);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    for (let i = fan.length - 1; i >= 0; i--) {
      ctx.lineTo(xOf(fan[i].week), yOf(fan[i].p10));
    }
    ctx.closePath();
    ctx.fill();

    // P25-P75 inner band
    ctx.fillStyle = "rgba(52, 211, 153, 0.18)";
    ctx.beginPath();
    fan.forEach((p, idx) => {
      const x = xOf(p.week);
      const y = yOf(p.p75);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    for (let i = fan.length - 1; i >= 0; i--) {
      ctx.lineTo(xOf(fan[i].week), yOf(fan[i].p25));
    }
    ctx.closePath();
    ctx.fill();

    // Sample paths
    ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
    ctx.lineWidth = 1;
    for (const sp of samplePaths) {
      ctx.beginPath();
      sp.forEach((v, wIdx) => {
        const x = xOf(wIdx);
        const y = yOf(v);
        if (wIdx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }

    // P50 median line
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    fan.forEach((p, idx) => {
      const x = xOf(p.week);
      const y = yOf(p.p50);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // X-axis week ticks
    ctx.fillStyle = "#64748b";
    [0, Math.floor(fan.length / 2), fan.length - 1].forEach((wk) => {
      const x = xOf(wk);
      ctx.fillText(`Wk ${wk}`, Math.min(w - 40, Math.max(pad.left, x - 12)), h - 8);
    });
  }, [fan, samplePaths, ruinBarrierR]);

  const maxBinCount = Math.max(...ddHistogram.map((b) => b.count), 1);

  return (
    <div className="grid gap-5 lg:grid-cols-[1.45fr_.85fr]">
      <div className="panel-flat p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="eyebrow">5-Day Block-Bootstrap Fan</p>
            <p className="mt-1 text-xs text-[var(--muted)]">
              P10-P90 outer band, P25-P75 interquartile band, P50 median (green), and 14 sampled paths
            </p>
          </div>
          <span className="tag tag-cyan">{fan.length ? fan.length - 1 : 0} weeks</span>
        </div>
        <div className="mt-4 h-[260px] w-full">
          <canvas ref={canvasRef} className="h-full w-full" />
        </div>
      </div>

      <div className="panel-flat p-5">
        <p className="eyebrow">Max Drawdown Distribution (R)</p>
        <p className="mt-1 text-xs text-[var(--muted)]">
          Full-horizon peak-to-trough drawdown frequency across resampled paths
        </p>
        <div className="mt-5 space-y-2.5">
          {ddHistogram.map((bin) => {
            const pct = (bin.count / maxBinCount) * 100;
            const pastBarrier = bin.fromR >= ruinBarrierR;
            return (
              <div key={bin.label} className="grid grid-cols-[88px_1fr_36px] items-center gap-2 text-[10px]">
                <span className="mono text-[var(--muted)]">{bin.label}</span>
                <div className="h-2.5 overflow-hidden rounded-full bg-white/5">
                  <div
                    className={`h-full rounded-full ${
                      pastBarrier ? "bg-[var(--danger)]" : "bg-[var(--cyan)]"
                    }`}
                    style={{ width: `${Math.max(2, pct)}%` }}
                  />
                </div>
                <span className="mono text-right text-[var(--dim)]">{bin.count}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
