"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowRight, BookOpen, Plus, Search } from "lucide-react";
import type { ResearchCase } from "@/db/schema";
import type { Strategy } from "@/lib/data-types";
import { formatDate } from "@/lib/format";
import { Badge, Button, Card, EmptyState, Input, Label, Select, Textarea } from "@/components/ui";
import { Dialog, useToast } from "@/components/overlays";

const STATUS_TONES: Record<string, "accent" | "positive" | "neutral" | "warning"> = {
  open: "accent",
  investigating: "warning",
  concluded: "positive",
  parked: "neutral",
};

export function ResearchWorkspace({
  cases,
  strategies,
  initialNew,
  initialStrategy,
}: {
  cases: ResearchCase[];
  strategies: Strategy[];
  initialNew: boolean;
  initialStrategy: string;
}) {
  const router = useRouter();
  const { notify } = useToast();
  const [open, setOpen] = useState(initialNew);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [form, setForm] = useState({
    title: "",
    strategyKey: initialStrategy,
    thesis: "",
    falsification: "",
    datasetNote: "",
  });

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return cases.filter((item) => {
      if (status !== "all" && item.status !== status) return false;
      return !q || `${item.title} ${item.thesis}`.toLowerCase().includes(q);
    });
  }, [cases, query, status]);

  async function createCase() {
    if (!form.title.trim()) {
      notify({ title: "Title required", description: "Give the research case a short, specific title.", tone: "error" });
      return;
    }
    setSaving(true);
    try {
      const response = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not create the case");
      notify({ title: "Research case created", description: form.title, tone: "success" });
      setOpen(false);
      router.push(`/research/${data.case.id}`);
      router.refresh();
    } catch (error) {
      notify({ title: "Could not create case", description: error instanceof Error ? error.message : "Unknown error", tone: "error" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle-foreground" />
          <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search cases and theses…" className="pl-9" />
        </div>
        <Select value={status} onChange={(event) => setStatus(event.target.value)} className="w-[150px]" aria-label="Filter research status">
          <option value="all">All statuses</option>
          <option value="open">Open</option>
          <option value="investigating">Investigating</option>
          <option value="concluded">Concluded</option>
          <option value="parked">Parked</option>
        </Select>
        <Button variant="primary" onClick={() => setOpen(true)}><Plus className="size-4" /> New research case</Button>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={<BookOpen className="size-5" />}
            title={cases.length ? "No cases match this view" : "No research cases yet"}
            description={cases.length ? "Change the search or status filter." : "A research case records a thesis, the condition that would falsify it, the exact strategy involved and what you concluded."}
            action={!cases.length ? <Button variant="primary" onClick={() => setOpen(true)}>Create the first case</Button> : undefined}
          />
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => {
            const strategy = strategies.find((candidate) => candidate.key === item.strategyKey);
            return (
              <Link key={item.id} href={`/research/${item.id}`}>
                <Card className="flex h-full flex-col p-5 transition hover:border-border-strong hover:shadow-[var(--shadow-md)]">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={STATUS_TONES[item.status] || "neutral"}>{item.status}</Badge>
                    <span className="text-[10px] text-subtle-foreground">{formatDate(item.updatedAt.toISOString())}</span>
                  </div>
                  <h3 className="mt-3 text-sm font-semibold leading-5">{item.title}</h3>
                  {strategy ? <div className="mt-2 text-[11px] text-accent">{strategy.platform} · {strategy.name}</div> : <div className="mt-2 text-[11px] text-subtle-foreground">No strategy linked</div>}
                  <p className="mt-3 line-clamp-3 flex-1 text-xs leading-5 text-muted-foreground">{item.thesis || "No thesis recorded yet."}</p>
                  <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-[11px] text-muted-foreground">
                    <span>{item.falsification ? "Falsification recorded" : "Falsification missing"}</span>
                    <ArrowRight className="size-3.5" />
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="New research case"
        description="Record the question before adding more evidence. You can edit every field later."
        width="max-w-2xl"
        footer={<><Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button><Button variant="primary" onClick={createCase} disabled={saving}>{saving ? "Creating…" : "Create case"}</Button></>}
      >
        <div className="space-y-4">
          <div>
            <Label htmlFor="case-title">Title</Label>
            <Input id="case-title" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="e.g. Does Sigma ORB hold up outside the training window?" />
          </div>
          <div>
            <Label htmlFor="case-strategy">Exact Library strategy</Label>
            <Select id="case-strategy" value={form.strategyKey} onChange={(event) => setForm({ ...form, strategyKey: event.target.value })}>
              <option value="">No linked strategy</option>
              {strategies.map((strategy) => <option key={strategy.key} value={strategy.key}>{strategy.platform} · {strategy.name} · {strategy.instrument}</option>)}
            </Select>
          </div>
          <div>
            <Label htmlFor="case-thesis">Thesis</Label>
            <Textarea id="case-thesis" value={form.thesis} onChange={(event) => setForm({ ...form, thesis: event.target.value })} placeholder="What behaviour do you expect, and why might it persist?" />
          </div>
          <div>
            <Label htmlFor="case-falsification">Falsification condition</Label>
            <Textarea id="case-falsification" value={form.falsification} onChange={(event) => setForm({ ...form, falsification: event.target.value })} placeholder="What result would make you reject or pause this idea?" />
          </div>
          <div>
            <Label htmlFor="case-data">Dataset and configuration note</Label>
            <Textarea id="case-data" className="min-h-20" value={form.datasetNote} onChange={(event) => setForm({ ...form, datasetNote: event.target.value })} placeholder="Which export, date range, costs and parameter basis apply?" />
          </div>
        </div>
      </Dialog>
    </div>
  );
}
