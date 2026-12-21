"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Bot, Braces, Check, ChevronRight, CircleGauge, Database, FlaskConical, Layers3, MonitorCheck, MoveRight, ShieldCheck, Sparkles } from "lucide-react";
import { formatCompactMoney, formatPercent, getStrategy, propFirms, researchBooks, strategies, strategySource } from "@/lib/edgeos-data";
import { MiniBar, Reveal, SectionHeading, SourceLink } from "./ui";

const the5ers = propFirms[0];
const heroSleeves = the5ers.sleeveIds.map((id) => getStrategy(id)!).filter(Boolean);

function HeroVisual({ progress }: { progress: MotionValue<number> }) {
  const reduce = useReducedMotion();
  const y = useTransform(progress, [0, 1], [0, 150]);
  const scale = useTransform(progress, [0, 1], [1, .78]);
  const rotate = useTransform(progress, [0, 1], [-2, 5]);
  const clip = useTransform(progress, [0, .85], ["inset(0% 0% 0% 0% round 24px)", "inset(8% 4% 8% 4% round 42px)"]);
  return <motion.div style={reduce ? undefined : { y, scale, rotate, clipPath: clip }} className="relative mx-auto aspect-[.72] w-full max-w-[590px] sm:aspect-[.94]">
    <div className="absolute inset-[-12%] rounded-full bg-[radial-gradient(circle,rgba(200,255,71,.09),transparent_66%)]" />
    <motion.div animate={reduce ? undefined : { rotate: 360 }} transition={{ duration: 80, repeat: Infinity, ease: "linear" }} className="absolute inset-[4%] rounded-full border border-dashed border-white/10" />
    <motion.div animate={reduce ? undefined : { rotate: -360 }} transition={{ duration: 55, repeat: Infinity, ease: "linear" }} className="absolute inset-[15%] rounded-full border border-white/[.07]"><span className="absolute left-1/2 top-[-3px] h-1.5 w-1.5 rounded-full bg-[var(--signal)] shadow-[0_0_20px_var(--signal)]" /></motion.div>
    <div className="panel absolute inset-[8%] overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,.5)] backdrop-blur-xl">
      <div className="dot-grid absolute inset-0 opacity-30" />
      <div className="scan-line absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--signal)]/40 to-transparent" />
      <div className="relative flex h-full flex-col p-5 sm:p-7">
        <div className="flex items-center justify-between"><span className="eyebrow">Operating book / 07</span><span className="tag tag-signal"><span className="h-1 w-1 rounded-full bg-current" />Live · Phase 1</span></div>
        <div className="mt-6 flex items-start justify-between gap-3"><div><p className="mono text-[10px] uppercase tracking-wider text-[var(--muted)]">The5ers</p><h3 className="mt-1 text-2xl font-medium tracking-[-.045em]">$20k Bootcamp</h3></div><div className="text-right"><p className="mono text-3xl tracking-[-.08em] text-[var(--signal)]">0.15<span className="text-base">%</span></p><p className="eyebrow !text-[8px]">Risk / sleeve</p></div></div>
        <div className="mt-6 flex-1 space-y-1.5">
          {heroSleeves.slice(0, 5).map((sleeve, index) => <motion.div key={sleeve.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .65 + index * .08 }} className="group flex items-center gap-3 rounded-lg border border-white/[.07] bg-black/15 px-3 py-2.5">
            <span className="mono w-4 text-[8px] text-[var(--dim)]">0{index + 1}</span><span className="min-w-0 flex-1 truncate text-[10px] sm:text-[11px]">{sleeve.name}</span><span className="mono hidden text-[8px] text-[var(--muted)] sm:block">{sleeve.instrument}</span><span className="h-1.5 w-1.5 rounded-full bg-[var(--signal)]/70" />
          </motion.div>)}
          <div className="flex items-center gap-3 px-3 py-1 text-[9px] text-[var(--muted)]"><span className="mono w-4 text-[8px] text-[var(--dim)]">+2</span>Tokyo Coil · Open Drive</div>
        </div>
        <div className="mt-5 grid grid-cols-3 gap-3 border-t border-white/10 pt-5">
          {the5ers.headline.slice(0, 3).map((metric) => <div key={metric.label}><p className="mono text-lg tracking-[-.06em]">{metric.value}</p><p className="mt-1 text-[8px] uppercase leading-3 tracking-[.08em] text-[var(--dim)]">{metric.label}</p></div>)}
        </div>
        <p className="mono mt-4 text-[7px] uppercase tracking-[.08em] text-[var(--dim)]">5,000-path model · Not live performance</p>
      </div>
    </div>
    <motion.div animate={reduce ? undefined : { y: [0, -8, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }} className="panel absolute -left-2 top-[12%] hidden items-center gap-2 rounded-xl px-3 py-2 sm:flex"><Database size={12} className="text-[var(--signal)]" /><span className="mono text-[8px] uppercase tracking-wider text-[var(--muted)]">30 export streams</span></motion.div>
    <motion.div animate={reduce ? undefined : { y: [0, 9, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1 }} className="panel absolute -right-3 bottom-[15%] hidden rounded-xl px-4 py-3 sm:block"><p className="eyebrow !text-[7px]">Real lot floors</p><p className="mono mt-1 text-[10px]">0.01 lot → $9.90 X9 risk</p></motion.div>
  </motion.div>;
}

const workflowItems = [
  { label: "Hypothesis", sub: "Human or AI-assisted", icon: Sparkles, x: -360, y: -190, r: -8 },
  { label: "30 sleeves", sub: "NT8 + MT5 exports", icon: Braces, x: 360, y: -170, r: 7 },
  { label: "60 / 40", sub: "Chronological split", icon: FlaskConical, x: -380, y: 190, r: 6 },
  { label: "5,000 paths", sub: "Firm-specific scenarios", icon: CircleGauge, x: 380, y: 180, r: -7 },
];

function ConvergingChip({ item, index, progress }: { item: typeof workflowItems[number]; index: number; progress: MotionValue<number> }) {
  const reduce = useReducedMotion();
  const x = useTransform(progress, [0, .58, .82], [item.x, item.x * .28, 0]);
  const y = useTransform(progress, [0, .58, .82], [item.y, item.y * .28, (index - 1.5) * 15]);
  const rotate = useTransform(progress, [0, .8], [item.r, 0]);
  const opacity = useTransform(progress, [0, .7, .9], [1, .9, 0]);
  const scale = useTransform(progress, [0, .8], [1, .6]);
  const Icon = item.icon;
  return <motion.div style={reduce ? undefined : { x, y, rotate, opacity, scale }} className="absolute left-1/2 top-1/2 z-20 w-[180px] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-white/15 bg-[#151b17] p-4 shadow-2xl">
    <Icon size={17} className="mb-4 text-[var(--signal)]" /><p className="text-sm font-medium">{item.label}</p><p className="mono mt-1 text-[8px] uppercase tracking-wider text-[var(--muted)]">{item.sub}</p>
  </motion.div>;
}

function WorkflowScene() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const bookScale = useTransform(scrollYProgress, [0, .55, .9], [.65, .75, 1]);
  const bookOpacity = useTransform(scrollYProgress, [0, .4, .75], [.15, .25, 1]);
  const bookRotate = useTransform(scrollYProgress, [0, .9], [-12, 0]);
  const textY = useTransform(scrollYProgress, [0, 1], [40, -40]);
  if (reduce) return <section className="border-y border-white/10 bg-[#0b0f0c] py-24"><div className="site-container grid items-center gap-12 lg:grid-cols-2"><div><p className="eyebrow mb-5">One continuous system</p><h2 className="display text-[clamp(2.8rem,5vw,5.4rem)]">Fragments in.<br /><span className="text-[var(--signal)]">A book out.</span></h2><p className="mt-6 max-w-sm text-sm leading-7 text-[var(--muted)]">Keep the hypothesis, data, risk unit, account rules and operating evidence attached as a strategy becomes a sleeve—and sleeves become a book.</p><Link href="/overview" className="btn btn-secondary mt-7">See the operating picture<ArrowRight size={14} /></Link></div><div className="grid gap-3 sm:grid-cols-2">{workflowItems.map((item) => { const Icon = item.icon; return <div key={item.label} className="panel-flat p-5"><Icon size={17} className="mb-5 text-[var(--signal)]" /><p className="text-sm font-medium">{item.label}</p><p className="mono mt-2 text-[8px] uppercase tracking-wider text-[var(--muted)]">{item.sub}</p></div>; })}</div></div></section>;
  return <section ref={ref} className="relative h-[175vh] border-y border-white/10 bg-[#0b0f0c]">
    <div className="sticky top-0 flex h-screen items-center overflow-hidden">
      <div className="grid-bg absolute inset-0 opacity-45" />
      <motion.div style={reduce ? undefined : { y: textY }} className="site-container relative z-10 grid items-center gap-12 lg:grid-cols-[.65fr_1.35fr]">
        <div><p className="eyebrow mb-5">One continuous system</p><h2 className="display text-[clamp(2.8rem,5vw,5.4rem)]">Fragments in.<br /><span className="text-[var(--signal)]">A book out.</span></h2><p className="mt-6 max-w-sm text-sm leading-7 text-[var(--muted)]">Keep the hypothesis, data, risk unit, account rules and operating evidence attached as a strategy becomes a sleeve—and sleeves become a book.</p><Link href="/overview" className="btn btn-secondary mt-7">See the operating picture<ArrowRight size={14} /></Link></div>
        <div className="relative hidden h-[590px] md:block">
          {workflowItems.map((item, index) => <ConvergingChip key={item.label} item={item} index={index} progress={scrollYProgress} />)}
          <motion.div style={reduce ? undefined : { scale: bookScale, opacity: bookOpacity, rotate: bookRotate }} className="panel absolute left-1/2 top-1/2 z-10 flex h-[330px] w-[300px] -translate-x-1/2 -translate-y-1/2 flex-col justify-between overflow-hidden p-7 shadow-[0_40px_120px_rgba(0,0,0,.6)]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(200,255,71,.13),transparent_45%)]" />
            <div className="relative flex items-center justify-between"><Layers3 size={24} className="text-[var(--signal)]" /><span className="eyebrow">EdgeOS / Book</span></div>
            <div className="relative"><p className="display text-6xl">One<br />system.</p><div className="mt-6 space-y-2">{["Versioned specification", "Normalized risk units", "Account-aware sizing", "Deployment manifest"].map((line) => <p key={line} className="flex items-center gap-2 text-[10px] text-[var(--muted)]"><Check size={11} className="text-[var(--signal)]" />{line}</p>)}</div></div>
            <p className="mono relative text-[8px] uppercase tracking-wider text-[var(--dim)]">No orphaned metrics. No hidden basis.</p>
          </motion.div>
        </div>
      </motion.div>
    </div>
  </section>;
}

