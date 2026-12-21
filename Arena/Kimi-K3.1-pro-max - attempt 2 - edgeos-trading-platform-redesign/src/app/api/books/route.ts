import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { savedBooks } from "@/db/schema";
import { getStrategy, propFirms } from "@/lib/edgeos-data";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = await db.select().from(savedBooks).orderBy(desc(savedBooks.updatedAt)).limit(50);
  return NextResponse.json({ books: rows });
}

export async function POST(request: Request) {
  try {
    const body = await request.json() as { name?: string; platform?: string; objective?: string; accountId?: string; targetRisk?: number; sleeveIds?: string[] };
    const sleeveIds = Array.isArray(body.sleeveIds) ? [...new Set(body.sleeveIds)] : [];
    const selected = sleeveIds.map(getStrategy);
    if (!body.name?.trim() || !body.platform || sleeveIds.length === 0 || sleeveIds.length > 7 || selected.some((s) => !s)) {
      return NextResponse.json({ error: "Provide a name and between one and seven valid sleeves." }, { status: 400 });
    }
    if (selected.some((s) => s?.platform !== body.platform)) {
      return NextResponse.json({ error: "Every sleeve must use the selected platform." }, { status: 400 });
    }
    if (selected.filter((s) => s?.family === "Gold X9").length > 1) {
      return NextResponse.json({ error: "Gold X9 frequency presets are mutually exclusive." }, { status: 400 });
    }
    if (selected.filter((s) => s?.family === "Noise Band Momentum").length > 1) {
      return NextResponse.json({ error: "Choose one Noise Band Momentum asset stream per live book." }, { status: 400 });
    }
    const firm = propFirms.find((item) => item.id === body.accountId);
    if (firm && firm.platform !== body.platform) {
      return NextResponse.json({ error: `${firm.firm} requires a ${firm.platform} book.` }, { status: 400 });
    }
    if (body.accountId === "tradeify" && selected.some((s) => s?.name === "NQ Precision Bot")) {
      return NextResponse.json({ error: "NQ Precision Bot fails Tradeify's funded microscalping screen." }, { status: 400 });
    }
    if (body.accountId === "tradeify" && selected.length > 4) {
      return NextResponse.json({ error: "The Tradeify research scope is limited to one-to-four-sleeve books." }, { status: 400 });
    }
    if (!Number.isFinite(body.targetRisk) || Number(body.targetRisk) <= 0) {
      return NextResponse.json({ error: "Target book risk must be positive." }, { status: 400 });
    }
    const [book] = await db.insert(savedBooks).values({
      name: body.name.trim().slice(0, 100), platform: body.platform, objective: body.objective ?? "Custom",
      accountId: body.accountId ?? "standard", targetRisk: Number(body.targetRisk), sleeveIds,
    }).returning();
    return NextResponse.json({ book }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "The book could not be saved." }, { status: 500 });
  }
}
