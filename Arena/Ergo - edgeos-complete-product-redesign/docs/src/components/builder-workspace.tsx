"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, CircleAlert, Download, FilePlus2, Save, Sparkles, Trash2 } from "lucide-react";
import type { StrategyDraft } from "@/db/schema";
import { formatDate } from "@/lib/format";
import { downloadText } from "@/lib/utils";
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Label, Select, Textarea } from "@/components/ui";
import { useToast } from "@/components/overlays";

const EMPTY = {
  id: "",
  name: "",
  thesis: "",
  falsification: "",
  specification: { market: "", platform: "MT5", timeframe: "", entry: "", exit: "", risk: "", parameters: "", exportPlan: "" },
  status: "draft",
};

type FormState = typeof EMPTY;

export function BuilderWorkspace({ drafts, strategies, aiConfigured }: { drafts: StrategyDraft[]; strategies: Array<{ key: string; name: string; platform: string }>; aiConfigured: boolean }) {
  const router = useRouter();
  const { notify } = useToast();
  const [form, setForm] = useState<FormState>(EMPTY);
  const [saving, setSaving] = useState(false);

  const checks = useMemo(() => {
    const spec = form.specification;
    return [
      { label: "A specific strategy name", ok: form.name.trim().length >= 3, required: true },
      { label: "Market and platform", ok: Boolean(spec.market.trim() && spec.platform.trim()), required: true },
      { label: "A thesis with a reason", ok: form.thesis.trim().length >= 40, required: true },
      { label: "Entry logic", ok: spec.entry.trim().length >= 10, required: true },
      { label: "Exit and invalidation logic", ok: spec.exit.trim().length >= 10, required: true },
      { label: "Risk and cost assumptions", ok: spec.risk.trim().length >= 10, required: true },
      { label: "A falsification condition", ok: form.falsification.trim().length >= 15, required: true },
      { label: "Parameter basis", ok: spec.parameters.trim().length >= 5, required: false },
      { label: "Platform export plan", ok: spec.exportPlan.trim().length >= 5, required: false },
    ];
  }, [form]);

  const requiredFailures = checks.filter((check) => check.required && !check.ok);
  const completeness = Math.round((checks.filter((check) => check.ok).length / checks.length) * 100);

  function updateSpec(key: keyof FormState["specification"], value: string) {
    setForm((current) => ({ ...current, specification: { ...current.specification, [key]: value } }));
  }

  function loadDraft(draft: StrategyDraft) {
    setForm({
      id: draft.id,
      name: draft.name,
      thesis: draft.thesis,
      falsification: draft.falsification,
      specification: { ...EMPTY.specification, ...draft.specification },
      status: draft.status,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function save() {
    if (!form.name.trim()) {
      notify({ title: "Name required", description: "Give the strategy draft a name before saving.", tone: "error" });
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form, status: requiredFailures.length === 0 ? "ready" : "draft" };
      const response = await fetch("/api/drafts", {
        method: form.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Save failed");
      setForm((current) => ({ ...current, id: data.draft.id, status: data.draft.status }));
      notify({ title: form.id ? "Draft updated" : "Draft saved", description: `${completeness}% of the research brief is complete.`, tone: "success" });
      router.refresh();
    } catch (error) {
      notify({ title: "Save failed", description: error instanceof Error ? error.message : "Unknown error", tone: "error" });
    } finally {
      setSaving(false);
    }
  }

  async function removeDraft(id: string) {
    const response = await fetch(`/api/drafts?id=${id}`, { method: "DELETE" });
    if (response.ok) {
      if (form.id === id) setForm(EMPTY);
      notify({ title: "Draft deleted", tone: "success" });
      router.refresh();
    }
  }

  function exportMarkdown() {
    const spec = form.specification;
    const content = `# ${form.name || "Untitled strategy draft"}\n\n## Thesis\n${form.thesis}\n\n## Falsification condition\n${form.falsification}\n\n## Specification\n- Market: ${spec.market}\n- Platform: ${spec.platform}\n- Timeframe: ${spec.timeframe}\n\n### Entry\n${spec.entry}\n\n### Exit and invalidation\n${spec.exit}\n\n### Risk and costs\n${spec.risk}\n\n### Parameters\n${spec.parameters}\n\n### Export plan\n${spec.exportPlan}\n\n---\nStatus: structured research draft. No backtest or validation result is implied.\n`;
    downloadText(`${form.name || "strategy-draft"}.md`, content, "text/markdown");
  }

  async function createResearchCase() {
    if (!form.name.trim() || !form.thesis.trim()) {
      notify({ title: "More detail needed", description: "Add a name and thesis before creating a research case.", tone: "error" });
      return;
    }
    const spec = form.specification;
    const response = await fetch("/api/research", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.name,
        thesis: form.thesis,
        falsification: form.falsification,
        datasetNote: `Builder draft\nMarket: ${spec.market}\nPlatform: ${spec.platform}\nTimeframe: ${spec.timeframe}\nParameters: ${spec.parameters}\nEntry: ${spec.entry}\nExit: ${spec.exit}\nRisk: ${spec.risk}`,
      }),
    });
    const data = await response.json();
    if (response.ok) {
      notify({ title: "Research case created", description: form.name, tone: "success" });
      router.push(`/research/${data.case.id}`);
      router.refresh();
    } else {
      notify({ title: "Could not create case", description: data.error, tone: "error" });
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="space-y-5">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Strategy brief</CardTitle>
              <CardDescription>Describe the behaviour precisely enough that another researcher could test it.</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="ghost" onClick={() => setForm(EMPTY)}><FilePlus2 className="size-3.5" /> New</Button>
              <Button size="sm" variant="secondary" onClick={exportMarkdown}><Download className="size-3.5" /> Export</Button>
              <Button size="sm" variant="primary" onClick={save} disabled={saving}><Save className="size-3.5" /> {saving ? "Saving…" : "Save draft"}</Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label htmlFor="draft-name">Strategy name</Label>
                <Input id="draft-name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="e.g. London range failure" />
              </div>
              <div>
                <Label htmlFor="draft-market">Market / instrument</Label>
                <Input id="draft-market" value={form.specification.market} onChange={(event) => updateSpec("market", event.target.value)} placeholder="e.g. CME NQ, IC Markets USTEC" />
              </div>
              <div>
                <Label htmlFor="draft-platform">Target platform</Label>
                <Select id="draft-platform" value={form.specification.platform} onChange={(event) => updateSpec("platform", event.target.value)}>
                  <option value="MT5">MetaTrader 5</option>
                  <option value="NT8">NinjaTrader 8</option>
                  <option value="Research only">Research only</option>
                </Select>
              </div>
              <div>
                <Label htmlFor="draft-timeframe">Timeframe / session</Label>
                <Input id="draft-timeframe" value={form.specification.timeframe} onChange={(event) => updateSpec("timeframe", event.target.value)} placeholder="e.g. 5-minute bars, New York morning" />
              </div>
            </div>
            <div>
              <Label htmlFor="draft-thesis">Thesis</Label>
              <Textarea id="draft-thesis" value={form.thesis} onChange={(event) => setForm({ ...form, thesis: event.target.value })} placeholder="What behaviour do you expect, in which conditions, and why might other participants create it?" />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label htmlFor="draft-entry">Entry logic</Label>
                <Textarea id="draft-entry" value={form.specification.entry} onChange={(event) => updateSpec("entry", event.target.value)} placeholder="Setup, trigger, direction and session constraints" />
              </div>
              <div>
                <Label htmlFor="draft-exit">Exit and invalidation</Label>
                <Textarea id="draft-exit" value={form.specification.exit} onChange={(event) => updateSpec("exit", event.target.value)} placeholder="Stop, target, time exit and conditions that cancel the setup" />
              </div>
              <div>
                <Label htmlFor="draft-risk">Risk and costs</Label>
                <Textarea id="draft-risk" value={form.specification.risk} onChange={(event) => updateSpec("risk", event.target.value)} placeholder="Risk per trade, size limits, commission, spread and slippage assumptions" />
              </div>
              <div>
                <Label htmlFor="draft-parameters">Parameters and basis</Label>
                <Textarea id="draft-parameters" value={form.specification.parameters} onChange={(event) => updateSpec("parameters", event.target.value)} placeholder="Fixed values, ranges to test, and whether values come from defaults or optimisation" />
              </div>
            </div>
            <div>
              <Label htmlFor="draft-falsification">Falsification condition</Label>
              <Textarea id="draft-falsification" value={form.falsification} onChange={(event) => setForm({ ...form, falsification: event.target.value })} placeholder="What result would make you reject this idea? Include a sample, cost or robustness threshold where possible." />
            </div>
            <div>
              <Label htmlFor="draft-export">Implementation and export plan</Label>
              <Textarea id="draft-export" className="min-h-20" value={form.specification.exportPlan} onChange={(event) => updateSpec("exportPlan", event.target.value)} placeholder="MT5 EA / NT8 strategy mapping, data requirements and parity checks" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-5">
        <Card>
          <CardHeader>
            <div><CardTitle>Brief check</CardTitle><CardDescription>Completeness only — this is not a validation result</CardDescription></div>
            <div className="text-right"><div className="text-xl font-semibold tabular">{completeness}%</div><div className="text-[10px] text-subtle-foreground">complete</div></div>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {checks.map((check) => (
              <div key={check.label} className="flex items-center gap-2 text-xs">
                {check.ok ? <CheckCircle2 className="size-4 text-positive" /> : <CircleAlert className={`size-4 ${check.required ? "text-warning" : "text-subtle-foreground"}`} />}
                <span className={check.ok ? "text-muted-foreground" : "text-foreground"}>{check.label}</span>
                {!check.required && !check.ok ? <span className="ml-auto text-[10px] text-subtle-foreground">Optional</span> : null}
              </div>
            ))}
            <div className="border-t border-border pt-3">
              <Button variant="secondary" className="w-full" onClick={createResearchCase}>Create research case <ArrowRight className="size-4" /></Button>
              <p className="mt-2 text-[11px] leading-4 text-subtle-foreground">This saves the brief as a research case. It does not run a backtest or claim the idea is profitable.</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><div><CardTitle>AI assistance</CardTitle><CardDescription>Provider status in this deployment</CardDescription></div><Sparkles className="size-4 text-accent" /></CardHeader>
          <CardContent>
            <Badge tone={aiConfigured ? "positive" : "neutral"}>{aiConfigured ? "Provider configured" : "Not connected"}</Badge>
            <p className="mt-3 text-xs leading-5 text-muted-foreground">
              {aiConfigured
                ? "An AI provider key is present. AI output must still be reviewed against deterministic research before it informs a decision."
                : "No AI provider is configured in this deployment. The brief checker above is deterministic and only checks completeness. No AI review is being simulated."}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><div><CardTitle>Saved drafts</CardTitle><CardDescription>{drafts.length} in this workspace</CardDescription></div></CardHeader>
          <CardContent className="p-0">
            {drafts.length === 0 ? <p className="px-5 py-8 text-center text-xs text-muted-foreground">No drafts saved yet.</p> : (
              <div className="divide-y divide-border">
                {drafts.map((draft) => (
                  <div key={draft.id} className="flex items-center gap-2 px-5 py-3">
                    <button onClick={() => loadDraft(draft)} className="min-w-0 flex-1 text-left">
                      <div className="truncate text-xs font-medium">{draft.name}</div>
                      <div className="mt-0.5 text-[10px] text-subtle-foreground">{draft.status} · {formatDate(draft.updatedAt.toISOString())}</div>
                    </button>
                    <button onClick={() => removeDraft(draft.id)} className="text-subtle-foreground hover:text-negative" aria-label={`Delete ${draft.name}`}><Trash2 className="size-3.5" /></button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
        <p className="text-[11px] leading-5 text-subtle-foreground">{strategies.length} Library strategies are available to link after the brief becomes a research case.</p>
      </div>
    </div>
  );
}
