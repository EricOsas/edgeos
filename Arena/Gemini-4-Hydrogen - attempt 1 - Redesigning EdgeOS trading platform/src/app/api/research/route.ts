import { desc } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { researchCases } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureSeeded();
  const rows = await db
    .select()
    .from(researchCases)
    .orderBy(desc(researchCases.updatedAt));
  return NextResponse.json({ cases: rows });
}

export async function POST(req: NextRequest) {
  await ensureSeeded();
  try {
    const body = (await req.json()) as {
      title?: string;
      strategyId?: string;
      thesis?: string;
      falsificationCriterion?: string;
    };
    if (!body.title?.trim() || !body.strategyId || !body.thesis?.trim()) {
      return NextResponse.json(
        { error: "Title, linked strategy, and thesis are required" },
        { status: 400 }
      );
    }
    const [created] = await db
      .insert(researchCases)
      .values({
        title: body.title.trim(),
        strategyId: body.strategyId,
        status: "active",
        thesis: body.thesis.trim(),
        falsificationCriterion:
          body.falsificationCriterion?.trim() ||
          "Reject if out-of-sample expectancy drops below 0.10R or max drawdown exceeds 20R.",
        notes: [],
        messages: [],
      })
      .returning();
    return NextResponse.json({ researchCase: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create research case" }, { status: 500 });
  }
}
