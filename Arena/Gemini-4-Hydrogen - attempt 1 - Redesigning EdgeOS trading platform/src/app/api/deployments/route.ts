import { desc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { deploymentPlans } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureSeeded();
  const rows = await db
    .select()
    .from(deploymentPlans)
    .orderBy(desc(deploymentPlans.createdAt));
  return NextResponse.json({ plans: rows });
}

export async function POST(req: NextRequest) {
  await ensureSeeded();
  try {
    const body = (await req.json()) as {
      bookId?: string;
      bookName?: string;
      accountId?: string;
      requestedRisk?: number;
      actualRisk?: number;
      sleeveCount?: number;
      manifest?: Record<string, unknown>;
    };
    if (!body.bookName || !body.manifest) {
      return NextResponse.json({ error: "Missing deployment manifest" }, { status: 400 });
    }
    const [created] = await db
      .insert(deploymentPlans)
      .values({
        bookId: body.bookId || "custom",
        bookName: body.bookName,
        accountId: body.accountId || "standard",
        status: "manual-import-ready",
        requestedRisk: Number(body.requestedRisk) || 0,
        actualRisk: Number(body.actualRisk) || 0,
        sleeveCount: Number(body.sleeveCount) || 1,
        manifest: body.manifest,
      })
      .returning();
    return NextResponse.json({ plan: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to save deployment plan" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await db.delete(deploymentPlans).where(eq(deploymentPlans.id, id));
  return NextResponse.json({ ok: true });
}
