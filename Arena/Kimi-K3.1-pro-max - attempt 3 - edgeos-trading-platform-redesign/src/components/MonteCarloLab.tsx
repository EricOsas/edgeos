"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Play, Table2 } from "lucide-react";
import { EmptyState, EvidenceNote, Metric, SectionHeader } from "./ui";
import type { StrategyStream } from "@/lib/strategies";
import { number, percent } from "@/lib/format";

type Fan = { week: number; p10: number; p25: number; p50: number; p75: number; p90: number };
type RiskResponse = { seed: number; paths: number; weeks: number; barrier: number; sourceBlocks: number; breachProbability: number; final: { p10: number; p50: number; p90: number }; drawdown: { p50: number; p95: number }; fan: Fan[]; samples: number[][]; histogram: { from: number; to: number; count: number }[]; methodology: string; error?: string };

export function MonteCarloLab({ strategy }: { strategy: StrategyStream }) {
  const [seed, setSeed] = useState(20261221);
  const [paths, setPaths] = useState(500);
  const [weeks, setWeeks] = useState(50);
  const [barrier, setBarrier] = useState(15);
  const [data, setData] = useState<RiskResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [table, setTable] = useState(false);
  const run = useCallback(() => {
    setLoading(true); setError("");
    fetch(`/api/risk?id=${encodeURIComponent(strategy.id)}&seed=${seed}&paths=${paths}&weeks=${weeks}&barrier=${barrier}`).then(async (response) => { const body = await response.json(); if (!response.ok) throw new Error(body.error); return body as RiskResponse; }).then(setData).catch((reason: Error) => setError(reason.message)).finally(() => setLoading(false));
  }, [strategy.id, seed, paths, weeks, barrier]);
  useEffect(() => { run(); /* Initial record only; subsequent changes use Run stress test. */ /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [strategy.id]);

  return <section>
    <SectionHeader label="Seeded stress test" title="Alternative weekly sequences" copy="Resample complete Monday–Friday daily-R blocks from this strategy's actual normalized trades. Change the assumptions, then run the server-side calculation." action={<button className="btn btn-sm" onClick={() => setTable((value) => !value)}><Table2 size={12} />{table ? "Chart view" : "Table view"}</button>} />
    <div className="panel mb-4 grid grid-cols-2 gap-3 p-3 sm:grid-cols-4 lg:grid-cols-[repeat(4,minmax(100px,1fr))_auto]">
      <label><span className="field-label">Seed</span><input className="input data-cell" type="number" min={1} value={seed} onChange={(event) => setSeed(Number(event.target.value))} /></label>
      <label><span className="field-label">Paths</span><select className="select" value={paths} onChange={(event) => setPaths(Number(event.target.value))}>{[100,250,500,1000].map((value) => <option key={value}>{value}</option>)}</select></label>
      <label><span className="field-label">Horizon</span><select className="select" value={weeks} onChange={(event) => setWeeks(Number(event.target.value))}>{[12,26,50,78,104].map((value) => <option key={value} value={value}>{value} weeks</option>)}</select></label>
      <label><span className="field-label">Drawdown barrier</span><div className="relative"><input className="input data-cell !pr-7" type="number" min={2} max={100} value={barrier} onChange={(event) => setBarrier(Number(event.target.value))} /><span className="absolute right-3 top-2 text-xs text-muted">R</span></div></label>
      <button className="btn btn-primary col-span-2 self-end sm:col-span-4 lg:col-span-1" onClick={run} disabled={loading}><Play size={13} />{loading ? "Running" : "Run stress test"}</button>
    </div>
    {error ? <EmptyState title="Stress test unavailable" copy={error} action={<button className="btn" onClick={run}>Try again</button>} /> : <>
      <div className="kpi-grid mb-4"><Metric label="Barrier frequency" value={data ? percent(data.breachProbability) : "—"} note={`Paths reaching ${barrier}R drawdown`} tone={data && data.breachProbability > .2 ? "danger" : undefined} /><Metric label="Median final R" value={data ? `${number(data.final.p50)}R` : "—"} note={`10th–90th: ${data ? `${number(data.final.p10)}R to ${number(data.final.p90)}R` : "—"}`} /><Metric label="Median max drawdown" value={data ? `${number(data.drawdown.p50)}R` : "—"} note={`95th percentile: ${data ? `${number(data.drawdown.p95)}R` : "—"}`} /><Metric label="Source blocks" value={data?.sourceBlocks ?? "—"} note={`${data?.paths ?? paths} paths · seed ${data?.seed ?? seed}`} /></div>
      <div className="panel relative min-h-[350px] p-3">
        {loading && <div className="absolute inset-0 z-10 grid place-items-center rounded-[var(--radius)] bg-[var(--bg-elevated)]/75 backdrop-blur-sm"><div className="h-5 w-5 animate-spin rounded-full border border-[var(--line-strong)] border-t-[var(--accent)]" /></div>}
        {data && !table && <RiskFan data={data} />}{data && table && <div className="table-scroll max-h-[430px]"><table className="data-table min-w-[650px]"><thead><tr><th>Week</th><th className="text-right">10th</th><th className="text-right">25th</th><th className="text-right">Median</th><th className="text-right">75th</th><th className="text-right">90th</th></tr></thead><tbody>{data.fan.map((row) => <tr key={row.week}><td className="data-cell primary-cell">{row.week}</td>{[row.p10,row.p25,row.p50,row.p75,row.p90].map((value,index) => <td key={index} className="data-cell text-right">{number(value)}R</td>)}</tr>)}</tbody></table></div>}
      </div>
      {data && <section className="workspace-section"><SectionHeader label="Distribution" title="Worst drawdown across simulated paths" copy="Each bar counts simulated paths whose maximum drawdown fell inside that R interval." /><DrawdownHistogram data={data} /></section>}
      {data && <EvidenceNote>{data.methodology} Results are scenario estimates, not expected returns or prop-firm pass probabilities.</EvidenceNote>}
    </>}
  </section>;
}

function RiskFan({ data }: { data: RiskResponse }) {
  const width = 1100, height = 350, left = 46, right = 18, top = 18, bottom = 30;
  const allValues = data.fan.flatMap((row) => [row.p10, row.p90]);
  const min = Math.min(0, ...allValues), max = Math.max(1, ...allValues);
  const x = (week: number) => left + week / data.weeks * (width - left - right);
  const y = (value: number) => top + (max - value) / (max - min || 1) * (height - top - bottom);
  const line = (key: keyof Fan) => data.fan.map((row, index) => `${index ? "L" : "M"}${x(row.week).toFixed(1)},${y(Number(row[key])).toFixed(1)}`).join(" ");
  const area = (upper: keyof Fan, lower: keyof Fan) => `${line(upper)} ${[...data.fan].reverse().map((row) => `L${x(row.week).toFixed(1)},${y(Number(row[lower])).toFixed(1)}`).join(" ")} Z`;
  const ticks = Array.from({ length: 5 }, (_, index) => min + (max - min) * index / 4);
  return <div><div className="mb-2 flex flex-wrap gap-4 text-[10px] text-muted"><span className="flex items-center gap-1.5"><i className="h-2 w-4 bg-[rgba(var(--accent-rgb),.12)]" />10th–90th percentile</span><span className="flex items-center gap-1.5"><i className="h-2 w-4 bg-[rgba(var(--accent-rgb),.25)]" />25th–75th percentile</span><span className="flex items-center gap-1.5"><i className="h-0.5 w-4 bg-[var(--accent)]" />Median</span><span className="flex items-center gap-1.5"><i className="h-px w-4 bg-[var(--text-soft)]" />12 seeded paths</span></div><svg viewBox={`0 0 ${width} ${height}`} className="h-[350px] w-full" role="img" aria-label="Simulated equity percentile fan">
    {ticks.map((tick) => <g key={tick}><line x1={left} x2={width-right} y1={y(tick)} y2={y(tick)} stroke="var(--line)" /><text x={left-8} y={y(tick)+3} textAnchor="end" fill="var(--muted)" fontSize="10">{number(tick,0)}R</text></g>)}
    <path d={area("p90","p10")} fill="rgba(var(--accent-rgb),.10)" /><path d={area("p75","p25")} fill="rgba(var(--accent-rgb),.20)" />
    {data.samples.map((sample,index) => <path key={index} d={sample.map((value,week) => `${week ? "L" : "M"}${x(week)},${y(value)}`).join(" ")} fill="none" stroke="var(--text-soft)" strokeOpacity=".16" strokeWidth=".8" />)}
    <path d={line("p50")} fill="none" stroke="var(--accent)" strokeWidth="2" /><line x1={left} x2={width-right} y1={y(0)} y2={y(0)} stroke="var(--line-strong)" />
    {[0,Math.round(data.weeks/2),data.weeks].map((week) => <text key={week} x={x(week)} y={height-8} textAnchor={week===0?"start":week===data.weeks?"end":"middle"} fill="var(--muted)" fontSize="10">{week} weeks</text>)}
  </svg></div>;
}

function DrawdownHistogram({ data }: { data: RiskResponse }) {
  const max = Math.max(...data.histogram.map((bin) => bin.count), 1);
  return <div className="panel p-4"><div className="flex h-[220px] items-end gap-1.5">{data.histogram.map((bin) => <div key={bin.from} className="group relative flex h-full flex-1 items-end"><div className="w-full rounded-t-[3px] bg-[rgba(var(--accent-rgb),.5)] transition-colors group-hover:bg-[var(--accent)]" style={{ height: `${Math.max(1, bin.count / max * 100)}%` }} /><div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-md border border-[var(--line)] bg-[var(--surface)] px-2 py-1 text-[10px] group-hover:block">{number(bin.from,1)}–{number(bin.to,1)}R · {bin.count} paths</div></div>)}</div><div className="mt-2 flex justify-between text-[10px] text-muted"><span>0R</span><span>Maximum drawdown</span><span>{number(data.histogram.at(-1)?.to,1)}R</span></div></div>;
}