const features = [
  { icon: Braces, title: "A library with a memory", copy: "Thirty registered NT8 and MT5 streams with raw and normalized bases, date coverage, trade counts, risk-unit behavior and implementation caveats.", href: "/strategies", link: "Open strategy library", meta: "30 / 30 parsed" },
  { icon: Bot, title: "From language to a testable spec", copy: "Compile a hypothesis into entries, exits, sessions, costs, risk and data splits. Save drafts and export a reproducible MODEL-style manifest.", href: "/builder", link: "Open AI builder", meta: "No invented backtests" },
  { icon: Layers3, title: "Books that respect account physics", copy: "Compose sleeves, rank metric fit, enforce X9 and Noise Band exclusions, then size with actual 0.01-lot and whole-micro floors.", href: "/books", link: "Compose a book", meta: "Request ≠ actual risk" },
  { icon: FlaskConical, title: "Research that shows its seams", copy: "Inspect the NQ dataset audit, Last-only execution limits, chronological splits, source reports and the live-evidence hierarchy.", href: "/research", link: "Inspect methodology", meta: "2.05M NQ Last bars" },
  { icon: MonitorCheck, title: "One operating picture", copy: "See dated deployments, parity notes, account status and saved manual-import plans without confusing a stale publisher snapshot for a live feed.", href: "/overview", link: "Open overview", meta: "Evidence before status" },
  { icon: ShieldCheck, title: "Prop rules are part of the book", copy: "Compare The5ers, Moneta, FTM and Tradeify with their actual targets, loss limits, payout gates, modeled outcomes and unresolved assumptions.", href: "/prop-firms", link: "Explore prop accounts", meta: "5,000 paths / scenario" },
];

