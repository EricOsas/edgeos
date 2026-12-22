import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { strategyDrafts } from "@/db/schema";
import { badRequest, readBody, text } from "@/lib/server-data";

const SPEC_KEYS = ["market", "platform", "timeframe", "entry", "exit", "risk", "parameters", "exportPlan"] as const;

export async function GET() {
  const rows = await db.select().from(strategyDrafts).orderBy(desc(strategyDrafts.updatedAt));
  return NextResponse.json({ drafts: rows });
}

export async function POST(request: Request) {
  const body = await readBody(request);
  if (!body) return badRequest("Invalid JSON body");
  const name = text(body.name, 160);
  if (!name) return badRequest("A draft name is required");
  const specification: Record<string, string> = {};
  const rawSpec = (body.specification || {}) as Record<string, unknown>;
  for (const key of SPEC_KEYS) specification[key] = text(rawSpec[key], 5000);
  const [created] = await db
    .insert(strategyDrafts)
    .values({
      name,
      thesis: text(body.thesis, 10000),
      falsification: text(body.falsification, 10000),
      specification,
      status: text(body.status, 20) || "draft",
    })
    .returning();
  return NextResponse.json({ draft: created }, { status: 201 });
}

export async function PATCH(request: Request) {
  const body = await readBody(request);
  if (!body) return badRequest("Invalid JSON body");
  const id = text(body.id, 80);
  if (!id) return badRequest("A draft ID is required");
  const specification: Record<string, string> = {};
  const rawSpec = (body.specification || {}) as Record<string, unknown>;
  for (const key of SPEC_KEYS) specification[key] = text(rawSpec[key], 5000);
  const [updated] = await db
    .update(strategyDrafts)
    .set({
      name: text(body.name, 160) || "Untitled draft",
      thesis: text(body.thesis, 10000),
      falsification: text(body.falsification, 10000),
      specification,
      status: text(body.status, 20) || "draft",
      updatedAt: new Date(),
    })
    .where(eq(strategyDrafts.id, id))
    .returning();
  return NextResponse.json({ draft: updated });
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return badRequest("A draft ID is required");
  await db.delete(strategyDrafts).where(eq(strategyDrafts.id, id));
  return NextResponse.json({ ok: true });
}
