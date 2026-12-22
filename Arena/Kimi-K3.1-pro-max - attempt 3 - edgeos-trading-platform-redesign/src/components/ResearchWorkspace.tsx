"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, FilePlus2, FlaskConical, Save, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { EmptyState, PageHeader } from "./ui";
import { getStrategy, strategies } from "@/lib/strategies";
import { money, number, strategyHref } from "@/lib/format";
import { useTheme } from "./ThemeProvider";

type ResearchCase = { id: string; title: string; strategyId: string; thesis: string; falsification: string; status: string; notes: string; conclusion: string; createdAt: string; updatedAt: string };
const blank = { title: "", strategyId: "nt8:overnight-bias-orb", thesis: "", falsification: "" };
export function ResearchWorkspace({ initialStrategy }: { initialStrategy?: string }) {
  const starting = getStrategy(initialStrategy ?? "");
  const [cases, setCases] = useState<ResearchCase[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<ResearchCase | null>(null);
  const [createOpen, setCreateOpen] = useState(Boolean(starting));
  const [form, setForm] = useState({ ...blank, strategyId: starting?.id ?? blank.strategyId, title: starting ? `${starting.name} research` : "" });
  const [filter, setFilter] = useState("active");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { notify } = useTheme();
  const load = () => { setLoading(true); fetch("/api/research").then((response) => response.ok ? response.json() : { cases: [] }).then((body) => { setCases(body.cases); if (!selectedId && body.cases[0]) select(body.cases[0]); }).catch(() => undefined).finally(() => setLoading(false)); };
  useEffect(load, []);
  const select = (item: ResearchCase) => { setSelectedId(item.id); setDraft({ ...item }); };
  const visible = cases.filter((item) => filter === "all" || filter === item.status || (filter === "active" && item.status !== "archived"));
  const create = async () => {
    setSaving(true);
    try { const response = await fetch("/api/research", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) }); const body = await response.json(); if (!response.ok) throw new Error(body.error); setCases((items) => [body.case, ...items]); select(body.case); setCreateOpen(false); setForm(blank); notify("Research case created"); } catch (reason) { notify(reason instanceof Error ? reason.message : "Could not create case"); } finally { setSaving(false); }
  };
  const save = async () => {
    if (!draft) return; setSaving(true);
    try { const response = await fetch(`/api/research/${draft.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(draft) }); const body = await response.json(); if (!response.ok) throw new Error(body.error); setCases((items) => items.map((item) => item.id === body.case.id ? body.case : item)); setDraft(body.case); notify("Research case saved"); } catch (reason) { notify(reason instanceof Error ? reason.message : "Could not save"); } finally { setSaving(false); }
  };
  const remove = async () => {
    if (!draft) return; const response = await fetch(`/api/research/${draft.id}`, { method: "DELETE" }); if (response.ok) { setCases((items) => items.filter((item) => item.id !== draft.id)); setDraft(null); setSelectedId(null); notify("Research case deleted"); }
  };

  return <div className="page-wrap">
    <PageHeader title="Research cases" description="A traceable thesis, falsification record and conclusion linked to an exact implementation" actions={<button className="btn btn-primary" onClick={() => setCreateOpen(true)}><FilePlus2 size={14} />New case</button>} />
    <div className="grid gap-5 xl:grid-cols-[310px_minmax(0,1fr)]">
      <aside><div className="panel mb-2 flex items-center gap-2 p-2"><select className="select" value={filter} onChange={(event) => setFilter(event.target.value)}><option value="active">Active cases</option><option value="all">All cases</option><option value="open">Open</option><option value="testing">Testing</option><option value="concluded">Concluded</option><option value="archived">Archived</option></select><span className="data-cell pr-2 text-[10px] text-muted">{visible.length}</span></div><div className="panel min-h-[180px] overflow-hidden">{visible.map((item) => { const strategy = getStrategy(item.strategyId); return <button key={item.id} onClick={() => select(item)} className={`w-full border-b border-[var(--line)] p-3.5 text-left last:border-0 ${selectedId === item.id ? "bg-[rgba(var(--accent-rgb),.06)]" : "hover:bg-[var(--surface-hover)]"}`}><div className="flex items-center gap-2"><span className="line-clamp-1 flex-1 text-xs font-medium">{item.title}</span><span className="badge">{item.status}</span></div><div className="mt-1 text-[10px] text-muted">{strategy?.name} · {strategy?.platform}</div><div className="mt-2 text-[9px] text-muted">Updated {new Date(item.updatedAt).toLocaleDateString("en-GB")}</div></button>; })}{!loading && !visible.length && <div className="p-6 text-center text-xs text-soft">No cases in this view.</div>}{loading && <div className="skeleton m-3 h-24" />}</div><div className="notice mt-3"><FlaskConical size={14} className="mt-0.5 shrink-0 text-accent" />A research case records an investigation. It does not create a backtest or change the canonical strategy.</div></aside>
      <main className="min-w-0">{draft ? <CaseEditor draft={draft} setDraft={setDraft} saving={saving} save={save} remove={remove} /> : <EmptyState title="Start with a question that can fail" copy="Create a case, choose the exact Library implementation, and write the result that would make you reject the thesis." action={<button className="btn btn-primary" onClick={() => setCreateOpen(true)}>Create research case</button>} />}</main>
    </div>

    <AnimatePresence>{createOpen && <><motion.div className="drawer-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setCreateOpen(false)} /><motion.div className="modal-panel fixed left-1/2 top-1/2 z-[80] max-h-[90vh] w-[min(640px,calc(100vw-24px))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[14px] p-5" initial={{ opacity: 0, scale: .97, x: "-50%", y: "-48%" }} animate={{ opacity: 1, scale: 1, x: "-50%", y: "-50%" }} exit={{ opacity: 0, scale: .98, x: "-50%", y: "-48%" }}><div className="flex items-center"><div><div className="section-label">New research case</div><h2 className="section-title">Record what you intend to test</h2></div><button className="icon-btn ml-auto" onClick={() => setCreateOpen(false)}><X size={15} /></button></div><div className="mt-5 grid gap-4"><label><span className="field-label">Case title</span><input className="input" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Does overnight bias survive higher costs?" /></label><label><span className="field-label">Exact Library implementation</span><select className="select" value={form.strategyId} onChange={(event) => setForm({ ...form, strategyId: event.target.value })}>{strategies.map((strategy) => <option key={strategy.id} value={strategy.id}>{strategy.platform} · {strategy.name} · {strategy.instrument}</option>)}</select></label><label><span className="field-label">Thesis</span><textarea className="textarea" value={form.thesis} onChange={(event) => setForm({ ...form, thesis: event.target.value })} placeholder="When the cash open is in the upper overnight range, confirmed upside breaks should retain positive expectancy after..." /></label><label><span className="field-label">Falsification criterion</span><textarea className="textarea" value={form.falsification} onChange={(event) => setForm({ ...form, falsification: event.target.value })} placeholder="Reject the thesis if out-of-sample expectancy falls below 0R or drawdown increases..." /></label></div><div className="mt-5 flex justify-end gap-2"><button className="btn" onClick={() => setCreateOpen(false)}>Cancel</button><button className="btn btn-primary" onClick={create} disabled={saving || !form.title || !form.thesis || !form.falsification}>{saving ? "Creating" : "Create case"}</button></div></motion.div></>}</AnimatePresence>
  </div>;
}

function CaseEditor({ draft, setDraft, saving, save, remove }: { draft: ResearchCase; setDraft: (draft: ResearchCase) => void; saving: boolean; save: () => void; remove: () => void }) {
  const strategy = getStrategy(draft.strategyId)!;
  return <div className="panel">
    <div className="flex flex-col gap-3 border-b border-[var(--line)] p-4 sm:flex-row sm:items-center"><input className="flex-1 bg-transparent text-base font-medium outline-none" value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} /><select className="select w-auto" value={draft.status} onChange={(event) => setDraft({ ...draft, status: event.target.value })}>{["open","testing","concluded","archived"].map((status) => <option key={status}>{status}</option>)}</select></div>
    <div className="grid gap-4 p-4 lg:grid-cols-2"><label><span className="field-label">Thesis</span><textarea className="textarea min-h-[150px]" value={draft.thesis} onChange={(event) => setDraft({ ...draft, thesis: event.target.value })} /></label><label><span className="field-label">Falsification criterion</span><textarea className="textarea min-h-[150px]" value={draft.falsification} onChange={(event) => setDraft({ ...draft, falsification: event.target.value })} /></label></div>
    <div className="mx-4 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--line)] sm:grid-cols-4">{[["Implementation",`${strategy.platform} · ${strategy.instrument}`], ["Expectancy",`${number(strategy.expectancyR)}R`], ["Max drawdown",money(strategy.maxDrawdown)], ["Trade count",strategy.trades?.toLocaleString() ?? "—"]].map(([label,value]) => <div key={label} className="bg-[var(--surface-soft)] p-3"><div className="text-[9px] text-muted">{label}</div><div className="data-cell mt-1 text-[11px]">{value}</div></div>)}</div>
    <Link href={strategyHref(strategy.id)} className="mx-4 mt-2 inline-flex items-center gap-1 text-[10px] text-accent">Open canonical strategy record<ArrowRight size={11} /></Link>
    <div className="grid gap-4 p-4 lg:grid-cols-2"><label><span className="field-label">Investigation notes</span><textarea className="textarea min-h-[180px]" value={draft.notes} onChange={(event) => setDraft({ ...draft, notes: event.target.value })} placeholder="Datasets, configuration, observations, links and unresolved questions" /></label><label><span className="field-label">Conclusion and limitations</span><textarea className="textarea min-h-[180px]" value={draft.conclusion} onChange={(event) => setDraft({ ...draft, conclusion: event.target.value })} placeholder="Record what the evidence supports, what it rejects and what remains unknown" /></label></div>
    <div className="flex items-center gap-2 border-t border-[var(--line)] p-3"><button className="btn btn-ghost text-danger" onClick={remove}><Trash2 size={13} />Delete</button><div className="ml-auto flex items-center gap-2"><span className="hidden text-[10px] text-muted sm:inline">PostgreSQL-backed record</span><button className="btn btn-primary" onClick={save} disabled={saving}><Save size={13} />{saving ? "Saving" : "Save changes"}</button></div></div>
  </div>;
}
