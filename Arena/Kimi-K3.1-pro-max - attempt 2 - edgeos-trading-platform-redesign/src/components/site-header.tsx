"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { Logo } from "./ui";

const nav = [
  { href: "/overview", label: "Overview" },
  { href: "/strategies", label: "Strategies" },
  { href: "/builder", label: "AI Builder" },
  { href: "/research", label: "Research" },
];
const portfolio = [
  { href: "/books", label: "Portfolio books", detail: "Compose, size and save sleeves" },
  { href: "/accounts", label: "Accounts", detail: "Published snapshots and plans" },
  { href: "/prop-firms", label: "Prop firms", detail: "Rules, books and simulations" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [portfolioOpen, setPortfolioOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => { const listener = () => setScrolled(window.scrollY > 20); listener(); window.addEventListener("scroll", listener, { passive: true }); return () => window.removeEventListener("scroll", listener); }, []);
  useEffect(() => { setMobileOpen(false); setPortfolioOpen(false); }, [pathname]);
  const portfolioActive = portfolio.some((item) => pathname.startsWith(item.href));

  return <>
    <header className={`fixed inset-x-0 top-0 z-[70] transition-all duration-300 ${scrolled ? "border-b border-white/10 bg-[#080b0a]/88 backdrop-blur-xl" : "bg-transparent"}`}>
      <div className="site-container flex h-[76px] items-center justify-between gap-6">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {nav.map((item) => <Link key={item.href} href={item.href} className={`relative rounded-full px-3.5 py-2 text-[11px] transition-colors ${pathname.startsWith(item.href) ? "text-[var(--paper)]" : "text-[var(--muted)] hover:text-[var(--paper)]"}`}>
            {item.label}{pathname.startsWith(item.href) && <motion.span layoutId="nav-dot" className="absolute bottom-0 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[var(--signal)]" />}
          </Link>)}
          <div className="relative" onMouseLeave={() => setPortfolioOpen(false)}>
            <button onClick={() => setPortfolioOpen((value) => !value)} onMouseEnter={() => setPortfolioOpen(true)} className={`flex items-center gap-1 rounded-full px-3.5 py-2 text-[11px] ${portfolioActive ? "text-[var(--paper)]" : "text-[var(--muted)] hover:text-[var(--paper)]"}`} aria-expanded={portfolioOpen}>Portfolio<ChevronDown size={12} className={`transition-transform ${portfolioOpen ? "rotate-180" : ""}`} /></button>
            <AnimatePresence>{portfolioOpen && <motion.div initial={{ opacity: 0, y: 8, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6, scale: .98 }} className="absolute right-0 top-full w-72 rounded-2xl border border-white/12 bg-[#101512]/95 p-2 shadow-2xl backdrop-blur-xl">
              {portfolio.map((item) => <Link key={item.href} href={item.href} className="group flex items-center justify-between rounded-xl px-4 py-3 transition-colors hover:bg-white/5"><span><span className="block text-xs">{item.label}</span><span className="mt-1 block text-[10px] text-[var(--muted)]">{item.detail}</span></span><ArrowUpRight size={13} className="text-[var(--dim)] group-hover:text-[var(--signal)]" /></Link>)}
            </motion.div>}</AnimatePresence>
          </div>
        </nav>
        <div className="flex items-center gap-3">
          <div className="mr-2 hidden items-center gap-2 xl:flex"><span className="h-1.5 w-1.5 rounded-full bg-[var(--signal)] pulse-soft" /><span className="mono text-[9px] uppercase tracking-[.1em] text-[var(--muted)]">Research registry · 30 streams</span></div>
          <Link href="/books" className="btn btn-primary hidden !min-h-[38px] !px-4 sm:inline-flex">Build a book<ArrowUpRight size={13} /></Link>
          <button className="icon-btn lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={18} /></button>
        </div>
      </div>
    </header>
    <AnimatePresence>{mobileOpen && <motion.div className="fixed inset-0 z-[80] bg-[#080b0a]/98 p-5 backdrop-blur-xl lg:hidden" initial={{ opacity: 0, clipPath: "circle(0% at 92% 5%)" }} animate={{ opacity: 1, clipPath: "circle(145% at 92% 5%)" }} exit={{ opacity: 0, clipPath: "circle(0% at 92% 5%)" }} transition={{ duration: .45, ease: [.22, 1, .36, 1] }}>
      <div className="flex items-center justify-between"><Logo /><button className="icon-btn" onClick={() => setMobileOpen(false)} aria-label="Close navigation"><X size={18} /></button></div>
      <nav className="mt-16 flex flex-col" aria-label="Mobile navigation">
        {[...nav, ...portfolio].map((item, index) => <motion.div key={item.href} initial={{ opacity: 0, x: 25 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .1 + index * .045 }}><Link href={item.href} className="flex items-center justify-between border-b border-white/10 py-5 text-3xl font-medium tracking-[-.04em]">{item.label}<ArrowUpRight size={20} className="text-[var(--signal)]" /></Link></motion.div>)}
      </nav>
      <p className="mono absolute bottom-8 left-5 text-[9px] uppercase tracking-[.12em] text-[var(--dim)]">Historical research · Not investment advice</p>
    </motion.div>}</AnimatePresence>
  </>;
}
