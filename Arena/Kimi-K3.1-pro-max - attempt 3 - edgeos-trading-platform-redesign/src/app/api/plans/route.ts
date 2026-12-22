import { db } from "@/db";
import { deploymentPlans } from "@/db/schema";
import { desc } from "drizzle-orm";
import { getAccount } from "@/lib/research";
import { getStrategy } from "@/lib/strategies";

export const dynamic = "force-dynamic";
export async function GET() {
  const plans = await db.select().from(deploymentPlans).orderBy(desc(deploymentPlans.updatedAt));
  return Response.json({ plans });
}
export async function POST(request: Request) {
  try {
    const body = await request.json() as { name?: string; accountId?: string; bookName?: string; sleeveIds?: string[]; intendedRisk?: number; notes?: string };
    if (!body.name?.trim() || !getAccount(body.accountId ?? "") || !body.bookName || !body.sleeveIds?.length || body.sleeveIds.some((id) => !getStrategy(id)) || !(Number(body.intendedRisk) > 0)) return Response.json({ error: "Choose an account, a book and a positive intended risk amount." }, { status: 400 });
    const [plan] = await db.insert(deploymentPlans).values({ name: body.name.trim().slice(0, 120), accountId: body.accountId!, bookName: body.bookName, sleeveIds: body.sleeveIds, intendedRisk: Number(body.intendedRisk), notes: body.notes ?? "", status: "planned" }).returning();
    return Response.json({ plan }, { status: 201 });
  } catch { return Response.json({ error: "The deployment plan could not be saved." }, { status: 400 }); }
}
