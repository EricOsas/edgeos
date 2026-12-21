import { NextRequest, NextResponse } from "next/server";
import { getCandlesWithTradeMarkers } from "@/lib/server-data";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const symbol = (sp.get("symbol") ?? "NQ").toUpperCase();
  const strategyId = sp.get("strategyId") ?? undefined;
  const year = sp.get("year") ? Number(sp.get("year")) : undefined;
  const focusDate = sp.get("focusDate") ?? undefined;
  const tf = (sp.get("tf") ?? "1h") as "5m" | "15m" | "1h" | "4h" | "1d";
  const limit = sp.get("limit") ? Number(sp.get("limit")) : 480;

  const result = getCandlesWithTradeMarkers({
    symbol,
    strategyId,
    year,
    focusDate,
    tf,
    limit,
  });

  return NextResponse.json(result);
}
