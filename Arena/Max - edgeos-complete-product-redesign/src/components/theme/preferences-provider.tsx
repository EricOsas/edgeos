"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { DEFAULT_PREFS, PREFS_COOKIE, parsePrefs, type Prefs } from "@/lib/prefs";

/**
 * Runs before first paint so the correct theme is on <html> before anything
 * renders. Kept tiny and dependency free on purpose.
 */
export const INLINE_THEME_SCRIPT = `(function(){
  try{
    var m=document.cookie.match(/(?:^|;\\s*)${PREFS_COOKIE}=([^;]*)/);
    var p=m?JSON.parse(decodeURIComponent(m[1])):{};
    var d=document.documentElement;
    var theme=p.theme||"system";
    var resolved=theme==="system"
      ? (window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")
      : theme;
    d.setAttribute("data-theme",resolved);
    d.setAttribute("data-accent",p.accent||"cobalt");
    d.setAttribute("data-density",p.density||"comfortable");
    d.setAttribute("data-fontscale",p.fontScale||"100");
    d.setAttribute("data-radius",p.radius||"soft");
    d.setAttribute("data-motion",p.motion==="reduced"?"reduced":"auto");
    d.style.colorScheme=resolved;
  }catch(e){document.documentElement.setAttribute("data-theme","light");}
})();`;

type Ctx = {
  prefs: Prefs;
  resolvedTheme: "light" | "dark";
  setPref: <K extends keyof Prefs>(key: K, value: Prefs[K]) => void;
  reset: () => void;
};

const PreferencesContext = createContext<Ctx | null>(null);

/** Prefs that change server-rendered output, so the router refreshes after they change. */
const SERVER_RENDERED: (keyof Prefs)[] = ["numbers", "clock", "evidence"];

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("light");
  const router = useRouter();
  const pathname = usePathname();

  const apply = useCallback((next: Prefs) => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const resolved = next.theme === "system" ? (mq.matches ? "dark" : "light") : next.theme;
    const d = document.documentElement;
    d.setAttribute("data-theme", resolved);
    d.setAttribute("data-accent", next.accent);
    d.setAttribute("data-density", next.density);
    d.setAttribute("data-fontscale", next.fontScale);
    d.setAttribute("data-radius", next.radius);
    d.setAttribute("data-motion", next.motion === "reduced" ? "reduced" : "auto");
    d.style.colorScheme = resolved;
    document.cookie = `${PREFS_COOKIE}=${encodeURIComponent(JSON.stringify(next))}; path=/; max-age=31536000; samesite=lax`;
    setResolvedTheme(resolved);
    setPrefs(next);
  }, []);

  useLayoutEffect(() => {
    let stored = DEFAULT_PREFS;
    try {
      const raw = window.localStorage.getItem(PREFS_COOKIE);
      if (raw) stored = parsePrefs(raw);
      else {
        const m = document.cookie.match(/(?:^|;\s*)edgeos\.prefs\.v1=([^;]*)/);
        if (m) stored = parsePrefs(decodeURIComponent(m[1]));
      }
    } catch {
      /* storage blocked: defaults are fine */
    }
    apply(stored);

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (stored.theme === "system") {
        const resolved = mq.matches ? "dark" : "light";
        document.documentElement.setAttribute("data-theme", resolved);
        document.documentElement.style.colorScheme = resolved;
        setResolvedTheme(resolved);
      }
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [apply]);

  const setPref = useCallback(
    <K extends keyof Prefs>(key: K, value: Prefs[K]) => {
      const next = { ...prefs, [key]: value };
      try {
        window.localStorage.setItem(PREFS_COOKIE, JSON.stringify(next));
      } catch {
        /* cookie still carries the change */
      }
      apply(next);
      if ((SERVER_RENDERED as string[]).includes(key)) router.refresh();
    },
    [apply, prefs, router],
  );

  const reset = useCallback(() => {
    try {
      window.localStorage.removeItem(PREFS_COOKIE);
    } catch {
      /* ignore */
    }
    apply(DEFAULT_PREFS);
    router.refresh();
  }, [apply, router]);

  const value = useMemo(
    () => ({ prefs, resolvedTheme, setPref, reset }),
    [prefs, resolvedTheme, setPref, reset],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences(): Ctx {
  const ctx = useContext(PreferencesContext);
  if (!ctx) throw new Error("usePreferences must be used inside PreferencesProvider");
  return ctx;
}

export function useThemeToggle() {
  const { prefs, setPref } = usePreferences();
  return useCallback(() => {
    const next = prefs.theme === "dark" ? "light" : "dark";
    setPref("theme", next);
  }, [prefs.theme, setPref]);
}

/** Keeps the workspace path when returning from the public site. */
export function useWorkspaceHref(path: string) {
  const pathname = usePathname();
  return pathname?.startsWith("/workspace") ? path : `/workspace${path}`;
}
