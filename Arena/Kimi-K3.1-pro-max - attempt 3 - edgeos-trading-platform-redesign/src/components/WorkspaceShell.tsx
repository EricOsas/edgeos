"use client";

import { AnimatePresence, motion } from "motion/react";
import { BookOpen, Bot, ChevronLeft, ChevronRight, FlaskConical, Globe2, LayoutDashboard, Library, Menu, Moon, Search, Settings, Sun, WalletCards, X, RadioTower } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Logo, LogoMark } from "./Logo";
import { useTheme } from "./ThemeProvider";
import { families, primaryStream } from "@/lib/strategies";
import { strategyHref } from "@/lib/format";

const nav = [
  { label: "Workspace", items: [{ href: "/overview", label: "Overview", icon: LayoutDashboard }, { href: "/strategies", label: "Strategy library", icon: Library }, { href: "/research", label: "Research", icon: FlaskConical }, { href: "/builder", label: "AI Builder", icon: Bot }] },
  { label: "Portfolio", items: [{ href: "/portfolio", label: "Books", icon: BookOpen }, { href: "/accounts", label: "Accounts", icon: WalletCards }, { href: "/deployments", label: "Deployments", icon: RadioTower }] },
];
const pages = [{ href: "/overview", label: "Overview" }, { href: "/strategies", label: "Strategy library" }, { href: "/research", label: "Research cases" }, { href: "/builder", label: "AI Builder" }, { href: "/portfolio", label: "Portfolio books" }, { href: "/accounts", label: "Accounts and prop firms" }, { href: "/deployments", label: "Deployment monitoring" }, { href: "/settings", label: "Settings" }];

