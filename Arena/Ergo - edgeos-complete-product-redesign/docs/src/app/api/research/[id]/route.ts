import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { researchCases, researchNotes } from "@/db/schema";
import { badRequest, getResearch, getResearchNotes, readBody, text, validStrategyKey } from "@/lib/server-data";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = await getResearch(id);
  if (!item) return NextResponse.json({ error: "Research case not found" }, { status: 404 });
  const notes = await getResearchNotes(id);
  return NextResponse.json({ case: item, notes });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await readBody(request);
  if (!body) return badRequest("Invalid JSON body");
  const existing = await getResearch(id);
  if (!existing) return NextResponse.json({ error: "Research case not found" }, { status: 404 });
  const strategyKey = body.strategyKey === undefined ? existing.strategyKey : text(body.strategyKey, 200) || null;
  if (strategyKey && !validStrategyKey(strategyKey)) return badRequest("Unknown strategy");
  const [updated] = await db
    .update(researchCases)
    .set({
      title: body.title === undefined ? existing.title : text(body.title, 160) || existing.title,
      strategyKey,
      thesis: body.thesis === undefined ? existing.thesis : text(body.thesis, 10000),
      falsification: body.falsification === undefined ? existing.falsification : text(body.falsification, 10000),
      datasetNote: body.datasetNote === undefined ? existing.datasetNote : text(body.datasetNote, 5000),
      status: body.status === undefined ? existing.status : text(body.status, 20),
      conclusion: body.conclusion === undefined ? existing.conclusion : text(body.conclusion, 10000),
      limitations: body.limitations === undefined ? existing.limitations : text(body.limitations, 10000),
      updatedAt: new Date(),
    })
    .where(eq(researchCases.id, id))
    .returning();
  return NextResponse.json({ case: updated });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await db.delete(researchCases).where(eq(researchCases.id, id));
  return NextResponse.json({ ok: true });
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await readBody(request);
  if (!body) return badRequest("Invalid JSON body");
  const note = text(body.note, 10000);
  if (!note) return badRequest("A note is required");
  const existing = await getResearch(id);
  if (!existing) return NextResponse.json({ error: "Research case not found" }, { status: 404 });
  const [created] = await db.insert(researchNotes).values({ caseId: id, body: note }).returning();
  await db.update(researchCases).set({ updatedAt: new Date() }).where(eq(researchCases.id, id));
  return NextResponse.json({ note: created }, { status: 201 });
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await readBody(request);
  if (!body) return badRequest("Invalid JSON body");
  const noteId = text(body.noteId, 80);
  if (!noteId) return badRequest("A note ID is required");
  await db.delete(researchNotes).where(eq(researchNotes.id, noteId));
  return NextResponse.json({ ok: true });
}

export { desc };
