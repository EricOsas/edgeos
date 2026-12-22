import Link from "next/link";
import { Search } from "lucide-react";
import { listStrategies } from "@/lib/queries";
import { getPrefs } from "@/lib/server-prefs";
import { money } from "@/lib/format";
import { Sparkline } from "@/components/charts/equity-chart";
import { EmptyState, EvidenceTag } from "@/components/ui/kit";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Strategy library",
  description: "Every canonical strategy and its MT5 and NinjaTrader implementations.",
};

type Params = { q?: string; platform?: string; kind?: string; coverage?: string };

export default async function LibraryPage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const params = await searchParams;
  const [all, prefs] = await Promise.all([listStrategies(), getPrefs()]);

  const q = (params.q ?? "").trim().toLowerCase();
  const platform = params.platform ?? "all";
  const kind = params.kind ?? "all";
  const coverage = params.coverage ?? "all";

  const filtered = all
    .map((s) => {
      const impls = s.implementations.filter(
        (i) =>
          (platform === "all" || i.platform === platform) &&
          (kind === "all" || i.instrumentKind === kind),
      );
      return { ...s, impls };
    })
    .filter((s) => s.impls.length > 0)
    .filter((s) => {
      if (!q) return true;
      const haystack = [
        s.name,
        s.classification ?? "",
        s.summary ?? "",
        ...s.instruments,
        ...s.impls.map((i) => i.key),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    })
    .filter((s) => {
      if (coverage === "all") return true;
      const has = s.impls.some((i) => i.tradesAvailable);
      return coverage === "rows" ? has : !has;
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams();
    if (q) next.set("q", q);
    if (platform !== "all") next.set("platform", platform);
    if (kind !== "all") next.set("kind", kind);
    if (coverage !== "all") next.set("coverage", coverage);
    if (value === "all") next.delete(key);
    else next.set(key, value);
    const qs = next.toString();
    return qs ? `?${qs}` : "?";
  };

  const chip = (active: boolean) =>
    `tag transition-colors ${active ? "tag-accent" : "hover:border-line-strong hover:text-ink"}`;

  return (
    <div className="mx-auto max-w-[1500px] space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Strategy library</h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
            One row per strategy. Platform implementations sit inside it, because an MT5 run and a
            NinjaTrader run of the same idea are two records of one strategy, not two strategies.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-faint">
          <EvidenceTag kind="export" />
          <span>
            {filtered.length} of {all.length} strategies
          </span>
        </div>
      </div>

      <div className="panel flex flex-wrap items-center gap-3 px-4 py-3">
        <form className="relative min-w-[14rem] flex-1" action="/workspace/library" method="get">
          <Search size={15} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-faint" />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search names, instruments, classifications"
            className="field pl-8"
            aria-label="Search strategies"
          />
          {["platform", "kind", "coverage"].map((k) => {
            const v = params[k as keyof Params];
            if (v && v !== "all") return <input key={k} type="hidden" name={k} value={v} />;
            return null;
          })}
        </form>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="label mr-1">Platform</span>
          {["all", "MT5", "NT8"].map((p) => (
            <Link
              key={p}
              href={setParam("platform", p)}
              className={chip(platform === p)}
              aria-current={platform === p ? "true" : undefined}
            >
              {p === "all" ? "Both" : p}
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="label mr-1">Type</span>
          {[
            ["all", "All"],
            ["futures", "Futures"],
            ["cfd", "CFD"],
            ["fx", "FX"],
          ].map(([v, label]) => (
            <Link key={v} href={setParam("kind", v)} className={chip(kind === v)}>
              {label}
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="label mr-1">Trade rows</span>
          {[
            ["all", "Any"],
            ["rows", "Available"],
            ["none", "Missing"],
          ].map(([v, label]) => (
            <Link key={v} href={setParam("coverage", v)} className={chip(coverage === v)}>
              {label}
            </Link>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Nothing matches those filters"
          body="Try a different platform or clear the search. Every strategy in the workspace came from one export, so an empty result means the filter is narrower than the data."
          action={
            <Link href="/workspace/library" className="btn">
              Clear filters
            </Link>
          }
        />
      ) : (
        <div className="panel overflow-hidden">
          <div className="overflow-x-auto scrollbar-thin">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Strategy</th>
                  <th>Classification</th>
                  <th>Instruments</th>
                  <th>Implementations</th>
                  <th className="text-right">Net P&L range</th>
                  <th className="text-right">Max DD range</th>
                  <th>Curve</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => {
                  const nets = s.impls.map((i) => i.totalNetPnlUsd).filter((v): v is number => v !== null);
                  const dds = s.impls.map((i) => i.maxDrawdownUsd).filter((v): v is number => v !== null);
                  const netMin = nets.length ? Math.min(...nets) : null;
                  const netMax = nets.length ? Math.max(...nets) : null;
                  const ddMax = dds.length ? Math.max(...dds) : null;
                  const withRows = s.impls.filter((i) => i.tradesAvailable).length;
                  const curve = s.impls.find((i) => i.curve.length > 1)?.curve ?? [];
                  const years = s.impls
                    .map((i) => i.firstDate)
                    .filter(Boolean)
                    .sort();
                  const lastYears = s.impls
                    .map((i) => i.lastDate)
                    .filter(Boolean)
                    .sort();
                  return (
                    <tr key={s.slug}>
                      <td>
                        <Link href={`/workspace/library/${s.slug}`} className="link font-medium">
                          {s.name}
                        </Link>
                        <div className="mt-0.5 max-w-[22rem] truncate text-[12px] text-faint" title={s.summary ?? ""}>
                          {s.summary ?? "No profile recorded."}
                        </div>
                      </td>
                      <td className="text-[12.5px] text-muted">{s.classification ?? "—"}</td>
                      <td>
                        <div className="flex flex-wrap gap-1">
                          {s.instruments.map((inst) => (
                            <span key={inst} className="tag">
                              {inst}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td>
                        <div className="flex flex-wrap gap-1">
                          {s.impls.map((i) => (
                            <Link
                              key={i.key}
                              href={`/workspace/library/${s.slug}?impl=${encodeURIComponent(i.key)}`}
                              className={`tag ${i.tradesAvailable ? "tag-accent" : ""}`}
                              title={`${i.key} · ${i.tradesAvailable ? "trade rows available" : "no trade rows"}`}
                            >
                              {i.platform}
                              {i.variantLabel ? ` · ${i.variantLabel}` : ""}
                            </Link>
                          ))}
                        </div>
                        <div className="mt-1 font-mono text-[10.5px] text-faint">
                          {years[0] ?? "?"} → {lastYears[lastYears.length - 1] ?? "?"} ·{" "}
                          {withRows}/{s.impls.length} with rows
                        </div>
                      </td>
                      <td className="num">
                        {netMin === null ? (
                          "—"
                        ) : netMin === netMax ? (
                          money(netMin, prefs.numbers)
                        ) : (
                          <span title="Range across implementations. Implementations are not summed.">
                            {money(netMin, prefs.numbers)} – {money(netMax, prefs.numbers)}
                          </span>
                        )}
                      </td>
                      <td className="num text-neg">{money(ddMax, prefs.numbers)}</td>
                      <td>
                        {curve.length > 1 ? (
                          <Sparkline points={curve} />
                        ) : (
                          <span className="text-[11px] text-faint">none</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="border-t border-line px-4 py-2.5 text-[11.5px] leading-relaxed text-faint">
            Ranges are the minimum and maximum across that strategy's implementations. They are
            shown as a range because the runs are independent records over possibly different
            periods and instruments, and summing them would report a result that never happened.
          </div>
        </div>
      )}
    </div>
  );
}
