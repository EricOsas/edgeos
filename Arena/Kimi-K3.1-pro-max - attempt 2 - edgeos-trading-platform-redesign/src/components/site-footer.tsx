import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "./ui";

export function SiteFooter() {
  return <footer className="border-t border-white/10 bg-[#070a08]">
    <div className="site-container py-12 md:py-16">
      <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div><Logo /><p className="mt-5 max-w-xs text-xs leading-6 text-[var(--muted)]">Systematic strategy research, portfolio construction and operating evidence for NT8 and MT5.</p><p className="mono mt-6 text-[9px] uppercase leading-5 tracking-[.08em] text-[var(--dim)]">Historical scenarios, not promises.<br />Not investment advice.</p></div>
        <div><p className="eyebrow mb-4">Platform</p>{[["Overview", "/overview"], ["Strategy library", "/strategies"], ["AI builder", "/builder"], ["Research", "/research"]].map(([label, href]) => <Link key={href} href={href} className="mb-3 block text-xs text-[var(--muted)] transition-colors hover:text-[var(--paper)]">{label}</Link>)}</div>
        <div><p className="eyebrow mb-4">Portfolio</p>{[["Books", "/books"], ["Accounts", "/accounts"], ["Prop firms", "/prop-firms"]].map(([label, href]) => <Link key={href} href={href} className="mb-3 block text-xs text-[var(--muted)] transition-colors hover:text-[var(--paper)]">{label}</Link>)}</div>
        <div><p className="eyebrow mb-4">Evidence</p><a href="https://github.com/EricOsas/edgeos" target="_blank" rel="noreferrer" className="mb-3 flex items-center gap-1 text-xs text-[var(--muted)] hover:text-[var(--signal)]">EdgeOS repository<ArrowUpRight size={11} /></a><a href="https://github.com/EricOsas/Portfolio-Research" target="_blank" rel="noreferrer" className="mb-3 flex items-center gap-1 text-xs text-[var(--muted)] hover:text-[var(--signal)]">Portfolio Research<ArrowUpRight size={11} /></a><a href="https://github.com/EricOsas/Portfolio-Research/blob/main/research-standard/README.md" target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-[var(--muted)] hover:text-[var(--signal)]">Validation standard<ArrowUpRight size={11} /></a></div>
      </div>
      <div className="mt-12 flex flex-col justify-between gap-3 border-t border-white/10 pt-6 text-[9px] uppercase tracking-[.1em] text-[var(--dim)] mono md:flex-row"><p>EdgeOS / Research workspace</p><p>Data snapshot through Dec 2026 · Sources linked per view</p></div>
    </div>
  </footer>;
}
