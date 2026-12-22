"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  BookOpen,
  Boxes,
  FlaskConical,
  LayoutDashboard,
  Library,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  Terminal,
  X,
} from "lucide-react";
import { usePreferences, useThemeToggle } from "@/components/theme/preferences-provider";

export type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;
  group: string;
  hint?: string;
};

export const NAV: NavItem[] = [
  { href: "/workspace", label: "Overview", icon: LayoutDashboard, group: "Workspace", hint: "What happened, what is happening, what needs attention" },
  { href: "/workspace/library", label: "Library", icon: Library, group: "Research", hint: "Every strategy and its platform implementations" },
  { href: "/workspace/builder", label: "Builder", icon: Terminal, group: "Research", hint: "Turn a hypothesis into a research case" },
  { href: "/workspace/research", label: "Research", icon: FlaskConical, group: "Research", hint: "Cases, theses, falsification criteria and conclusions" },
  { href: "/workspace/portfolio", label: "Books", icon: Boxes, group: "Portfolio", hint: "Combine sleeves and compare their behaviour" },
  { href: "/workspace/accounts", label: "Accounts", icon: Activity, group: "Portfolio", hint: "Balances, coverage and account constraints" },
  { href: "/workspace/deployment", label: "Deployment", icon: BookOpen, group: "Portfolio", hint: "Planned deployment against observed activity" },
  { href: "/workspace/settings", label: "Settings", icon: Settings, group: "System", hint: "Appearance, data display and shortcuts" },
];

