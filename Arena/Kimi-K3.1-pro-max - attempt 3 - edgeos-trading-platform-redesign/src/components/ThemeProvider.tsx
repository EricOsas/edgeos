"use client";

import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, X } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Preferences = {
  theme: "dark" | "light" | "system";
  accent: "mint" | "sky" | "amber" | "violet";
  density: "comfortable" | "compact";
  reducedMotion: boolean;
  chartReplaySpeed: number;
};
const defaults: Preferences = { theme: "dark", accent: "mint", density: "comfortable", reducedMotion: false, chartReplaySpeed: 1 };
type Toast = { id: number; message: string };
type ThemeContextValue = { preferences: Preferences; updatePreferences: (patch: Partial<Preferences>, persist?: boolean) => Promise<void>; notify: (message: string) => void };
const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<Preferences>(defaults);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const apply = useCallback((value: Preferences) => {
    const root = document.documentElement;
    const resolved = value.theme === "system" ? (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark") : value.theme;
    root.dataset.theme = resolved;
    root.dataset.accent = value.accent;
    root.dataset.density = value.density;
    root.dataset.motion = value.reducedMotion ? "reduced" : "full";
    window.dispatchEvent(new CustomEvent("edgeos:theme", { detail: value }));
  }, []);

  useEffect(() => {
    let active = true;
    try {
      const cached = localStorage.getItem("edgeos:preferences");
      if (cached) {
        const parsed = { ...defaults, ...JSON.parse(cached) } as Preferences;
        setPreferences(parsed);
        apply(parsed);
      } else apply(defaults);
    } catch { apply(defaults); }
    fetch("/api/preferences").then((response) => response.ok ? response.json() : null).then((remote) => {
      if (!active || !remote?.preferences) return;
      const next = { ...defaults, ...remote.preferences } as Preferences;
      setPreferences(next);
      apply(next);
      localStorage.setItem("edgeos:preferences", JSON.stringify(next));
    }).catch(() => undefined);
    return () => { active = false; };
  }, [apply]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: light)");
    const change = () => { if (preferences.theme === "system") apply(preferences); };
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, [preferences, apply]);

  const notify = useCallback((message: string) => {
    const id = Date.now() + Math.random();
    setToasts((items) => [...items, { id, message }]);
    window.setTimeout(() => setToasts((items) => items.filter((item) => item.id !== id)), 3600);
  }, []);

  const updatePreferences = useCallback(async (patch: Partial<Preferences>, persist = true) => {
    const next = { ...preferences, ...patch };
    setPreferences(next);
    apply(next);
    localStorage.setItem("edgeos:preferences", JSON.stringify(next));
    if (!persist) return;
    try {
      const response = await fetch("/api/preferences", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(next) });
      if (!response.ok) throw new Error();
      notify("Preferences saved");
    } catch { notify("Saved on this device; database sync is unavailable"); }
  }, [preferences, apply, notify]);

  const value = useMemo(() => ({ preferences, updatePreferences, notify }), [preferences, updatePreferences, notify]);
  return (
    <ThemeContext.Provider value={value}>
      {children}
      <div className="fixed bottom-5 right-5 z-[120] flex w-[min(360px,calc(100vw-32px))] flex-col gap-2" aria-live="polite">
        <AnimatePresence>
          {toasts.map((item) => (
            <motion.div key={item.id} initial={{ opacity: 0, y: 14, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, x: 20 }} className="toast flex items-center gap-2.5 rounded-[10px] px-3.5 py-3 text-xs font-medium">
              <CheckCircle2 size={15} /><span className="flex-1">{item.message}</span>
              <button aria-label="Dismiss notification" onClick={() => setToasts((items) => items.filter((toast) => toast.id !== item.id))} className="opacity-60 hover:opacity-100"><X size={14} /></button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used inside ThemeProvider");
  return context;
}
