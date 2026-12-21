"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { CheckCircle2, AlertCircle, X } from "lucide-react";
import type { StrategySpec } from "@/lib/builder";
import type { DeploymentPlanRow, SavedBookRow, StrategyDraftRow } from "@/db/schema";

type Draft = Omit<StrategyDraftRow, "createdAt" | "updatedAt"> & { createdAt: string; updatedAt: string };
type Book = Omit<SavedBookRow, "createdAt" | "updatedAt"> & { createdAt: string; updatedAt: string };
type Plan = Omit<DeploymentPlanRow, "createdAt"> & { createdAt: string };
type Toast = { id: number; message: string; tone: "success" | "error" };

type WorkspaceValue = {
  drafts: Draft[]; books: Book[]; plans: Plan[]; loading: boolean;
  refresh: () => Promise<void>; notify: (message: string, tone?: Toast["tone"]) => void;
  saveDraft: (spec: StrategySpec, prompt: string, compiler: string) => Promise<Draft | null>;
  deleteDraft: (id: string) => Promise<void>;
  saveBook: (input: { name: string; platform: string; objective: string; accountId: string; targetRisk: number; sleeveIds: string[] }) => Promise<Book | null>;
  deleteBook: (id: string) => Promise<void>;
  createPlan: (input: { bookId: string; bookName: string; accountId: string; requestedRisk: number; actualRisk: number; sleeveCount: number; manifest: Record<string, unknown> }) => Promise<Plan | null>;
};

const WorkspaceContext = createContext<WorkspaceValue | null>(null);

async function parseResponse<T>(response: Response): Promise<T> {
  const data = await response.json() as T & { error?: string };
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const notify = useCallback((message: string, tone: Toast["tone"] = "success") => {
    const id = Date.now() + Math.random();
    setToasts((current) => [...current, { id, message, tone }]);
    window.setTimeout(() => setToasts((current) => current.filter((toast) => toast.id !== id)), 4800);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const [draftData, bookData, planData] = await Promise.all([
        fetch("/api/drafts", { cache: "no-store" }).then((r) => parseResponse<{ drafts: Draft[] }>(r)),
        fetch("/api/books", { cache: "no-store" }).then((r) => parseResponse<{ books: Book[] }>(r)),
        fetch("/api/deployments", { cache: "no-store" }).then((r) => parseResponse<{ plans: Plan[] }>(r)),
      ]);
      setDrafts(draftData.drafts); setBooks(bookData.books); setPlans(planData.plans);
    } catch (error) {
      notify(error instanceof Error ? error.message : "Workspace could not load", "error");
    } finally { setLoading(false); }
  }, [notify]);

  useEffect(() => { void refresh(); }, [refresh]);

  const saveDraft = useCallback(async (spec: StrategySpec, prompt: string, compiler: string) => {
    try {
      const data = await fetch("/api/drafts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ spec, prompt, compiler, name: spec.name }) }).then((r) => parseResponse<{ draft: Draft }>(r));
      setDrafts((current) => [data.draft, ...current]); notify("Research draft saved to PostgreSQL"); return data.draft;
    } catch (error) { notify(error instanceof Error ? error.message : "Draft could not be saved", "error"); return null; }
  }, [notify]);

  const deleteDraft = useCallback(async (id: string) => {
    try { await fetch(`/api/drafts/${id}`, { method: "DELETE" }).then((r) => parseResponse<{ ok: boolean }>(r)); setDrafts((current) => current.filter((item) => item.id !== id)); notify("Draft deleted"); }
    catch (error) { notify(error instanceof Error ? error.message : "Delete failed", "error"); }
  }, [notify]);

  const saveBook = useCallback(async (input: { name: string; platform: string; objective: string; accountId: string; targetRisk: number; sleeveIds: string[] }) => {
    try {
      const data = await fetch("/api/books", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) }).then((r) => parseResponse<{ book: Book }>(r));
      setBooks((current) => [data.book, ...current]); notify("Book saved to your workspace"); return data.book;
    } catch (error) { notify(error instanceof Error ? error.message : "Book could not be saved", "error"); return null; }
  }, [notify]);

  const deleteBook = useCallback(async (id: string) => {
    try { await fetch(`/api/books/${id}`, { method: "DELETE" }).then((r) => parseResponse<{ ok: boolean }>(r)); setBooks((current) => current.filter((item) => item.id !== id)); notify("Saved book deleted"); }
    catch (error) { notify(error instanceof Error ? error.message : "Delete failed", "error"); }
  }, [notify]);

  const createPlan = useCallback(async (input: { bookId: string; bookName: string; accountId: string; requestedRisk: number; actualRisk: number; sleeveCount: number; manifest: Record<string, unknown> }) => {
    try {
      const data = await fetch("/api/deployments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) }).then((r) => parseResponse<{ plan: Plan; message: string }>(r));
      setPlans((current) => [data.plan, ...current]); notify(data.message); return data.plan;
    } catch (error) { notify(error instanceof Error ? error.message : "Plan could not be saved", "error"); return null; }
  }, [notify]);

  const value = useMemo(() => ({ drafts, books, plans, loading, refresh, notify, saveDraft, deleteDraft, saveBook, deleteBook, createPlan }), [drafts, books, plans, loading, refresh, notify, saveDraft, deleteDraft, saveBook, deleteBook, createPlan]);

  return <WorkspaceContext.Provider value={value}>
    <MotionConfig reducedMotion="user">{children}</MotionConfig>
    <div className="pointer-events-none fixed bottom-5 right-5 z-[100] flex w-[min(390px,calc(100vw-40px))] flex-col gap-2" aria-live="polite">
      <AnimatePresence initial={false}>
        {toasts.map((toast) => <motion.div key={toast.id} initial={{ opacity: 0, y: 18, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, x: 30, scale: .96 }} className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-white/15 bg-[#151b17]/95 p-4 shadow-2xl backdrop-blur-xl">
          {toast.tone === "success" ? <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-[var(--signal)]" /> : <AlertCircle size={17} className="mt-0.5 shrink-0 text-[var(--red)]" />}
          <p className="flex-1 text-xs leading-5 text-[var(--paper)]">{toast.message}</p>
          <button aria-label="Dismiss notification" onClick={() => setToasts((current) => current.filter((item) => item.id !== toast.id))} className="text-[var(--muted)]"><X size={14} /></button>
        </motion.div>)}
      </AnimatePresence>
    </div>
  </WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const value = useContext(WorkspaceContext);
  if (!value) throw new Error("useWorkspace must be used inside WorkspaceProvider");
  return value;
}
