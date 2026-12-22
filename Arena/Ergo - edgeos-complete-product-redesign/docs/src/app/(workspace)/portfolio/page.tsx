import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { combineBook } from "@/lib/analytics";
import { getCatalog, getResearchBooks } from "@/lib/data";
import { listBooks, seriesMapForKeys } from "@/lib/server-data";
import { PageHeader, Badge, Button } from "@/components/ui";
import { PortfolioWorkspace, type ResearchBookView, type SavedBookView } from "@/components/portfolio-workspace";

export const dynamic = "force-dynamic";
export const metadata = { title: "Portfolio & Books" };

export default async function PortfolioPage({ searchParams }: { searchParams: Promise<{ new?: string }> }) {
  const params = await searchParams;
  const catalog = getCatalog();
  const saved = await listBooks();
  const researchBooks = getResearchBooks();

  const savedViews: SavedBookView[] = saved.map((book) => {
    const sleeves = book.sleeves || [];
    return {
      id: book.id,
      name: book.name,
      description: book.description,
      platform: book.platform,
      riskBudget: book.riskBudget,
      sleeves,
      updatedAt: book.updatedAt.toISOString(),
      preview: sleeves.length ? combineBook(sleeves, seriesMapForKeys(sleeves.map((sleeve) => sleeve.key))) : null,
    };
  });

  const researchViews: ResearchBookView[] = researchBooks.map((book) => {
    const sleeves: ResearchBookView["sleeves"] = [];
    const unresolved: string[] = [];
    for (const name of book.strategies) {
      let match = catalog.find((strategy) => strategy.name === name && strategy.platform === book.platform);
      if (!match && name === "Gold X9") match = catalog.find((strategy) => strategy.name === "Gold X9 (Low)");
      if (match) sleeves.push({ key: match.key, name: match.name, platform: match.platform, slug: match.slug });
      else unresolved.push(name);
    }
    return { platform: book.platform, role: book.role, note: book.note, sleeves, unresolved };
  });

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow={<Badge tone="warning">Portfolio construction</Badge>}
        title="Portfolio & Books"
        description="See how strategy sleeves behave together. Combine normalized daily R, inspect correlation and drawdown, and keep the account context next to the book."
        actions={<Link href="/accounts"><Button variant="secondary">Account suitability <ArrowUpRight className="size-4" /></Button></Link>}
      />
      <div className="rounded-xl border border-border bg-subtle px-4 py-3 text-[11px] leading-5 text-muted-foreground">
        The book model sums daily R multiples at your chosen dollar allocation per 1R. It is deterministic historical research, not a synchronized intraday replay, and it does not include execution slippage beyond the source ledgers. Futures and CFD sleeves can be compared in R, but their contract sizes and feeds remain different.
      </div>
      <PortfolioWorkspace
        strategies={catalog.map((strategy) => ({
          key: strategy.key,
          slug: strategy.slug,
          name: strategy.name,
          platform: strategy.platform,
          instrument: strategy.instrument,
          assetClass: strategy.assetClass,
          normalizedAvailable: strategy.normalizedAvailable,
        }))}
        savedBooks={savedViews}
        researchBooks={researchViews}
        initialNew={params.new === "1"}
      />
    </div>
  );
}
