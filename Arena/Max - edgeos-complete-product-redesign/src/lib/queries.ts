import { and, asc, desc, eq, inArray, like, or, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  accounts,
  bookSleeves,
  books,
  deploymentPlans,
  researchCases,
  strategies,
  strategyImplementations,
  strategyProfiles,
  strategyTrades,
} from "@/db/schema";

export type Implementation = typeof strategyImplementations.$inferSelect;
export type Strategy = typeof strategies.$inferSelect;
export type Profile = typeof strategyProfiles.$inferSelect;
export type Account = typeof accounts.$inferSelect;
export type ResearchCase = typeof researchCases.$inferSelect;

export type StrategyWithImplementations = Strategy & {
  implementations: (Implementation & { profile: Profile | null })[];
};

const withProfile = async (rows: Implementation[]) => {
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.id);
  const profiles = await db
    .select()
    .from(strategyProfiles)
    .where(inArray(strategyProfiles.implementationId, ids));
  const byId = new Map(profiles.map((p) => [p.implementationId, p]));
  return rows.map((r) => ({ ...r, profile: byId.get(r.id) ?? null }));
};

/** All canonical strategies with their platform implementations attached. */
export async function listStrategies(): Promise<StrategyWithImplementations[]> {
  const [rows, impls] = await Promise.all([
    db.select().from(strategies).orderBy(asc(strategies.name)),
    db.select().from(strategyImplementations).orderBy(asc(strategyImplementations.key)),
  ]);
  const enriched = await withProfile(impls);
  const grouped = new Map<number, StrategyWithImplementations>();
  for (const s of rows) grouped.set(s.id, { ...s, implementations: [] });
  for (const impl of enriched) {
    const target = grouped.get(impl.strategyId);
    if (target) target.implementations.push(impl);
  }
  return [...grouped.values()].filter((s) => s.implementations.length > 0);
}

export async function getStrategy(slug: string): Promise<StrategyWithImplementations | null> {
  const rows = await db.select().from(strategies).where(eq(strategies.slug, slug)).limit(1);
  const strategy = rows[0];
  if (!strategy) return null;
  const impls = await db
    .select()
    .from(strategyImplementations)
    .where(eq(strategyImplementations.strategyId, strategy.id))
    .orderBy(asc(strategyImplementations.key));
  return { ...strategy, implementations: await withProfile(impls) };
}

export async function getImplementation(key: string): Promise<{
  impl: Implementation;
  strategy: Strategy;
  profile: Profile | null;
} | null> {
  const rows = await db
    .select()
    .from(strategyImplementations)
    .where(eq(strategyImplementations.key, key))
    .limit(1);
  const impl = rows[0];
  if (!impl) return null;
  const strategy = (
    await db.select().from(strategies).where(eq(strategies.id, impl.strategyId)).limit(1)
  )[0];
  if (!strategy) return null;
  const profile = (
    await db
      .select()
      .from(strategyProfiles)
      .where(eq(strategyProfiles.implementationId, impl.id))
      .limit(1)
  )[0];
  return { impl, strategy, profile: profile ?? null };
}

export type TradeFilters = {
  implementationId: number;
  from?: string;
  to?: string;
  side?: "LONG" | "SHORT" | "WIN" | "LOSS";
  limit?: number;
  offset?: number;
};

export async function listTrades(filters: TradeFilters) {
  const { implementationId, from, to, side, limit = 100, offset = 0 } = filters;
  const conditions = [eq(strategyTrades.implementationId, implementationId)];
  if (from) conditions.push(sql`${strategyTrades.entryTs} >= ${from}::date`);
  if (to) conditions.push(sql`${strategyTrades.entryTs} <= ${to}::date`);
  if (side === "LONG" || side === "SHORT") conditions.push(eq(strategyTrades.side, side));
  if (side === "WIN") conditions.push(sql`${strategyTrades.netPnl} > 0`);
  if (side === "LOSS") conditions.push(sql`${strategyTrades.netPnl} < 0`);

  const where = and(...conditions);
  const [rows, total] = await Promise.all([
    db
      .select()
      .from(strategyTrades)
      .where(where)
      .orderBy(desc(strategyTrades.entryTs))
      .limit(limit)
      .offset(offset),
    db
      .select({ n: sql<number>`count(*)::int` })
      .from(strategyTrades)
      .where(where)
      .then((r) => r[0]?.n ?? 0),
  ]);
  return { rows, total };
}

