"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Check, Download, Plus, Save, X } from "lucide-react";
import { EvidenceCurve, type EquityResponse } from "./EvidenceCurve";
import { EmptyState, SectionHeader } from "./ui";
import { accounts } from "@/lib/research";
import { getStrategy, strategies, type Platform } from "@/lib/strategies";
import { suitabilityChecks } from "@/lib/suitability";
import { money } from "@/lib/format";
import { useTheme } from "./ThemeProvider";

export type SavedBook = { id: string; name: string; platform: Platform; category: string; sleeveIds: string[]; weights: number[]; riskPerTrade: number | null; notes: string; updatedAt: string };
export function BookComposer({ initialAdd, editing, onSaved }: { initialAdd?: string; editing?: SavedBook | null; onSaved: (book: SavedBook) => void }) {
  const added = getStrategy(initialAdd ?? "");
  const [platform, setPlatform] = useState<Platform>(editing?.platform ?? added?.platform ?? "NT8");
  const [selected, setSelected] = useState<string[]>(editing?.sleeveIds ?? (added ? [added.id] : []));
  const [weights, setWeights] = useState<number[]>(editing?.weights ?? (added ? [100] : []));
  const [name, setName] = useState(editing?.name ?? "Untitled research book");
  const [category, setCategory] = useState(editing?.category ?? "Custom");
  const [risk, setRisk] = useState(editing?.riskPerTrade ?? 100);
  const [accountId, setAccountId] = useState(platform === "NT8" ? "tradeify" : "the5ers");
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<EquityResponse | null>(null);
  const { notify } = useTheme();

  useEffect(() => {
    if (!editing) return;
    setPlatform(editing.platform); setSelected(editing.sleeveIds); setWeights(editing.weights); setName(editing.name); setCategory(editing.category); setRisk(editing.riskPerTrade ?? 100);
  }, [editing]);
  useEffect(() => { setAccountId(platform === "NT8" ? "tradeify" : "the5ers"); }, [platform]);
  const available = strategies.filter((strategy) => strategy.platform === platform && strategy.netPnl !== null);
  const total = weights.reduce((sum, weight) => sum + (Number(weight) || 0), 0);
  const account = accounts.find((item) => item.id === accountId)!;
  const checks = useMemo(() => suitabilityChecks(account, selected, risk), [account, selected, risk]);

  const toggle = (id: string) => {
    const strategy = getStrategy(id)!;
    if (selected.includes(id)) {
      const index = selected.indexOf(id); setSelected(selected.filter((item) => item !== id)); setWeights(weights.filter((_, i) => i !== index)); return;
    }
    if (selected.length >= 8) { notify("A composer book can hold up to eight sleeves"); return; }
    let current = [...selected];
    let currentWeights = [...weights];
    if (strategy.familySlug === "gold-x9" || strategy.familySlug === "noise-band-momentum") {
      const remove = current.map((item, index) => ({ item, index })).filter(({ item }) => getStrategy(item)?.familySlug === strategy.familySlug);
      current = current.filter((item) => getStrategy(item)?.familySlug !== strategy.familySlug);
      currentWeights = currentWeights.filter((_, index) => !remove.some((entry) => entry.index === index));
      if (remove.length) notify(strategy.familySlug === "gold-x9" ? "Replaced the existing Gold X9 preset" : "Replaced the other Noise Band asset stream");
    }
    const next = [...current, id];
    setSelected(next); setWeights(next.map(() => Math.round(100 / next.length * 100) / 100));
  };
  const normalize = () => {
    if (!weights.length || weights.some((weight) => weight <= 0)) { setWeights(selected.map(() => 100 / selected.length)); return; }
    const sum = weights.reduce((a, b) => a + b, 0); setWeights(weights.map((weight) => Math.round(weight / sum * 10000) / 100));
  };
  const save = async () => {
    if (!name.trim() || !selected.length || Math.abs(total - 100) > .011) { notify("Add sleeves and make the weights total 100%"); return; }
    setSaving(true);
    try {
      const response = await fetch("/api/books", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, platform, category, sleeveIds: selected, weights, riskPerTrade: risk }) });
      const body = await response.json(); if (!response.ok) throw new Error(body.error);
      onSaved(body.book); notify("Book saved to PostgreSQL");
    } catch (reason) { notify(reason instanceof Error ? reason.message : "Book could not be saved"); } finally { setSaving(false); }
  };
  const exportSpec = () => {
    const payload = { format: "edgeos-book/v1", name, platform, category, intendedBookRiskUsd: risk, sleeves: selected.map((id, index) => ({ strategyId: id, name: getStrategy(id)?.name, instrument: getStrategy(id)?.instrument, allocationPercent: weights[index] })), caveat: "Configuration only. This export is not evidence of deployment or execution." };
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" })); const anchor = document.createElement("a"); anchor.href = url; anchor.download = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.edgeos-book.json`; anchor.click(); URL.revokeObjectURL(url);
  };

  return <div className="grid gap-5 xl:grid-cols-[330px_minmax(0,1fr)]">
    <aside className="panel h-fit overflow-hidden xl:sticky xl:top-[78px]">
      <div className="border-b border-[var(--line)] p-3"><div className="section-label">Sleeve registry</div><div className="segmented mt-2 w-full"><button className="flex-1" data-active={platform === "NT8"} onClick={() => { setPlatform("NT8"); setSelected([]); setWeights([]); }}>NT8 futures</button><button className="flex-1" data-active={platform === "MT5"} onClick={() => { setPlatform("MT5"); setSelected([]); setWeights([]); }}>MT5 CFDs / FX</button></div><p className="mt-2 text-[10px] leading-relaxed text-muted">Select up to eight exports. Gold X9 presets and Noise Band asset streams replace one another automatically.</p></div>
      <div className="max-h-[600px] overflow-y-auto p-2">{available.map((strategy) => { const active = selected.includes(strategy.id); return <button key={strategy.id} onClick={() => toggle(strategy.id)} className={`mb-1 flex w-full items-center gap-2.5 rounded-lg border px-2.5 py-2.5 text-left ${active ? "border-[rgba(var(--accent-rgb),.32)] bg-[rgba(var(--accent-rgb),.06)]" : "border-transparent hover:bg-[var(--surface-hover)]"}`}><span className={`grid h-5 w-5 shrink-0 place-items-center rounded border ${active ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]" : "border-[var(--line-strong)]"}`}>{active ? <Check size={12} /> : <Plus size={11} className="text-muted" />}</span><span className="min-w-0 flex-1"><span className="block truncate text-[11px] font-medium">{strategy.name}</span><span className="mt-0.5 block text-[9px] text-muted">{strategy.instrument} · {strategy.expectancyR?.toFixed(2) ?? "—"}R</span></span></button>; })}</div>
    </aside>

    <div className="min-w-0">
      <div className="panel grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4"><label className="sm:col-span-2"><span className="field-label">Book name</span><input className="input" value={name} onChange={(event) => setName(event.target.value)} /></label><label><span className="field-label">Use case</span><select className="select" value={category} onChange={(event) => setCategory(event.target.value)}>{["Custom","Live","Challenge","Funded","Recovery"].map((item) => <option key={item}>{item}</option>)}</select></label><label><span className="field-label">Intended book risk · USD</span><input className="input data-cell" type="number" min={1} value={risk} onChange={(event) => setRisk(Number(event.target.value))} /></label></div>
      {!selected.length ? <div className="mt-4"><EmptyState title="Choose strategy implementations" copy="Select sleeves from the registry. The combined preview appears only when actual daily export curves are available." /></div> : <>
        <section className="workspace-section !mt-4 !pt-4"><SectionHeader label="Allocation" title={`${selected.length} sleeves · ${total.toFixed(2)}% assigned`} action={<button className="btn btn-sm" onClick={normalize}>Normalize weights</button>} /><div className="panel divide-y divide-[var(--line)]">{selected.map((id, index) => { const strategy = getStrategy(id)!; return <div key={id} className="flex items-center gap-3 px-3 py-2.5"><div className="min-w-0 flex-1"><div className="truncate text-xs font-medium">{strategy.name}</div><div className="text-[9px] text-muted">{strategy.instrument} · standalone loss proxy {money(strategy.meanLossRiskProxy, 2)}</div></div><div className="relative w-[92px]"><input aria-label={`${strategy.name} weight`} className="input data-cell !pr-7 text-right" type="number" min={.01} max={100} step={.01} value={weights[index] ?? 0} onChange={(event) => setWeights(weights.map((weight, i) => i === index ? Number(event.target.value) : weight))} /><span className="absolute right-2.5 top-2.5 text-[10px] text-muted">%</span></div><button className="icon-btn !h-7 !w-7" onClick={() => toggle(id)} aria-label={`Remove ${strategy.name}`}><X size={12} /></button></div>; })}</div>{Math.abs(total - 100) > .011 && <div className="notice notice-warning mt-2"><AlertTriangle size={14} />Weights must total 100% before saving. Normalize or edit them manually.</div>}</section>
        <section className="workspace-section"><SectionHeader label="Preview" title="Weighted raw-export curve" copy="Each sleeve's actual daily raw P&L is multiplied by its configured allocation and joined by exit date. This is a configuration preview, not a validated sizing simulation." /><EvidenceCurve ids={selected} weights={weights} onLoad={setResult} />{result && <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">{[["Preview net P&L",money(result.metrics.netPnl)], ["Preview max DD",money(result.metrics.maxDrawdown)], ["Daily PF",result.metrics.dailyPf?.toFixed(2) ?? "—"], ["Worst day",money(result.metrics.worstDay)]].map(([label,value]) => <div className="surface-soft p-3" key={label}><div className="text-[9px] text-muted">{label}</div><div className="data-cell mt-1 text-xs">{value}</div></div>)}</div>}</section>
        <section className="workspace-section"><SectionHeader label="Account context" title="Deterministic suitability checks" copy="These checks cover explicit rules only. They do not produce a pass probability or replace firm-specific simulation." action={<select className="select w-auto" value={accountId} onChange={(event) => setAccountId(event.target.value)}>{accounts.filter((item) => item.platform === platform).map((item) => <option key={item.id} value={item.id}>{item.firm} · {item.name}</option>)}</select>} /><div className="panel divide-y divide-[var(--line)]">{checks.map((check) => <div key={check.label} className="flex items-start gap-3 px-3.5 py-3"><span className={`mt-1.5 status-dot ${check.status === "pass" ? "text-accent" : check.status === "fail" ? "text-danger" : "text-warning"}`} /><div><div className="text-xs font-medium">{check.label}</div><div className="mt-0.5 text-[10px] leading-relaxed text-soft">{check.detail}</div></div><span className={`badge ml-auto ${check.status === "pass" ? "badge-accent" : check.status === "fail" ? "badge-danger" : "badge-warning"}`}>{check.status}</span></div>)}</div></section>
        <div className="sticky bottom-3 z-10 mt-5 flex items-center justify-end gap-2 rounded-xl border border-[var(--line-strong)] bg-[color-mix(in_srgb,var(--bg-elevated)_88%,transparent)] p-2.5 backdrop-blur-[18px]"><button className="btn" onClick={exportSpec}><Download size={13} />Export config</button><button className="btn btn-primary" onClick={save} disabled={saving || !selected.length}><Save size={13} />{saving ? "Saving" : editing ? "Save as new version" : "Save book"}</button></div>
      </>}
    </div>
  </div>;
}
