import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { researchCases } from "@/db/schema";
import { badRequest, readBody, text, validStrategyKey } from "@/lib/server-data";

export async function GET() {
  const rows = await db.select().from(researchCases).orderBy(desc(researchCases.updatedAt));
  return NextResponse.json({ cases: rows });
}

export async function POST(request: Request) {
  const body = await readBody(request);
  if (!body) return badRequest("Invalid JSON body");
  const title = text(body.title, 160);
  const strategyKey = text(body.strategyKey, 200) || null;
  if (!title) return badRequest("A title is required");
  if (strategyKey && !validStrategyKey(strategyKey)) return badRequest("Unknown strategy");
  const [created] = await db
    .insert(researchCases)
    .values({
      title,
      strategyKey,
      thesis: text(body.thesis, 10000),
      falsification: text(body.falsification, 10000),
      datasetNote: text(body.datasetNote, 5000),
      status: text(body.status, 20) || "open",
      conclusion: text(body.conclusion, 10000),
      limitations: text(body.limitations, 10000),
    })
    .returning();
  return NextResponse.json({ case: created }, { status: 201 });
}
