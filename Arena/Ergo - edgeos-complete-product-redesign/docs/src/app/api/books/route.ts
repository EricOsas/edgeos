import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { books, strategyDrafts } from "@/db/schema";
import { badRequest, parseSleeves, readBody, text } from "@/lib/server-data";

export async function GET() {
  const rows = await db.select().from(books).orderBy(desc(books.updatedAt));
  return NextResponse.json({ books: rows });
}

export async function POST(request: Request) {
  const body = await readBody(request);
  if (!body) return badRequest("Invalid JSON body");
  const name = text(body.name, 160);
  const sleeves = parseSleeves(body.sleeves);
  const riskBudget = Number(body.riskBudget);
  if (!name) return badRequest("A book name is required");
  if (!sleeves || sleeves.length === 0) return badRequest("Add at least one valid strategy sleeve");
  if (!Number.isFinite(riskBudget) || riskBudget <= 0 || riskBudget > 1_000_000) return badRequest("Risk budget must be between 0 and 1,000,000");
  const [created] = await db
    .insert(books)
    .values({
      name,
      description: text(body.description, 2000) || null,
      platform: text(body.platform, 20) || "mixed",
      riskBudget: String(riskBudget),
      sleeves,
    })
    .returning();
  return NextResponse.json({ book: created }, { status: 201 });
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return badRequest("A book ID is required");
  await db.delete(books).where(eq(books.id, id));
  return NextResponse.json({ ok: true });
}

export async function GET_DRAFTS() {
  const rows = await db.select().from(strategyDrafts).orderBy(desc(strategyDrafts.updatedAt));
  return NextResponse.json({ drafts: rows });
}
