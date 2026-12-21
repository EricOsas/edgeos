"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, ArrowRight, Bot, Braces, Check, CheckCircle2, ChevronRight, CircleDashed, Clipboard, Download, FileJson, FileText, FlaskConical, FolderOpen, Loader2, Plus, Save, Sparkles, Trash2, WandSparkles } from "lucide-react";
import { defaultSpec, specToMarkdown, validateSpec, type StrategySpec } from "@/lib/builder";
import { formatCompactMoney, formatPercent, getStrategy, strategies } from "@/lib/edgeos-data";
import { Modal, PageIntro, Reveal, SourceLink } from "./ui";
import { useWorkspace } from "./workspace-provider";

const examples = [
  "NT8 NQ opening-range breakout after 09:45 New York. Use completed 1-minute bars, a 2 ATR stop and 1.5R target. Risk $100 per trade with a $300 daily stop.",
  "MT5 XAUUSD long-only pullback toward session VWAP when the higher-timeframe trend is rising. Use a 2.5 ATR stop, 1.2R target and explicit next-bar execution.",
  "Research USDJPY mean reversion around the Tokyo fixing window. Fade only a completed-bar extreme, with a 2 ATR stop and a session-end exit. No performance claim.",
];

export function StrategyBuilder() {
  const params = useSearchParams();
  const { drafts, loading, saveDraft, deleteDraft, notify } = useWorkspace();
  const [spec, setSpec] = useState<StrategySpec>(defaultSpec);
  const [prompt, setPrompt] = useState("");
  const [mode, setMode] = useState<"new" | "existing">("new");
  const [baseId, setBaseId] = useState("");
  const [compiler, setCompiler] = useState("local");
  const [compilerNotice, setCompilerNotice] = useState("Ready. Configure an AI key for model-assisted drafting, or use the deterministic local compiler.");
  const [assumptions, setAssumptions] = useState<string[]>([]);
  const [compiling, setCompiling] = useState(false);
  const [draftsOpen, setDraftsOpen] = useState(false);
  const [activePanel, setActivePanel] = useState<"spec" | "readiness">("spec");
  const hydrated = useRef(false);
  const base = baseId ? getStrategy(baseId) : undefined;
  const checks = useMemo(() => validateSpec(spec), [spec]);
  const passCount = checks.filter((check) => check.state === "pass").length;

  useEffect(() => {
    try {
      const saved = localStorage.getItem("edgeos-builder-draft");
      if (saved) setSpec({ ...defaultSpec, ...JSON.parse(saved) as StrategySpec, researchStatus: "not_run" });
      const idea = params.get("idea");
      if (idea) setPrompt(idea);
      if (params.get("tab") === "drafts") setDraftsOpen(true);
    } catch { /* Keep the editable default. */ }
    hydrated.current = true;
  }, [params]);
  useEffect(() => { if (hydrated.current) localStorage.setItem("edgeos-builder-draft", JSON.stringify(spec)); }, [spec]);

  const update = <K extends keyof StrategySpec>(key: K, value: StrategySpec[K]) => setSpec((current) => ({ ...current, [key]: value }));
  const selectBase = (id: string) => {
    setBaseId(id);
    const strategy = getStrategy(id);
    if (!strategy) return;
    setPrompt(`Develop a controlled research variant of ${strategy.name} on ${strategy.platform} ${strategy.instrument}. Preserve the core hypothesis: ${strategy.thesis} Define one variable change at a time, retain native trade management as the baseline, and do not attribute current defaults to the historical export.`);
  };
  const applyBaseline = () => {
    if (!base) return;
    setSpec((current) => ({ ...current, name: `${base.name} · controlled variant`, platform: base.platform, instrument: base.instrument.replace(" DEC26", ""), hypothesis: base.thesis, entry: base.rules[0] ?? current.entry, session: base.session, baseStrategyId: base.id, datasetId: base.platform === "NT8" && base.instrument.startsWith("NQ") ? "NQ_M1_LAST_CONTINUOUS_2021_2026_V1" : "EXTERNAL_DATASET_REQUIRED", researchVariables: "Register one controlled change from the implementation baseline. Keep exact baseline values, variant values and dependencies in the run manifest.", researchStatus: "not_run" }));
    notify("Baseline profile loaded; historical metrics remain separate from this unrun variant");
  };
  const compile = async () => {
    if (prompt.trim().length < 20) { notify("Describe the behavior in at least 20 characters", "error"); return; }
    setCompiling(true);
    try {
      const response = await fetch("/api/ai/compile", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt, baseName: base?.name }) });
      const data = await response.json() as { spec?: StrategySpec; mode?: "local" | "openai"; notice?: string; assumptions?: string[]; error?: string };
      if (!response.ok || !data.spec) throw new Error(data.error || "Compilation failed");
      setSpec({ ...defaultSpec, ...data.spec, baseStrategyId: baseId || data.spec.baseStrategyId, researchStatus: "not_run" });
      setCompiler(data.mode ?? "local"); setCompilerNotice(data.notice ?? "Draft compiled"); setAssumptions(data.assumptions ?? []); setActivePanel("readiness");
    } catch (error) { notify(error instanceof Error ? error.message : "Compilation failed", "error"); }
    finally { setCompiling(false); }
  };
  const download = (format: "json" | "markdown") => {
    const content = format === "json" ? JSON.stringify({ ...spec, exportedAt: new Date().toISOString(), validation: checks }, null, 2) : specToMarkdown(spec);
    const blob = new Blob([content], { type: format === "json" ? "application/json" : "text/markdown" });
    const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url;
    anchor.download = `${spec.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "") || "edgeos-strategy"}-research-spec.${format === "json" ? "json" : "md"}`;
    anchor.click(); URL.revokeObjectURL(url); notify(`${format === "json" ? "JSON run manifest" : "Markdown MODEL brief"} exported`);
  };
  const copySpec = async () => { await navigator.clipboard.writeText(JSON.stringify(spec, null, 2)); notify("Specification copied to clipboard"); };
  const newDraft = () => { setSpec(defaultSpec); setPrompt(""); setBaseId(""); setAssumptions([]); setCompilerNotice("New local draft. No research run exists."); };

  return <>
    <PageIntro eyebrow="AI builder / Hypothesis to research specification" title={<>Make the idea<br />testable.</>} copy="Draft with AI or work entirely by hand. Define the entry, exit, research space, data and execution model; save the result and export a run manifest. EdgeOS will not fabricate a backtest."><div className="flex flex-wrap gap-3"><button onClick={() => setDraftsOpen(true)} className="btn btn-secondary"><FolderOpen size={14} />Saved drafts {drafts.length > 0 && `(${drafts.length})`}</button><button onClick={newDraft} className="btn btn-secondary"><Plus size={14} />New</button></div></PageIntro>
    <div className="site-container py-8 md:py-12">
      <Reveal className="panel overflow-hidden">
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 p-5 sm:flex-row sm:items-center sm:px-7"><div className="tab-list self-start"><button className={`tab ${mode === "new" ? "tab-active" : ""}`} onClick={() => setMode("new")}><Sparkles size={12} className="mr-2 inline" />New hypothesis</button><button className={`tab ${mode === "existing" ? "tab-active" : ""}`} onClick={() => setMode("existing")}><Braces size={12} className="mr-2 inline" />Tweak existing</button></div><span className={`tag ${compiler === "openai" ? "tag-signal" : ""}`}><Bot size={11} />{compiler === "openai" ? "AI-assisted draft" : "Local / manual draft"}</span></div>
        <div className="grid lg:grid-cols-[1.2fr_.8fr]">
          <div className="p-5 sm:p-7">
            <AnimatePresence mode="wait">{mode === "new" ? <motion.div key="new" initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 12 }}><label className="label" htmlFor="hypothesis-prompt">Describe the market behavior and constraints</label><textarea id="hypothesis-prompt" value={prompt} onChange={(e) => setPrompt(e.target.value)} className="field min-h-[160px] resize-y leading-6" placeholder="Example: After a directional NQ cash-open range forms, test whether a completed M1 close beyond the range captures continuation…" /><div className="mt-3 flex flex-wrap gap-2">{examples.map((example, index) => <button key={example} onClick={() => setPrompt(example)} className="tag transition-colors hover:border-[var(--signal)]/30 hover:text-[var(--paper)]">Example 0{index + 1}</button>)}</div></motion.div> : <motion.div key="existing" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }}><label className="label" htmlFor="base-strategy">Registered implementation baseline</label><select id="base-strategy" className="field" value={baseId} onChange={(e) => selectBase(e.target.value)}><option value="">Select one of 30 strategies…</option><optgroup label="NT8">{strategies.filter((s) => s.platform === "NT8").map((s) => <option key={s.id} value={s.id}>{s.name} · {s.instrument}</option>)}</optgroup><optgroup label="MT5">{strategies.filter((s) => s.platform === "MT5").map((s) => <option key={s.id} value={s.id}>{s.name} · {s.instrument}</option>)}</optgroup></select>{base && <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 rounded-xl border border-white/10 bg-black/15 p-4"><div className="flex items-center justify-between gap-3"><p className="text-xs font-medium">{base.name}</p><span className="tag">{base.family}</span></div><p className="mt-3 text-[10px] leading-5 text-[var(--muted)]">{base.summary}</p><div className="mt-4 grid grid-cols-3 gap-3"><div><p className="eyebrow !text-[7px]">Baseline expectancy</p><p className="mono mt-1 text-xs">{base.expectancyR?.toFixed(3) ?? "—"}R</p></div><div><p className="eyebrow !text-[7px]">Daily Sharpe</p><p className="mono mt-1 text-xs">{base.dailySharpe?.toFixed(2) ?? "—"}</p></div><div><p className="eyebrow !text-[7px]">Positive months</p><p className="mono mt-1 text-xs">{formatPercent(base.positiveMonths)}</p></div></div><button onClick={applyBaseline} className="btn btn-secondary mt-4 !min-h-[36px] !text-[10px]">Load profile into specification<ArrowRight size={12} /></button></motion.div>}<label className="label mt-4" htmlFor="variant-prompt">Variant instructions</label><textarea id="variant-prompt" value={prompt} onChange={(e) => setPrompt(e.target.value)} className="field min-h-[110px] resize-y text-[11px] leading-5" /></motion.div>}</AnimatePresence>
            <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><p className="max-w-md text-[9px] leading-4 text-[var(--dim)]">Compilation only structures the research draft. Existing baseline metrics are never copied forward as variant results.</p><button onClick={compile} disabled={compiling || prompt.trim().length < 20} className="btn btn-primary shrink-0">{compiling ? <Loader2 size={14} className="animate-spin" /> : <WandSparkles size={14} />}{compiling ? "Structuring…" : "Compile specification"}</button></div>
          </div>
          <div className="border-t border-white/10 bg-black/15 p-5 sm:p-7 lg:border-l lg:border-t-0"><p className="eyebrow">Compiler provenance</p><p className="mt-4 text-[11px] leading-6 text-[var(--muted)]">{compilerNotice}</p>{assumptions.length > 0 && <div className="mt-5 space-y-3">{assumptions.map((assumption) => <p key={assumption} className="flex gap-2 text-[10px] leading-5 text-[var(--dim)]"><AlertTriangle size={12} className="mt-1 shrink-0 text-[var(--amber)]" />{assumption}</p>)}</div>}<div className="source-note mt-6">A configured OpenAI model is used only when available. Otherwise the deterministic local parser runs and is labeled. Both paths require human review and produce <strong className="text-[var(--paper)]">not_run</strong> manifests.</div><SourceLink href="https://github.com/EricOsas/Portfolio-Research/blob/main/research-standard/README.md">Research Standard entry point</SourceLink><div className="mt-5" /></div>
        </div>
      </Reveal>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.35fr_.65fr]">
        <Reveal className="panel overflow-hidden"><div className="flex items-center justify-between border-b border-white/10 p-5 sm:px-7"><div><p className="eyebrow">Live shared state</p><h2 className="mt-2 text-xl font-medium tracking-[-.035em]">Research specification</h2></div><span className="tag">not_run</span></div><div className="p-5 sm:p-7">
          <div className="grid gap-4 md:grid-cols-2"><label className="md:col-span-2"><span className="label">Strategy / variant name</span><input className="field" value={spec.name} onChange={(e) => update("name", e.target.value)} /></label><label><span className="label">Platform</span><select className="field" value={spec.platform} onChange={(e) => update("platform", e.target.value as StrategySpec["platform"])}><option>NT8</option><option>MT5</option></select></label><label><span className="label">Instrument</span><input className="field" value={spec.instrument} onChange={(e) => update("instrument", e.target.value)} /></label><label><span className="label">Timeframe</span><select className="field" value={spec.timeframe} onChange={(e) => update("timeframe", e.target.value)}><option>1 minute</option><option>5 minutes</option><option>15 minutes</option><option>30 minutes</option><option>1 hour</option></select></label><label><span className="label">Direction</span><select className="field" value={spec.direction} onChange={(e) => update("direction", e.target.value as StrategySpec["direction"])}><option>Long & short</option><option>Long only</option><option>Short only</option></select></label></div>
          <label className="mt-5 block"><span className="label">Falsifiable hypothesis</span><textarea className="field min-h-[110px] resize-y leading-6" value={spec.hypothesis} onChange={(e) => update("hypothesis", e.target.value)} /></label>
          <div className="mt-5 grid gap-4 md:grid-cols-2"><label><span className="label">Entry specification</span><textarea className="field min-h-[125px] resize-y text-[11px] leading-5" value={spec.entry} onChange={(e) => update("entry", e.target.value)} /></label><label><span className="label">Exit specification</span><textarea className="field min-h-[125px] resize-y text-[11px] leading-5" value={spec.exit} onChange={(e) => update("exit", e.target.value)} /></label></div>
          <label className="mt-5 block"><span className="label">Session and timezone</span><input className="field" value={spec.session} onChange={(e) => update("session", e.target.value)} /></label>
          <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">{([["stopAtr", "Stop / ATR", .1], ["targetR", "Target / R", .1], ["riskPerTrade", "Risk / trade $", 1], ["maxDailyLoss", "Daily loss $", 1]] as const).map(([key, label, step]) => <label key={key}><span className="label">{label}</span><input type="number" min="0" step={step} className="field mono" value={spec[key]} onChange={(e) => update(key, Number(e.target.value))} /></label>)}</div>
          <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3"><label><span className="label">Commission $</span><input type="number" min="0" step=".01" className="field mono" value={spec.commission} onChange={(e) => update("commission", Number(e.target.value))} /></label><label><span className="label">Slippage / ticks</span><input type="number" min="0" step="1" className="field mono" value={spec.slippageTicks} onChange={(e) => update("slippageTicks", Number(e.target.value))} /></label><label><span className="label">Training %</span><input type="number" min="1" max="99" className="field mono" value={spec.trainPercent} onChange={(e) => { const value = Number(e.target.value); update("trainPercent", value); update("validationPercent", 100 - value); }} /></label></div>
          <label className="mt-5 block"><span className="label">Research space / controlled variables</span><textarea className="field min-h-[90px] resize-y text-[11px] leading-5" value={spec.researchVariables} onChange={(e) => update("researchVariables", e.target.value)} /></label>
          <label className="mt-5 block"><span className="label">Dataset ID</span><select className="field mono !text-[10px]" value={spec.datasetId} onChange={(e) => update("datasetId", e.target.value)}><option value="NQ_M1_LAST_CONTINUOUS_2021_2026_V1">NQ_M1_LAST_CONTINUOUS_2021_2026_V1</option><option value="EXTERNAL_DATASET_REQUIRED">EXTERNAL_DATASET_REQUIRED</option></select></label>
          <label className="mt-5 block"><span className="label">Execution model</span><textarea className="field min-h-[90px] resize-y text-[11px] leading-5" value={spec.executionModel} onChange={(e) => update("executionModel", e.target.value)} /></label>
        </div></Reveal>

        <Reveal delay={.08} className="space-y-5"><div className="panel p-5 sm:p-6"><div className="flex items-center justify-between"><div><p className="eyebrow">Readiness</p><h2 className="mt-2 text-xl font-medium tracking-[-.035em]">Evidence gates</h2></div><span className="mono text-sm text-[var(--signal)]">{passCount}/{checks.length}</span></div><div className="mt-6 space-y-4">{checks.map((check) => <div key={check.id} className="flex gap-3">{check.state === "pass" ? <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-[var(--signal)]" /> : check.state === "warning" ? <AlertTriangle size={15} className="mt-0.5 shrink-0 text-[var(--amber)]" /> : <CircleDashed size={15} className="mt-0.5 shrink-0 text-[var(--dim)]" />}<div><p className="text-[11px] font-medium">{check.label}</p><p className="mt-1 text-[9px] leading-4 text-[var(--dim)]">{check.detail}</p></div></div>)}</div></div>
          <div className="panel p-5 sm:p-6"><p className="eyebrow">Save & handoff</p><h3 className="mt-2 text-xl font-medium tracking-[-.035em]">Keep the work.</h3><p className="mt-3 text-[10px] leading-5 text-[var(--muted)]">Your current edit is also stored in this browser. Save a named version to PostgreSQL or export the complete not-run manifest.</p><button onClick={() => void saveDraft(spec, prompt, compiler)} disabled={!spec.name.trim()} className="btn btn-primary mt-6 w-full"><Save size={14} />Save research draft</button><div className="mt-3 grid grid-cols-2 gap-2"><button onClick={() => download("json")} className="btn btn-secondary !px-3"><FileJson size={13} />JSON</button><button onClick={() => download("markdown")} className="btn btn-secondary !px-3"><FileText size={13} />Markdown</button></div><button onClick={() => void copySpec()} className="btn btn-ghost mt-3 w-full !text-[10px]"><Clipboard size={12} />Copy specification</button><p className="mt-5 border-t border-white/10 pt-4 text-[9px] leading-4 text-[var(--dim)]">Export includes parameters and readiness state. It is not NinjaScript, MQL5, a set file, or evidence of execution.</p></div>
        </Reveal>
      </div>
    </div>
    <Modal open={draftsOpen} onClose={() => setDraftsOpen(false)} title="Saved research drafts" wide><div className="p-5 sm:p-7">{loading ? <p className="py-16 text-center text-xs text-[var(--muted)]">Loading drafts…</p> : drafts.length === 0 ? <div className="flex min-h-[300px] flex-col items-center justify-center text-center"><FlaskConical size={26} className="text-[var(--dim)]" /><p className="mt-4 text-sm">No saved research drafts yet.</p><p className="mt-2 text-[10px] text-[var(--muted)]">Your first saved specification will appear here.</p></div> : <div className="grid gap-3 md:grid-cols-2">{drafts.map((draft) => <motion.div layout key={draft.id} className="rounded-xl border border-white/10 bg-black/15 p-5"><div className="flex items-start justify-between gap-3"><div><span className="tag">{draft.spec.platform} · {draft.spec.instrument}</span><h3 className="mt-4 text-sm font-medium">{draft.name}</h3></div><button onClick={() => void deleteDraft(draft.id)} className="icon-btn !h-8 !w-8" aria-label={`Delete ${draft.name}`}><Trash2 size={13} /></button></div><p className="mt-3 line-clamp-2 text-[10px] leading-5 text-[var(--muted)]">{draft.spec.hypothesis}</p><div className="mt-5 flex items-center justify-between"><span className="mono text-[8px] text-[var(--dim)]">{draft.compiler} · {new Date(draft.createdAt).toLocaleDateString()}</span><button onClick={() => { setSpec({ ...defaultSpec, ...draft.spec, researchStatus: "not_run" }); setPrompt(draft.prompt); setCompiler(draft.compiler); setDraftsOpen(false); notify("Draft loaded into the editor"); }} className="btn btn-secondary !min-h-[34px] !text-[10px]">Load draft<ChevronRight size={12} /></button></div></motion.div>)}</div>}</div></Modal>
  </>;
}
