"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ToastItem {
  id: number;
  title: string;
  description?: string;
  tone?: "default" | "success" | "error";
}

const ToastContext = createContext<{ notify: (toast: Omit<ToastItem, "id">) => void } | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(1);
  const notify = useCallback((toast: Omit<ToastItem, "id">) => {
    const id = nextId.current++;
    setToasts((items) => [...items, { ...toast, id }]);
    window.setTimeout(() => setToasts((items) => items.filter((item) => item.id !== id)), 4500);
  }, []);
  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[min(380px,calc(100vw-2rem))] flex-col gap-2" aria-live="polite">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={cn(
              "pointer-events-auto rounded-xl border bg-raised px-4 py-3 shadow-[var(--shadow-md)]",
              toast.tone === "error" ? "border-negative/40" : toast.tone === "success" ? "border-positive/40" : "border-border"
            )}
            role="status"
          >
            <div className="text-sm font-medium">{toast.title}</div>
            {toast.description ? <div className="mt-0.5 text-xs leading-5 text-muted-foreground">{toast.description}</div> : null}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside ToastProvider");
  return context;
}

export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  width = "max-w-lg",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  width?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
      className={cn(
        "m-auto w-[calc(100%-2rem)] rounded-2xl border border-border bg-raised p-0 text-foreground shadow-[var(--shadow-md)] backdrop:bg-black/55 backdrop:backdrop-blur-[2px]", 
        width
      )}
      aria-labelledby="dialog-title"
    >
      <div className="border-b border-border px-5 py-4">
        <h2 id="dialog-title" className="text-base font-semibold tracking-[-0.01em]">{title}</h2>
        {description ? <p className="mt-1 text-xs leading-5 text-muted-foreground">{description}</p> : null}
      </div>
      <div className="max-h-[65vh] overflow-y-auto px-5 py-5">{children}</div>
      {footer ? <div className="flex items-center justify-end gap-2 border-t border-border px-5 py-4">{footer}</div> : null}
    </dialog>
  );
}

interface TabsContextValue {
  value: string;
  onChange: (value: string) => void;
}
const TabsContext = createContext<TabsContextValue | null>(null);

export function Tabs({ value, onChange, children, className }: { value: string; onChange: (value: string) => void; children: ReactNode; className?: string }) {
  return <TabsContext.Provider value={{ value, onChange }}><div className={className}>{children}</div></TabsContext.Provider>;
}

export function TabsList({ children, className }: { children: ReactNode; className?: string }) {
  return <div role="tablist" className={cn("flex gap-1 overflow-x-auto border-b border-border", className)}>{children}</div>;
}

export function TabTrigger({ value, children }: { value: string; children: ReactNode }) {
  const context = useContext(TabsContext);
  if (!context) throw new Error("TabTrigger outside Tabs");
  const active = context.value === value;
  return (
    <button
      role="tab"
      aria-selected={active}
      onClick={() => context.onChange(value)}
      className={cn(
        "relative whitespace-nowrap px-3.5 py-2.5 text-xs font-medium transition",
        active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
      )}
    >
      {children}
      {active ? <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-accent" /> : null}
    </button>
  );
}

export function TabPanel({ value, children, className }: { value: string; children: ReactNode; className?: string }) {
  const context = useContext(TabsContext);
  if (!context || context.value !== value) return null;
  return <div role="tabpanel" className={className}>{children}</div>;
}

export function CopyButton({ value, label = "Copy" }: { value: string; label?: string }) {
  const { notify } = useToast();
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          notify({ title: "Copied", description: label, tone: "success" });
        } catch {
          notify({ title: "Copy unavailable", description: "Your browser blocked clipboard access.", tone: "error" });
        }
      }}
      className="text-muted-foreground transition hover:text-foreground"
    >
      {label}
    </button>
  );
}