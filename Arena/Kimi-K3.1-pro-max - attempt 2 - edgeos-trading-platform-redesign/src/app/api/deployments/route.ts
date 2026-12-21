import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { deploymentPlans } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function GET() {
  const plans = await db.select().from(deploymentPlans).orderBy(desc(deploymentPlans.createdAt)).limit(40);
  return NextResponse.json({ plans });
}

export async function POST(request: Request) {
  try {
    const body = await request.json() as { bookId?: string; bookName?: string; accountId?: string; requestedRisk?: number; actualRisk?: number; sleeveCount?: number; manifest?: Record<string, unknown> };
    if (!body.bookId || !body.bookName || !body.accountId || !body.manifest || !Number.isFinite(body.actualRisk) || Number(body.actualRisk) <= 0 || !Number.isFinite(body.requestedRisk) || Number(body.requestedRisk) <= 0 || !Number.isInteger(body.sleeveCount) || Number(body.sleeveCount) < 1 || Number(body.sleeveCount) > 7) {
      return NextResponse.json({ error: "A complete book manifest is required." }, { status: 400 });
    }
    const [plan] = await db.insert(deploymentPlans).values({
      bookId: body.bookId, bookName: body.bookName.slice(0, 100), accountId: body.accountId,
      requestedRisk: Number(body.requestedRisk), actualRisk: Number(body.actualRisk), sleeveCount: Number(body.sleeveCount),
      status: "manual-import-ready", manifest: body.manifest,
    }).returning();
    return NextResponse.json({ plan, message: "Deployment plan saved. No terminal order or EA arming request was sent." }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "The deployment plan could not be saved." }, { status: 500 });
  }
}