/** Deterministic roll-up of a trade list. Used for the trade panel only. */
export function summariseTrades(rows: { netPnl: number; side: string }[]) {
  const wins = rows.filter((r) => r.netPnl > 0);
  const losses = rows.filter((r) => r.netPnl < 0);
  const net = rows.reduce((a, r) => a + r.netPnl, 0);
  const grossWin = wins.reduce((a, r) => a + r.netPnl, 0);
  const grossLoss = Math.abs(losses.reduce((a, r) => a + r.netPnl, 0));
  return {
    n: rows.length,
    net,
    wins: wins.length,
    losses: losses.length,
    winRate: rows.length ? (wins.length / rows.length) * 100 : null,
    profitFactor: grossLoss > 0 ? grossWin / grossLoss : null,
    avg: rows.length ? net / rows.length : null,
    best: rows.length ? Math.max(...rows.map((r) => r.netPnl)) : null,
    worst: rows.length ? Math.min(...rows.map((r) => r.netPnl)) : null,
  };
}

export async function listAccounts(): Promise<Account[]> {
  return db.select().from(accounts).orderBy(asc(accounts.id));
}

export async function listResearchCases(): Promise<ResearchCase[]> {
  return db.select().from(researchCases).orderBy(desc(researchCases.updatedAt));
}

export async function getResearchCase(slug: string): Promise<ResearchCase | null> {
  const rows = await db
    .select()
    .from(researchCases)
    .where(eq(researchCases.slug, slug))
    .limit(1);
  return rows[0] ?? null;
}

export type BookWithSleeves = typeof books.$inferSelect & {
  sleeves: (typeof bookSleeves.$inferSelect & { impl: Implementation; strategy: Strategy })[];
};

export async function listBooks(): Promise<BookWithSleeves[]> {
  const allBooks = await db.select().from(books).orderBy(asc(books.createdAt));
  if (allBooks.length === 0) return [];
  const sleeves = await db
    .select()
    .from(bookSleeves)
    .where(
      inArray(
        bookSleeves.bookId,
        allBooks.map((b) => b.id),
      ),
    );
  const implIds = [...new Set(sleeves.map((s) => s.implementationId))];
  const impls = implIds.length
    ? await db.select().from(strategyImplementations).where(inArray(strategyImplementations.id, implIds))
    : [];
  const strategyIds = [...new Set(impls.map((i) => i.strategyId))];
  const strats = strategyIds.length
    ? await db.select().from(strategies).where(inArray(strategies.id, strategyIds))
    : [];
  const implById = new Map(impls.map((i) => [i.id, i]));
  const stratById = new Map(strats.map((s) => [s.id, s]));

  return allBooks.map((b) => ({
    ...b,
    sleeves: sleeves
      .filter((s) => s.bookId === b.id)
      .map((s) => {
        const impl = implById.get(s.implementationId)!;
        return { ...s, impl, strategy: stratById.get(impl.strategyId)! };
      }),
  }));
}

export async function listDeploymentPlans() {
  const plans = await db.select().from(deploymentPlans).orderBy(desc(deploymentPlans.createdAt));
  if (plans.length === 0) return [];
  const impls = await db
    .select()
    .from(strategyImplementations)
    .where(
      inArray(
        strategyImplementations.id,
        plans.map((p) => p.implementationId),
      ),
    );
  const implById = new Map(impls.map((i) => [i.id, i]));
  return plans.map((p) => ({ ...p, impl: implById.get(p.implementationId) ?? null }));
}

/** Account activity whose order comment names a strategy. Real observed evidence. */
export function observedStrategyMentions(account: Account) {
  const entries: { strategy: string; comment: string; time: string; kind: string }[] = [];
  const push = (list: unknown[], kind: string) => {
    for (const raw of list) {
      const item = raw as { comment?: string; timeText?: string };
      if (item?.comment) {
        entries.push({
          strategy: item.comment.split(" by ")[0].split("[")[0].trim(),
          comment: item.comment,
          time: item.timeText ?? "",
          kind,
        });
      }
    }
  };
  push(account.openOrders ?? [], "open order");
  push(account.recentHistory ?? [], "history");
  push(account.openTrades ?? [], "open trade");
  return entries;
}
