import { db } from "@/db";
import { builderDrafts } from "@/db/schema";
import { desc } from "drizzle-orm";

export const dynamic = "force-dynamic";
export async function GET() {
  const drafts = await db.select().from(builderDrafts).orderBy(desc(builderDrafts.updatedAt));
  return Response.json({ drafts });
}
export async function POST(request: Request) {
  try {
    const body = await request.json() as { name?: string; hypothesis?: string; falsification?: string; platform?: string; instrument?: string; timeframe?: string; specification?: Record<string, string> };
    if (!body.name?.trim() || !body.hypothesis?.trim() || !body.instrument || !body.timeframe) return Response.json({ error: "Name, hypothesis, instrument and timeframe are required." }, { status: 400 });
    const [draft] = await db.insert(builderDrafts).values({ name: body.name.trim().slice(0, 120), hypothesis: body.hypothesis.trim(), falsification: body.falsification ?? "", platform: body.platform === "NT8" ? "NT8" : "MT5", instrument: body.instrument, timeframe: body.timeframe, specification: body.specification ?? {} }).returning();
    return Response.json({ draft }, { status: 201 });
  } catch { return Response.json({ error: "The draft could not be saved." }, { status: 400 }); }
}
