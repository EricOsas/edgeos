import { db } from "@/db";
import { savedBooks } from "@/db/schema";
import { desc } from "drizzle-orm";
import { getStrategy } from "@/lib/strategies";

export const dynamic = "force-dynamic";
export async function GET() {
  const books = await db.select().from(savedBooks).orderBy(desc(savedBooks.updatedAt));
  return Response.json({ books });
}
export async function POST(request: Request) {
  try {
    const body = await request.json() as { name?: string; platform?: string; category?: string; sleeveIds?: string[]; weights?: number[]; riskPerTrade?: number; notes?: string };
    const sleeves = body.sleeveIds ?? [];
    const weights = body.weights ?? [];
    if (!body.name?.trim() || !sleeves.length || sleeves.length !== weights.length || sleeves.some((id) => !getStrategy(id))) return Response.json({ error: "The book needs a name and valid strategy weights." }, { status: 400 });
    if (Math.abs(weights.reduce((sum, weight) => sum + weight, 0) - 100) > .01 || weights.some((weight) => weight <= 0)) return Response.json({ error: "Weights must be positive and total 100%." }, { status: 400 });
    const [book] = await db.insert(savedBooks).values({ name: body.name.trim().slice(0, 120), platform: body.platform === "NT8" ? "NT8" : "MT5", category: body.category ?? "Custom", sleeveIds: sleeves, weights, riskPerTrade: Number(body.riskPerTrade) || null, notes: body.notes?.slice(0, 2000) ?? "" }).returning();
    return Response.json({ book }, { status: 201 });
  } catch { return Response.json({ error: "The book could not be saved." }, { status: 400 }); }
}
