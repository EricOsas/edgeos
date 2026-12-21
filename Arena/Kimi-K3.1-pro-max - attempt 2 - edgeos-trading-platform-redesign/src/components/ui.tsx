"use client";

import { useEffect, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";
import Link from "next/link";

export function Logo({ compact = false }: { compact?: boolean }) {
  return <Link href="/" className="group inline-flex items-center gap-3" aria-label="EdgeOS home">
    <span className="relative grid h-8 w-8 place-items-center overflow-hidden rounded-[9px] bg-[var(--signal)] text-black">
      <svg width="19" height="19" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3 15.5 8.2 4h3.4l-2.1 4.7H17L11.8 16H8.4l2.1-4.7H3Z" fill="currentColor"/></svg>
    </span>
    {!compact && <span className="text-[19px] font-semibold tracking-[-.045em]">Edge<span className="text-[var(--muted)]">OS</span></span>}
  </Link>;
}

export function Reveal({ children, className = "", delay = 0, y = 34 }: { children: ReactNode; className?: string; delay?: number; y?: number }) {
  const reduce = useReducedMotion();
  return <motion.div className={className} initial={reduce ? false : { opacity: 0, y, clipPath: "inset(0 0 18% 0)" }} whileInView={reduce ? undefined : { opacity: 1, y: 0, clipPath: "inset(0 0 0% 0)" }} viewport={{ once: true, margin: "-70px" }} transition={{ duration: .75, delay, ease: [.22, 1, .36, 1] }}>{children}</motion.div>;
}

export function SectionHeading({ eyebrow, title, copy, action }: { eyebrow: string; title: ReactNode; copy?: string; action?: ReactNode }) {
  return <div className="mb-10 flex flex-col justify-between gap-6 md:mb-14 md:flex-row md:items-end">
    <Reveal className="max-w-3xl">
      <p className="eyebrow mb-4 flex items-center gap-2"><span className="h-1 w-1 rounded-full bg-[var(--signal)]" />{eyebrow}</p>
      <h2 className="display text-[clamp(2.2rem,5vw,4.7rem)]">{title}</h2>
    </Reveal>
    {(copy || action) && <Reveal delay={.1} className="max-w-md md:text-right">
      {copy && <p className="text-sm leading-7 text-[var(--muted)]">{copy}</p>}
      {action && <div className="mt-5">{action}</div>}
    </Reveal>}
  </div>;
}

export function PageIntro({ eyebrow, title, copy, children }: { eyebrow: string; title: ReactNode; copy: string; children?: ReactNode }) {
  return <section className="grid-bg border-b border-white/10 pb-12 pt-36 md:pb-16 md:pt-44">
    <div className="site-container">
      <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="eyebrow mb-5">{eyebrow}</motion.p>
      <div className="grid gap-8 lg:grid-cols-[1.5fr_.75fr] lg:items-end">
        <motion.h1 initial={{ opacity: 0, y: 35 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .8, ease: [.22, 1, .36, 1] }} className="display max-w-5xl text-[clamp(3rem,7.2vw,7rem)]">{title}</motion.h1>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .15, duration: .7 }}>
          <p className="max-w-lg text-sm leading-7 text-[var(--muted)]">{copy}</p>
          {children && <div className="mt-6">{children}</div>}
        </motion.div>
      </div>
    </div>
  </section>;
}

export function SourceLink({ href, children = "View source" }: { href: string; children?: ReactNode }) {
  return <a href={href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[var(--muted)] transition-colors hover:text-[var(--signal)]">{children}<ArrowUpRight size={12} /></a>;
}

export function Metric({ label, value, detail, accent = false }: { label: string; value: string; detail?: string; accent?: boolean }) {
  return <div className="min-w-0"><p className="eyebrow mb-2">{label}</p><p className={`mono truncate text-[clamp(1.15rem,2vw,1.6rem)] tracking-[-.05em] ${accent ? "text-[var(--signal)]" : "text-[var(--paper)]"}`}>{value}</p>{detail && <p className="mt-1 text-[10px] leading-4 text-[var(--dim)]">{detail}</p>}</div>;
}

export function Modal({ open, onClose, title, children, wide = false }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const listener = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    document.addEventListener("keydown", listener);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", listener); document.body.style.overflow = previous; };
  }, [open, onClose]);
  return <AnimatePresence>
    {open && <motion.div className="fixed inset-0 z-[90] flex items-end justify-center p-0 sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.button aria-label="Close dialog" className="absolute inset-0 bg-black/75 backdrop-blur-md" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.div role="dialog" aria-modal="true" aria-label={title} className={`scrollbar-thin relative max-h-[92vh] w-full overflow-y-auto rounded-t-[24px] border border-white/15 bg-[#0e1310] shadow-2xl sm:rounded-[24px] ${wide ? "max-w-6xl" : "max-w-2xl"}`} initial={{ opacity: 0, y: 60, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 40, scale: .98 }} transition={{ type: "spring", damping: 28, stiffness: 320 }}>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#0e1310]/95 px-5 py-4 backdrop-blur-xl sm:px-7">
          <p className="eyebrow text-[var(--paper)]">{title}</p>
          <button onClick={onClose} className="icon-btn" aria-label="Close"><X size={17} /></button>
        </div>
        {children}
      </motion.div>
    </motion.div>}
  </AnimatePresence>;
}

export function MiniBar({ value, max, tone = "signal" }: { value: number | null; max: number; tone?: "signal" | "muted" | "red" }) {
  const width = value === null ? 0 : Math.max(2, Math.min(100, Math.abs(value) / Math.max(Math.abs(max), .0001) * 100));
  return <div className="h-1 w-16 overflow-hidden rounded-full bg-white/8"><motion.div initial={{ width: 0 }} whileInView={{ width: `${width}%` }} viewport={{ once: true }} transition={{ duration: .7 }} className={`h-full rounded-full ${tone === "signal" ? "bg-[var(--signal)]" : tone === "red" ? "bg-[var(--red)]" : "bg-[var(--muted)]"}`} /></div>;
}
