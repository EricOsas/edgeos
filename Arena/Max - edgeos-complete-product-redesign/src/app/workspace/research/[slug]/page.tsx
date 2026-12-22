import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getResearchCase, getStrategy, listStrategies } from "@/lib/queries";
import { getPrefs } from "@/lib/server-prefs";
import { count, money, ratio, sourceDate } from "@/lib/format";
import { CasePanel } from "@/components/research/case-panel";
import { EmptyState, EvidenceTag, SectionHeading, Stat } from "@/components/ui/kit";

export const dynamic = "force-dynamic";

export default async function ResearchCasePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const record = await getResearchCase(slug);
  if (!record) notFound();

  const [strategies, prefs] = await Promise.all([listStrategies(), getPrefs()]);
  const linkedImpl = record.implementationId
    ? strategies.flatMap((s) => s.implementations.map((i) => ({ ...i, slug: s.slug, name: s.name })))
        .find((i) => i.id === record.implementationId)
    : null;
  const linkedStrategy = record.strategyId
    ? strategies.find((s) => s.id === record.strategyId)
    : null;

  return (
    <div className="mx-auto max-w-[1500px] space-y-6">
      <Link
        href="/workspace/research"
        className="inline-flex items-center gap-1.5 text-[13px] text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft size={14} /> Research
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
        <div className="max-w-3xl">
          <div className="flex items-center gap-2">
            <span
              className={`tag ${
                record.status === "concluded" ? "tag-pos" : record.status === "abandoned" ? "tag-neg" : "tag-accent"
              }`}
            >
              {record.status}
            </span>
            <EvidenceTag kind="user" />
          </div>
          <h1 className="mt-2.5 text-[1.6rem] font-semibold leading-tight tracking-tight">
            {record.title}
          </h1>
          <p className="mt-1 font-mono text-[11.5px] text-faint">
            case/{record.slug} · opened {sourceDate(record.createdAt)} · updated{" "}
            {sourceDate(record.updatedAt)}
          </p>
        </div>
      </header>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="space-y-5">
          <section className="panel px-4 py-4 sm:px-5">
            <SectionHeading title="Thesis" description="What you expect to be true, and why." />
            <p className="mt-3 font-serif text-[15.5px] leading-relaxed">{record.thesis}</p>
          </section>

          <section className="panel border-warn/40 px-4 py-4 sm:px-5">
            <SectionHeading
              title="Falsification criterion"
              description="The recorded result that would prove the thesis wrong."
            />
            <p className="mt-3 font-serif text-[15.5px] leading-relaxed">{record.falsification}</p>
          </section>

          <section className="panel px-4 py-4 sm:px-5">
            <SectionHeading
              title="Attached evidence"
              description="The exact implementation this case points at."
            />
            {linkedImpl ? (
              <div className="mt-3 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Link href={`/workspace/library/${linkedImpl.slug}`} className="link font-medium">
                    {linkedImpl.name}
                  </Link>
                  <span className="tag tag-accent">{linkedImpl.key}</span>
                  <span className="tag">{linkedImpl.platform}</span>
                  <span className="tag">{linkedImpl.instrument}</span>
                </div>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <Stat label="Net P&L" value={money(linkedImpl.totalNetPnlUsd, prefs.numbers)} metricKey="totalNetPnl" />
                  <Stat label="Max DD" value={money(linkedImpl.maxDrawdownUsd, prefs.numbers)} tone="neg" metricKey="maxDrawdown" />
                  <Stat label="PF" value={ratio(linkedImpl.dailyProfitFactor)} metricKey="dailyProfitFactor" />
                  <Stat
                    label="Trade rows"
                    value={count(linkedImpl.closedTrades)}
                    hint={linkedImpl.tradesAvailable ? "available" : "not available"}
                    tone={linkedImpl.tradesAvailable ? undefined : "warn"}
                  />
                </div>
                <p className="text-[12.5px] leading-relaxed text-faint">
                  Period {sourceDate(linkedImpl.firstDate)} → {sourceDate(linkedImpl.lastDate)} ·{" "}
                  {linkedImpl.timezone ?? "timezone not recorded"} ·{" "}
                  <EvidenceTag kind="export" /> these are historical export figures, not the outcome
                  of this case.
                </p>
              </div>
            ) : linkedStrategy ? (
              <div className="mt-3">
                <Link href={`/workspace/library/${linkedStrategy.slug}`} className="link">
                  {linkedStrategy.name}
                </Link>
                <p className="mt-1.5 text-[13px] text-muted">
                  Linked at strategy level. Attach a specific implementation to inherit its
                  provenance.
                </p>
              </div>
            ) : (
              <div className="mt-3">
                <EmptyState
                  title="Not linked to the library"
                  body="This case stands alone. Linking it to an implementation would let the conclusion be checked against a source file and parser."
                  action={
                    <Link href="/workspace/library" className="btn">
                      Open the library
                    </Link>
                  }
                  compact
                />
              </div>
            )}
          </section>
        </div>

        <section className="panel h-fit px-4 py-4 sm:px-5">
          <SectionHeading
            title="Case record"
            description="Notes, status and conclusion are stored in the workspace database."
          />
          <div className="mt-4">
            <CasePanel
              initial={{
                id: record.id,
                slug: record.slug,
                title: record.title,
                thesis: record.thesis,
                falsification: record.falsification,
                status: record.status,
                notes: record.notes ?? [],
                conclusion: record.conclusion,
                limitations: record.limitations,
              }}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
