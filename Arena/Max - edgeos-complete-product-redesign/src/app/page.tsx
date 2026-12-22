import Link from "next/link";
import { ArrowRight, Check, Database, Layers, ScrollText, Wallet } from "lucide-react";
import { listStrategies } from "@/lib/queries";
import { getPrefs } from "@/lib/server-prefs";
import { money, count } from "@/lib/format";
import { EquityChart, Sparkline } from "@/components/charts/equity-chart";
import { EdgeMark } from "@/components/shell/workspace-chrome";
import { EvidenceTag } from "@/components/ui/kit";

export const dynamic = "force-dynamic";

const NAV_LINKS = [
  { href: "/workspace/library", label: "Library" },
  { href: "/workspace/research", label: "Research" },
  { href: "/workspace/portfolio", label: "Books" },
  { href: "/workspace/accounts", label: "Accounts" },
  { href: "/workspace/deployment", label: "Deployment" },
];

const CAPABILITIES = [
  {
    icon: Layers,
    title: "A library that keeps one identity per strategy",
    body: "Gold X9 is one strategy with five frequency tiers, and Open Drive is one strategy with an MT5 and a NinjaTrader implementation. The library holds them together instead of listing ten near-duplicate cards, so a result you find in research is the same result you compare in a book.",
    href: "/workspace/library",
    cta: "Open the library",
  },
  {
    icon: ScrollText,
    title: "Research cases that end in a written conclusion",
    body: "A case records the thesis, the result that would break it, the implementation it points at, your notes and the conclusion. When you come back in three months you read a record, not a scrollback.",
    href: "/workspace/research",
    cta: "Open research",
  },
  {
    icon: Wallet,
    title: "Books judged on behaviour, not on rankings",
    body: "Combine sleeves and see the correlation between their daily results, the shape of the combined curve and where it drew down. A strategy that performs well alone can still be the wrong addition to a particular book.",
    href: "/workspace/portfolio",
    cta: "Build a book",
  },
  {
    icon: Database,
    title: "Accounts shown with their limits attached",
    body: "Balances, equity, coverage, sync age and gap flags sit next to every reading. Where a rule set is missing, the interface says so rather than assuming every account carries the same restrictions.",
    href: "/workspace/accounts",
    cta: "Open accounts",
  },
];

const WORKFLOW = [
  { n: "01", t: "Idea", d: "Write the claim in one sentence." },
  { n: "02", t: "Falsification", d: "State the result that would end it." },
  { n: "03", t: "Evidence", d: "Read the recorded result, its period and its parser." },
  { n: "04", t: "Portfolio fit", d: "Check correlation and combined drawdown." },
  { n: "05", t: "Account fit", d: "Weigh it against coverage and account constraints." },
  { n: "06", t: "Plan", d: "Record what you intend to run, where, at what size." },
  { n: "07", t: "Monitor", d: "Compare plans against what accounts actually reported." },
];

const EVIDENCE = [
  { tag: "export" as const, title: "Historical export", body: "Parsed from a strategy tester or Analyzer file. Period, instrument, parser and reconciliation are stored with it." },
  { tag: "snapshot" as const, title: "Account snapshot", body: "A reading returned by the account provider at a stated time, with its coverage and sync age attached." },
  { tag: "planned" as const, title: "Planned", body: "Something you recorded as an intention. It is never shown as activity." },
  { tag: "user" as const, title: "Your record", body: "Cases, books and plans you wrote. Stored in the workspace, never seeded by us." },
];

