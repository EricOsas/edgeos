import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";

/**
 * EOC1 candle reader.
 *
 * Format (from data/candles/manifest.json in the EdgeOS repository):
 *   16 byte header: "EOC1" magic, build id, bar count, flags
 *   24 byte records: minute (int32), open, high, low, close (int32, scale 1000), ticks
 *
 * Minutes are New York wall clock stored as pseudo-UTC minutes. They are never
 * converted to another clock: the reader labels them as the source clock.
 */
const ROOT = join(process.cwd(), "sample", "source-data", "candles");
const HEADER = 16;
const RECORD = 24;

export type Bar = { t: number; o: number; h: number; l: number; c: number; v: number };

type CacheEntry = { year: string; bars: Bar[] };
const cache = new Map<string, CacheEntry>();

export type SymbolMeta = {
  symbol: string;
  attribution: string;
  decimals: number;
  timeframe: string;
  clock: string;
  first: string;
  last: string;
  totalBars: number;
  years: string[];
  venue: "CME" | "IC Markets";
  kind: "futures" | "cfd" | "fx";
};

export function candleSymbols(): string[] {
  if (!existsSync(ROOT)) return [];
  return readdirSync(ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
}

export function manifest(): Record<string, Omit<SymbolMeta, "symbol">> {
  const file = join(process.cwd(), "sample", "source-data", "candles-manifest.json");
  if (!existsSync(file)) return {};
  const parsed = JSON.parse(readFileSync(file, "utf8")) as {
    symbols: Record<string, Omit<SymbolMeta, "symbol">>;
  };
  return parsed.symbols ?? {};
}

const venueFor = (symbol: string): { venue: SymbolMeta["venue"]; kind: SymbolMeta["kind"] } => {
  if (symbol === "NQ" || symbol === "GC") return { venue: "CME", kind: "futures" };
  if (symbol === "USDJPY" || symbol === "EURJPY" || symbol === "GBPJPY")
    return { venue: "IC Markets", kind: "fx" };
  return { venue: "IC Markets", kind: "cfd" };
};

/** Years with a downloaded candle file for this symbol. */
export function yearsAvailable(symbol: string | null): string[] {
  if (!symbol) return [];
  return yearsFor(symbol);
}

export function symbolMeta(symbol: string): SymbolMeta | null {
  const m = manifest()[symbol];
  if (!m) return null;
  return { symbol, ...m, ...venueFor(symbol) };
}

function yearsFor(symbol: string): string[] {
  const dir = join(ROOT, symbol);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith(".bin"))
    .map((f) => f.replace(".bin", ""))
    .sort();
}

function loadYear(symbol: string, year: string): Bar[] {
  const key = `${symbol}:${year}`;
  const hit = cache.get(key);
  if (hit && hit.year === year) return hit.bars;

  const file = join(ROOT, symbol, `${year}.bin`);
  if (!existsSync(file)) {
    cache.set(key, { year, bars: [] });
    return [];
  }
  const buf = gunzipSync(readFileSync(file));
  const count = Math.floor((buf.length - HEADER) / RECORD);
  const bars: Bar[] = new Array(count);
  for (let i = 0; i < count; i++) {
    const p = HEADER + i * RECORD;
    bars[i] = {
      t: buf.readInt32LE(p) * 60_000,
      o: buf.readInt32LE(p + 4) / 1000,
      h: buf.readInt32LE(p + 8) / 1000,
      l: buf.readInt32LE(p + 12) / 1000,
      c: buf.readInt32LE(p + 16) / 1000,
      v: buf.readInt32LE(p + 20),
    };
  }
  cache.set(key, { year, bars });
  return bars;
}

export type Timeframe = "5m" | "1h" | "1d";

export type CandleQuery = {
  symbol: string;
  from?: number;
  to?: number;
  timeframe?: Timeframe;
  maxBars?: number;
};

export type CandleResult = {
  symbol: string;
  meta: SymbolMeta | null;
  timeframe: Timeframe;
  bars: Bar[];
  coverage: { first: string; last: string; years: string[]; source: "5m native" | "aggregated" };
  truncated: boolean;
  available: boolean;
};

/** Source-clock ISO string for a pseudo-UTC minute value. */
const sourceIso = (ms: number) => new Date(ms).toISOString().slice(0, 16).replace("T", " ");

function aggregate(bars: Bar[], timeframe: Timeframe): Bar[] {
  if (timeframe === "5m") return bars;
  const out: Bar[] = [];
  let currentKey = "";
  let bucket: Bar | null = null;
  for (const bar of bars) {
    const d = new Date(bar.t);
    const key =
      timeframe === "1h"
        ? `${d.toISOString().slice(0, 13)}`
        : `${d.toISOString().slice(0, 10)}`;
    if (key !== currentKey || !bucket) {
      if (bucket) out.push(bucket);
      currentKey = key;
      bucket = { ...bar };
    } else {
      bucket.h = Math.max(bucket.h, bar.h);
      bucket.l = Math.min(bucket.l, bar.l);
      bucket.c = bar.c;
      bucket.v += bar.v;
      bucket.t = Math.min(bucket.t, bar.t);
    }
  }
  if (bucket) out.push(bucket);
  return out;
}

export function readCandles(query: CandleQuery): CandleResult {
  const { symbol, timeframe = "5m", maxBars = 4000 } = query;
  const years = yearsFor(symbol);
  const meta = symbolMeta(symbol);
  if (years.length === 0) {
    return {
      symbol,
      meta,
      timeframe,
      bars: [],
      coverage: { first: "—", last: "—", years: [], source: "5m native" },
      truncated: false,
      available: false,
    };
  }

  const from = query.from ?? Date.parse(`${years[0]}-01-01T00:00:00Z`);
  const to = query.to ?? Date.parse(`${years[years.length - 1]}-12-31T23:59:00Z`);

  let bars: Bar[] = [];
  for (const year of years) {
    const yearStart = Date.parse(`${year}-01-01T00:00:00Z`);
    const yearEnd = Date.parse(`${year}-12-31T23:59:59Z`);
    if (yearEnd < from || yearStart > to) continue;
    bars = bars.concat(loadYear(symbol, year));
  }
  bars = bars.filter((b) => b.t >= from && b.t <= to);
  const nativeCount = bars.length;
  bars = aggregate(bars, timeframe);

  let truncated = false;
  if (bars.length > maxBars) {
    // Keep the most recent window rather than thinning the series, so every
    // printed bar is a real bar at the requested timeframe.
    bars = bars.slice(bars.length - maxBars);
    truncated = true;
  }

  return {
    symbol,
    meta,
    timeframe,
    bars,
    coverage: {
      first: bars.length ? sourceIso(bars[0].t) : "—",
      last: bars.length ? sourceIso(bars[bars.length - 1].t) : "—",
      years,
      source: timeframe === "5m" ? "5m native" : "aggregated",
    },
    truncated,
    available: true,
    ...(nativeCount === 0 ? { truncated: false } : {}),
  };
}
