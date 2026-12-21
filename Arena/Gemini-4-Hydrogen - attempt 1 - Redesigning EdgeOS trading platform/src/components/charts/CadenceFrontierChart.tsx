"use client";

import { useEffect, useRef } from "react";
import type { CadenceRow } from "@/lib/edgeos-data";

export function CadenceFrontierChart({ rows }: { rows: CadenceRow[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !rows.length) return;
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const pad = { top: 20, right: 48, bottom: 32, left: 42 };
    const pw = w - pad.left - pad.right;
    const ph = h - pad.top - pad.bottom;

    const xOf = (i: number) =>
      pad.left + (i / Math.max(1, rows.length - 1)) * pw;
    const yBreach = (v: number) => pad.top + ph - (v / 0.6) * ph;
    const yDays = (d: number) => pad.top + ph - (d / 120) * ph;

    // Grid
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.font = "10px monospace";
    for (let i = 0; i <= 4; i++) {
      const y = pad.top + (ph * i) / 4;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(pad.left + pw, y);
      ctx.stroke();
      const bPct = Math.round(((4 - i) / 4) * 60);
      const dVal = Math.round(((4 - i) / 4) * 120);
      ctx.fillStyle = "#fb7185";
      ctx.fillText(`${bPct}%`, 6, y + 3);
      ctx.fillStyle = "#38bdf8";
      ctx.fillText(`${dVal}d`, pad.left + pw + 8, y + 3);
    }

    // Median days line (cyan)
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    rows.forEach((r, i) => {
      const x = xOf(i);
      const y = yDays(r.medianDays);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Eval breach line (coral)
    ctx.strokeStyle = "#fb7185";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    rows.forEach((r, i) => {
      const x = xOf(i);
      const y = yBreach(r.evalBreach);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Points & X labels
    rows.forEach((r, i) => {
      const x = xOf(i);
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(x, yDays(r.medianDays), 3.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#fb7185";
      ctx.beginPath();
      ctx.arc(x, yBreach(r.evalBreach), 3.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = i === 0 ? "#34d399" : "#94a3b8";
      ctx.fillText(`${r.evalPct.toFixed(2)}%`, x - 14, h - 8);
    });
  }, [rows]);

  return (
    <div className="panel-flat p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="eyebrow">The5ers 7-Sleeve Cadence Frontier</p>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Every step of speed from 0.15% to 0.70%/sleeve trades evaluation survival for days saved
          </p>
        </div>
        <div className="flex items-center gap-4 text-[10px]">
          <span className="inline-flex items-center gap-1.5 text-[#38bdf8]">
            <span className="h-2 w-2 rounded-full bg-[#38bdf8]" /> Median days
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#fb7185]">
            <span className="h-2 w-2 rounded-full bg-[#fb7185]" /> Eval breach %
          </span>
        </div>
      </div>
      <div className="mt-4 h-[230px] w-full">
        <canvas ref={canvasRef} className="h-full w-full" />
      </div>
    </div>
  );
}
