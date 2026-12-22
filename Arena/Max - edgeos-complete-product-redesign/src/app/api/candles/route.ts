import { NextResponse } from "next/server";
import { readCandles, symbolMeta, type Timeframe } from "@/lib/candles";

export const dynamic = "force-dynamic";

const SPANS: Record<string, number> = {
  "1m": 31 * 86_400_000,
  "3m": 93 * 86_400_000,
  ytd: 365 * 86_400_000,
};

/**
 * Serves genuine OHLC bars decoded from the EOC1 files in sample/source-data.
 * Bars are never synthesised: an unknown symbol or an empty window returns
 * `available: false` rather than a plausible-looking series.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const symbol = (url.searchParams.get("symbol") ?? "").toUpperCase();
  const timeframe = (url.searchParams.get("tf") ?? "1h") as Timeframe;
  const range = url.searchParams.get("range") ?? "all";

  if (!symbol) {
    return NextResponse.json({ error: "symbol is required" }, { status: 400 });
  }
  if (!["5m", "1h", "1d"].includes(timeframe)) {
    return NextResponse.json({ error: "tf must be 5m, 1h or 1d" }, { status: 400 });
  }

  const meta = symbolMeta(symbol);
  const end = meta?.last ? Date.parse(`${meta.last}Z`) : Date.now();
  const span = SPANS[range];

  const result = readCandles({
    symbol,
    timeframe,
    ...(span && range !== "all" ? { from: end - span, to: end + 86_400_000 } : {}),
    maxBars: timeframe === "5m" ? 3000 : 4000,
  });

  return NextResponse.json(
    {
      ...result,
      requestedRange: range,
      note: "Timestamps are New York wall clock stored as pseudo-UTC, exactly as the source manifest declares.",
    },
    { headers: { "Cache-Control": "public, max-age=300" } },
  );
}
