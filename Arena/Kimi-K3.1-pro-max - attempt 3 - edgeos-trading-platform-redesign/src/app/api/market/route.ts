const allowedSymbols = new Set(["NQ=F", "GC=F"]);
const intervals = new Set(["1d", "1wk", "1h"]);
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const symbol = params.get("symbol") ?? "NQ=F";
  const interval = params.get("interval") ?? "1d";
  if (!allowedSymbols.has(symbol) || !intervals.has(interval)) return Response.json({ error: "Unsupported market or timeframe." }, { status: 400 });
  const range = interval === "1h" ? "1y" : "10y";
  try {
    const response = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=${range}&interval=${interval}&includePrePost=false`, { headers: { "User-Agent": "Mozilla/5.0" }, next: { revalidate: interval === "1h" ? 900 : 3600 }, signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error(`Market source returned ${response.status}`);
    const payload = await response.json() as { chart?: { result?: [{ meta: { shortName?: string; exchangeName?: string; fullExchangeName?: string; timezone?: string; currency?: string; regularMarketPrice?: number }; timestamp?: number[]; indicators?: { quote?: [{ open?: (number|null)[]; high?: (number|null)[]; low?: (number|null)[]; close?: (number|null)[]; volume?: (number|null)[] }] } }]; error?: { description?: string } } };
    const result = payload.chart?.result?.[0];
    if (!result?.timestamp || !result.indicators?.quote?.[0]) throw new Error(payload.chart?.error?.description ?? "No bars returned");
    const quote = result.indicators.quote[0];
    const bars = result.timestamp.map((time, index) => ({ time, open: quote.open?.[index], high: quote.high?.[index], low: quote.low?.[index], close: quote.close?.[index], volume: quote.volume?.[index] ?? 0 })).filter((bar): bar is { time: number; open: number; high: number; low: number; close: number; volume: number } => [bar.open, bar.high, bar.low, bar.close].every((value) => typeof value === "number" && Number.isFinite(value)));
    let sum = 0;
    const sma20 = bars.map((bar, index) => {
      sum += bar.close;
      if (index >= 20) sum -= bars[index - 20].close;
      return { time: bar.time, value: index >= 19 ? sum / 20 : null };
    }).filter((point): point is { time: number; value: number } => point.value !== null);
    return Response.json({ bars, sma20, meta: { ...result.meta, range, interval, barCount: bars.length }, source: "Yahoo Finance historical OHLC", attribution: symbol === "NQ=F" ? "CME Nasdaq-100 front-month futures reference" : "COMEX Gold front-month futures reference", evidence: "Reference market data only. This is not a broker statement, backtest equity curve or strategy execution record." });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Market data is unavailable." }, { status: 503 });
  }
}
