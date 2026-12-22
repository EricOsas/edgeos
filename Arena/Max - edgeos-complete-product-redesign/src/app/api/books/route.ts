import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { bookSleeves, books, strategyImplementations } from "@/db/schema";
import { combinedBookStats } from "@/lib/portfolio";

export const dynamic = "force-dynamic";

/**
 * Combines real equity curves into a book.
 *
 * Every input curve comes from a recorded export. The combination is a
 * deterministic weighted sum, computed here rather than in the browser, and the
 * result is labelled as a historical combination — not as an account result.
 */
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const raw = Array.isArray(body.sleeves) ? body.sleeves : [];
  const sleeves = raw
    .map((s) => ({
      key: String((s as { key?: unknown }).key ?? ""),
      weight: Number((s as { weight?: unknown }).weight ?? 0),
    }))
    .filter((s) => s.key && Number.isFinite(s.weight) && s.weight > 0);

  if (sleeves.length === 0) {
    return NextResponse.json({ error: "Add at least one sleeve with a weight above zero." }, { status: 400 });
  }
  if (sleeves.length > 8) {
    return NextResponse.json({ error: "A book holds at most 8 sleeves." }, { status: 400 });
  }

  const all = await db.select().from(strategyImplementations);
  const byKey = new Map(all.map((i) => [i.key, i]));
  const missing = sleeves.filter((s) => !byKey.has(s.key)).map((s) => s.key);
  if (missing.length) {
    return NextResponse.json({ error: `Unknown implementation: ${missing.join(", ")}` }, { status: 404 });
  }

  const stats = combinedBookStats(
    sleeves.map((s) => ({ impl: byKey.get(s.key)!, weight: s.weight })),
  );

  return NextResponse.json(stats);
}

/** Saves a book: the operator's own configuration, never presented as evidence. */
export async function PUT(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const name = String(body.name ?? "").trim();
  const objective = String(body.objective ?? "").trim();
  const raw = Array.isArray(body.sleeves) ? body.sleeves : [];
  const sleeves = raw
    .map((s) => ({
      key: String((s as { key?: unknown }).key ?? ""),
      weight: Number((s as { weight?: unknown }).weight ?? 0),
    }))
    .filter((s) => s.key && Number.isFinite(s.weight) && s.weight > 0);

  if (name.length < 3) {
    return NextResponse.json({ error: "Give the book a name of at least 3 characters." }, { status: 400 });
  }
  if (sleeves.length === 0) {
    return NextResponse.json({ error: "Add at least one sleeve." }, { status: 400 });
  }

  const totalWeight = sleeves.reduce((a, s) => a + s.weight, 0);
  const normalised = sleeves.map((s) => ({ ...s, weight: (s.weight / totalWeight) * 100 }));

  const all = await db.select().from(strategyImplementations);
  const byKey = new Map(all.map((i) => [i.key, i]));
  const implIds = normalised.map((s) => byKey.get(s.key)?.id).filter((v): v is number => !!v);
  if (implIds.length !== normalised.length) {
    return NextResponse.json({ error: "One sleeve references an unknown implementation." }, { status: 404 });
  }

  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 40);
  const slug = `${base || "book"}-${Math.random().toString(36).slice(2, 6)}`;

  const [book] = await db
    .insert(books)
    .values({
      slug,
      name,
      objective: objective || "No objective recorded yet.",
      constraints: {
        note: "Configured in EdgeOS. Weights are a plan, not an allocation at a broker.",
        savedAt: new Date().toISOString(),
      },
      status: "configured",
    })
    .returning();

  await db.insert(bookSleeves).values(
    normalised.map((s) => ({
      bookId: book.id,
      implementationId: byKey.get(s.key)!.id,
      weight: s.weight,
      note: null,
    })),
  );

  return NextResponse.json({ book }, { status: 201 });
}
