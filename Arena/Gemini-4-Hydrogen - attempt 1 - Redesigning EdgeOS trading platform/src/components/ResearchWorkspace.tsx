"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Bot,
  FileText,
  FlaskConical,
  Loader2,
  Plus,
  Send,
  Trash2,
} from "lucide-react";
import type { ResearchCaseRow } from "@/db/schema";
import {
  formatCompactMoney,
  formatPercent,
  getStrategy,
  strategies,
} from "@/lib/edgeos-data";
import { Modal, PageIntro } from "./ui";

export function ResearchWorkspace() {
  const params = useSearchParams();
  const [cases, setCases] = useState<ResearchCaseRow[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newStrategyId, setNewStrategyId] = useState(
    params.get("strategy") || strategies[0].id
  );
  const [newThesis, setNewThesis] = useState("");
  const [newFalsification, setNewFalsification] = useState("");

  const [noteInput, setNoteInput] = useState("");
  const [questionInput, setQuestionInput] = useState("");
  const [busyAi, setBusyAi] = useState(false);
  const [busyNote, setBusyNote] = useState(false);

  const fetchCases = async (pickId?: string) => {
    setLoading(true);
    try {
      const res = await fetch("/api/research");
      const data = await res.json();
      const rows: ResearchCaseRow[] = data.cases ?? [];
      setCases(rows);
      if (pickId) setSelectedId(pickId);
      else if (!selectedId && rows.length) setSelectedId(rows[0].id);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCases();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const sid = params.get("strategy");
    if (sid) {
      setNewStrategyId(sid);
      setCreateOpen(true);
    }
  }, [params]);

  const activeCase = cases.find((c) => c.id === selectedId) ?? cases[0] ?? null;
  const linkedStrategy = activeCase ? getStrategy(activeCase.strategyId) : null;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newThesis.trim()) return;
    const res = await fetch("/api/research", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newTitle,
        strategyId: newStrategyId,
        thesis: newThesis,
        falsificationCriterion: newFalsification,
      }),
    });
    const data = await res.json();
    if (data.researchCase) {
      setNewTitle("");
      setNewThesis("");
      setNewFalsification("");
      setCreateOpen(false);
      await fetchCases(data.researchCase.id);
    }
  };

  const handleStatusChange = async (status: string) => {
    if (!activeCase) return;
    await fetch(`/api/research/${activeCase.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    await fetchCases(activeCase.id);
  };

  const handleAddNote = async () => {
    if (!activeCase || !noteInput.trim()) return;
    setBusyNote(true);
    try {
      await fetch(`/api/research/${activeCase.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ addNote: noteInput }),
      });
      setNoteInput("");
      await fetchCases(activeCase.id);
    } finally {
      setBusyNote(false);
    }
  };

  const handleAskAi = async () => {
    if (!activeCase || !linkedStrategy) return;
    setBusyAi(true);
    try {
      await fetch("/api/ai/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          caseId: activeCase.id,
          strategyId: linkedStrategy.id,
          thesis: activeCase.thesis,
          falsification: activeCase.falsificationCriterion,
          question:
            questionInput.trim() ||
            "Evaluate this thesis against recorded normalized metrics and tail-risk limits.",
        }),
      });
      setQuestionInput("");
      await fetchCases(activeCase.id);
    } finally {
      setBusyAi(false);
    }
  };

  const handleDeleteCase = async (id: string) => {
    await fetch(`/api/research/${id}`, { method: "DELETE" });
    setSelectedId(null);
    await fetchCases();
  };

  return (
    <>
      <PageIntro
        eyebrow="Research Workspace · Cloud-Backed PostgreSQL"
        title="Investigate theses with falsification rules."
        copy="Store research cases in PostgreSQL, attach exact EdgeOS strategy records, log evidence notes, and run AI thesis reviews grounded in real exports."
      >
        <button onClick={() => setCreateOpen(true)} className="btn btn-primary">
          <Plus size={14} />
          New Research Case
        </button>
      </PageIntro>

      <div className="site-container py-8 md:py-10">
        {loading ? (
          <div className="panel flex h-64 items-center justify-center">
            <Loader2 className="animate-spin text-[var(--signal)]" size={24} />
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
            {/* Case List */}
            <div className="space-y-2.5">
              <p className="eyebrow px-1">Cases ({cases.length})</p>
              {cases.map((c) => {
                const s = getStrategy(c.strategyId);
                const isSelected = activeCase?.id === c.id;
                return (
                  <button
                    key={c.id}
                    onClick={() => setSelectedId(c.id)}
                    className={`panel block w-full p-4 text-left transition-colors ${
                      isSelected
                        ? "border-[var(--signal)]/50 bg-emerald-400/8"
                        : "hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`tag ${
                          c.status === "validated"
                            ? "tag-signal"
                            : c.status === "falsified"
                            ? "tag-danger"
                            : "tag-cyan"
                        }`}
                      >
                        {c.status}
                      </span>
                      <span className="mono text-[9px] text-[var(--dim)]">
                        {s ? `${s.platform} · ${s.instrument}` : c.strategyId}
                      </span>
                    </div>
                    <p className="mt-2.5 text-sm font-semibold text-white">
                      {c.title}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs text-[var(--muted)]">
                      {c.thesis}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Active Case Detail */}
            {activeCase ? (
              <div className="space-y-5">
                <div className="panel p-6">
                  <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-start">
                    <div>
                      <div className="flex items-center gap-2">
                        <FlaskConical size={16} className="text-[var(--signal)]" />
                        <span className="eyebrow">Case Record</span>
                      </div>
                      <h2 className="mt-2 text-2xl font-semibold text-white">
                        {activeCase.title}
                      </h2>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={activeCase.status}
                        onChange={(e) => handleStatusChange(e.target.value)}
                        aria-label="Case status"
                        className="field !w-auto !py-1.5 !text-xs"
                      >
                        <option value="active">Active</option>
                        <option value="validated">Validated</option>
                        <option value="falsified">Falsified</option>
                        <option value="archived">Archived</option>
                      </select>
                      <button
                        onClick={() => handleDeleteCase(activeCase.id)}
                        aria-label="Delete research case"
                        className="rounded-lg border border-white/10 p-2 text-[var(--dim)] hover:text-[var(--danger)]"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-5 md:grid-cols-2">
                    <div className="rounded-xl border border-white/8 bg-black/25 p-4">
                      <p className="eyebrow !text-[9px]">Hypothesis / Thesis</p>
                      <p className="mt-2 text-xs leading-6 text-white">
                        {activeCase.thesis}
                      </p>
                    </div>
                    <div className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-4">
                      <p className="eyebrow !text-[9px] text-[var(--amber)]">
                        Falsification Criterion
                      </p>
                      <p className="mt-2 text-xs leading-6 text-amber-100">
                        {activeCase.falsificationCriterion}
                      </p>
                    </div>
                  </div>

                  {/* Linked Strategy Evidence */}
                  {linkedStrategy && (
                    <div className="mt-5 rounded-xl border border-white/10 bg-black/30 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="eyebrow !text-[9px]">
                            Linked Strategy Evidence ({linkedStrategy.platform})
                          </p>
                          <p className="mt-1 text-sm font-semibold text-white">
                            {linkedStrategy.name} · {linkedStrategy.instrument}
                          </p>
                        </div>
                        <Link
                          href={`/strategies/${encodeURIComponent(linkedStrategy.id)}`}
                          className="btn btn-secondary !py-1.5 !text-xs"
                        >
                          Open 5-Tab Workspace
                          <ArrowRight size={12} />
                        </Link>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-3 sm:grid-cols-5">
                        <div>
                          <p className="eyebrow !text-[8px]">Trades</p>
                          <p className="mono mt-1 text-xs text-white">
                            {linkedStrategy.trades.toLocaleString()}
                          </p>
                        </div>
                        <div>
                          <p className="eyebrow !text-[8px]">Expectancy</p>
                          <p className="mono mt-1 text-xs text-[var(--signal)]">
                            {linkedStrategy.expectancyR.toFixed(3)}R
                          </p>
                        </div>
                        <div>
                          <p className="eyebrow !text-[8px]">Daily Sharpe</p>
                          <p className="mono mt-1 text-xs text-white">
                            {linkedStrategy.dailySharpe.toFixed(2)}
                          </p>
                        </div>
                        <div>
                          <p className="eyebrow !text-[8px]">Max DD (R)</p>
                          <p className="mono mt-1 text-xs text-[var(--danger)]">
                            {linkedStrategy.riskUnitMaxDdR.toFixed(1)}R
                          </p>
                        </div>
                        <div>
                          <p className="eyebrow !text-[8px]">Win Rate</p>
                          <p className="mono mt-1 text-xs text-white">
                            {formatPercent(linkedStrategy.winRate)}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Notes & AI Thread */}
                <div className="grid gap-5 xl:grid-cols-2">
                  {/* Evidence Notes */}
                  <div className="panel p-5">
                    <div className="flex items-center gap-2">
                      <FileText size={15} className="text-[var(--cyan)]" />
                      <p className="eyebrow">Evidence Notes ({activeCase.notes.length})</p>
                    </div>

                    <div className="mt-4 max-h-[280px] space-y-2.5 overflow-y-auto pr-1">
                      {activeCase.notes.length === 0 ? (
                        <p className="text-xs text-[var(--dim)]">
                          No notes recorded yet.
                        </p>
                      ) : (
                        activeCase.notes.map((n) => (
                          <div
                            key={n.id}
                            className="rounded-xl border border-white/8 bg-black/25 p-3.5"
                          >
                            <p className="mono text-[9px] text-[var(--dim)]">
                              {n.author} · {n.createdAt.slice(0, 16).replace("T", " ")}
                            </p>
                            <p className="mt-1.5 text-xs leading-5 text-white">
                              {n.body}
                            </p>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="mt-4 flex gap-2">
                      <input
                        value={noteInput}
                        onChange={(e) => setNoteInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleAddNote()}
                        placeholder="Add an observation or parity note..."
                        className="field"
                      />
                      <button
                        onClick={handleAddNote}
                        disabled={busyNote || !noteInput.trim()}
                        className="btn btn-secondary shrink-0"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  {/* AI Thesis Reviewer */}
                  <div className="panel p-5">
                    <div className="flex items-center gap-2">
                      <Bot size={15} className="text-[var(--signal)]" />
                      <p className="eyebrow">AI Evidence Review Thread</p>
                    </div>

                    <div className="mt-4 max-h-[280px] space-y-2.5 overflow-y-auto pr-1">
                      {activeCase.messages.length === 0 ? (
                        <p className="text-xs text-[var(--dim)]">
                          Ask the reviewer to check your thesis against the linked strategy&apos;s recorded metrics and caveats.
                        </p>
                      ) : (
                        activeCase.messages.map((m) => (
                          <div
                            key={m.id}
                            className={`rounded-xl border p-3.5 ${
                              m.role === "assistant"
                                ? "border-emerald-400/20 bg-emerald-400/5"
                                : "border-white/8 bg-black/25"
                            }`}
                          >
                            <p className="mono text-[9px] text-[var(--dim)]">
                              {m.role === "assistant" ? m.model : "Trader"}
                            </p>
                            <p className="mt-1.5 whitespace-pre-line text-xs leading-5 text-white">
                              {m.content}
                            </p>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="mt-4 flex gap-2">
                      <input
                        value={questionInput}
                        onChange={(e) => setQuestionInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleAskAi()}
                        placeholder="Ask about tail risk, sizing floors, or parity..."
                        className="field"
                      />
                      <button
                        onClick={handleAskAi}
                        disabled={busyAi}
                        className="btn btn-primary shrink-0"
                      >
                        {busyAi ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <Send size={14} />
                        )}
                        Review
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="panel flex h-64 items-center justify-center text-xs text-[var(--muted)]">
                Create a research case to begin.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Create Research Case Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New Cloud Research Case"
      >
        <form onSubmit={handleCreate} className="space-y-4 p-6">
          <label className="block">
            <span className="eyebrow !text-[9px]">Case Title</span>
            <input
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Overnight Bias ORB vs Vault Break on 5m NQ"
              className="field mt-1.5"
            />
          </label>

          <label className="block">
            <span className="eyebrow !text-[9px]">Linked Strategy Stream</span>
            <select
              value={newStrategyId}
              onChange={(e) => setNewStrategyId(e.target.value)}
              className="field mt-1.5"
            >
              {strategies.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.platform} · {s.name} ({s.instrument})
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="eyebrow !text-[9px]">Hypothesis / Thesis</span>
            <textarea
              required
              rows={3}
              value={newThesis}
              onChange={(e) => setNewThesis(e.target.value)}
              placeholder="State what edge or structural property you are testing..."
              className="field mt-1.5 resize-none"
            />
          </label>

          <label className="block">
            <span className="eyebrow !text-[9px]">Falsification Criterion</span>
            <textarea
              rows={2}
              value={newFalsification}
              onChange={(e) => setNewFalsification(e.target.value)}
              placeholder="What specific observation would prove this thesis false?"
              className="field mt-1.5 resize-none"
            />
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Create Case
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