export function EdgeMark({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="none">
      <path
        d="M3.2 6.4A3.2 3.2 0 0 1 6.4 3.2h6.9L20.8 10.7v6.9a3.2 3.2 0 0 1-3.2 3.2H6.4a3.2 3.2 0 0 1-3.2-3.2Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M13.1 3.4v7.3h7.4" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M7 16.4l2.6-3.4 2.1 1.7 3.2-4.4" stroke="var(--accent)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

type Command = {
  id: string;
  label: string;
  group: string;
  href?: string;
  run?: () => void;
};

export function WorkspaceChrome({
  children,
  strategyLinks,
}: {
  children: React.ReactNode;
  strategyLinks: { slug: string; name: string; platforms: string }[];
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { prefs, setPref } = usePreferences();
  const toggleTheme = useThemeToggle();
  const [drawer, setDrawer] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const collapsed = prefs.sidebar === "collapsed";

  useEffect(() => {
    setDrawer(false);
    setPaletteOpen(false);
    setQuery("");
    setActive(0);
  }, [pathname]);

  const commands = useMemo<Command[]>(() => {
    const navCommands: Command[] = NAV.map((item) => ({
      id: `nav:${item.href}`,
      label: item.label,
      group: "Go to",
      href: item.href,
    }));
    const strategyCommands: Command[] = strategyLinks.map((s) => ({
      id: `strategy:${s.slug}`,
      label: `${s.name}`,
      group: `Strategy · ${s.platforms}`,
      href: `/workspace/library/${s.slug}`,
    }));
    const actions: Command[] = [
      { id: "action:theme", label: "Switch light / dark theme", group: "Action", run: toggleTheme },
      { id: "action:compact", label: `Density: ${prefs.density === "compact" ? "comfortable" : "compact"}`, group: "Action", run: () => setPref("density", prefs.density === "compact" ? "comfortable" : "compact") },
      { id: "action:numbers", label: `Numbers: ${prefs.numbers === "compact" ? "full" : "compact"}`, group: "Action", run: () => setPref("numbers", prefs.numbers === "compact" ? "full" : "compact") },
      { id: "action:site", label: "Open the public site", group: "Action", href: "/" },
    ];
    return [...navCommands, ...actions, ...strategyCommands];
  }, [strategyLinks, prefs.density, prefs.numbers, setPref, toggleTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands.slice(0, 12);
    return commands
      .filter((c) => c.label.toLowerCase().includes(q) || c.group.toLowerCase().includes(q))
      .slice(0, 14);
  }, [commands, query]);

  useEffect(() => {
    if (!paletteOpen) return;
    const t = setTimeout(() => inputRef.current?.focus(), 10);
    return () => clearTimeout(t);
  }, [paletteOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
        return;
      }
      if (typing) return;
      if (e.key === "?" && prefs.shortcuts) {
        e.preventDefault();
        setPaletteOpen(true);
        setQuery("");
      }
      if (e.key.toLowerCase() === "t" && prefs.shortcuts && !e.metaKey && !e.ctrlKey) {
        toggleTheme();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [prefs.shortcuts, toggleTheme]);

  const runCommand = (cmd: Command | undefined) => {
    if (!cmd) return;
    setPaletteOpen(false);
    if (cmd.run) cmd.run();
    else if (cmd.href) router.push(cmd.href);
  };

  const rail = (
    <nav className="flex h-full flex-col" aria-label="Workspace">
      <div className={`flex h-14 shrink-0 items-center gap-2.5 border-b border-line px-4 ${collapsed ? "justify-center px-0" : ""}`}>
        <Link href="/" className="flex items-center gap-2.5 text-ink" aria-label="EdgeOS home">
          <EdgeMark />
          {!collapsed && <span className="text-[15px] font-semibold tracking-tight">EdgeOS</span>}
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin px-2.5 py-3">
        {["Workspace", "Research", "Portfolio", "System"].map((group) => {
          const items = NAV.filter((n) => n.group === group);
          if (items.length === 0) return null;
          return (
            <div key={group} className="mb-4">
              {!collapsed && <div className="label px-2.5 pb-1.5">{group}</div>}
              <ul className="space-y-0.5">
                {items.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    item.href === "/workspace"
                      ? pathname === "/workspace"
                      : pathname.startsWith(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        title={collapsed ? item.label : undefined}
                        aria-current={isActive ? "page" : undefined}
                        className={`group flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors ${
                          isActive
                            ? "bg-accent-soft text-accent"
                            : "text-muted hover:bg-surface-2 hover:text-ink"
                        } ${collapsed ? "justify-center px-0" : ""}`}
                      >
                        <Icon size={16} strokeWidth={1.8} />
                        {!collapsed && <span className="truncate">{item.label}</span>}
                        {!collapsed && isActive ? (
                          <span className="ml-auto h-1.5 w-1.5 rounded-full bg-accent" />
                        ) : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>

      <div className="border-t border-line px-3 py-3">
        {!collapsed ? (
          <>
            <div className="flex items-center gap-2 text-[11px] text-faint">
              <span className="h-1.5 w-1.5 rounded-full bg-pos" />
              Exports loaded locally
            </div>
            <div className="mt-1 font-mono text-[10.5px] text-faint">No live broker connection</div>
          </>
        ) : (
          <div className="mx-auto h-1.5 w-1.5 rounded-full bg-pos" title="Exports loaded locally" />
        )}
      </div>
    </nav>
  );

  return (
    <div className="min-h-dvh bg-canvas">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-accent focus:px-3 focus:py-2 focus:text-sm focus:text-accent-ink"
      >
        Skip to content
      </a>

      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden border-r border-line bg-surface transition-[width] duration-200 lg:block ${
          collapsed ? "w-[64px]" : "w-[236px]"
        }`}
      >
        {rail}
      </aside>

      {drawer ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDrawer(false)} />
          <div className="absolute inset-y-0 left-0 w-[264px] bg-surface shadow-[var(--shadow-lg)]">{rail}</div>
          <button
            type="button"
            className="absolute left-[272px] top-4 rounded-md bg-surface p-2 text-ink shadow-[var(--shadow-md)]"
            onClick={() => setDrawer(false)}
            aria-label="Close navigation"
          >
            <X size={16} />
          </button>
        </div>
      ) : null}

      <div className={`transition-[padding] duration-200 ${collapsed ? "lg:pl-[64px]" : "lg:pl-[236px]"}`}>
        <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-line bg-[color-mix(in_srgb,var(--canvas)_88%,transparent)] px-3 backdrop-blur-md sm:px-5">
          <button
            type="button"
            className="btn btn-ghost btn-sm lg:hidden"
            onClick={() => setDrawer(true)}
            aria-label="Open navigation"
          >
            <Menu size={16} />
          </button>

          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="group flex h-9 flex-1 items-center gap-2 rounded-md border border-line bg-surface px-3 text-left text-sm text-faint transition-colors hover:border-line-strong sm:max-w-sm"
          >
            <Search size={15} />
            <span className="truncate">Search strategies and pages</span>
            <span className="ml-auto hidden items-center gap-1 sm:flex">
              <kbd className="kbd">⌘</kbd>
              <kbd className="kbd">K</kbd>
            </span>
          </button>

          <div className="ml-auto flex items-center gap-1.5">
            <button
              type="button"
              className="btn btn-ghost btn-sm h-9 w-9 px-0"
              onClick={toggleTheme}
              aria-label={prefs.theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
              title="Switch theme (T)"
            >
              {prefs.theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm h-9 w-9 px-0"
              onClick={() => setPref("sidebar", collapsed ? "expanded" : "collapsed")}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              title="Collapse sidebar"
            >
              <Menu size={16} />
            </button>
            <Link href="/workspace/settings" className="btn btn-sm h-9" aria-label="Settings">
              <Settings size={15} />
              <span className="hidden sm:inline">Settings</span>
            </Link>
          </div>
        </header>

        <main id="main" className="px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>

      {paletteOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 px-4 pt-[12vh] backdrop-blur-[2px]"
          onClick={() => setPaletteOpen(false)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-xl border border-line bg-raised shadow-[var(--shadow-lg)]"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
          >
            <div className="flex items-center gap-2 border-b border-line px-3.5">
              <Search size={15} className="text-faint" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setActive((i) => Math.min(i + 1, filtered.length - 1));
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setActive((i) => Math.max(i - 1, 0));
                  } else if (e.key === "Enter") {
                    e.preventDefault();
                    runCommand(filtered[active]);
                  } else if (e.key === "Escape") {
                    setPaletteOpen(false);
                  }
                }}
                placeholder="Jump to a page or strategy…"
                className="h-12 flex-1 bg-transparent text-sm outline-none placeholder:text-faint"
                aria-label="Command palette search"
              />
              <kbd className="kbd">esc</kbd>
            </div>
            <ul className="max-h-[52vh] overflow-y-auto scrollbar-thin py-1.5">
              {filtered.length === 0 ? (
                <li className="px-4 py-6 text-center text-sm text-faint">
                  Nothing matches “{query}”.
                </li>
              ) : (
                filtered.map((cmd, i) => (
                  <li key={cmd.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setActive(i)}
                      onClick={() => runCommand(cmd)}
                      className={`flex w-full items-center gap-3 px-3.5 py-2 text-left text-sm ${
                        i === active ? "bg-accent-soft text-accent" : "text-ink"
                      }`}
                    >
                      <span className="truncate">{cmd.label}</span>
                      <span className="ml-auto shrink-0 font-mono text-[10.5px] uppercase tracking-wider text-faint">
                        {cmd.group}
                      </span>
                    </button>
                  </li>
                ))
              )}
            </ul>
            <div className="flex items-center gap-3 border-t border-line px-3.5 py-2 text-[11px] text-faint">
              <span>↑↓ navigate</span>
              <span>↵ open</span>
              <span>T theme</span>
              <span className="ml-auto">{prefs.shortcuts ? "shortcuts on" : "shortcuts off"}</span>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