export function WorkspaceShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { preferences, updatePreferences } = useTheme();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  useEffect(() => { setMobileOpen(false); }, [pathname]);
  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); setSearchOpen((open) => !open); }
      if (event.key === "Escape") { setSearchOpen(false); setMobileOpen(false); }
    };
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, []);
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return pages.slice(0, 6).map((page) => ({ ...page, detail: "Workspace" }));
    const pageResults = pages.filter((page) => page.label.toLowerCase().includes(q)).map((page) => ({ ...page, detail: "Workspace" }));
    const strategyResults = families.filter((family) => `${family.name} ${family.category} ${family.summary}`.toLowerCase().includes(q)).slice(0, 7).map((family) => ({ href: strategyHref(primaryStream(family.slug).id), label: family.name, detail: `${family.category} · ${family.session}` }));
    return [...pageResults, ...strategyResults].slice(0, 9);
  }, [query]);
  const current = pages.find((page) => pathname.startsWith(page.href))?.label ?? (pathname.startsWith("/strategies/") ? "Strategy detail" : "Workspace");

  const navigation = (compact: boolean) => (
    <div className="flex h-full flex-col">
      <div className={`flex h-[58px] items-center border-b border-[var(--line)] ${compact ? "justify-center" : "px-4"}`}><Link href="/overview" aria-label="EdgeOS overview"><Logo compact={compact} /></Link></div>
      <div className="flex-1 overflow-y-auto px-2.5 py-4">
        {nav.map((group) => <div key={group.label} className="mb-5">
          {!compact && <div className="section-label mb-2 px-2.5">{group.label}</div>}
          <div className="space-y-1">{group.items.map((item) => {
            const active = pathname === item.href || (item.href !== "/overview" && pathname.startsWith(`${item.href}/`));
            const Icon = item.icon;
            return <Link key={item.href} href={item.href} title={compact ? item.label : undefined} className={`relative flex h-9 items-center rounded-[8px] text-xs transition-colors ${compact ? "justify-center" : "gap-2.5 px-2.5"} ${active ? "bg-[rgba(var(--accent-rgb),.09)] text-accent" : "text-[var(--text-soft)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"}`}>
              {active && <motion.span layoutId="nav-active" className="absolute left-0 h-4 w-0.5 rounded-full bg-[var(--accent)]" />}<Icon size={16} strokeWidth={1.7} />{!compact && item.label}
            </Link>;
          })}</div>
        </div>)}
      </div>
      <div className="border-t border-[var(--line)] p-2.5">
        <Link href="/settings" className={`flex h-9 items-center rounded-[8px] text-xs text-[var(--text-soft)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)] ${compact ? "justify-center" : "gap-2.5 px-2.5"}`} title="Settings"><Settings size={16} />{!compact && "Settings"}</Link>
        <Link href="/" className={`mt-1 flex h-9 items-center rounded-[8px] text-xs text-[var(--text-soft)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)] ${compact ? "justify-center" : "gap-2.5 px-2.5"}`} title="Public site"><Globe2 size={16} />{!compact && "Public site"}</Link>
        {!compact && <div className="mt-3 rounded-[8px] bg-[var(--surface-soft)] px-3 py-2.5"><div className="flex items-center gap-2 text-[11px] font-medium"><span className="status-dot text-accent" />Research workspace</div><div className="mt-1 text-[9px] text-muted">Evidence snapshot · 21 Dec 2026</div></div>}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-40 hidden border-r border-[var(--line)] bg-[var(--bg-elevated)] transition-[width] duration-200 lg:block" style={{ width: collapsed ? 68 : 232 }}>{navigation(collapsed)}</aside>
      <div className="workspace-content min-h-screen transition-[padding] duration-200" style={{ "--sidebar-current": collapsed ? "68px" : "232px" } as React.CSSProperties}>
        <header className="sticky top-0 z-30 flex h-[58px] items-center gap-3 border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--bg)_82%,transparent)] px-3 backdrop-blur-[18px] sm:px-5 lg:pl-7" style={{ marginLeft: 0 }}>
          <button className="icon-btn lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={17} /></button>
          <div className="lg:hidden"><LogoMark size={24} className="text-accent" /></div>
          <div className="hidden items-center gap-2 text-[11px] sm:flex"><span className="text-muted">EdgeOS</span><span className="text-muted">/</span><span className="text-soft">{current}</span></div>
          <button className="ml-auto flex h-8 w-[190px] items-center gap-2 rounded-[8px] border border-[var(--line)] bg-[var(--surface-soft)] px-2.5 text-left text-[11px] text-muted transition-colors hover:border-[var(--line-strong)] sm:w-[230px]" onClick={() => setSearchOpen(true)}><Search size={13} /><span className="flex-1">Search workspace</span><kbd className="hidden rounded border border-[var(--line)] px-1 py-0.5 font-mono text-[9px] sm:inline">⌘K</kbd></button>
          <button className="icon-btn !h-8 !w-8" aria-label="Toggle color theme" onClick={() => updatePreferences({ theme: preferences.theme === "light" ? "dark" : "light" })}>{preferences.theme === "light" ? <Moon size={14} /> : <Sun size={14} />}</button>
          <button className="icon-btn !h-8 !w-8 hidden lg:grid" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} onClick={() => setCollapsed((value) => !value)}>{collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}</button>
        </header>
        <main className="min-w-0">{children}</main>
      </div>

      <AnimatePresence>{mobileOpen && <>
        <motion.div className="drawer-backdrop lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileOpen(false)} />
        <motion.aside className="fixed inset-y-0 left-0 z-[70] w-[260px] border-r border-[var(--line-strong)] bg-[color-mix(in_srgb,var(--bg-elevated)_86%,transparent)] backdrop-blur-[18px] lg:hidden" initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }} transition={{ type: "spring", damping: 28, stiffness: 320 }}>
          <button className="icon-btn absolute right-3 top-3 z-10" onClick={() => setMobileOpen(false)} aria-label="Close navigation"><X size={15} /></button>{navigation(false)}
        </motion.aside>
      </>}</AnimatePresence>

      <AnimatePresence>{searchOpen && <>
        <motion.div className="drawer-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSearchOpen(false)} />
        <motion.div role="dialog" aria-modal="true" aria-label="Search workspace" className="modal-panel fixed left-1/2 top-[12vh] z-[80] w-[min(620px,calc(100vw-24px))] -translate-x-1/2 overflow-hidden rounded-[14px]" initial={{ opacity: 0, y: -14, scale: .98, x: "-50%" }} animate={{ opacity: 1, y: 0, scale: 1, x: "-50%" }} exit={{ opacity: 0, y: -8, scale: .98, x: "-50%" }}>
          <div className="flex items-center gap-3 border-b border-[var(--line)] px-4"><Search size={17} className="text-muted" /><input autoFocus className="h-14 flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--muted)]" placeholder="Find a strategy or go to a page" value={query} onChange={(event) => setQuery(event.target.value)} /><button className="icon-btn !h-7 !w-7" onClick={() => setSearchOpen(false)}><X size={14} /></button></div>
          <div className="max-h-[420px] overflow-y-auto p-2">{results.length ? results.map((result) => <Link key={`${result.href}-${result.label}`} href={result.href} onClick={() => { setSearchOpen(false); setQuery(""); }} className="flex items-center gap-3 rounded-[9px] px-3 py-3 hover:bg-[var(--surface-hover)]"><LogoMark size={20} className="shrink-0 text-muted" /><div className="min-w-0 flex-1"><div className="text-xs font-medium">{result.label}</div><div className="truncate text-[10px] text-muted">{result.detail}</div></div><ChevronRight size={14} className="text-muted" /></Link>) : <div className="p-8 text-center text-xs text-soft">No matching page or canonical strategy.</div>}</div>
          <div className="border-t border-[var(--line)] px-4 py-2 text-[10px] text-muted">Esc to close · Search uses the same strategy registry as the Library</div>
        </motion.div>
      </>}</AnimatePresence>
    </div>
  );
}
