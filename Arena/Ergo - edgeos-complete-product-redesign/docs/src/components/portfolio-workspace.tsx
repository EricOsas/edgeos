"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Boxes, Plus, Save, Trash2 } from "lucide-react";
import type { BookSleeve } from "@/lib/data-types";
import type { CombinedBook } from "@/lib/analytics";
import { formatMoney } from "@/lib/format";
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, EmptyState, Input, Label, Select, Stat, Textarea } from "@/components/ui";
import { CorrelationView, MonthlyBars, SeriesChart } from "@/components/charts";
import { Dialog, useToast } from "@/components/overlays";
import { monthlyFromDaily } from "@/lib/analytics";

interface StrategyOption {
  key: string;
  slug: string;
  name: string;
  platform: string;
  instrument: string;
  assetClass: string;
  normalizedAvailable: boolean;
}

export interface SavedBookView {
  id: string;
  name: string;
  description: string | null;
  platform: string;
  riskBudget: string;
  sleeves: BookSleeve[];
  updatedAt: string;
  preview: CombinedBook | null;
}

export interface ResearchBookView {
  platform: string;
  role: string;
  note?: string;
  sleeves: Array<{ key: string; name: string; platform: string; slug: string }>;
  unresolved: string[];
}

interface Preview extends CombinedBook {
  observations: number;
  firstDate: string | null;
  lastDate: string | null;
}

