import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { strategyDrafts } from "@/db/schema";
import { defaultSpec, type StrategySpec } from "@/lib/builder";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = await db.select().from(strategyDrafts).orderBy(desc(strategyDrafts.updatedAt)).limit(40);
  return NextResponse.json({ drafts: rows });
}

export async function POST(request: Request) {
  try {
    const body = await request.json() as { name?: string; prompt?: string; compiler?: string; spec?: StrategySpec };
    if (!body.spec || body.spec.version !== "edgeos-research-spec/1") {
      return NextResponse.json({ error: "A valid strategy specification is required." }, { status: 400 });
    }
    const spec = { ...defaultSpec, ...body.spec, researchStatus: "not_run" as const };
    if (!spec.name.trim() || spec.riskPerTrade <= 0 || spec.targetR <= 0 || spec.stopAtr <= 0) {
      return NextResponse.json({ error: "Name, stop, target and positive trade risk are required." }, { status: 400 });
    }
    const [draft] = await db.insert(strategyDrafts).values({
      name: spec.name.trim().slice(0, 100),
      prompt: (body.prompt ?? "").slice(0, 8000),
      compiler: body.compiler === "openai" ? "openai" : "local",
      spec,
    }).returning();
    return NextResponse.json({ draft }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "The draft could not be saved." }, { status: 500 });
  }
}
