import { desc } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { strategyDrafts, type StrategySpec } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureSeeded();
  const rows = await db
    .select()
    .from(strategyDrafts)
    .orderBy(desc(strategyDrafts.updatedAt));
  return NextResponse.json({ drafts: rows });
}

export async function POST(req: NextRequest) {
  await ensureSeeded();
  try {
    const body = (await req.json()) as {
      name?: string;
      prompt?: string;
      compiler?: string;
      baseStrategyId?: string | null;
      spec?: StrategySpec;
    };
    if (!body.name || !body.spec) {
      return NextResponse.json({ error: "Missing draft name or spec" }, { status: 400 });
    }
    const [created] = await db
      .insert(strategyDrafts)
      .values({
        name: body.name.trim(),
        prompt: body.prompt || "",
        compiler: body.compiler || "manual",
        baseStrategyId: body.baseStrategyId ?? null,
        spec: body.spec,
      })
      .returning();
    return NextResponse.json({ draft: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create draft" }, { status: 500 });
  }
}
