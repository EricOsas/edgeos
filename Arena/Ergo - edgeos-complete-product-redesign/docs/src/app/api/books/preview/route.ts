import { NextResponse } from "next/server";
import { combineBook } from "@/lib/analytics";
import { badRequest, parseSleeves, readBody, seriesMapForKeys } from "@/lib/server-data";

export async function POST(request: Request) {
  const body = await readBody(request);
  if (!body) return badRequest("Invalid JSON body");
  const sleeves = parseSleeves(body.sleeves);
  const riskBudget = Number(body.riskBudget);
  if (!sleeves || sleeves.length === 0) return badRequest("Add at least one valid strategy sleeve");
  if (!Number.isFinite(riskBudget) || riskBudget <= 0 || riskBudget > 1_000_000) return badRequest("Invalid risk budget");
  const result = combineBook(sleeves, seriesMapForKeys(sleeves.map((sleeve) => sleeve.key)));
  return NextResponse.json({
    totalPnl: result.totalPnl,
    maxDrawdown: result.maxDrawdown,
    sharpe: result.sharpe,
    profitFactor: result.profitFactor,
    positiveMonths: result.positiveMonths,
    correlations: result.correlations,
    curve: result.curve,
    daily: result.daily,
    firstDate: result.daily[0]?.[0] || null,
    lastDate: result.daily[result.daily.length - 1]?.[0] || null,
    observations: result.daily.length,
  });
}