export default function LandingExperience() {
  const heroRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroTextY = useTransform(scrollYProgress, [0, 1], [0, -100]);
  const heroTextOpacity = useTransform(scrollYProgress, [0, .75], [1, 0]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.35]);
  const [platform, setPlatform] = useState<"NT8" | "MT5">("NT8");
  const visibleStrategies = strategies.filter((s) => s.platform === platform).sort((a, b) => (b.dailySharpe ?? -10) - (a.dailySharpe ?? -10)).slice(0, 6);
  const leadBooks = [researchBooks.find((book) => book.id === "nt8-live-1")!, researchBooks.find((book) => book.id === "mt5-live-1")!];

  return <>
    <section ref={heroRef} className="relative flex min-h-[100svh] items-center overflow-hidden pb-20 pt-28">
      <motion.div style={reduce ? undefined : { scale: bgScale }} className="grid-bg absolute inset-[-10%] opacity-60" />
      <div className="absolute left-[-15%] top-[-10%] h-[70vw] w-[70vw] rounded-full bg-[radial-gradient(circle,rgba(73,108,62,.16),transparent_64%)]" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[var(--ink)] to-transparent" />
      <div className="site-container relative z-10 grid items-center gap-8 lg:grid-cols-[1.08fr_.92fr]">
        <motion.div style={reduce ? undefined : { y: heroTextY, opacity: heroTextOpacity }} className="relative z-10 pt-6 lg:pt-0">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .15 }} className="mb-7 flex items-center gap-3"><span className="tag tag-signal">Systematic trading OS</span><span className="mono hidden text-[9px] uppercase tracking-[.12em] text-[var(--dim)] sm:block">Research → Book → Operations</span></motion.div>
          <h1 className="display text-[clamp(3.5rem,8.1vw,8.4rem)]">
            {["Trade the", "research.", "Not the noise."].map((line, index) => <span key={line} className="block overflow-hidden pb-1"><motion.span initial={{ y: "110%", rotate: 2 }} animate={{ y: 0, rotate: 0 }} transition={{ duration: .95, delay: .12 + index * .11, ease: [.22, 1, .36, 1] }} className={`block ${index === 2 ? "text-[var(--signal)]" : ""}`}>{line}</motion.span></span>)}
          </h1>
          <motion.p initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .65, duration: .7 }} className="mt-7 max-w-xl text-[15px] leading-7 text-[var(--muted)]">Develop strategies with or without AI. Normalize the evidence. Fit sleeves to accounts. Deploy with a manifest. Monitor what actually happened—all without losing the thread.</motion.p>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .8 }} className="mt-8 flex flex-wrap gap-3"><Link href="/overview" className="btn btn-primary !min-h-[50px] !px-6">Open your overview<ArrowUpRight size={15} /></Link><Link href="/strategies" className="btn btn-secondary !min-h-[50px] !px-6">Explore 30 strategies<ArrowRight size={15} /></Link></motion.div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.05 }} className="mt-10 grid max-w-xl grid-cols-3 gap-5 border-t border-white/10 pt-6">
            {[ ["30", "Registered exports"], ["60 / 40", "Train / validation"], ["5,000", "Paths per scenario"] ].map(([value, label]) => <div key={label}><p className="mono text-xl tracking-[-.06em] sm:text-2xl">{value}</p><p className="mt-1 text-[9px] uppercase tracking-[.1em] text-[var(--dim)]">{label}</p></div>)}
          </motion.div>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: .88, x: 60 }} animate={{ opacity: 1, scale: 1, x: 0 }} transition={{ delay: .35, duration: 1.1, ease: [.22, 1, .36, 1] }}><HeroVisual progress={scrollYProgress} /></motion.div>
      </div>
      <motion.a href="#platform" aria-label="Scroll to platform" className="absolute bottom-6 left-1/2 z-20 hidden -translate-x-1/2 items-center gap-2 text-[var(--dim)] md:flex" animate={reduce ? undefined : { y: [0, 7, 0] }} transition={{ repeat: Infinity, duration: 2 }}><span className="mono text-[8px] uppercase tracking-[.14em]">Scroll to assemble</span><ArrowDown size={13} /></motion.a>
    </section>

    <div className="overflow-hidden border-y border-white/10 py-4"><motion.div animate={reduce ? undefined : { x: ["0%", "-50%"] }} transition={{ duration: 32, repeat: Infinity, ease: "linear" }} className="mono flex w-max gap-12 whitespace-nowrap text-[9px] uppercase tracking-[.14em] text-[var(--muted)]">{[...Array(2)].flatMap((_, group) => ["NinjaTrader 8", "MetaTrader 5", "NQ + GC futures", "XAUUSD + USTEC + DE40", "JPY crosses", "Normalized R units", "Whole-lot sizing", "Live evidence"].map((item) => <span key={`${group}-${item}`} className="flex items-center gap-12"><span>{item}</span><span className="text-[var(--signal)]">✳</span></span>))}</motion.div></div>

    <section id="platform" className="site-container py-24 md:py-36">
      <SectionHeading eyebrow="The operating system" title={<>Everything between<br />idea and execution.</>} copy="Not another dashboard of disconnected numbers. EdgeOS keeps research, portfolio construction and operating evidence in one inspectable workflow." />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {features.map((feature, index) => { const Icon = feature.icon; return <Reveal key={feature.href} delay={(index % 3) * .08}><Link href={feature.href} className="panel group flex min-h-[310px] flex-col p-6 transition-colors duration-300 hover:border-[var(--signal)]/30 sm:p-7">
          <div className="flex items-start justify-between"><span className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-white/[.025] text-[var(--signal)] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110"><Icon size={20} /></span><span className="mono text-[8px] uppercase tracking-wider text-[var(--dim)]">0{index + 1}</span></div>
          <h3 className="mt-8 text-xl font-medium tracking-[-.035em]">{feature.title}</h3><p className="mt-3 text-xs leading-6 text-[var(--muted)]">{feature.copy}</p>
          <div className="mt-auto flex items-end justify-between gap-4 pt-7"><div><p className="mono text-[8px] uppercase tracking-wider text-[var(--signal)]">{feature.meta}</p><p className="mt-2 flex items-center gap-2 text-[11px]">{feature.link}<ArrowUpRight size={12} className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" /></p></div></div>
        </Link></Reveal>; })}
      </div>
    </section>

    <WorkflowScene />

    <section className="site-container py-24 md:py-36">
      <SectionHeading eyebrow="Strategy library" title={<>Know the sleeve.<br />Then know its place.</>} copy="Normalized metrics make exports comparable. Caveats keep them honest. Switch platforms to inspect the current leaders by normalized daily Sharpe." action={<Link href="/strategies" className="btn btn-secondary">Full library<ArrowUpRight size={13} /></Link>} />
      <Reveal className="panel overflow-hidden">
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 p-5 sm:flex-row sm:items-center sm:px-7"><div className="tab-list self-start"><button onClick={() => setPlatform("NT8")} className={`tab ${platform === "NT8" ? "tab-active" : ""}`}>NT8 · 10</button><button onClick={() => setPlatform("MT5")} className={`tab ${platform === "MT5" ? "tab-active" : ""}`}>MT5 · 20</button></div><SourceLink href={strategySource(platform)}>Normalized strategy_metrics.csv</SourceLink></div>
        <div className="overflow-x-auto"><table className="data-table min-w-[780px]"><thead><tr><th>Strategy</th><th>Instrument</th><th>Expectancy</th><th>Daily PF</th><th>Daily Sharpe</th><th>Positive months</th><th>Net PnL</th></tr></thead><tbody>
          {visibleStrategies.map((strategy, index) => <motion.tr key={strategy.id} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * .045 }}><td><Link href={`/strategies?strategy=${encodeURIComponent(strategy.id)}`} className="group flex items-center gap-3"><span className="mono text-[9px] text-[var(--dim)]">0{index + 1}</span><span className="font-medium group-hover:text-[var(--signal)]">{strategy.name}</span></Link></td><td className="mono !text-[10px] text-[var(--muted)]">{strategy.instrument}</td><td className="mono">{strategy.expectancyR === null ? "—" : `${strategy.expectancyR.toFixed(3)}R`}</td><td className="mono">{strategy.dailyPf?.toFixed(2) ?? "—"}</td><td><div className="flex items-center gap-3"><span className="mono w-8">{strategy.dailySharpe?.toFixed(2) ?? "—"}</span><MiniBar value={strategy.dailySharpe} max={4.2} /></div></td><td className="mono">{formatPercent(strategy.positiveMonths)}</td><td className="mono">{formatCompactMoney(strategy.netPnl)}</td></motion.tr>)}
        </tbody></table></div>
        <p className="border-t border-white/10 px-5 py-4 text-[10px] leading-5 text-[var(--dim)] sm:px-7">NT8: one exported contract equivalent. MT5: $100 risk proxy per completed trade. Equity starts at $0. Blank values were not inferred. Historical research only.</p>
      </Reveal>
    </section>

    <section className="border-y border-white/10 bg-[#0b0f0c] py-24 md:py-36">
      <div className="site-container"><SectionHeading eyebrow="Selected research books" title={<>Better together.<br />Or explicitly not.</>} copy="These are actual category-book results from the normalized research reports. Custom books stay labeled as screening configurations until a joint equity replay exists." />
        <div className="grid gap-5 lg:grid-cols-2">{leadBooks.map((book, bookIndex) => <Reveal key={book.id} delay={bookIndex * .12} className="panel group relative overflow-hidden p-6 sm:p-9">
          <div className="absolute right-[-10%] top-[-20%] h-64 w-64 rounded-full bg-[var(--signal)]/[.035] blur-2xl transition-transform duration-500 group-hover:scale-150" />
          <div className="relative flex items-center justify-between"><span className="tag tag-signal">{book.platform} · Rank 1 live</span><span className="mono text-[9px] text-[var(--dim)]">04 SLEEVES</span></div><h3 className="relative mt-7 text-3xl font-medium tracking-[-.05em]">{book.name}</h3>
          <div className="relative mt-7 grid grid-cols-2 gap-6 border-y border-white/10 py-6 sm:grid-cols-4"><div><p className="eyebrow">Net PnL</p><p className="mono mt-2 text-lg">{formatCompactMoney(book.netPnl)}</p></div><div><p className="eyebrow">Max DD</p><p className="mono mt-2 text-lg">{formatCompactMoney(book.maxDrawdown)}</p></div><div><p className="eyebrow">Daily PF</p><p className="mono mt-2 text-lg">{book.dailyPf.toFixed(2)}</p></div><div><p className="eyebrow">Sharpe</p><p className="mono mt-2 text-lg text-[var(--signal)]">{book.dailySharpe.toFixed(2)}</p></div></div>
          <div className="relative mt-6 space-y-3">{book.sleeveIds.map((id, index) => { const sleeve = getStrategy(id)!; return <div key={id} className="flex items-center gap-3"><span className="mono text-[8px] text-[var(--dim)]">0{index + 1}</span><span className="h-px flex-1 bg-white/10" /><span className="text-[11px]">{sleeve.name}</span><span className="mono text-[8px] text-[var(--muted)]">{sleeve.instrument}</span></div>; })}</div>
          <div className="relative mt-8 flex items-center justify-between"><Link href={`/books?research=${book.id}`} className="btn btn-secondary">Inspect book<ChevronRight size={13} /></Link><p className="mono text-[8px] uppercase tracking-wider text-[var(--dim)]">{formatPercent(book.positiveMonths)} positive months</p></div>
        </Reveal>)}</div>
      </div>
    </section>

    <section className="site-container py-24 md:py-36">
      <div className="grid items-center gap-14 lg:grid-cols-[.9fr_1.1fr]">
        <Reveal><p className="eyebrow mb-5">Assisted development</p><h2 className="display text-[clamp(3rem,6vw,6rem)]">AI can draft.<br /><span className="text-[var(--muted)]">Evidence decides.</span></h2><p className="mt-7 max-w-lg text-sm leading-7 text-[var(--muted)]">Start with a market observation, an existing implementation, or a blank page. EdgeOS structures the research space, exposes missing assumptions and exports the run manifest. It never turns language into a fictitious equity curve.</p><div className="mt-8 flex flex-wrap gap-3"><Link href="/builder" className="btn btn-primary">Build a strategy<Sparkles size={14} /></Link><Link href="/research" className="btn btn-secondary">Read the standard<BookOpen size={14} /></Link></div></Reveal>
        <Reveal delay={.12} className="panel overflow-hidden">
          <div className="flex items-center gap-2 border-b border-white/10 px-5 py-4"><span className="h-2 w-2 rounded-full bg-[var(--red)]/60" /><span className="h-2 w-2 rounded-full bg-[var(--amber)]/60" /><span className="h-2 w-2 rounded-full bg-[var(--signal)]/60" /><span className="mono ml-3 text-[8px] uppercase tracking-wider text-[var(--dim)]">research-spec / draft</span></div>
          <div className="grid sm:grid-cols-[1fr_.75fr]"><div className="p-6 sm:p-8"><p className="eyebrow">Hypothesis</p><p className="mt-4 text-sm leading-7">“After a directional cash-open range forms, a completed-bar break may capture continuation while avoiding entries inside the opening range.”</p><div className="mt-7 space-y-4">{[["ENTRY", "First completed M1 close beyond range"], ["EXIT", "1.5R target · 2 ATR stop · session cutoff"], ["EXECUTION", "Next bar · costs explicit · Last-only warning"]].map(([label, value]) => <div key={label}><p className="mono text-[8px] tracking-wider text-[var(--signal)]">{label}</p><p className="mt-1 text-[11px] text-[var(--muted)]">{value}</p></div>)}</div></div><div className="border-t border-white/10 bg-black/15 p-6 sm:border-l sm:border-t-0 sm:p-7"><p className="eyebrow mb-5">Readiness</p>{[["Specification", "pass"], ["60 / 40 split", "pass"], ["Dataset audit", "warning"], ["Independent replay", "pending"], ["Out-of-sample", "pending"]].map(([label, status]) => <div key={label} className="mb-4 flex items-center justify-between gap-3 text-[10px]"><span className="text-[var(--muted)]">{label}</span><span className={`tag !px-2 !py-1 !text-[7px] ${status === "pass" ? "tag-signal" : status === "warning" ? "tag-warn" : ""}`}>{status}</span></div>)}<p className="mt-7 border-t border-white/10 pt-5 text-[9px] leading-5 text-[var(--dim)]">No replay run. No performance claim. Save, export, research.</p></div></div>
        </Reveal>
      </div>
    </section>

    <section className="border-y border-white/10 bg-[#0c100d] py-24 md:py-32"><div className="site-container"><SectionHeading eyebrow="Accounts & prop research" title={<>The account changes<br />the answer.</>} copy="A strong sleeve can be a poor account choice. Explore the configured books and the scenario assumptions behind every probability." />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{propFirms.map((firm, index) => <Reveal key={firm.id} delay={index * .07}><Link href={`/prop-firms?account=${firm.id}`} className="panel group flex h-full min-h-[330px] flex-col p-6 transition-colors hover:border-[var(--signal)]/30"><div className="flex items-center justify-between"><span className={`tag ${firm.status === "Live" ? "tag-signal" : ""}`}>{firm.status}</span><span className="mono text-[9px] text-[var(--dim)]">{firm.platform}</span></div><p className="mt-7 text-xs text-[var(--muted)]">{firm.firm}</p><h3 className="mt-2 text-2xl font-medium tracking-[-.045em]">{firm.account}</h3><p className="mt-3 text-[10px] leading-5 text-[var(--dim)]">{firm.stage}</p><div className="mt-7 space-y-4 border-t border-white/10 pt-6">{firm.headline.slice(0, 2).map((item) => <div key={item.label} className="flex items-end justify-between gap-3"><span className="text-[9px] uppercase tracking-wider text-[var(--dim)]">{item.label}</span><span className="mono text-sm">{item.value}</span></div>)}</div><span className="mt-auto flex items-center gap-2 pt-7 text-[10px] group-hover:text-[var(--signal)]">Open account research<ArrowUpRight size={12} /></span></Link></Reveal>)}</div>
      <p className="mt-6 text-[10px] leading-5 text-[var(--dim)]">All probabilities are conditional historical simulations. Live refers to account/deployment status, not the performance figures shown.</p>
    </div></section>

    <section className="site-container py-24 md:py-36"><Reveal className="relative overflow-hidden rounded-[28px] border border-[var(--signal)]/20 bg-[var(--signal)] px-6 py-16 text-[#10150c] sm:px-12 md:py-24"><div className="dot-grid absolute inset-0 opacity-30" /><div className="relative grid items-end gap-10 lg:grid-cols-[1.3fr_.7fr]"><div><p className="eyebrow !text-[#3e5125]">Your next move</p><h2 className="display mt-5 text-[clamp(3.5rem,7.5vw,7.8rem)]">See what’s on.<br />Build what could be.</h2></div><div><p className="max-w-md text-sm font-medium leading-7 text-[#33431f]">Start with the operating picture, pick a finished research book, tune a sleeve, or turn a new hypothesis into a rigorous research plan.</p><div className="mt-7 flex flex-wrap gap-3"><Link href="/overview" className="btn !bg-[#10150c] !text-[var(--paper)]">Open EdgeOS<MoveRight size={14} /></Link><Link href="/builder" className="btn !border-[#10150c]/25 !text-[#10150c] hover:!bg-[#10150c]/5">Start a draft</Link></div></div></div></Reveal></section>
  </>;
}
