import type { Metadata } from "next";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { SettingsForm } from "@/components/settings/settings-form";

export const metadata: Metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

async function datasetInfo() {
  const rows = await db
    .select({
      strategies: sql<number>`(select count(*)::int from strategies)`,
      implementations: sql<number>`(select count(*)::int from strategy_implementations)`,
      trades: sql<number>`(select count(*)::int from strategy_trades)`,
      accounts: sql<number>`(select count(*)::int from accounts)`,
      generated: sql<string | null>`(select max(generated_utc) from strategy_implementations)`,
      books: sql<number>`(select count(*)::int from books)`,
      cases: sql<number>`(select count(*)::int from research_cases)`,
    })
    .from(sql`(select 1)`);
  return rows[0];
}

export default async function SettingsPage() {
  const info = await datasetInfo();
  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
          These choices apply to this browser and follow you across the workspace. Nothing here is
          sent to a server; the settings live in a cookie and local storage.
        </p>
      </div>
      <SettingsForm info={info} />
    </div>
  );
}
