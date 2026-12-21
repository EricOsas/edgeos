import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { strategyDrafts } from "@/db/schema";

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [deleted] = await db.delete(strategyDrafts).where(eq(strategyDrafts.id, id)).returning({ id: strategyDrafts.id });
  if (!deleted) return NextResponse.json({ error: "Draft not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
