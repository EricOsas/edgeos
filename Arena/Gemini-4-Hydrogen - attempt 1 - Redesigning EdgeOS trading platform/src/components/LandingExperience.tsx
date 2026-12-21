"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  ArrowRight,
  Bot,
  Braces,
  CircleGauge,
  Database,
  FlaskConical,
  Layers3,
  LayoutDashboard,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import {
  canonicalFamilies,
  formatCompactMoney,
  formatPercent,
  getStrategy,
  propFirms,
  roadmapStatus,
} from "@/lib/edgeos-data";
import { EquityCurveChart, type EquityPoint } from "./charts/EquityCurveChart";
import { Reveal } from "./ui";

const the5ers = propFirms[0];
const heroSleeves = the5ers.sleeveIds
  .map((id) => getStrategy(id))
  .filter((s): s is NonNullable<typeof s> => !!s);

const workflowChips = [
  {
    label: "Hypothesis",
    sub: "Manual or AI rules",
    icon: Sparkles,
    x: -320,
    y: -165,
    r: -7,
  },
  {
    label: "30 Export Streams",
    sub: "14 canonical identities",
    icon: Braces,
    x: 320,
    y: -150,
    r: 6,
  },
  {
    label: "Normalized 1R",
    sub: "Per-lot / per-contract",
    icon: FlaskConical,
    x: -330,
    y: 165,
    r: 5,
  },
  {
    label: "5,000-Path Model",
    sub: "Real lot floors & rules",
    icon: CircleGauge,
    x: 330,
    y: 155,
    r: -6,
  },
];

function HeroBookPanel({ progress }: { progress: MotionValue<number> }) {
  const reduce = useReducedMotion();
  const y = useTransform(progress, [0, 1], [0, 90]);
  const scale = useTransform(progress, [0, 1], [1, 0.9]);
  const rotate = useTransform(progress, [0, 1], [-1, 3]);

  return (
    <motion.div
      style={reduce ? undefined : { y, scale, rotate }}
      className="relative mx-auto w-full max-w-[540px]"
    >
      <div className="pointer-events-none absolute -inset-8 rounded-full bg-[radial-gradient(circle,rgba(52,211,153,0.14),transparent_65%)]" />
      <div className="panel relative overflow-hidden p-6 sm:p-7">
        <div className="dot-grid absolute inset-0 opacity-25" />
        <div className="relative">
          <div className="flex items-center justify-between gap-3">
            <span className="eyebrow">Active Book / 07 Sleeves</span>
            <span className="tag tag-signal">
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              Live · Phase 1
            </span>
          </div>

          <div className="mt-5 flex items-start justify-between gap-4">
            <div>
              <p className="mono text-[10px] uppercase tracking-wider text-[var(--muted)]">
                The5ers · Account 26899008
              </p>
              <h3 className="mt-1 text-2xl font-semibold tracking-tight">
                $20k Bootcamp
              </h3>
            </div>
            <div className="text-right">
              <p className="mono text-3xl font-semibold tracking-tight text-[var(--signal)]">
                0.15<span className="text-base">%</span>
              </p>
              <p className="eyebrow !text-[9px]">Risk / sleeve</p>
            </div>
          </div>

          <div className="mt-5 space-y-1.5">
            {heroSleeves.slice(0, 5).map((sleeve, idx) => (
              <div
                key={sleeve.id}
                className="flex items-center gap-3 rounded-xl border border-white/8 bg-black/25 px-3.5 py-2.5"
              >
                <span className="mono w-4 text-[10px] text-[var(--dim)]">
                  0{idx + 1}
                </span>
                <span className="min-w-0 flex-1 truncate text-xs font-medium">
                  {sleeve.name}
                </span>
                <span className="mono hidden text-[10px] text-[var(--muted)] sm:block">
                  {sleeve.instrument}
                </span>
                <span className="mono text-[10px] text-[var(--signal)]">
                  {sleeve.dailySharpe.toFixed(2)} SR
                </span>
              </div>
            ))}
            <div className="flex items-center justify-between px-3.5 pt-1 text-[11px] text-[var(--muted)]">
              <span>+ Open Drive · Overnight Bias ORB</span>
              <span className="mono text-[10px] text-[var(--dim)]">
                0.01 lot Gold floor = $9.90
              </span>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3 border-t border-white/10 pt-5">
            {the5ers.headline.slice(0, 3).map((m) => (
              <div key={m.label}>
                <p className="mono text-lg font-semibold text-white">{m.value}</p>
                <p className="mt-0.5 text-[10px] uppercase tracking-wider text-[var(--dim)]">
                  {m.label}
                </p>
              </div>
            ))}
          </div>

          <p className="mono mt-4 text-[9px] uppercase tracking-wider text-[var(--dim)]">
            5,000-path 5-day block-bootstrap model · Separate from live parity proof
          </p>
        </div>
      </div>
    </motion.div>
  );
}

