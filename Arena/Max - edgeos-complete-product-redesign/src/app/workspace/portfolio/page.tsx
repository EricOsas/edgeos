import Link from "next/link";
import { listBooks, listStrategies } from "@/lib/queries";
import { getPrefs } from "@/lib/server-prefs";
import { combinedBookStats } from "@/lib/portfolio";
import { money, sourceDate } from "@/lib/format";
import { BookBuilder } from "@/components/portfolio/book-builder";
import { EquityChart } from "@/components/charts/equity-chart";
import { EmptyState, EvidenceTag, SectionHeading, Stat } from "@/components/ui/kit";

export const dynamic = "force-dynamic";
export const metadata = { title: "Books" };

export default async function PortfolioPage() {
  const [strategies, savedBooks, prefs] = await Promise.all([
    listStrategies(),
    listBooks(),
    getPrefs(),
  ]);

  const impls = strategies.flatMap((s) => s.implementations.map((i) => ({ ...i, slug: s.slug, name: s.name })));

  const options = impls
    .filter((i) => i.curve.length > 1)
    .map((i) => ({
      key: i.key,
      label: `${i.name} · ${i.platform}${i.variantLabel ? ` · ${i.variantLabel}` : ""} · ${i.instrument}`,
      net: i.totalNetPnlUsd,
      dd: i.maxDrawdownUsd,
      hasCurve: true,
    }));

  const bookSummaries = savedBooks.map((book) => {
    const sleeves = book.sleeves.map((s) => ({ impl: s.impl, weight: s.weight }));
    const stats = sleeves.length ? combinedBookStats(sleeves) : null;
    return { book, stats };
  });

  return (
    <div className="mx-auto max-w-[1500px] space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Books</h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
            A book is a configuration you wrote: which sleeves go together and at what weight. The
            combined line below is a construction from recorded curves, not a portfolio that exists
            at a broker.
          </p>
        </div>
        <EvidenceTag kind="user" />
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="panel px-4 py-3.5">
          <Stat label="Books saved" value={String(savedBooks.length)} hint="your configurations" />
        </div>
        <div className="panel px-4 py-3.5">
          <Stat label="Eligible sleeves" value={String(options.length)} hint="implementations with a curve" />
        </div>
        <div className="panel px-4 py-3.5">
          <Stat label="Distinct instruments" value={String(new Set(impls.map((i) => i.instrument)).size)} hint="futures, CFD and FX kept apart" />
        </div>
        <div className="panel px-4 py-3.5">
          <Stat label="Books at a broker" value="—" hint="no live allocation data in this workspace" tone="muted" />
        </div>
      </div>

      <section className="panel px-4 py-4 sm:px-5">
        <SectionHeading
          title="Build a book"
          description="Weights are shares of historical risk. Each sleeve is scaled so its own recorded drawdown equals one unit before weighting, which is the only way to compare a gold CFD sleeve with a Nasdaq futures sleeve."
        />
        <div className="mt-4">
          <BookBuilder options={options} />
        </div>
      </section>

      {bookSummaries.length > 0 ? (
        <section className="space-y-4">
          <SectionHeading
            title="Saved books"
            description="Recomputed from the stored sleeves every time you open this page."
          />
          {bookSummaries.map(({ book, stats }) => (
            <div key={book.id} className="panel px-4 py-4 sm:px-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-3">
                <div>
                  <h3 className="text-[15px] font-semibold">{book.name}</h3>
                  <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-muted">{book.objective}</p>
                </div>
                <div className="text-right">
                  <div className="label">Created</div>
                  <div className="font-mono text-[12px]">{sourceDate(book.createdAt)}</div>
                </div>
              </div>

              {stats ? (
                <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
                  <div>
                    <EquityChart points={stats.curve} height={220} showDrawdown={false} />
                    <p className="mt-2 text-[11.5px] leading-relaxed text-faint">{stats.method}</p>
                  </div>
                  <div>
                    <div className="grid grid-cols-2 gap-4">
                      <Stat label="Combined net" value={`${stats.stats.final.toFixed(1)} u`} hint="risk units, not USD" />
                      <Stat label="Combined max DD" value={`${stats.stats.maxDrawdown.toFixed(2)} u`} tone="neg" />
                    </div>
                    <table className="data-table mt-4">
                      <thead>
                        <tr>
                          <th>Sleeve</th>
                          <th className="text-right">Weight</th>
                          <th className="text-right">Standalone net</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stats.sleeves.map((s) => (
                          <tr key={s.key}>
                            <td className="font-mono text-[11.5px]">{s.key}</td>
                            <td className="num">{s.weight.toFixed(1)}%</td>
                            <td className={`num ${(s.standaloneNet ?? 0) >= 0 ? "text-pos" : "text-neg"}`}>
                              {money(s.standaloneNet, prefs.numbers)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="mt-4">
                  <EmptyState
                    title="Sleeves no longer available"
                    body="One or more implementations in this book are missing from the library."
                    compact
                  />
                </div>
              )}
            </div>
          ))}
        </section>
      ) : (
        <EmptyState
          title="No books saved yet"
          body={
            <>
              Nothing has been configured, and no example book has been seeded for you. When you
              save one, it is stored as your record and recomputed from the same exports the library
              uses.
            </>
          }
          action={
            <Link href="/workspace/library" className="btn">
              Review the library first
            </Link>
          }
        />
      )}
    </div>
  );
}
