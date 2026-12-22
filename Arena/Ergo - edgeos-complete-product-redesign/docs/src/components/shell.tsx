"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  BookOpen,
  Boxes,
  ChevronLeft,
  ChevronRight,
  Command,
  FileSearch,
  FlaskConical,
  Keyboard,
  Landmark,
  LayoutDashboard,
  Library,
  Menu,
  Moon,
  Rocket,
  Search,
  Settings2,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { accentVariables, PAGE_LABELS, type PageKey } from "@/lib/settings";
import { useSettings } from "@/components/theme-provider";
import { Dialog } from "@/components/overlays";

const NAV = [
  { href: "/overview", label: "Overview", icon: LayoutDashboard, page: "overview" as PageKey, shortcut: "O" },
  { href: "/strategies", label: "Strategy Library", icon: Library, page: "strategies" as PageKey, shortcut: "S" },
  { href: "/builder", label: "AI Builder", icon: Sparkles, page: "builder" as PageKey, shortcut: "B" },
  { href: "/research", label: "Research", icon: FlaskConical, page: "research" as PageKey, shortcut: "R" },
  { href: "/portfolio", label: "Portfolio & Books", icon: Boxes, page: "portfolio" as PageKey, shortcut: "P" },
  { href: "/accounts", label: "Accounts", icon: Landmark, page: "accounts" as PageKey, shortcut: "A" },
  { href: "/deployments", label: "Deployments", icon: Rocket, page: "deployments" as PageKey, shortcut: "D" },
];

function pageFromPath(pathname: string): PageKey | null {
  const segment = pathname.split("/")[1];
  return NAV.find((item) => item.page === segment)?.page || null;
}

function Logo({ collapsed = false }: { collapsed?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5 rounded-lg outline-none" aria-label="EdgeOS home">
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground shadow-sm">
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M4 17 9 12l3 3 7-9" />
          <path d="M15 6h4v4" />
        </svg>
      </span>
      {!collapsed ? (
        <span className="text-[15px] font-semibold tracking-[-0.02em]">EdgeOS</span>
      ) : null}
    </Link>
  );
}

interface SearchResult {
  slug: string;
  name: string;
  platform: string;
  instrument: string;
}

