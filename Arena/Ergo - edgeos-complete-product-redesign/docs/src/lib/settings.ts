export const ACCENTS = {
  teal: { label: "Teal", rgb: "15 118 110", darkRgb: "45 212 191", swatch: "#0f766e" },
  blue: { label: "Blue", rgb: "37 99 235", darkRgb: "96 165 250", swatch: "#2563eb" },
  violet: { label: "Violet", rgb: "124 58 237", darkRgb: "167 139 250", swatch: "#7c3aed" },
  amber: { label: "Amber", rgb: "180 83 9", darkRgb: "251 191 36", swatch: "#b45309" },
  rose: { label: "Rose", rgb: "190 18 60", darkRgb: "251 113 133", swatch: "#be123c" },
  slate: { label: "Graphite", rgb: "71 85 105", darkRgb: "148 163 184", swatch: "#475569" },
} as const;

export type Accent = keyof typeof ACCENTS;
export type ThemeMode = "light" | "dark" | "system";
export type Density = "comfortable" | "compact";
export type FontScale = "default" | "large" | "xlarge";
export type NumberFormat = "compact" | "full";
export type DateStyle = "iso" | "local";
export type ChartStyle = "area" | "line";
export type PageKey =
  | "overview"
  | "strategies"
  | "builder"
  | "research"
  | "portfolio"
  | "accounts"
  | "deployments";

export interface EdgeSettings {
  mode: ThemeMode;
  accent: Accent;
  pageAccents: Record<PageKey, Accent | "inherit">;
  density: Density;
  fontScale: FontScale;
  sidebarCollapsed: boolean;
  reduceMotion: boolean;
  highContrast: boolean;
  showSparklines: boolean;
  numberFormat: NumberFormat;
  dateStyle: DateStyle;
  chartStyle: ChartStyle;
  defaultPage: "/overview" | "/strategies" | "/research" | "/portfolio";
}

export const DEFAULT_SETTINGS: EdgeSettings = {
  mode: "dark",
  accent: "teal",
  pageAccents: {
    overview: "inherit",
    strategies: "inherit",
    builder: "violet",
    research: "blue",
    portfolio: "amber",
    accounts: "inherit",
    deployments: "inherit",
  },
  density: "comfortable",
  fontScale: "default",
  sidebarCollapsed: false,
  reduceMotion: false,
  highContrast: false,
  showSparklines: true,
  numberFormat: "compact",
  dateStyle: "iso",
  chartStyle: "area",
  defaultPage: "/overview",
};

export const SETTINGS_KEY = "edgeos-settings-v1";

export const PAGE_LABELS: Record<PageKey, string> = {
  overview: "Overview",
  strategies: "Strategy Library",
  builder: "AI Builder",
  research: "Research",
  portfolio: "Portfolio & Books",
  accounts: "Accounts",
  deployments: "Deployments",
};

export function accentVariables(accent: Accent, dark: boolean): Record<string, string> {
  const value = ACCENTS[accent] || ACCENTS.teal;
  return {
    "--accent-rgb": dark ? value.darkRgb : value.rgb,
    "--accent-contrast": dark ? "6 20 18" : "255 255 255",
  };
}

/** Runs before paint so the selected theme never flashes. */
export const themeInitScript = `(function(){try{var k='${SETTINGS_KEY}';var s=JSON.parse(localStorage.getItem(k)||'{}');var d=s.mode==='dark'||((!s.mode||s.mode==='system')&&window.matchMedia('(prefers-color-scheme: dark)').matches);var e=document.documentElement;e.classList.toggle('dark',d);e.classList.toggle('high-contrast',!!s.highContrast);e.dataset.fontScale=s.fontScale||'default';e.dataset.reduceMotion=s.reduceMotion?'true':'false';var a={teal:['15 118 110','45 212 191'],blue:['37 99 235','96 165 250'],violet:['124 58 237','167 139 250'],amber:['180 83 9','251 191 36'],rose:['190 18 60','251 113 133'],slate:['71 85 105','148 163 184']};var v=a[s.accent]||a.teal;e.style.setProperty('--accent-rgb',d?v[1]:v[0]);e.style.setProperty('--accent-contrast',d?'6 20 18':'255 255 255');}catch(err){document.documentElement.classList.add('dark');}})();`;