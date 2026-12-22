"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Menu, Moon, Sun, X } from "lucide-react";
import { useSettings } from "@/components/theme-provider";
import { Button } from "@/components/ui";

const LINKS = [
  { href: "/#product", label: "Product" },
  { href: "/#workflow", label: "Workflow" },
  { href: "/strategies", label: "Strategy Library" },
  { href: "/portfolio", label: "Portfolio research" },
];

export function PublicHeader() {
  const { resolvedMode, setMode } = useSettings();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`sticky top-0 z-40 transition-colors ${scrolled ? "border-b border-border bg-background/90 backdrop-blur-md" : "border-b border-transparent"}`}>
      <div className="mx-auto flex h-[72px] max-w-[1200px] items-center gap-8 px-5 md:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="grid size-8 place-items-center rounded-lg bg-accent text-accent-foreground">
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M4 17 9 12l3 3 7-9" /><path d="M15 6h4v4" />
            </svg>
          </span>
          <span className="text-[16px] font-semibold tracking-[-0.02em]">EdgeOS</span>
        </Link>
        <nav className="hidden items-center gap-7 md:flex" aria-label="Public">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="text-[13px] text-muted-foreground transition hover:text-foreground">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={() => setMode(resolvedMode === "dark" ? "light" : "dark")}
            className="grid size-9 place-items-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground"
            aria-label="Toggle theme"
          >
            {resolvedMode === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </button>
          <Link href="/overview" className="hidden md:block">
            <Button variant="primary" size="md">Open workspace <ArrowRight className="size-4" /></Button>
          </Link>
          <button className="grid size-9 place-items-center rounded-lg text-muted-foreground md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu">
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {open ? (
        <nav className="border-t border-border bg-background px-5 py-4 md:hidden" aria-label="Mobile">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="block py-2.5 text-sm text-muted-foreground">
              {link.label}
            </Link>
          ))}
          <Link href="/overview" onClick={() => setOpen(false)} className="mt-2 block py-2.5 text-sm font-medium text-accent">
            Open workspace →
          </Link>
        </nav>
      ) : null}
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="border-t border-border bg-subtle">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-12 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-8">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="grid size-7 place-items-center rounded-md bg-accent text-accent-foreground">
              <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M4 17 9 12l3 3 7-9" /><path d="M15 6h4v4" /></svg>
            </span>
            <span className="text-sm font-semibold">EdgeOS</span>
          </div>
          <p className="mt-3 max-w-xs text-xs leading-5 text-muted-foreground">
            A research and portfolio workspace for systematic traders. Historical evidence, account rules and deployment records stay attached to the strategy they describe.
          </p>
        </div>
        <FooterColumn title="Workspace" links={[["Overview", "/overview"], ["Strategy Library", "/strategies"], ["Research", "/research"], ["Portfolio & Books", "/portfolio"]]} />
        <FooterColumn title="Operations" links={[["Accounts", "/accounts"], ["Deployments", "/deployments"], ["AI Builder", "/builder"], ["Settings", "/settings"]]} />
        <FooterColumn title="Sources" links={[["EdgeOS repository", "https://github.com/EricOsas/edgeos"], ["Portfolio Research", "https://github.com/EricOsas/Portfolio-Research"], ["Methodology", "https://github.com/EricOsas/Portfolio-Research/blob/main/reports/prop-firms/methodology.md"]]} />
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-2 px-5 py-5 text-[11px] text-subtle-foreground md:flex-row md:items-center md:justify-between md:px-8">
          <span>EdgeOS is a research and monitoring environment. It does not place live orders.</span>
          <span>Backtests, simulations, demo accounts and broker activity are different evidence types.</span>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: string[][] }) {
  return (
    <div>
      <h3 className="text-xs font-semibold text-foreground">{title}</h3>
      <ul className="mt-3 space-y-2.5">
        {links.map(([label, href]) => (
          <li key={label}>
            <Link href={href} className="text-xs text-muted-foreground transition hover:text-foreground">{label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
