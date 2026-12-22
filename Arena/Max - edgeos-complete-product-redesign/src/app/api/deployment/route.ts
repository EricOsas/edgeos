import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { deploymentPlans, strategyImplementations } from "@/db/schema";

export const dynamic = "force-dynamic";

/**
 * Records an intention to deploy. Saving a plan changes nothing about what is
 * running: the deployment page keeps planned and observed evidence apart.
 */
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const key = String(body.implementationKey ?? "").trim();
  if (!key) {
    return NextResponse.json({ error: "Choose an implementation." }, { status: 400 });
  }
  const impl = await db
    .select()
    .from(strategyImplementations)
    .where(eq(strategyImplementations.key, key))
    .limit(1);
  if (!impl[0]) {
    return NextResponse.json({ error: "That implementation does not exist." }, { status: 404 });
  }

  const allocation = Number(body.allocationPct);
  const accountId = String(body.accountId ?? "").trim();
  const note = String(body.note ?? "").trim();

  if (!Number.isFinite(allocation) || allocation <= 0 || allocation > 100) {
    return NextResponse.json({ error: "Allocation must be between 0 and 100 percent." }, { status: 400 });
  }

  const [plan] = await db
    .insert(deploymentPlans)
    .values({
      implementationId: impl[0].id,
      accountId: accountId || null,
      allocationPct: allocation,
      status: "planned",
      note: note || null,
    })
    .returning();

  return NextResponse.json({ plan }, { status: 201 });
}

export async function DELETE(request: Request) {
  const url = new URL(request.url);
  const id = Number(url.searchParams.get("id"));
  if (!Number.isFinite(id)) {
    return NextResponse.json({ error: "id is required." }, { status: 400 });
  }
  const deleted = await db
    .delete(deploymentPlans)
    .where(eq(deploymentPlans.id, id))
    .returning();
  if (deleted.length === 0) return NextResponse.json({ error: "Plan not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
