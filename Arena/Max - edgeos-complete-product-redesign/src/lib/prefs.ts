/**
 * Workspace preferences.
 *
 * Stored twice: in a cookie (so the server can render the correct theme on the
 * first paint) and in localStorage (so the client can update instantly).
 * Both are read by the same parser, so the two copies cannot drift apart.
 */
export const PREFS_COOKIE = "edgeos.prefs.v1";

export type ThemeChoice = "light" | "dark" | "system";
export type AccentChoice = "cobalt" | "ember" | "jade" | "violet";
export type DensityChoice = "comfortable" | "compact";
export type FontScale = "90" | "100" | "110" | "125";
export type RadiusChoice = "tight" | "soft";
export type MotionChoice = "auto" | "reduced";
export type NumberChoice = "compact" | "full";
export type ClockChoice = "utc" | "local";
export type RangeChoice = "1m" | "3m" | "ytd" | "all";
export type SidebarChoice = "expanded" | "collapsed";

export type Prefs = {
  theme: ThemeChoice;
  accent: AccentChoice;
  density: DensityChoice;
  fontScale: FontScale;
  radius: RadiusChoice;
  motion: MotionChoice;
  numbers: NumberChoice;
  clock: ClockChoice;
  range: RangeChoice;
  sidebar: SidebarChoice;
  evidence: boolean;
  shortcuts: boolean;
};

export const DEFAULT_PREFS: Prefs = {
  theme: "system",
  accent: "cobalt",
  density: "comfortable",
  fontScale: "100",
  radius: "soft",
  motion: "auto",
  numbers: "compact",
  clock: "utc",
  range: "all",
  sidebar: "expanded",
  evidence: true,
  shortcuts: true,
};

const isOneOf = <T extends string>(values: readonly T[], v: unknown, fallback: T): T =>
  typeof v === "string" && (values as readonly string[]).includes(v) ? (v as T) : fallback;

export function parsePrefs(raw: string | null | undefined): Prefs {
  if (!raw) return DEFAULT_PREFS;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return DEFAULT_PREFS;
  }
  if (!value || typeof value !== "object") return DEFAULT_PREFS;
  const p = value as Record<string, unknown>;
  return {
    theme: isOneOf(["light", "dark", "system"] as const, p.theme, DEFAULT_PREFS.theme),
    accent: isOneOf(["cobalt", "ember", "jade", "violet"] as const, p.accent, DEFAULT_PREFS.accent),
    density: isOneOf(["comfortable", "compact"] as const, p.density, DEFAULT_PREFS.density),
    fontScale: isOneOf(["90", "100", "110", "125"] as const, p.fontScale, DEFAULT_PREFS.fontScale),
    radius: isOneOf(["tight", "soft"] as const, p.radius, DEFAULT_PREFS.radius),
    motion: isOneOf(["auto", "reduced"] as const, p.motion, DEFAULT_PREFS.motion),
    numbers: isOneOf(["compact", "full"] as const, p.numbers, DEFAULT_PREFS.numbers),
    clock: isOneOf(["utc", "local"] as const, p.clock, DEFAULT_PREFS.clock),
    range: isOneOf(["1m", "3m", "ytd", "all"] as const, p.range, DEFAULT_PREFS.range),
    sidebar: isOneOf(["expanded", "collapsed"] as const, p.sidebar, DEFAULT_PREFS.sidebar),
    evidence: typeof p.evidence === "boolean" ? p.evidence : DEFAULT_PREFS.evidence,
    shortcuts: typeof p.shortcuts === "boolean" ? p.shortcuts : DEFAULT_PREFS.shortcuts,
  };
}

/** Applies preferences to <html> as data attributes consumed by globals.css. */
export function prefsToAttributes(p: Prefs, resolvedTheme: "light" | "dark"): Record<string, string> {
  return {
    "data-theme": resolvedTheme,
    "data-accent": p.accent,
    "data-density": p.density,
    "data-fontscale": p.fontScale,
    "data-radius": p.radius,
    "data-motion": p.motion === "reduced" ? "reduced" : "auto",
  };
}

export const ACCENT_LABELS: Record<AccentChoice, string> = {
  cobalt: "Cobalt",
  ember: "Ember",
  jade: "Jade",
  violet: "Violet",
};

export const ACCENT_SWATCHES: Record<AccentChoice, { light: string; dark: string }> = {
  cobalt: { light: "#1B4FD8", dark: "#7BA4FF" },
  ember: { light: "#B4451F", dark: "#FF9566" },
  jade: { light: "#0C705A", dark: "#3FD6A6" },
  violet: { light: "#6A2FCB", dark: "#B193FF" },
};
