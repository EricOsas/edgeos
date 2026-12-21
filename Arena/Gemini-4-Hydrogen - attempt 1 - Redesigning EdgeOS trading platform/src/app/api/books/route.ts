import { desc } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { savedBooks } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureSeeded();
  const rows = await db
    .select()
    .from(savedBooks)
    .orderBy(desc(savedBooks.updatedAt));
  return NextResponse.json({ books: rows });
}

export async function POST(req: NextRequest) {
  await ensureSeeded();
  try {
    const body = (await req.json()) as {
      name?: string;
      platform?: string;
      objective?: string;
      accountId?: string;
      targetRisk?: number;
      sleeveIds?: string[];
      weights?: {
        sharpe: number;
        expectancy: number;
        consistency: number;
        drawdown: number;
      };
    };
    const name = body.name?.trim();
    if (!name || !body.platform || !Array.isArray(body.sleeveIds) || !body.sleeveIds.length) {
      return NextResponse.json({ error: "Missing required book fields" }, { status: 400 });
    }
    const [created] = await db
      .insert(savedBooks)
      .values({
        name,
        platform: body.platform,
        objective: body.objective || "Live",
        accountId: body.accountId || "standard",
        targetRisk: Number(body.targetRisk) || 50,
        sleeveIds: body.sleeveIds,
        weights: body.weights ?? {
          sharpe: 30,
          expectancy: 20,
          consistency: 30,
          drawdown: 20,
        },
      })
      .returning();
    return NextResponse.json({ book: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to save book" }, { status: 500 });
  }
}
