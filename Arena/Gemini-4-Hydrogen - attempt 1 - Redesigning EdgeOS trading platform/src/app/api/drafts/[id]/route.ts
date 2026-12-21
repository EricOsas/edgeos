import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { strategyDrafts, type StrategySpec } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const body = (await req.json()) as { name?: string; spec?: StrategySpec };
    const [updated] = await db
      .update(strategyDrafts)
      .set({
        ...(body.name ? { name: body.name.trim() } : {}),
        ...(body.spec ? { spec: body.spec } : {}),
        updatedAt: new Date(),
      })
      .where(eq(strategyDrafts.id, id))
      .returning();
    if (!updated) {
      return NextResponse.json({ error: "Draft not found" }, { status: 404 });
    }
    return NextResponse.json({ draft: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update draft" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await db.delete(strategyDrafts).where(eq(strategyDrafts.id, id));
  return NextResponse.json({ ok: true });
}
