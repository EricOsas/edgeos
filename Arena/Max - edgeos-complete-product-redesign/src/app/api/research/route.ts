import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { researchCases, strategies, strategyImplementations } from "@/db/schema";

export const dynamic = "force-dynamic";

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 48) || "case";

export async function GET() {
  const rows = await db.select().from(researchCases).orderBy(desc(researchCases.updatedAt));
  return NextResponse.json({ cases: rows });
}

/** Creates a research case. The thesis and falsification criterion are required. */
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const title = String(body.title ?? "").trim();
  const thesis = String(body.thesis ?? "").trim();
  const falsification = String(body.falsification ?? "").trim();

  if (title.length < 3) {
    return NextResponse.json({ error: "Give the case a title of at least 3 characters." }, { status: 400 });
  }
  if (thesis.length < 10) {
    return NextResponse.json(
      { error: "Write a thesis of at least 10 characters: what do you expect to be true, and why?" },
      { status: 400 },
    );
  }
  if (falsification.length < 10) {
    return NextResponse.json(
      { error: "Write a falsification criterion of at least 10 characters: what result would prove the thesis wrong?" },
      { status: 400 },
    );
  }

  let strategyId: number | null = null;
  let implementationId: number | null = null;

  const strategySlug = String(body.strategySlug ?? "").trim();
  const implKey = String(body.implementationKey ?? "").trim();

  if (strategySlug) {
    const s = await db.select().from(strategies).where(eq(strategies.slug, strategySlug)).limit(1);
    if (s[0]) strategyId = s[0].id;
  }
  if (implKey) {
    const i = await db
      .select()
      .from(strategyImplementations)
      .where(eq(strategyImplementations.key, implKey))
      .limit(1);
    if (i[0]) {
      implementationId = i[0].id;
      strategyId = i[0].strategyId;
    }
  }

  const base = slugify(title);
  const suffix = Math.random().toString(36).slice(2, 6);
  const slug = `${base}-${suffix}`;

  const [created] = await db
    .insert(researchCases)
    .values({
      slug,
      title,
      thesis,
      falsification,
      strategyId,
      implementationId,
      status: "open",
    })
    .returning();

  return NextResponse.json({ case: created }, { status: 201 });
}

export async function PATCH(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const slug = String(body.slug ?? "");
  if (!slug) return NextResponse.json({ error: "slug is required." }, { status: 400 });

  const existing = await db.select().from(researchCases).where(eq(researchCases.slug, slug)).limit(1);
  const current = existing[0];
  if (!current) return NextResponse.json({ error: "Case not found." }, { status: 404 });

  const patch: Partial<typeof researchCases.$inferInsert> = {
    updatedAt: new Date(),
  };
  if (typeof body.status === "string" && ["open", "concluded", "abandoned"].includes(body.status)) {
    patch.status = body.status;
  }
  if (typeof body.conclusion === "string") patch.conclusion = body.conclusion;
  if (typeof body.limitations === "string") patch.limitations = body.limitations;
  if (typeof body.note === "string" && body.note.trim().length > 0) {
    patch.notes = [
      ...(current.notes ?? []),
      { at: new Date().toISOString(), body: body.note.trim().slice(0, 2000) },
    ];
  }

  const [updated] = await db
    .update(researchCases)
    .set(patch)
    .where(eq(researchCases.id, current.id))
    .returning();

  return NextResponse.json({ case: updated });
}

export async function DELETE(request: Request) {
  const url = new URL(request.url);
  const slug = url.searchParams.get("slug");
  if (!slug) return NextResponse.json({ error: "slug is required." }, { status: 400 });
  const deleted = await db.delete(researchCases).where(eq(researchCases.slug, slug)).returning();
  if (deleted.length === 0) return NextResponse.json({ error: "Case not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}


