"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Bot, Check, Download, FileJson, FlaskConical, LoaderCircle, Save, Sparkles, XCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { EmptyState, PageHeader, SectionHeader } from "./ui";
import { strategies } from "@/lib/strategies";
import { useTheme } from "./ThemeProvider";

type Draft = { id: string; name: string; hypothesis: string; falsification: string; platform: string; instrument: string; timeframe: string; specification: Record<string, string>; updatedAt: string };
type Review = { score: number; summary: string; disclaimer: string; checks: { label: string; pass: boolean; advice: string }[] };
const initialSpec = { entry: "", exit: "", risk: "", filters: "", session: "", costs: "", dataSource: "" };
export function BuilderWorkspace() {
  const router = useRouter();
  const { notify } = useTheme();
  const [idea, setIdea] = useState("");
  const [name, setName] = useState("Untitled strategy");
  const [hypothesis, setHypothesis] = useState("");
  const [falsification, setFalsification] = useState("");
  const [platform, setPlatform] = useState("NT8");
  const [instrument, setInstrument] = useState("NQ");
  const [timeframe, setTimeframe] = useState("5m");
  const [baseline, setBaseline] = useState("nt8:overnight-bias-orb");
  const [spec, setSpec] = useState(initialSpec);
  const [review, setReview] = useState<Review | null>(null);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [busy, setBusy] = useState("");
  const [structured, setStructured] = useState(false);

  const loadDrafts = () => fetch("/api/drafts").then((response) => response.ok ? response.json() : { drafts: [] }).then((body) => setDrafts(body.drafts)).catch(() => undefined);
  useEffect(() => { loadDrafts(); }, []);
  const structure = () => {
    if (idea.trim().length < 30) { notify("Describe the market condition and expected behavior first"); return; }
    const lower = idea.toLowerCase();
    const isGold = /gold|xau/.test(lower); const isTokyo = /tokyo|asia|jpy|fixing/.test(lower); const isVwap = /vwap/.test(lower); const isPullback = /pullback|retrace/.test(lower);
    const nextPlatform = /cfd|mt5|metatrader/.test(lower) || isGold || isTokyo ? "MT5" : "NT8";
    const nextInstrument = isGold ? "XAUUSD" : isTokyo ? "USDJPY" : nextPlatform === "MT5" ? "USTEC" : "NQ";
    setPlatform(nextPlatform); setInstrument(nextInstrument); setName(idea.split(/[.!?]/)[0].split(/\s+/).slice(0, 6).join(" ") || "Strategy draft");
    setHypothesis(idea.trim());
    setSpec({
      entry: isVwap ? `After a completed ${timeframe} close, require price to ${isPullback ? "pull back toward" : "cross"} session VWAP, then confirm the entry on the next completed bar.` : `Define the opening reference range from completed ${timeframe} bars. Enter only after a completed close beyond the range boundary, with the direction and session window fixed before testing.`,
      exit: "Set an initial protective stop from the measured entry range, define a profit-taking rule, and flatten any remaining position at the session cutoff.",
      risk: nextPlatform === "NT8" ? "Start with one micro contract in research, record cash risk per trade, and test commission plus three slippage scenarios." : "Start with fixed 0.01-lot research sizing, record per-lot cash flow, and test commission, spread and slippage scenarios.",
      filters: "No additional filter until the unfiltered baseline is recorded. Add each proposed filter as a separate version.",
      session: isTokyo ? "Tokyo fixing window; timezone and broker-server offset must be recorded." : "New York cash session; use completed bars and an explicit timezone.",
      costs: "Use source-export costs where available. Do not net hypothetical slippage into results without recording the assumption.",
      dataSource: nextPlatform === "NT8" ? `${nextInstrument} NinjaTrader history; keep the exact contract and roll method in the dataset manifest.` : `${nextInstrument} broker-specific MT5 history; do not substitute an index future or another CFD feed.`,
    });
    setFalsification("Reject or revise the thesis if out-of-sample expectancy is not above 0R after recorded costs, or if the result depends on one short period or a small number of trades.");
    setStructured(true); setReview(null); notify("Editable specification drafted; no result has been inferred");
  };
  const runReview = async () => {
    setBusy("review");
    try { const response = await fetch("/api/builder/review", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ hypothesis, falsification, instrument, timeframe, ...spec }) }); const body = await response.json(); setReview(body); } catch { notify("Review service unavailable"); } finally { setBusy(""); }
  };
  const payload = () => ({ name, hypothesis, falsification, platform, instrument, timeframe, specification: { ...spec, libraryBaseline: baseline } });
  const save = async () => {
    setBusy("save");
    try { const response = await fetch("/api/drafts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload()) }); const body = await response.json(); if (!response.ok) throw new Error(body.error); setDrafts((items) => [body.draft, ...items]); notify("Builder draft saved to PostgreSQL"); } catch (reason) { notify(reason instanceof Error ? reason.message : "Draft could not be saved"); } finally { setBusy(""); }
  };
  const createCase = async () => {
    setBusy("case");
    try { const response = await fetch("/api/research", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: name, strategyId: baseline, thesis: hypothesis, falsification, notes: JSON.stringify(payload(), null, 2) }) }); const body = await response.json(); if (!response.ok) throw new Error(body.error); notify("Linked research case created"); router.push("/research"); } catch (reason) { notify(reason instanceof Error ? reason.message : "Case could not be created"); } finally { setBusy(""); }
  };
  const download = (kind: "json" | "brief") => {
    const content = kind === "json" ? JSON.stringify({ format: "edgeos-strategy-spec/v1", ...payload(), status: "Research specification only; not tested" }, null, 2) : `# ${name}\n\n## Hypothesis\n${hypothesis}\n\n## Falsification\n${falsification}\n\n## Target implementation\n${platform} · ${instrument} · ${timeframe}\n\n${Object.entries(spec).map(([key,value]) => `## ${key}\n${value}`).join("\n\n")}\n\n## Implementation status\nResearch brief only. No backtest, validation or native-platform parity has been performed.\n`;
    const url = URL.createObjectURL(new Blob([content], { type: kind === "json" ? "application/json" : "text/markdown" })); const anchor = document.createElement("a"); anchor.href = url; anchor.download = `${name.toLowerCase().replace(/[^a-z0-9]+/g,"-")}.${kind === "json" ? "json" : "md"}`; anchor.click(); URL.revokeObjectURL(url);
  };
  const loadDraft = (draft: Draft) => { setName(draft.name); setHypothesis(draft.hypothesis); setFalsification(draft.falsification); setPlatform(draft.platform); setInstrument(draft.instrument); setTimeframe(draft.timeframe); setSpec({ ...initialSpec, ...draft.specification }); setBaseline(draft.specification.libraryBaseline ?? baseline); setStructured(true); setReview(null); };

  return <div className="page-wrap">
    <PageHeader title="AI Builder" description="Turn a trading idea into a reproducible research specification" actions={<span className="badge"><Bot size={12} />Deterministic review · no model connected</span>} />
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(310px,.65fr)]">
      <main className="min-w-0">
        <section className="panel p-4"><SectionHeader label="01 · Idea" title="Describe the behavior you want to test" copy="Include the market condition, expected response and when it should happen. The structuring step only organizes your words into editable fields." /><textarea className="textarea min-h-[120px]" value={idea} onChange={(event) => setIdea(event.target.value)} placeholder="When NQ opens above the overnight range and the first five-minute bar closes above VWAP, I want to test whether a pullback toward VWAP continues in the opening direction..." /><div className="mt-3 flex items-center justify-between gap-3"><span className="text-[10px] text-muted">No performance claims, generated trades or backtest results</span><button className="btn btn-primary" onClick={structure}><Sparkles size={13} />Structure draft</button></div></section>
        {!structured ? <div className="mt-4"><EmptyState title="Your specification will appear here" copy="Start with an idea or load a saved draft. Every suggested rule remains editable before it is saved or exported." /></div> : <>
          <section className="workspace-section"><SectionHeader label="02 · Specification" title="Make the test unambiguous" /><div className="panel grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4"><label className="sm:col-span-2"><span className="field-label">Draft name</span><input className="input" value={name} onChange={(event) => setName(event.target.value)} /></label><label><span className="field-label">Platform</span><select className="select" value={platform} onChange={(event) => setPlatform(event.target.value)}><option>NT8</option><option>MT5</option></select></label><label><span className="field-label">Instrument identity</span><input className="input" value={instrument} onChange={(event) => setInstrument(event.target.value)} /></label><label><span className="field-label">Bar timeframe</span><select className="select" value={timeframe} onChange={(event) => setTimeframe(event.target.value)}>{["1m","5m","15m","30m","1h","1d"].map((item) => <option key={item}>{item}</option>)}</select></label><label className="sm:col-span-2 lg:col-span-3"><span className="field-label">Exact Library baseline for the research case</span><select className="select" value={baseline} onChange={(event) => setBaseline(event.target.value)}>{strategies.filter((strategy) => strategy.platform === platform).map((strategy) => <option key={strategy.id} value={strategy.id}>{strategy.name} · {strategy.instrument}</option>)}</select></label></div><div className="panel mt-3 grid gap-4 p-4"><label><span className="field-label">Hypothesis</span><textarea className="textarea" value={hypothesis} onChange={(event) => setHypothesis(event.target.value)} /></label><label><span className="field-label">Falsification criterion</span><textarea className="textarea" value={falsification} onChange={(event) => setFalsification(event.target.value)} /></label>{([ ["entry","Entry trigger"],["exit","Exits and invalidation"],["risk","Sizing and risk"],["filters","Filters and version policy"],["session","Session and timezone"],["costs","Cost assumptions"],["dataSource","Dataset and source identity"] ] as [keyof typeof spec,string][]).map(([key,label]) => <label key={key}><span className="field-label">{label}</span><textarea className="textarea !min-h-[76px]" value={spec[key]} onChange={(event) => setSpec({ ...spec, [key]: event.target.value })} /></label>)}</div></section>
          <div className="sticky bottom-3 z-10 mt-4 flex flex-wrap justify-end gap-2 rounded-xl border border-[var(--line-strong)] bg-[color-mix(in_srgb,var(--bg-elevated)_88%,transparent)] p-2.5 backdrop-blur-[18px]"><button className="btn" onClick={() => download("brief")}><Download size={13} />Implementation brief</button><button className="btn" onClick={() => download("json")}><FileJson size={13} />Export JSON</button><button className="btn" onClick={save} disabled={busy === "save"}><Save size={13} />Save draft</button><button className="btn btn-primary" onClick={runReview} disabled={busy === "review"}>{busy === "review" ? <LoaderCircle size={13} className="animate-spin" /> : <Check size={13} />}Review specification</button></div>
        </>}
      </main>
      <aside>
        <div className="panel p-4"><div className="section-label">Research readiness</div>{review ? <><div className="metric mt-3 text-3xl text-accent">{review.score}<span className="text-sm text-muted">/100</span></div><p className="mt-2 text-[11px] leading-relaxed text-soft">{review.summary}</p><div className="mt-4 space-y-2">{review.checks.map((check) => <div key={check.label} className="rounded-lg border border-[var(--line)] p-3"><div className="flex items-center gap-2 text-[11px] font-medium">{check.pass ? <Check size={13} className="text-accent" /> : <XCircle size={13} className="text-warning" />}{check.label}</div>{!check.pass && <p className="mt-1.5 text-[10px] leading-relaxed text-muted">{check.advice}</p>}</div>)}</div><div className="notice mt-3">{review.disclaimer}</div><button className="btn btn-primary mt-3 w-full" onClick={createCase} disabled={busy === "case" || !falsification}><FlaskConical size={13} />Create linked research case<ArrowRight size={13} /></button></> : <div className="py-8 text-center"><Bot size={24} className="mx-auto text-muted" /><p className="mt-3 text-[11px] leading-relaxed text-soft">Run the review after structuring a draft. It checks reproducibility, not profitability.</p></div>}</div>
        <div className="panel mt-3 p-4"><div className="section-label">Engine status</div><div className="mt-3 space-y-3 text-[11px]"><div className="flex items-center gap-2"><span className="status-dot text-accent" /><span className="flex-1">Specification review</span><span className="text-muted">Available</span></div><div className="flex items-center gap-2"><span className="status-dot text-accent" /><span className="flex-1">PostgreSQL drafts</span><span className="text-muted">Available</span></div><div className="flex items-center gap-2"><span className="status-dot text-warning" /><span className="flex-1">Python backtest engine</span><span className="text-muted">Not connected</span></div><div className="flex items-center gap-2"><span className="status-dot text-muted" /><span className="flex-1">External AI provider</span><span className="text-muted">Not configured</span></div></div></div>
        <div className="panel mt-3 overflow-hidden"><div className="border-b border-[var(--line)] px-4 py-3"><div className="section-label">Saved drafts</div></div>{drafts.length ? drafts.map((draft) => <button key={draft.id} onClick={() => loadDraft(draft)} className="block w-full border-b border-[var(--line)] px-4 py-3 text-left last:border-0 hover:bg-[var(--surface-hover)]"><div className="text-xs font-medium">{draft.name}</div><div className="mt-1 text-[9px] text-muted">{draft.platform} · {draft.instrument} · {new Date(draft.updatedAt).toLocaleDateString("en-GB")}</div></button>) : <div className="p-5 text-center text-[11px] text-muted">No saved drafts yet.</div>}</div>
      </aside>
    </div>
  </div>;
}
