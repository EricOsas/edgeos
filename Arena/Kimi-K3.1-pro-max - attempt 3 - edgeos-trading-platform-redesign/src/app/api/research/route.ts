import { db } from "@/db";
import { researchCases } from "@/db/schema";
import { desc } from "drizzle-orm";
import { getStrategy } from "@/lib/strategies";

export const dynamic = "force-dynamic";
export async function GET() {
  const cases = await db.select().from(researchCases).orderBy(desc(researchCases.updatedAt));
  return Response.json({ cases });
}
export async function POST(request: Request) {
  try {
    const body = await request.json() as Record<string, string>;
    if (!body.title?.trim() || !body.thesis?.trim() || !body.falsification?.trim() || !getStrategy(body.strategyId)) return Response.json({ error: "Add a title, a registered strategy, a thesis and a falsification criterion." }, { status: 400 });
    const [created] = await db.insert(researchCases).values({ title: body.title.trim().slice(0, 140), strategyId: body.strategyId, thesis: body.thesis.trim(), falsification: body.falsification.trim(), notes: body.notes ?? "", status: "open" }).returning();
    return Response.json({ case: created }, { status: 201 });
  } catch { return Response.json({ error: "The research case could not be created." }, { status: 400 }); }
}
