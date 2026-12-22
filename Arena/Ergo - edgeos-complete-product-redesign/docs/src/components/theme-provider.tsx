"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ACCENTS,
  DEFAULT_SETTINGS,
  SETTINGS_KEY,
  accentVariables,
  type EdgeSettings,
  type ThemeMode,
} from "@/lib/settings";

interface ThemeContextValue {
  settings: EdgeSettings;
  resolvedMode: "light" | "dark";
  update: (patch: Partial<EdgeSettings>) => void;
  reset: () => void;
  setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function systemMode(): "light" | "dark" {
  if (typeof window === "undefined") return "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<EdgeSettings>(DEFAULT_SETTINGS);
  const [system, setSystem] = useState<"light" | "dark">("dark");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(SETTINGS_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Partial<EdgeSettings>;
        setSettings({ ...DEFAULT_SETTINGS, ...parsed, pageAccents: { ...DEFAULT_SETTINGS.pageAccents, ...parsed.pageAccents } });
      }
    } catch {
      // Keep defaults when stored settings are unreadable.
    }
    // Hydrate persisted settings after mount to avoid a server/client mismatch.
    setSystem(systemMode());
    setReady(true);
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => setSystem(media.matches ? "dark" : "light");
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const resolvedMode = settings.mode === "system" ? system : settings.mode;

  useEffect(() => {
    if (!ready) return;
    const root = document.documentElement;
    const dark = resolvedMode === "dark";
    root.classList.toggle("dark", dark);
    root.classList.toggle("high-contrast", settings.highContrast);
    root.dataset.fontScale = settings.fontScale;
    root.dataset.reduceMotion = settings.reduceMotion ? "true" : "false";
    const vars = accentVariables(settings.accent, dark);
    for (const [key, value] of Object.entries(vars)) root.style.setProperty(key, value);
    root.style.colorScheme = dark ? "dark" : "light";
  }, [settings, resolvedMode, ready]);

  const update = useCallback((patch: Partial<EdgeSettings>) => {
    setSettings((current) => {
      const next = {
        ...current,
        ...patch,
        pageAccents: { ...current.pageAccents, ...patch.pageAccents },
      };
      try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
      } catch {
        // Storage can be unavailable in private contexts; the session still works.
      }
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    try {
      localStorage.removeItem(SETTINGS_KEY);
    } catch {
      // Ignore storage failures.
    }
  }, []);

  const setMode = useCallback((mode: ThemeMode) => update({ mode }), [update]);

  const value = useMemo(
    () => ({ settings, resolvedMode, update, reset, setMode }),
    [settings, resolvedMode, update, reset, setMode]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useSettings() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useSettings must be used inside ThemeProvider");
  return context;
}

export function AccentPreview({ accent }: { accent: keyof typeof ACCENTS }) {
  return <span className="inline-block size-3 rounded-full" style={{ background: ACCENTS[accent].swatch }} />;
}