function CommandPalette({ open, onClose, onShowShortcuts }: { open: boolean; onClose: () => void; onShowShortcuts: () => void }) {
  const router = useRouter();
  const { settings, setMode, update } = useSettings();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      // Reset the transient palette state when it opens.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setQuery("");
      setSelected(0);
      window.setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  useEffect(() => {
    if (!query.trim()) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`, { signal: controller.signal });
        const data = await response.json();
        setResults(data.results || []);
      } catch {
        // Abort and network errors leave the previous results in place.
      }
    }, 120);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [query]);

  const actions = useMemo(
    () => [
      ...NAV.map((item) => ({
        id: item.href,
        label: `Go to ${item.label}`,
        hint: `G ${item.shortcut}`,
        run: () => router.push(item.href),
      })),
      {
        id: "toggle-theme",
        label: settings.mode === "dark" ? "Switch to light theme" : "Switch to dark theme",
        hint: "Shift T",
        run: () => setMode(settings.mode === "dark" ? "light" : "dark"),
      },
      {
        id: "toggle-sidebar",
        label: settings.sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar",
        hint: "[",
        run: () => update({ sidebarCollapsed: !settings.sidebarCollapsed }),
      },
      { id: "settings", label: "Open settings", hint: ",", run: () => router.push("/settings") },
      { id: "new-research", label: "Create a research case", hint: "", run: () => router.push("/research?new=1") },
      { id: "new-book", label: "Build a portfolio book", hint: "", run: () => router.push("/portfolio?new=1") },
      { id: "shortcuts", label: "Show keyboard shortcuts", hint: "?", run: onShowShortcuts },
    ],
    [router, settings.mode, settings.sidebarCollapsed, setMode, update, onShowShortcuts]
  );

  const filteredActions = actions.filter((action) => action.label.toLowerCase().includes(query.toLowerCase()));
  const items = [
    ...filteredActions.map((action) => ({ type: "action" as const, ...action })),
    ...results.map((result) => ({
      type: "strategy" as const,
      id: result.slug,
      label: result.name,
      hint: `${result.platform} · ${result.instrument}`,
      run: () => router.push(`/strategies/${result.slug}`),
    })),
  ];

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setSelected((value) => Math.min(items.length - 1, value + 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setSelected((value) => Math.max(0, value - 1));
    } else if (event.key === "Enter" && items[selected]) {
      event.preventDefault();
      items[selected].run();
      onClose();
    } else if (event.key === "Escape") {
      onClose();
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center px-4 pt-[12vh]" role="dialog" aria-modal="true" aria-label="Command palette">
      <button className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" aria-label="Close command palette" onClick={onClose} />
      <div className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-border bg-raised shadow-[var(--shadow-md)]">
        <div className="flex items-center gap-3 border-b border-border px-4">
          <Search className="size-4 text-subtle-foreground" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelected(0);
              if (!event.target.value.trim()) setResults([]);
            }}
            onKeyDown={onKeyDown}
            placeholder="Search strategies or type a command…"
            className="h-12 flex-1 bg-transparent text-sm outline-none placeholder:text-subtle-foreground"
            aria-label="Search strategies and commands"
          />
          <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">ESC</kbd>
        </div>
        <div className="max-h-[52vh] overflow-y-auto p-2">
          {items.length === 0 ? (
            <div className="px-3 py-8 text-center text-xs text-muted-foreground">No matching strategies or commands.</div>
          ) : (
            items.map((item, index) => (
              <button
                key={`${item.type}-${item.id}`}
                onMouseEnter={() => setSelected(index)}
                onClick={() => {
                  item.run();
                  onClose();
                }}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm",
                  selected === index ? "bg-accent-soft text-accent" : "text-foreground"
                )}
              >
                {item.type === "strategy" ? <Library className="size-4 shrink-0" /> : <ChevronRight className="size-4 shrink-0" />}
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                {item.hint ? <span className="shrink-0 text-[11px] text-muted-foreground">{item.hint}</span> : null}
              </button>
            ))
          )}
        </div>
        <div className="flex items-center justify-between border-t border-border px-4 py-2 text-[10px] text-subtle-foreground">
          <span>↑↓ navigate · ↵ open</span>
          <span>EdgeOS command menu</span>
        </div>
      </div>
    </div>
  );
}

export function WorkspaceShell({ children, dataStatus }: { children: ReactNode; dataStatus: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const { settings, resolvedMode, update, setMode } = useSettings();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const gPending = useRef(false);

  const page = pageFromPath(pathname);
  const pageAccent = page ? settings.pageAccents[page] : "inherit";
  const activeAccent = pageAccent === "inherit" ? settings.accent : pageAccent;
  const accentStyle = accentVariables(activeAccent, resolvedMode === "dark") as CSSProperties;

  useEffect(() => {
    // Close the mobile drawer after navigation.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    function isTyping(target: EventTarget | null) {
      const element = target as HTMLElement | null;
      return element?.tagName === "INPUT" || element?.tagName === "TEXTAREA" || element?.tagName === "SELECT" || element?.isContentEditable;
    }
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((value) => !value);
        return;
      }
      if (isTyping(event.target) || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "?") {
        event.preventDefault();
        setShortcutsOpen(true);
      } else if (event.key === "[") {
        update({ sidebarCollapsed: !settings.sidebarCollapsed });
      } else if (event.shiftKey && event.key.toLowerCase() === "t") {
        setMode(resolvedMode === "dark" ? "light" : "dark");
      } else if (event.key.toLowerCase() === "g") {
        gPending.current = true;
        window.setTimeout(() => (gPending.current = false), 900);
      } else if (gPending.current) {
        const item = NAV.find((nav) => nav.shortcut.toLowerCase() === event.key.toLowerCase());
        if (item) {
          event.preventDefault();
          router.push(item.href);
        }
        gPending.current = false;
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [router, resolvedMode, setMode, settings.sidebarCollapsed, update]);

  const sidebar = (
    <div className="flex h-full flex-col bg-sidebar">
      <div className={cn("flex h-16 items-center border-b border-border", settings.sidebarCollapsed ? "justify-center px-2" : "px-5")}>
        <Logo collapsed={settings.sidebarCollapsed} />
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Workspace">
        {NAV.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              title={settings.sidebarCollapsed ? item.label : undefined}
              className={cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition",
                active ? "bg-accent-soft text-accent" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                settings.sidebarCollapsed && "justify-center px-2"
              )}
            >
              <Icon className="size-[18px] shrink-0" strokeWidth={active ? 2.2 : 1.8} />
              {!settings.sidebarCollapsed ? <span className="truncate">{item.label}</span> : null}
              {!settings.sidebarCollapsed && active ? <span className="ml-auto size-1.5 rounded-full bg-accent" /> : null}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-border p-3">
        <Link
          href="/settings"
          title={settings.sidebarCollapsed ? "Settings" : undefined}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition",
            pathname.startsWith("/settings") ? "bg-accent-soft text-accent" : "text-muted-foreground hover:bg-muted hover:text-foreground",
            settings.sidebarCollapsed && "justify-center px-2"
          )}
        >
          <Settings2 className="size-[18px]" strokeWidth={1.8} />
          {!settings.sidebarCollapsed ? <span>Settings</span> : null}
        </Link>
        <button
          onClick={() => update({ sidebarCollapsed: !settings.sidebarCollapsed })}
          className={cn(
            "mt-1 hidden w-full items-center gap-3 rounded-lg px-3 py-2 text-xs text-subtle-foreground transition hover:bg-muted hover:text-foreground lg:flex",
            settings.sidebarCollapsed && "justify-center px-2"
          )}
          aria-label={settings.sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {settings.sidebarCollapsed ? <ChevronRight className="size-4" /> : <><ChevronLeft className="size-4" /><span>Collapse</span><kbd className="ml-auto text-[10px]">[</kbd></>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background" style={accentStyle} data-page={page || "workspace"}>
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 hidden border-r border-border transition-[width] duration-200 lg:block",
          settings.sidebarCollapsed ? "w-[76px]" : "w-[248px]"
        )}
      >
        {sidebar}
      </aside>
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button className="absolute inset-0 bg-black/50" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />
          <aside className="relative h-full w-[272px] border-r border-border">{sidebar}</aside>
        </div>
      ) : null}

      <div className={cn("transition-[padding] duration-200", settings.sidebarCollapsed ? "lg:pl-[76px]" : "lg:pl-[248px]")}>
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/90 px-4 backdrop-blur-md md:px-6">
          <button className="rounded-lg p-2 text-muted-foreground hover:bg-muted lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open navigation">
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
          <div className="hidden min-w-0 items-center gap-2 text-xs text-muted-foreground md:flex">
            <span>Workspace</span>
            <ChevronRight className="size-3.5" />
            <span className="font-medium text-foreground">{page ? PAGE_LABELS[page] : pathname.startsWith("/settings") ? "Settings" : "EdgeOS"}</span>
          </div>
          <button
            onClick={() => setPaletteOpen(true)}
            className="ml-auto flex h-9 w-full max-w-[240px] items-center gap-2 rounded-lg border border-border bg-surface px-3 text-xs text-subtle-foreground transition hover:border-border-strong hover:text-muted-foreground md:max-w-[280px]"
          >
            <Search className="size-3.5" />
            <span className="truncate">Search or jump to…</span>
            <kbd className="ml-auto hidden items-center gap-0.5 rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] sm:flex">
              <Command className="size-2.5" />K
            </kbd>
          </button>
          <div className="hidden items-center gap-2 xl:flex">
            <span className="whitespace-nowrap rounded-full border border-border bg-surface px-2.5 py-1 text-[10px] text-muted-foreground">{dataStatus}</span>
          </div>
          <button
            onClick={() => setMode(resolvedMode === "dark" ? "light" : "dark")}
            className="grid size-9 shrink-0 place-items-center rounded-lg border border-border bg-surface text-muted-foreground transition hover:text-foreground"
            aria-label={resolvedMode === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            title="Toggle theme (Shift+T)"
          >
            {resolvedMode === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </button>
          <button
            onClick={() => setShortcutsOpen(true)}
            className="hidden size-9 shrink-0 place-items-center rounded-lg border border-border bg-surface text-muted-foreground transition hover:text-foreground md:grid"
            aria-label="Keyboard shortcuts"
            title="Keyboard shortcuts (?)"
          >
            <Keyboard className="size-4" />
          </button>
        </header>
        <main className="mx-auto w-full max-w-[1500px] px-4 py-6 md:px-6 md:py-8">{children}</main>
        <footer className="mx-auto flex w-full max-w-[1500px] flex-col gap-2 px-4 pb-8 pt-2 text-[11px] text-subtle-foreground md:flex-row md:items-center md:justify-between md:px-6">
          <span>EdgeOS · Research evidence, not live-order execution.</span>
          <span>Historical, simulated, demo and broker evidence are labelled separately.</span>
        </footer>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} onShowShortcuts={() => { setPaletteOpen(false); setShortcutsOpen(true); }} />
      <Dialog open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} title="Keyboard shortcuts" description="Move through the workspace without reaching for the mouse.">
        <div className="divide-y divide-border">
          {[
            ["Open command palette", "⌘ / Ctrl K"],
            ["Show shortcuts", "?"],
            ["Toggle theme", "Shift T"],
            ["Collapse sidebar", "["],
            ["Go to Overview", "G then O"],
            ["Go to Strategy Library", "G then S"],
            ["Go to AI Builder", "G then B"],
            ["Go to Research", "G then R"],
            ["Go to Portfolio & Books", "G then P"],
            ["Go to Accounts", "G then A"],
            ["Go to Deployments", "G then D"],
          ].map(([label, keys]) => (
            <div key={label} className="flex items-center justify-between py-2.5 text-xs">
              <span className="text-muted-foreground">{label}</span>
              <kbd className="rounded border border-border bg-muted px-2 py-1 font-mono text-[10px]">{keys}</kbd>
            </div>
          ))}
        </div>
      </Dialog>
    </div>
  );
}

export function PageThemeNote() {
  const pathname = usePathname();
  const { settings } = useSettings();
  const page = pageFromPath(pathname);
  if (!page) return null;
  const value = settings.pageAccents[page];
  if (value === "inherit") return null;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-soft bg-accent-soft px-2 py-0.5 text-[10px] font-medium text-accent">
      <Sparkles className="size-3" /> {PAGE_LABELS[page]} theme
    </span>
  );
}

export { BookOpen, FileSearch };