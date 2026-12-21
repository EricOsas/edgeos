import { NextRequest, NextResponse } from "next/server";
import { getFamilyForStrategy, getStrategy } from "@/lib/edgeos-data";
import {
  computeDrawdownEpisodes,
  getDailyNormalizedSeries,
  getRawDailyCurves,
  getStrategyProfile,
  getTradesForStrategy,
  runBlockBootstrapMonteCarlo,
} from "@/lib/server-data";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const strategyId = decodeURIComponent(id);
  const strategy = getStrategy(strategyId);
  if (!strategy) {
    return NextResponse.json({ error: "Strategy not found" }, { status: 404 });
  }

  const sp = req.nextUrl.searchParams;
  const page = Math.max(1, Number(sp.get("page") ?? 1));
  const pageSize = Math.min(100, Math.max(10, Number(sp.get("pageSize") ?? 30)));
  const sideFilter = (sp.get("side") ?? "ALL").toUpperCase();
  const outcomeFilter = (sp.get("outcome") ?? "ALL").toUpperCase();
  const seed = Number(sp.get("seed") ?? 20261221);
  const ruinBarrierR = Number(sp.get("ruinBarrierR") ?? 15);
  const mcPaths = Number(sp.get("paths") ?? 600);

  const allTrades = getTradesForStrategy(strategyId);
  const filteredTrades = allTrades.filter((t) => {
    if (sideFilter !== "ALL" && t.side.toUpperCase() !== sideFilter) return false;
    if (outcomeFilter === "WIN" && t.livePnl <= 0) return false;
    if (outcomeFilter === "LOSS" && t.livePnl >= 0) return false;
    return true;
  });

  // Return newest trades first by default
  const reversed = [...filteredTrades].reverse();
  const totalTrades = reversed.length;
  const start = (page - 1) * pageSize;
  const trades = reversed.slice(start, start + pageSize);

  const dailyNormalized = getDailyNormalizedSeries(strategyId);
  const rawCurve = getRawDailyCurves().get(strategyId) ?? [];
  const drawdownEpisodes = computeDrawdownEpisodes(strategyId);
  const monteCarlo = runBlockBootstrapMonteCarlo(strategyId, {
    seed: Number.isFinite(seed) ? seed : 20261221,
    paths: Number.isFinite(mcPaths) ? mcPaths : 600,
    ruinBarrierR: Number.isFinite(ruinBarrierR) ? ruinBarrierR : 15,
  });

  const family = getFamilyForStrategy(strategyId);
  const profile = getStrategyProfile(strategyId);

  return NextResponse.json({
    strategy,
    family,
    profile,
    dailyNormalized,
    rawCurve,
    drawdownEpisodes,
    monteCarlo,
    tradesPagination: {
      page,
      pageSize,
      total: totalTrades,
      totalPages: Math.max(1, Math.ceil(totalTrades / pageSize)),
      trades,
    },
  });
}
