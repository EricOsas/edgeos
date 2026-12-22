import Link from "next/link";
import { listResearchCases, listStrategies } from "@/lib/queries";
import { getPrefs } from "@/lib/server-prefs";
import { sourceDateTime } from "@/lib/format";
import { EmptyState, EvidenceTag, SectionHeading } from "@/components/ui/kit";

export const dynamic = "force-dynamic";
export const metadata = { title: "Research" };

export default async function ResearchPage() {
  const [cases, strategies, prefs] = await Promise.all([
    listResearchCases(),
    listStrategies(),
    getPrefs(),
  ]);

  const byStrategyId = new Map(strategies.map((s) => [s.id, s]));
  const implById = new Map(
    strategies.flatMap((s) => s.implementations.map((i) => [i.id, { ...i, slug: s.slug, name: s.name }])),
  );

  const open = cases.filter((c) => c.status === "open");
  const concluded = cases.filter((c) => c.status === "concluded");
  const abandoned = cases.filter((c) => c.status === "abandoned");

  return (
    <div className="mx-auto max-w-[1500px] space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Research</h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
            Each case holds a thesis, the criterion that would break it, the strategy it points at,
            and what you concluded. It is a record you can revisit, not a conversation you scroll
            back through.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <EvidenceTag kind="user" />
          <Link href="/workspace/builder" className="btn btn-primary">
            New case
          </Link>
        </div>
      </div>

      <section className="panel grid grid-cols-3 divide-x divide-[var(--line)] overflow-hidden">
        <div className="px-4 py-3.5">
          <div className="label">Open</div>
          <div className="mt-1 font-mono text-xl tabular-nums">{open.length}</div>
        </div>
        <div className="px-4 py-3.5">
          <div className="label">Concluded</div>
          <div className="mt-1 font-mono text-xl tabular-nums">{concluded.length}</div>
        </div>
        <div className="px-4 py-3.5">
          <div className="label">Abandoned</div>
          <div className="mt-1 font-mono text-xl tabular-nums">{abandoned.length}</div>
        </div>
      </section>

      {cases.length === 0 ? (
        <EmptyState
          title="No research cases yet"
          body={
            <>
              Nothing has been written down here, and EdgeOS has not filled the space with an
              example: a seeded case would look exactly like one you wrote. Start with the idea you
              are actually testing.
            </>
          }
          action={
            <>
              <Link href="/workspace/builder" className="btn btn-primary">
                Write the first case
              </Link>
              <Link href="/workspace/library" className="btn">
                Browse the library first
              </Link>
            </>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {cases.map((c) => {
            const linked = c.implementationId ? implById.get(c.implementationId) : null;
            const linkedStrategy = c.strategyId ? byStrategyId.get(c.strategyId) : null;
            const tone =
              c.status === "concluded" ? "tag-pos" : c.status === "abandoned" ? "tag-neg" : "tag-accent";
            return (
              <Link
                key={c.id}
                href={`/workspace/research/${c.slug}`}
                className="panel group flex flex-col px-4 py-4 transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-md)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`tag ${tone}`}>{c.status}</span>
                  <span className="font-mono text-[11px] text-faint">
                    {sourceDateTime(c.updatedAt).split(",")[0]}
                  </span>
                </div>
                <h2 className="mt-2.5 text-[15px] font-semibold leading-snug group-hover:text-accent">
                  {c.title}
                </h2>
                <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-muted">{c.thesis}</p>
                <div className="mt-auto pt-3.5">
                  <div className="label">Falsified by</div>
                  <p className="mt-1 line-clamp-2 text-[12.5px] leading-relaxed text-faint">
                    {c.falsification}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5 border-t border-line pt-2.5">
                    {linked ? (
                      <span className="tag tag-accent">{linked.key}</span>
                    ) : linkedStrategy ? (
                      <span className="tag">{linkedStrategy.name}</span>
                    ) : (
                      <span className="tag">no library link</span>
                    )}
                    {(c.notes ?? []).length > 0 ? (
                      <span className="tag">{(c.notes ?? []).length} notes</span>
                    ) : null}
                    {c.conclusion ? <span className="tag tag-pos">conclusion written</span> : null}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <section className="panel px-4 py-4 sm:px-5">
        <SectionHeading
          title="How cases relate to the rest of the workspace"
          description="A case can point at exactly one implementation. It never becomes a second copy of that strategy."
        />
        <ul className="mt-3 space-y-2 text-[13px] leading-relaxed text-muted">
          <li>
            <Link href="/workspace/library" className="link">
              Library
            </Link>{" "}
            holds the strategy identity, its implementations and their recorded results.
          </li>
          <li>
            <Link href="/workspace/builder" className="link">
              Builder
            </Link>{" "}
            turns an idea into a case with a falsification criterion.
          </li>
          <li>
            <Link href="/workspace/portfolio" className="link">
              Books
            </Link>{" "}
            combine implementations you have already researched; a case does not belong to a book.
          </li>
        </ul>
      </section>
    </div>
  );
}