function ConvergingChip({
  item,
  index,
  progress,
}: {
  item: (typeof workflowChips)[number];
  index: number;
  progress: MotionValue<number>;
}) {
  const reduce = useReducedMotion();
  const x = useTransform(progress, [0, 0.58, 0.85], [item.x, item.x * 0.25, 0]);
  const y = useTransform(
    progress,
    [0, 0.58, 0.85],
    [item.y, item.y * 0.25, (index - 1.5) * 14]
  );
  const rotate = useTransform(progress, [0, 0.85], [item.r, 0]);
  const opacity = useTransform(progress, [0, 0.72, 0.92], [1, 0.9, 0]);
  const scale = useTransform(progress, [0, 0.85], [1, 0.65]);
  const Icon = item.icon;

  return (
    <motion.div
      style={reduce ? undefined : { x, y, rotate, opacity, scale }}
      className="panel absolute left-1/2 top-1/2 z-20 w-[190px] -translate-x-1/2 -translate-y-1/2 p-4"
    >
      <Icon size={17} className="mb-3 text-[var(--signal)]" />
      <p className="text-sm font-medium text-white">{item.label}</p>
      <p className="mono mt-1 text-[9px] uppercase tracking-wider text-[var(--muted)]">
        {item.sub}
      </p>
    </motion.div>
  );
}

