import { getStrategyTrades } from "@/lib/remote-data";
import { getStrategy } from "@/lib/strategies";

export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const strategy = getStrategy(params.get("id") ?? "");
  if (!strategy) return Response.json({ error: "Unknown strategy." }, { status: 404 });
  const outcome = params.get("outcome") ?? "all";
  const query = (params.get("q") ?? "").toLowerCase();
  const limit = Math.min(200, Math.max(10, Number(params.get("limit")) || 50));
  const page = Math.max(1, Number(params.get("page")) || 1);
  try {
    let trades = (await getStrategyTrades(strategy)).sort((a, b) => b.exitTimestamp.localeCompare(a.exitTimestamp));
    if (outcome === "winners") trades = trades.filter((trade) => trade.livePnl > 0);
    if (outcome === "losers") trades = trades.filter((trade) => trade.livePnl < 0);
    if (query) trades = trades.filter((trade) => `${trade.entryTimestamp} ${trade.exitTimestamp} ${trade.side} ${trade.sourceFile}`.toLowerCase().includes(query));
    const total = trades.length;
    const rows = trades.slice((page - 1) * limit, page * limit);
    return Response.json({ rows, total, page, pages: Math.max(1, Math.ceil(total / limit)), evidence: "Normalized completed-trade ledger; timestamps remain as exported", source: `Portfolio-Research / ${strategy.platform} / normalized_trade_ledger.csv` });
  } catch { return Response.json({ error: "The completed-trade ledger is unavailable. No trades have been reconstructed from aggregate results." }, { status: 503 }); }
}
