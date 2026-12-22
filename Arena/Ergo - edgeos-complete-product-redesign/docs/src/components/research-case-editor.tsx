"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Save, Trash2 } from "lucide-react";
import type { ResearchCase, ResearchNote } from "@/db/schema";
import type { Strategy } from "@/lib/data-types";
import { formatDateTime, formatMoney } from "@/lib/format";
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Label, Select, Textarea, Input } from "@/components/ui";
import { Dialog, useToast } from "@/components/overlays";

export function ResearchCaseEditor({ item, notes, strategies }: { item: ResearchCase; notes: ResearchNote[]; strategies: Strategy[] }) {
  const router = useRouter();
  const { notify } = useToast();
  const [form, setForm] = useState({
    title: item.title,
    strategyKey: item.strategyKey || "",
    thesis: item.thesis,
    falsification: item.falsification,
    datasetNote: item.datasetNote,
    status: item.status,
    conclusion: item.conclusion,
    limitations: item.limitations,
  });
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const strategy = strategies.find((candidate) => candidate.key === form.strategyKey);

  async function save(overrides?: Partial<typeof form>) {
    setSaving(true);
    try {
      const response = await fetch(`/api/research/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, ...overrides }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Save failed");
      if (overrides) setForm((current) => ({ ...current, ...overrides }));
      notify({ title: "Research case saved", description: "The case record and its strategy link are up to date.", tone: "success" });
      router.refresh();
    } catch (error) {
      notify({ title: "Save failed", description: error instanceof Error ? error.message : "Unknown error", tone: "error" });
    } finally {
      setSaving(false);
    }
  }

  async function addNote() {
    if (!note.trim()) return;
    const response = await fetch(`/api/research/${item.id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ note }),
    });
    if (response.ok) {
      setNote("");
      notify({ title: "Note added", tone: "success" });
      router.refresh();
    } else {
      notify({ title: "Could not add note", tone: "error" });
    }
  }

  async function deleteCase() {
    const response = await fetch(`/api/research/${item.id}`, { method: "DELETE" });
    if (response.ok) {
      notify({ title: "Research case deleted", tone: "success" });
      router.push("/research");
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/research" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"><ArrowLeft className="size-3.5" /> All research</Link>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={form.status} onChange={(event) => save({ status: event.target.value })} className="h-8 w-[150px] text-xs" aria-label="Case status">
            <option value="open">Open</option>
            <option value="investigating">Investigating</option>
            <option value="concluded">Concluded</option>
            <option value="parked">Parked</option>
          </Select>
          <Button variant="secondary" size="sm" onClick={() => setDeleteOpen(true)}><Trash2 className="size-3.5" /> Delete</Button>
          <Button variant="primary" size="sm" onClick={() => save()} disabled={saving}><Save className="size-3.5" /> {saving ? "Saving…" : "Save changes"}</Button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-5">
          <Card>
            <CardContent className="space-y-4 pt-5">
              <div>
                <Label htmlFor="edit-title">Research question</Label>
                <Input id="edit-title" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <Label htmlFor="edit-strategy">Exact Library strategy</Label>
                  <Select id="edit-strategy" value={form.strategyKey} onChange={(event) => setForm({ ...form, strategyKey: event.target.value })}>
                    <option value="">No linked strategy</option>
                    {strategies.map((candidate) => <option key={candidate.key} value={candidate.key}>{candidate.platform} · {candidate.name}</option>)}
                  </Select>
                </div>
                <div>
                  <Label>Record</Label>
                  <div className="flex h-9 items-center text-xs text-muted-foreground">Updated {formatDateTime(item.updatedAt.toISOString())}</div>
                </div>
              </div>
              <div>
                <Label htmlFor="edit-thesis">Thesis</Label>
                <Textarea id="edit-thesis" value={form.thesis} onChange={(event) => setForm({ ...form, thesis: event.target.value })} placeholder="What do you expect, and why?" />
              </div>
              <div>
                <Label htmlFor="edit-falsification">Falsification condition</Label>
                <Textarea id="edit-falsification" value={form.falsification} onChange={(event) => setForm({ ...form, falsification: event.target.value })} placeholder="What evidence would make you reject or pause the idea?" />
              </div>
              <div>
                <Label htmlFor="edit-data">Dataset and configuration</Label>
                <Textarea id="edit-data" className="min-h-20" value={form.datasetNote} onChange={(event) => setForm({ ...form, datasetNote: event.target.value })} placeholder="Export, period, costs, parameters and data limitations" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><div><CardTitle>Conclusion and limitations</CardTitle><CardDescription>Record the decision and what remains unknown. Do not turn a historical screen into a deployment approval.</CardDescription></div></CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="edit-conclusion">Conclusion</Label>
                <Textarea id="edit-conclusion" value={form.conclusion} onChange={(event) => setForm({ ...form, conclusion: event.target.value })} placeholder="What did the evidence support, and what decision follows?" />
              </div>
              <div>
                <Label htmlFor="edit-limitations">Limitations</Label>
                <Textarea id="edit-limitations" value={form.limitations} onChange={(event) => setForm({ ...form, limitations: event.target.value })} placeholder="Sample, execution, data quality, regime or validation limitations" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><div><CardTitle>Research notes</CardTitle><CardDescription>A chronological record of checks, observations and follow-ups</CardDescription></div></CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Input value={note} onChange={(event) => setNote(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); addNote(); } }} placeholder="Add a note and press Enter" />
                <Button onClick={addNote} disabled={!note.trim()}>Add note</Button>
              </div>
              <div className="mt-5 space-y-3">
                {notes.length === 0 ? <p className="py-4 text-center text-xs text-muted-foreground">No notes yet.</p> : notes.map((entry) => (
                  <div key={entry.id} className="rounded-lg border border-border bg-subtle px-4 py-3">
                    <p className="whitespace-pre-wrap text-xs leading-5">{entry.body}</p>
                    <div className="mt-2 text-[10px] text-subtle-foreground">{formatDateTime(entry.createdAt.toISOString())}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <CardHeader><div><CardTitle>Linked strategy</CardTitle><CardDescription>Canonical identity</CardDescription></div></CardHeader>
            <CardContent>
              {strategy ? (
                <div>
                  <Badge tone={strategy.platform === "NT8" ? "info" : "accent"}>{strategy.platform}</Badge>
                  <Link href={`/strategies/${strategy.slug}`} className="mt-2 block text-sm font-semibold text-accent hover:underline">{strategy.name}</Link>
                  <div className="mt-1 text-[11px] text-muted-foreground">{strategy.instrument} · {strategy.assetClass === "futures" ? "CME futures" : "CFD / FX"}</div>
                  <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-4">
                    <Mini label="Net PnL" value={formatMoney(strategy.netPnl, { compact: true })} />
                    <Mini label="Daily Sharpe" value={strategy.sharpe.toFixed(2)} />
                    <Mini label="Daily PF" value={strategy.profitFactor.toFixed(2)} />
                    <Mini label="Max DD" value={formatMoney(strategy.maxDrawdown, { compact: true })} />
                  </div>
                  <div className="mt-4 flex gap-1.5">
                    {strategy.tradeRowsAvailable ? <Badge tone="positive">Trade rows</Badge> : <Badge>Aggregate only</Badge>}
                    {strategy.candleAvailable ? <Badge tone="info">OHLC</Badge> : null}
                  </div>
                </div>
              ) : <p className="text-xs leading-5 text-muted-foreground">No strategy is linked. You can still record a hypothesis and attach the exact Library implementation later.</p>}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><div><CardTitle>Case checklist</CardTitle></div></CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              <Check label="Thesis recorded" done={Boolean(form.thesis.trim())} />
              <Check label="Falsification condition" done={Boolean(form.falsification.trim())} />
              <Check label="Exact strategy linked" done={Boolean(strategy)} />
              <Check label="Dataset and configuration" done={Boolean(form.datasetNote.trim())} />
              <Check label="Conclusion recorded" done={Boolean(form.conclusion.trim())} />
              <Check label="Limitations recorded" done={Boolean(form.limitations.trim())} />
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete this research case?"
        description="The case and its notes will be removed permanently. The source strategy evidence is not affected."
        footer={<><Button variant="ghost" onClick={() => setDeleteOpen(false)}>Cancel</Button><Button variant="danger" onClick={deleteCase}>Delete case</Button></>}
      >
        <p className="text-xs text-muted-foreground">This action cannot be undone.</p>
      </Dialog>
    </div>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return <div><div className="text-[10px] text-subtle-foreground">{label}</div><div className="mt-0.5 text-sm font-semibold tabular">{value}</div></div>;
}

function Check({ label, done }: { label: string; done: boolean }) {
  return <div className="flex items-center justify-between"><span className="text-muted-foreground">{label}</span><Badge tone={done ? "positive" : "neutral"}>{done ? "Done" : "Missing"}</Badge></div>;
}