function WorkflowScene() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  const bookScale = useTransform(scrollYProgress, [0, 0.55, 0.9], [0.72, 0.84, 1]);
  const bookOpacity = useTransform(scrollYProgress, [0, 0.4, 0.78], [0.25, 0.55, 1]);
  const bookRotate = useTransform(scrollYProgress, [0, 0.9], [-8, 0]);

  if (reduce) {
    return (
      <section className="border-y border-white/10 bg-[#090c11] py-20">
        <div className="site-container grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow">Connected research pipeline</p>
            <h2 className="display mt-4 text-4xl sm:text-5xl">
              From idea to sized book.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-6 text-[var(--muted)]">
              Keep every thesis, export dataset, normalized 1R unit, prop-firm rule check, and deployment manifest linked inside one system.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {workflowChips.map((c) => {
              const Icon = c.icon;
              return (
                <div key={c.label} className="panel-flat p-5">
                  <Icon size={17} className="mb-3 text-[var(--signal)]" />
                  <p className="text-sm font-medium">{c.label}</p>
                  <p className="mono mt-1 text-[9px] uppercase tracking-wider text-[var(--muted)]">
                    {c.sub}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={ref}
      className="relative h-[165vh] border-y border-white/10 bg-[#090c11]"
    >
      <div className="sticky top-0 flex h-screen items-center overflow-hidden">
        <div className="grid-bg absolute inset-0 opacity-40" />
        <div className="site-container relative z-10 grid items-center gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="eyebrow">Connected research pipeline</p>
            <h2 className="display mt-4 text-4xl sm:text-6xl">
              Fragments in.
              <br />
              <span className="text-[var(--signal)]">A book out.</span>
            </h2>
            <p className="mt-5 max-w-sm text-sm leading-6 text-[var(--muted)]">
              Every strategy keeps one canonical identity across MT5 and NinjaTrader 8, carrying its data basis, drawdown stress, and account rules into the final book.
            </p>
            <Link href="/portfolio" className="btn btn-secondary mt-7">
              Open Book Composer
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="relative hidden h-[520px] md:block">
            {workflowChips.map((item, idx) => (
              <ConvergingChip
                key={item.label}
                item={item}
                index={idx}
                progress={scrollYProgress}
              />
            ))}

            <motion.div
              style={{ scale: bookScale, opacity: bookOpacity, rotate: bookRotate }}
              className="panel absolute left-1/2 top-1/2 z-10 flex h-[320px] w-[300px] -translate-x-1/2 -translate-y-1/2 flex-col justify-between overflow-hidden p-7"
            >
              <div className="flex items-center justify-between">
                <Layers3 size={22} className="text-[var(--signal)]" />
                <span className="eyebrow">Operating Book</span>
              </div>
              <div>
                <p className="mono text-3xl font-semibold text-white">1 → 7</p>
                <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
                  Compatible sleeves sized to real 0.01-lot or whole-micro broker floors, checked before deployment.
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-white/10 pt-4 text-[10px]">
                <span className="mono text-[var(--signal)]">Human approval</span>
                <span className="mono text-[var(--dim)]">Manual import</span>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

const capabilities = [
  {
    icon: LayoutDashboard,
    title: "See what was and what is running",
    copy: "Inspect normalized equity curves, underwater drawdowns, dated operating events, and publisher snapshots from one overview.",
    href: "/overview",
    cta: "Overview",
  },
  {
    icon: Database,
    title: "Pick finished strategies by identity",
    copy: "Browse 14 canonical strategies uniting 30 MT5 and NT8 export streams, complete with 52,882 real trades and genuine OHLC candle charts.",
    href: "/strategies",
    cta: "Strategy Library",
  },
  {
    icon: Bot,
    title: "Tweak rules or build with AI",
    copy: "Start from plain English or load an existing strategy's parameters, compare against similar repo profiles, and save PostgreSQL drafts.",
    href: "/builder",
    cta: "AI Builder",
  },
  {
    icon: FlaskConical,
    title: "Test theses against falsification",
    copy: "Create cloud-backed research cases linked to real strategy results, log evidence notes, and run AI thesis reviews.",
    href: "/research",
    cta: "Research Workspace",
  },
  {
    icon: Layers3,
    title: "Fit sleeves to account rules",
    copy: "Score sleeves by Live, Challenge, Funded, or Recovery priorities, size to real broker minimums, and export terminal manifests.",
    href: "/portfolio",
    cta: "Book Composer",
  },
  {
    icon: Wallet,
    title: "Compare prop accounts and parity",
    copy: "Review The5ers $20K, Moneta $10K, Funded Trader Markets $5K, and Tradeify $50K models alongside live terminal snapshots.",
    href: "/portfolio?tab=firms",
    cta: "Prop Firms & Accounts",
  },
];

export function LandingExperience({
  nt8LiveCurve,
  mt5LiveCurve,
}: {
  nt8LiveCurve: EquityPoint[];
  mt5LiveCurve: EquityPoint[];
}) {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const [previewTab, setPreviewTab] = useState<"NT8" | "MT5">("NT8");
  const activeCurve = previewTab === "NT8" ? nt8LiveCurve : mt5LiveCurve;

  return (
    <div className="relative">
      {/* Hero */}
      <section
        ref={heroRef}
        className="relative overflow-hidden border-b border-white/10 pb-20 pt-14 md:pb-28 md:pt-20"
      >
        <div className="grid-bg pointer-events-none absolute inset-0 opacity-45" />
        <div className="site-container relative grid items-center gap-12 lg:grid-cols-[1.08fr_0.92fr]">
          <div>
            <div className="tag tag-signal">
              <ShieldCheck size={12} />
              Evidence-first trading research OS
            </div>

            <h1 className="display mt-6 text-4xl sm:text-6xl lg:text-[4.15rem]">
              Develop, test, and run systematic trading books.
            </h1>

            <p className="mt-6 max-w-xl text-base leading-7 text-[var(--muted)]">
              One workspace connecting 14 canonical strategies, 30 MT5 and NinjaTrader 8 exports, 52,882 verified trades, genuine 5-minute OHLC charts, and prop-account sizing rules.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/overview" className="btn btn-primary !px-5 !py-3 !text-sm">
                Open Workspace
                <ArrowRight size={15} />
              </Link>
              <Link
                href="/strategies"
                className="btn btn-secondary !px-5 !py-3 !text-sm"
              >
                Explore Strategies
              </Link>
              <Link href="/builder" className="btn btn-ghost !px-4 !py-3 !text-sm">
                Launch AI Builder
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-6 border-t border-white/10 pt-7 sm:grid-cols-4">
              <div>
                <p className="mono text-2xl font-semibold text-white">14</p>
                <p className="mt-1 text-xs text-[var(--muted)]">Canonical identities</p>
              </div>
              <div>
                <p className="mono text-2xl font-semibold text-white">52,882</p>
                <p className="mt-1 text-xs text-[var(--muted)]">Verified trades</p>
              </div>
              <div>
                <p className="mono text-2xl font-semibold text-white">8</p>
                <p className="mt-1 text-xs text-[var(--muted)]">OHLC 5m symbols</p>
              </div>
              <div>
                <p className="mono text-2xl font-semibold text-[var(--signal)]">03</p>
                <p className="mt-1 text-xs text-[var(--muted)]">Live prop accounts</p>
              </div>
            </div>
          </div>

          <HeroBookPanel progress={heroProgress} />
        </div>
      </section>

      {/* Smooth scroll convergence */}
      <WorkflowScene />

      {/* Live TradingView Canvas Equity Preview */}
      <section className="py-20">
        <div className="site-container">
          <Reveal>
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className="eyebrow">Live TradingView Canvas Charts</p>
                <h2 className="display mt-3 text-3xl sm:text-5xl">
                  Real export equity, zero synthetic curves.
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--muted)]">
                  Switch between the normalized Rank 1 NT8 futures book (1 contract/sleeve) and Rank 1 MT5 CFD book ($100 per-trade R proxy on per-lot cashflow).
                </p>
              </div>
              <div className="tab-list self-start">
                <button
                  onClick={() => setPreviewTab("NT8")}
                  className={`tab ${previewTab === "NT8" ? "tab-active" : ""}`}
                >
                  NT8 Standard Live (4 sleeves)
                </button>
                <button
                  onClick={() => setPreviewTab("MT5")}
                  className={`tab ${previewTab === "MT5" ? "tab-active" : ""}`}
                >
                  MT5 Standard Live (4 sleeves)
                </button>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.08} className="mt-8">
            <EquityCurveChart
              points={activeCurve}
              title={
                previewTab === "NT8"
                  ? "NT8 Standard Live · Opening-Shock + Overnight Bias + Sigma ORB + Vault Break"
                  : "MT5 Standard Live · Gold ORB (RBE) + Gold X9 (Low) + GotobiFix USDJPY + Tokyo Coil"
              }
              subtitle={
                previewTab === "NT8"
                  ? "Normalized basis: 1 exported contract equivalent per sleeve · Equity starts at $0"
                  : "Normalized basis: $100 risk proxy per trade on per-lot cashflow · Equity starts at $0"
              }
              height={340}
            />
          </Reveal>
        </div>
      </section>

      {/* Capabilities */}
      <section className="border-t border-white/10 bg-[#090c11] py-20">
        <div className="site-container">
          <Reveal>
            <p className="eyebrow">Built for working traders</p>
            <h2 className="display mt-3 text-3xl sm:text-5xl">
              Every stage in one place.
            </h2>
          </Reveal>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {capabilities.map((cap, idx) => {
              const Icon = cap.icon;
              return (
                <Reveal key={cap.title} delay={idx * 0.04}>
                  <Link
                    href={cap.href}
                    className="panel group flex h-full flex-col justify-between p-6 transition-colors hover:border-[var(--signal)]/35"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[var(--signal)]">
                          <Icon size={18} />
                        </div>
                        <ArrowRight
                          size={15}
                          className="text-[var(--dim)] transition-transform group-hover:translate-x-1 group-hover:text-[var(--signal)]"
                        />
                      </div>
                      <h3 className="mt-5 text-base font-semibold text-white">
                        {cap.title}
                      </h3>
                      <p className="mt-2 text-xs leading-6 text-[var(--muted)]">
                        {cap.copy}
                      </p>
                    </div>
                    <p className="mono mt-6 text-[10px] uppercase tracking-wider text-[var(--signal)]">
                      {cap.cta}
                    </p>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Canonical Strategy Showcase */}
      <section className="border-t border-white/10 py-20">
        <div className="site-container">
          <Reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Canonical strategy identities</p>
              <h2 className="display mt-3 text-3xl sm:text-4xl">
                Linked across MT5 and NinjaTrader 8.
              </h2>
            </div>
            <Link href="/strategies" className="btn btn-secondary self-start">
              Browse all 14 families
              <ArrowRight size={14} />
            </Link>
          </Reveal>

          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {canonicalFamilies.slice(0, 4).map((fam, idx) => {
              const lead = getStrategy(fam.streamIds[0]);
              return (
                <Reveal key={fam.slug} delay={idx * 0.05}>
                  <Link
                    href={`/strategies/${encodeURIComponent(fam.streamIds[0])}`}
                    className="panel block h-full p-5 transition-colors hover:border-[var(--cyan)]/35"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="tag tag-cyan">{fam.platforms.join(" + ")}</span>
                      <span className="mono text-[10px] text-[var(--dim)]">
                        {fam.streamIds.length} stream{fam.streamIds.length > 1 ? "s" : ""}
                      </span>
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-white">
                      {fam.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-5 text-[var(--muted)]">
                      {fam.description}
                    </p>
                    {lead && (
                      <div className="mt-5 grid grid-cols-3 gap-2 border-t border-white/10 pt-4">
                        <div>
                          <p className="eyebrow !text-[8px]">Sharpe</p>
                          <p className="mono mt-1 text-xs font-medium text-white">
                            {lead.dailySharpe.toFixed(2)}
                          </p>
                        </div>
                        <div>
                          <p className="eyebrow !text-[8px]">Exp R</p>
                          <p className="mono mt-1 text-xs font-medium text-[var(--signal)]">
                            {lead.expectancyR.toFixed(2)}R
                          </p>
                        </div>
                        <div>
                          <p className="eyebrow !text-[8px]">Win %</p>
                          <p className="mono mt-1 text-xs font-medium text-white">
                            {formatPercent(lead.winRate)}
                          </p>
                        </div>
                      </div>
                    )}
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Honest Provenance & Roadmap Status */}
      <section className="border-t border-white/10 bg-[#090c11] py-20">
        <div className="site-container">
          <Reveal>
            <p className="eyebrow">Evidence boundary & build status</p>
            <h2 className="display mt-3 text-3xl sm:text-4xl">
              What is shipped, what stays separate.
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">
              EdgeOS keeps historical backtests, normalized risk simulations, Monte Carlo models, and live terminal captures distinct. Capabilities still in progress are listed plainly.
            </p>
          </Reveal>

          <div className="mt-8 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {roadmapStatus.map((item) => (
              <div key={item.code} className="panel-flat p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="mono text-[10px] font-semibold text-[var(--cyan)]">
                    {item.code}
                  </span>
                  <span
                    className={`tag ${
                      item.status === "Shipped in rebuild"
                        ? "tag-signal"
                        : item.status === "In progress"
                        ? "tag-warn"
                        : ""
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <p className="mt-3 text-sm font-medium text-white">{item.area}</p>
                <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