export function PortfolioWorkspace({
  strategies,
  savedBooks,
  researchBooks,
  initialNew,
}: {
  strategies: StrategyOption[];
  savedBooks: SavedBookView[];
  researchBooks: ResearchBookView[];
  initialNew: boolean;
}) {
  const router = useRouter();
  const { notify } = useToast();
  const builderRef = useRef<HTMLDivElement>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [sleeves, setSleeves] = useState<BookSleeve[]>([]);
  const [riskBudget, setRiskBudget] = useState(400);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [previewing, setPreviewing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [analysisBook, setAnalysisBook] = useState<SavedBookView | null>(null);

  const available = strategies.filter((strategy) => strategy.normalizedAvailable);
  const totalAllocation = sleeves.reduce((sum, sleeve) => sum + sleeve.allocation, 0);

  useEffect(() => {
    if (initialNew) builderRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [initialNew]);

  useEffect(() => {
    if (!sleeves.length) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setPreviewing(true);
      try {
        const response = await fetch("/api/books/preview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sleeves, riskBudget }),
          signal: controller.signal,
        });
        const data = await response.json();
        if (response.ok) setPreview(data);
      } catch {
        // Aborted requests are expected while editing.
      } finally {
        setPreviewing(false);
      }
    }, 300);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [sleeves, riskBudget]);

  function addSleeve(key?: string) {
    const selected = key || available[0]?.key;
    if (!selected) return;
    setSleeves((current) => [
      ...current,
      { key: selected, allocation: Math.max(1, Math.round((riskBudget / Math.max(1, current.length + 1)) * 100) / 100) },
    ]);
  }

  function distribute() {
    if (!sleeves.length) return;
    const each = Math.round((riskBudget / sleeves.length) * 100) / 100;
    setSleeves((current) => current.map((sleeve) => ({ ...sleeve, allocation: each })));
  }

  async function saveBook() {
    if (!name.trim()) {
      notify({ title: "Name required", description: "Give the book a name before saving.", tone: "error" });
      return;
    }
    if (!sleeves.length) {
      notify({ title: "Add a sleeve", description: "A book needs at least one strategy sleeve.", tone: "error" });
      return;
    }
    setSaving(true);
    try {
      const platform = new Set(sleeves.map((sleeve) => strategies.find((strategy) => strategy.key === sleeve.key)?.platform)).size === 1
        ? strategies.find((strategy) => strategy.key === sleeves[0].key)?.platform || "mixed"
        : "mixed";
      const response = await fetch("/api/books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description, sleeves, riskBudget, platform }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save the book");
      notify({ title: "Book saved", description: `${name} · ${sleeves.length} sleeves`, tone: "success" });
      setName("");
      setDescription("");
      setSleeves([]);
      router.refresh();
    } catch (error) {
      notify({ title: "Save failed", description: error instanceof Error ? error.message : "Unknown error", tone: "error" });
    } finally {
      setSaving(false);
    }
  }

  async function deleteBook(id: string) {
    if (!window.confirm("Delete this book? The source strategy evidence is not affected.")) return;
    const response = await fetch(`/api/books?id=${id}`, { method: "DELETE" });
    if (response.ok) {
      notify({ title: "Book deleted", tone: "success" });
      setAnalysisBook(null);
      router.refresh();
    }
  }

  function loadResearchBook(book: ResearchBookView) {
    setName(`${book.platform} ${book.role.toLowerCase()} book`);
    setDescription(`Research assignment from Portfolio Research (${book.role}).`);
    setSleeves(book.sleeves.map((sleeve) => ({ key: sleeve.key, allocation: 100 })));
    setRiskBudget(book.sleeves.length * 100);
    builderRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    notify({ title: "Research book loaded", description: "Review the sleeves and allocation before saving." });
  }

  const correlationLabels = sleeves.map((sleeve) => strategies.find((strategy) => strategy.key === sleeve.key)?.name || sleeve.key);
  const monthly = preview ? monthlyFromDaily(preview.daily) : [];

  return (
    <div className="space-y-8">
      <div ref={builderRef} className="scroll-mt-24">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Book builder</CardTitle>
              <CardDescription>Combine normalized daily R ledgers. Each allocation is the dollar risk assigned to one R for that sleeve.</CardDescription>
            </div>
            <Badge tone="accent">Historical model</Badge>
          </CardHeader>
          <CardContent>
            <div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="book-name">Book name</Label>
                  <Input id="book-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. NQ challenge research" />
                </div>
                <div>
                  <Label htmlFor="book-description">Description</Label>
                  <Textarea id="book-description" className="min-h-20" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Purpose, account context and constraints" />
                </div>
                <div className="grid grid-cols-[1fr_auto] items-end gap-2">
                  <div>
                    <Label htmlFor="book-risk">Total risk budget (USD)</Label>
                    <Input id="book-risk" type="number" min={1} value={riskBudget} onChange={(event) => setRiskBudget(Number(event.target.value))} />
                  </div>
                  <Button variant="secondary" onClick={distribute} disabled={!sleeves.length}>Distribute</Button>
                </div>
                <div className="rounded-lg border border-border bg-subtle p-3 text-[11px] leading-5 text-muted-foreground">
                  Total assigned: <span className="font-medium text-foreground tabular">{formatMoney(totalAllocation)}</span>. Allocation is a research assumption, not a position-size recommendation.
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="mb-0">Strategy sleeves</Label>
                    <Button size="sm" variant="ghost" onClick={() => addSleeve()}><Plus className="size-3.5" /> Add</Button>
                  </div>
                  {sleeves.length === 0 ? <p className="rounded-lg border border-dashed border-border px-3 py-5 text-center text-[11px] text-muted-foreground">Add a strategy to start the combined analysis.</p> : null}
                  {sleeves.map((sleeve, index) => (
                    <div key={`${sleeve.key}-${index}`} className="rounded-lg border border-border bg-surface p-2.5">
                      <div className="flex items-center gap-2">
                        <Select
                          value={sleeve.key}
                          onChange={(event) => setSleeves((current) => current.map((item, i) => i === index ? { ...item, key: event.target.value } : item))}
                          className="h-8 min-w-0 flex-1 text-xs"
                          aria-label={`Sleeve ${index + 1} strategy`}
                        >
                          {available.map((strategy) => <option key={strategy.key} value={strategy.key}>{strategy.platform} · {strategy.name}</option>)}
                        </Select>
                        <button onClick={() => setSleeves((current) => current.filter((_, i) => i !== index))} className="text-subtle-foreground hover:text-negative" aria-label="Remove sleeve"><Trash2 className="size-3.5" /></button>
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <span className="text-[10px] text-subtle-foreground">USD per 1R</span>
                        <Input
                          type="number"
                          min={1}
                          value={sleeve.allocation}
                          onChange={(event) => setSleeves((current) => current.map((item, i) => i === index ? { ...item, allocation: Number(event.target.value) } : item))}
                          className="h-8 text-xs"
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <Button variant="primary" className="w-full" onClick={saveBook} disabled={saving || !sleeves.length}><Save className="size-4" /> {saving ? "Saving…" : "Save book"}</Button>
              </div>

              <div className="min-w-0">
                {!sleeves.length || !preview ? (
                  <div className="grid h-full min-h-[360px] place-items-center rounded-xl border border-dashed border-border bg-subtle text-center">
                    <div className="px-6">
                      <Boxes className="mx-auto size-6 text-subtle-foreground" />
                      <p className="mt-3 text-sm font-medium">No combined series yet</p>
                      <p className="mt-1 text-xs text-muted-foreground">Add sleeves to calculate the historical combined model on the server.</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                      <Stat label="Combined PnL" value={formatMoney(preview.totalPnl, { compact: true, sign: true })} tone={preview.totalPnl >= 0 ? "positive" : "negative"} />
                      <Stat label="Max drawdown" value={formatMoney(preview.maxDrawdown, { compact: true })} />
                      <Stat label="Daily Sharpe" value={preview.sharpe?.toFixed(2) || "—"} />
                      <Stat label="Positive months" value={preview.positiveMonths == null ? "—" : `${preview.positiveMonths.toFixed(1)}%`} />
                    </div>
                    <SeriesChart points={preview.curve} format="money" height={250} emptyLabel={previewing ? "Calculating combined series…" : "No combined observations"} />
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-subtle-foreground">
                      <span>{preview.observations.toLocaleString()} daily observations · {preview.firstDate} → {preview.lastDate}</span>
                      {previewing ? <span>Updating…</span> : <span>Server-calculated</span>}
                    </div>
                    <div className="grid gap-4 xl:grid-cols-2">
                      <div className="rounded-xl border border-border p-4">
                        <div className="mb-2 text-xs font-medium">Monthly combined PnL</div>
                        <MonthlyBars data={monthly.slice(-24)} />
                      </div>
                      <div className="rounded-xl border border-border p-4">
                        <div className="mb-2 text-xs font-medium">Sleeve correlation</div>
                        <CorrelationView labels={correlationLabels} matrix={buildMatrix(sleeves.length, preview.correlations)} />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <section>
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="text-base font-semibold">Saved books</h2>
            <p className="mt-1 text-xs text-muted-foreground">Your configured combinations. A saved book is a research configuration, not a deployment.</p>
          </div>
        </div>
        {savedBooks.length === 0 ? (
          <Card><EmptyState icon={<Boxes className="size-5" />} title="No saved books" description="Build a combination above and save it to keep the allocation and research context together." /></Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {savedBooks.map((book) => (
              <Card key={book.id} className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <div><h3 className="text-sm font-semibold">{book.name}</h3><div className="mt-1 text-[11px] text-muted-foreground">{book.platform} · {book.sleeves.length} sleeves · {formatMoney(Number(book.riskBudget))} budget</div></div>
                  <Badge tone="neutral">Research</Badge>
                </div>
                {book.description ? <p className="mt-3 line-clamp-2 text-xs leading-5 text-muted-foreground">{book.description}</p> : null}
                <div className="mt-4 grid grid-cols-3 gap-2 border-t border-border pt-4">
                  <Mini label="PnL" value={book.preview ? formatMoney(book.preview.totalPnl, { compact: true }) : "—"} />
                  <Mini label="Max DD" value={book.preview ? formatMoney(book.preview.maxDrawdown, { compact: true }) : "—"} />
                  <Mini label="Sharpe" value={book.preview?.sharpe?.toFixed(2) || "—"} />
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <Button size="sm" variant="secondary" onClick={() => setAnalysisBook(book)}>View analysis</Button>
                  <button onClick={() => deleteBook(book.id)} className="text-subtle-foreground hover:text-negative" aria-label={`Delete ${book.name}`}><Trash2 className="size-4" /></button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="mb-4">
          <h2 className="text-base font-semibold">Portfolio Research assignments</h2>
          <p className="mt-1 text-xs text-muted-foreground">Book roles selected by the Portfolio Research screens. They are starting points for analysis, not live-deployment approvals.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {researchBooks.map((book, index) => (
            <Card key={`${book.platform}-${book.role}-${index}`} className="flex flex-col p-5">
              <div className="flex items-center justify-between"><Badge tone={book.platform === "NT8" ? "info" : "accent"}>{book.platform}</Badge><span className="text-[11px] text-muted-foreground">{book.role}</span></div>
              <ul className="mt-4 flex-1 space-y-2">
                {book.sleeves.map((sleeve) => <li key={sleeve.key}><Link href={`/strategies/${sleeve.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`} className="text-xs text-foreground hover:text-accent">{sleeve.name}</Link></li>)}
                {book.unresolved.map((name) => <li key={name} className="text-xs text-muted-foreground">{name} · family</li>)}
              </ul>
              {book.note ? <p className="mt-3 text-[11px] leading-4 text-warning">{book.note}</p> : null}
              <Button className="mt-4 w-full" size="sm" variant="secondary" onClick={() => loadResearchBook(book)}>Load into builder</Button>
            </Card>
          ))}
        </div>
        <p className="mt-3 text-[11px] text-subtle-foreground">Source: Portfolio Research suitability report and prop-firm book research. Gold X9 family entries map to the Low preset until you choose another preset.</p>
      </section>

      <Dialog
        open={Boolean(analysisBook)}
        onClose={() => setAnalysisBook(null)}
        title={analysisBook?.name || "Book analysis"}
        description="Combined normalized daily R model with the saved allocation. Historical research only."
        width="max-w-4xl"
      >
        {analysisBook?.preview ? (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              <Stat label="Combined PnL" value={formatMoney(analysisBook.preview.totalPnl, { compact: true, sign: true })} tone={analysisBook.preview.totalPnl >= 0 ? "positive" : "negative"} />
              <Stat label="Max drawdown" value={formatMoney(analysisBook.preview.maxDrawdown, { compact: true })} />
              <Stat label="Daily Sharpe" value={analysisBook.preview.sharpe?.toFixed(2) || "—"} />
              <Stat label="Profit factor" value={analysisBook.preview.profitFactor?.toFixed(2) || "—"} />
            </div>
            <SeriesChart points={analysisBook.preview.curve} format="money" height={280} />
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-border p-4"><div className="mb-2 text-xs font-medium">Monthly combined PnL</div><MonthlyBars data={monthlyFromDaily(analysisBook.preview.daily).slice(-24)} /></div>
              <div className="rounded-xl border border-border p-4"><div className="mb-2 text-xs font-medium">Sleeve correlation</div><CorrelationView labels={analysisBook.sleeves.map((sleeve) => strategies.find((strategy) => strategy.key === sleeve.key)?.name || sleeve.key)} matrix={buildMatrix(analysisBook.sleeves.length, analysisBook.preview.correlations)} /></div>
            </div>
            <div className="flex items-center justify-between border-t border-border pt-4 text-[11px] text-subtle-foreground">
              <span>Saved {new Date(analysisBook.updatedAt).toLocaleDateString()}</span>
              <Link href="/accounts" className="inline-flex items-center gap-1 font-medium text-accent">Check account suitability <ArrowUpRight className="size-3.5" /></Link>
            </div>
          </div>
        ) : <p className="text-xs text-muted-foreground">No normalized series is available for this book.</p>}
      </Dialog>
    </div>
  );
}

function buildMatrix(size: number, correlations: CombinedBook["correlations"]) {
  const matrix: Array<number | null> = Array(size * size).fill(null);
  for (let i = 0; i < size; i++) matrix[i * size + i] = 1;
  // The API returns pairs in sleeve order.
  let index = 0;
  for (let i = 0; i < size; i++) {
    for (let j = i + 1; j < size; j++) {
      const pair = correlations[index++];
      matrix[i * size + j] = pair?.value ?? null;
      matrix[j * size + i] = pair?.value ?? null;
    }
  }
  return matrix;
}

function Mini({ label, value }: { label: string; value: string }) {
  return <div><div className="text-[10px] text-subtle-foreground">{label}</div><div className="mt-0.5 text-sm font-semibold tabular">{value}</div></div>;
}