export default async function LandingPage() {
  const [strategies, prefs] = await Promise.all([listStrategies(), getPrefs()]);
  const impls = strategies.flatMap((s) => s.implementations.map((i) => ({ ...i, name: s.name, slug: s.slug })));
  const featured =
    impls.find((i) => i.key === "NT8::Open Drive") ?? impls.find((i) => i.curve.length > 1) ?? impls[0];
  const withCurve = impls.filter((i) => i.curve.length > 1).slice(0, 4);
  const tradeRecords = impls.reduce((a, i) => a + (i.closedTrades ?? 0), 0);

  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <header className="sticky top-0 z-40 border-b border-line bg-[color-mix(in_srgb,var(--canvas)_86%,transparent)] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1240px] items-center gap-3 px-5">
          <Link href="/" className="flex items-center gap-2.5" aria-label="EdgeOS home">
            <EdgeMark size={24} />
            <span className="text-[16px] font-semibold tracking-tight">EdgeOS</span>
          </Link>
          <nav className="ml-6 hidden items-center gap-1 md:flex" aria-label="Primary">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="rounded-md px-3 py-1.5 text-[13.5px] text-muted transition-colors hover:bg-surface-2 hover:text-ink"
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Link href="/workspace/settings" className="btn btn-ghost btn-sm hidden sm:inline-flex">
              Settings
            </Link>
            <Link href="/workspace" className="btn btn-primary">
              Open workspace
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero: asymmetric split, editorial measure, real figures underneath */}
        <section className="relative overflow-hidden border-b border-line">
          <div className="mx-auto grid max-w-[1240px] gap-10 px-5 py-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:py-24">
            <div className="max-w-xl">
              <div className="flex items-center gap-2">
                <span className="tag tag-accent">Trading research operating system</span>
              </div>
              <h1 className="mt-5 text-[clamp(2.1rem,4.6vw,3.4rem)] font-semibold leading-[1.05] tracking-tight">
                Research a strategy until you can defend it, then decide where it goes.
              </h1>
              <p className="mt-5 max-w-lg text-[16.5px] leading-relaxed text-muted">
                EdgeOS keeps your strategy library, historical results, research cases, books,
                account snapshots and deployment plans in one workspace. Every figure carries the
                source it came from, and nothing is filled in when the data is missing.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link href="/workspace" className="btn btn-primary h-10 px-4 text-sm">
                  Open the workspace
                  <ArrowRight size={15} />
                </Link>
                <a href="#workflow" className="btn h-10 px-4 text-sm">
                  See the workflow
                </a>
              </div>
              <dl className="mt-10 grid max-w-md grid-cols-3 gap-6 border-t border-line pt-6">
                <div>
                  <dt className="label">Strategies</dt>
                  <dd className="mt-1 font-mono text-xl tabular-nums">{count(strategies.length)}</dd>
                </div>
                <div>
                  <dt className="label">Implementations</dt>
                  <dd className="mt-1 font-mono text-xl tabular-nums">{count(impls.length)}</dd>
                </div>
                <div>
                  <dt className="label">Trade records</dt>
                  <dd className="mt-1 font-mono text-xl tabular-nums">{count(tradeRecords)}</dd>
                </div>
              </dl>
            </div>

            <div className="relative">
              <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-[var(--shadow-lg)]">
                <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[12.5px] font-medium">{featured?.key ?? "—"}</span>
                    <EvidenceTag kind="export" />
                  </div>
                  <span className="font-mono text-[11px] text-faint">
                    {featured?.firstDate ?? "?"} → {featured?.lastDate ?? "?"}
                  </span>
                </div>
                <div className="px-4 pt-4">
                  {featured && featured.curve.length > 1 ? (
                    <EquityChart points={featured.curve} height={230} showDrawdown />
                  ) : (
                    <div className="grid h-[230px] place-items-center text-sm text-faint">
                      No curve in this export
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-4 border-t border-line px-4 py-3">
                  <div>
                    <div className="label">Net P&L</div>
                    <div className="mt-0.5 font-mono text-[15px] tabular-nums text-pos">
                      {money(featured?.totalNetPnlUsd, prefs.numbers)}
                    </div>
                  </div>
                  <div>
                    <div className="label">Max drawdown</div>
                    <div className="mt-0.5 font-mono text-[15px] tabular-nums text-neg">
                      {money(featured?.maxDrawdownUsd, prefs.numbers)}
                    </div>
                  </div>
                  <div>
                    <div className="label">Profit factor</div>
                    <div className="mt-0.5 font-mono text-[15px] tabular-nums">
                      {featured?.dailyProfitFactor?.toFixed(2) ?? "—"}
                    </div>
                  </div>
                </div>
              </div>
              <p className="mt-2.5 text-[11.5px] text-faint">
                Live interface, real export data. Not a mock-up.
              </p>
            </div>
          </div>

          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-[linear-gradient(to_bottom,transparent,var(--canvas))]" />
        </section>

        {/* Capabilities: editorial list, not a card grid */}
        <section className="mx-auto max-w-[1240px] px-5 py-16 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)]">
            <div className="lg:sticky lg:top-24 lg:self-start">
              <h2 className="text-[clamp(1.6rem,2.6vw,2.1rem)] font-semibold leading-tight tracking-tight">
                One environment for the whole research life of a strategy
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-muted">
                Most tools stop at the backtest. EdgeOS carries the same strategy identity from the
                first hypothesis through to the account it might run on, so you never have to
                reconstruct which version produced which number.
              </p>
              <div className="mt-6 overflow-hidden rounded-xl border border-line">
                <img
                  src="/images/evidence.jpg"
                  alt="Printed research reports and a red pencil on a desk"
                  className="h-56 w-full object-cover"
                  loading="lazy"
                />
              </div>
            </div>

            <ul className="divide-y divide-[var(--line)] border-y border-line">
              {CAPABILITIES.map((c) => {
                const Icon = c.icon;
                return (
                  <li key={c.title} className="group py-7">
                    <div className="flex items-start gap-4">
                      <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-md border border-line bg-surface text-accent">
                        <Icon size={16} strokeWidth={1.8} />
                      </span>
                      <div>
                        <h3 className="text-[17px] font-semibold leading-snug tracking-tight">{c.title}</h3>
                        <p className="mt-2 max-w-2xl text-[14.5px] leading-relaxed text-muted">{c.body}</p>
                        <Link
                          href={c.href}
                          className="mt-3 inline-flex items-center gap-1.5 text-[13.5px] text-accent opacity-80 transition-opacity group-hover:opacity-100"
                        >
                          {c.cta} <ArrowRight size={13} />
                        </Link>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* Workflow rail */}
        <section id="workflow" className="scroll-mt-20 border-y border-line bg-surface">
          <div className="mx-auto max-w-[1240px] px-5 py-16">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-[clamp(1.6rem,2.6vw,2.1rem)] font-semibold tracking-tight">
                  From an idea to a monitored deployment
                </h2>
                <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted">
                  Each step leaves a record behind. Nothing is skipped silently, and no step claims
                  evidence it does not have.
                </p>
              </div>
              <Link href="/workspace/builder" className="btn">
                Start at step one
              </Link>
            </div>

            <ol className="mt-10 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
              {WORKFLOW.map((step) => (
                <li key={step.n} className="relative">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-accent">{step.n}</span>
                    <span className="h-px flex-1 bg-[var(--line)]" />
                  </div>
                  <div className="mt-3 text-[15px] font-semibold tracking-tight">{step.t}</div>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted">{step.d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Evidence types */}
        <section className="mx-auto max-w-[1240px] px-5 py-16 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
            <div>
              <h2 className="text-[clamp(1.6rem,2.6vw,2.1rem)] font-semibold leading-tight tracking-tight">
                Four kinds of evidence, never blended
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-muted">
                A backtest, a demo account, a live snapshot and a plan are different things. EdgeOS
                labels every one of them, keeps them apart in the numbers, and refuses to fill a gap
                with an estimate.
              </p>
              <ul className="mt-6 space-y-2.5 text-[14px] text-muted">
                {[
                  "Missing trade rows stay missing instead of being reconstructed from totals.",
                  "Futures and CFD instruments keep their own data sources, side by side.",
                  "An account is never shown as current beyond its last successful sync.",
                  "A saved deployment plan is labelled as an intention, not as activity.",
                ].map((line) => (
                  <li key={line} className="flex gap-2.5">
                    <Check size={15} className="mt-1 shrink-0 text-pos" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <ul className="grid gap-3 sm:grid-cols-2">
              {EVIDENCE.map((e) => (
                <li key={e.title} className="panel flex flex-col px-4 py-4">
                  <EvidenceTag kind={e.tag} />
                  <h3 className="mt-3 text-[15px] font-semibold tracking-tight">{e.title}</h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted">{e.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Workspace preview strip */}
        <section className="border-y border-line bg-surface">
          <div className="mx-auto max-w-[1240px] px-5 py-16">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-[clamp(1.6rem,2.6vw,2.1rem)] font-semibold tracking-tight">
                  Built to be read all day
                </h2>
                <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted">
                  Two complete palettes rather than one inverted, four accents with light and dark
                  variants, density and text-size controls, compact or full numbers, and a command
                  palette on ⌘K. The settings follow you across every page.
                </p>
              </div>
              <Link href="/workspace/settings" className="btn">
                See the settings
              </Link>
            </div>

            <div className="mt-8 overflow-hidden rounded-xl border border-line bg-canvas">
              <div className="flex flex-wrap gap-4 border-b border-line px-4 py-3">
                {withCurve.map((i) => (
                  <Link
                    key={i.key}
                    href={`/workspace/library/${i.slug}`}
                    className="group flex min-w-[13rem] flex-1 items-center justify-between gap-3 rounded-md px-1 py-1 transition-colors hover:bg-surface-2"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-[13px] font-medium group-hover:text-accent">
                        {i.name}
                      </div>
                      <div className="font-mono text-[10.5px] text-faint">
                        {i.platform} · {i.instrument}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <Sparkline points={i.curve} width={84} height={26} />
                      <span
                        className={`font-mono text-[12.5px] tabular-nums ${
                          (i.totalNetPnlUsd ?? 0) >= 0 ? "text-pos" : "text-neg"
                        }`}
                      >
                        {money(i.totalNetPnlUsd, prefs.numbers)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
              <div className="grid gap-6 px-4 py-5 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
                <div>
                  <div className="label mb-3">Settings that change what you see</div>
                  <ul className="grid gap-2 text-[13.5px] text-muted sm:grid-cols-2">
                    {[
                      "Light, dark or follow the system",
                      "Cobalt, ember, jade and violet accents",
                      "Comfortable or compact table density",
                      "Text size from 90% to 125%",
                      "Compact or full-precision numbers",
                      "UTC or local for true UTC timestamps",
                      "Sidebar remembered per browser",
                      "Reduced motion, on your terms",
                    ].map((s) => (
                      <li key={s} className="flex gap-2">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-lg border border-line bg-surface px-4 py-4">
                  <div className="label">Keyboard</div>
                  <dl className="mt-3 space-y-2 text-[13.5px]">
                    <div className="flex items-center gap-3">
                      <dt className="flex gap-1">
                        <kbd className="kbd">⌘</kbd>
                        <kbd className="kbd">K</kbd>
                      </dt>
                      <dd className="text-muted">Jump to any page or strategy</dd>
                    </div>
                    <div className="flex items-center gap-3">
                      <dt>
                        <kbd className="kbd">T</kbd>
                      </dt>
                      <dd className="text-muted">Switch theme</dd>
                    </div>
                    <div className="flex items-center gap-3">
                      <dt>
                        <kbd className="kbd">?</kbd>
                      </dt>
                      <dd className="text-muted">Show shortcuts</dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Closing */}
        <section className="mx-auto max-w-[1240px] px-5 py-16 lg:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
            <div>
              <h2 className="text-[clamp(1.7rem,3vw,2.4rem)] font-semibold leading-tight tracking-tight">
                Open the workspace and read what your exports actually say.
              </h2>
              <p className="mt-4 max-w-xl text-[15.5px] leading-relaxed text-muted">
                The library, the results, the account snapshots and the trade records are already
                loaded. Books, cases and plans start empty on purpose, because a record you did not
                write should not look like one you did.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/workspace" className="btn btn-primary h-10 px-4">
                  Open the workspace
                  <ArrowRight size={15} />
                </Link>
                <Link href="/workspace/library" className="btn h-10 px-4">
                  Browse strategies
                </Link>
              </div>
            </div>
            <div className="overflow-hidden rounded-xl border border-line">
              <img
                src="/images/plotter.jpg"
                alt="A pen plotter drawing a curve onto graph paper"
                className="h-64 w-full object-cover"
                loading="lazy"
              />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-surface">
        <div className="mx-auto max-w-[1240px] px-5 py-12">
          <div className="grid gap-8 md:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]">
            <div>
              <div className="flex items-center gap-2.5">
                <EdgeMark size={22} />
                <span className="text-[15px] font-semibold tracking-tight">EdgeOS</span>
              </div>
              <p className="mt-3 max-w-sm text-[13.5px] leading-relaxed text-muted">
                A research and portfolio workspace for systematic traders. It records, compares and
                explains. It does not place orders.
              </p>
            </div>
            <div>
              <div className="label">Workspace</div>
              <ul className="mt-3 space-y-2 text-[13.5px] text-muted">
                {NAV_LINKS.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="transition-colors hover:text-ink">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="label">Also</div>
              <ul className="mt-3 space-y-2 text-[13.5px] text-muted">
                <li>
                  <Link href="/workspace" className="transition-colors hover:text-ink">
                    Overview
                  </Link>
                </li>
                <li>
                  <Link href="/workspace/builder" className="transition-colors hover:text-ink">
                    Builder
                  </Link>
                </li>
                <li>
                  <Link href="/workspace/settings" className="transition-colors hover:text-ink">
                    Settings
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <div className="label">Data</div>
              <ul className="mt-3 space-y-2 text-[13.5px] text-muted">
                <li>Strategy exports</li>
                <li>Account snapshots</li>
                <li>Candle history by source</li>
                <li className="text-faint">No live broker connection</li>
              </ul>
            </div>
          </div>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6 text-[12.5px] text-faint">
            <span>
              Historical results and account snapshots are not a promise of future performance.
            </span>
            <span className="font-mono">EdgeOS · research, not execution</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
