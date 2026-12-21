import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { getStrategy, strategies, type Platform } from "./edgeos-data";

export type NormalizedTrade = {
  id: number;
  strategyId: string;
  platform: Platform;
  strategy: string;
  instrument: string;
  side: string;
  entryTimestamp: string;
  exitTimestamp: string;
  entryDate: string;
  exitDate: string;
  quantity: number;
  nativePnl: number;
  livePnl: number;
  rMultiple: number;
  durationSeconds: number;
  pairingWarning: string;
};

export type DailyPoint = {
  date: string;
  dailyPnl: number;
  equity: number;
  drawdown: number;
  dailyR: number;
  equityR: number;
  drawdownR: number;
  trades: number;
};

export type DrawdownEpisode = {
  rank: number;
  peakDate: string;
  troughDate: string;
  recoveryDate: string | null;
  depthUsd: number;
  depthR: number;
  durationDays: number;
  recovered: boolean;
};

export type CandleBar = {
  time: number; // unix seconds (NY pseudo-UTC wall clock)
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
};

export type StrategyProfile = {
  summary?: string;
  thesis?: string;
  rules?: string[];
  parameters?: { name: string; value: string }[];
  parameter_basis?: string;
  variant?: string;
  source_note?: string;
  parameter_note?: string;
};

const DATA_DIR = path.join(process.cwd(), "data");

type ServerCache = {
  tradesByStrategy?: Map<string, NormalizedTrade[]>;
  dailyNormalizedByStrategy?: Map<string, DailyPoint[]>;
  rawDailyByStrategy?: Map<string, { date: string; equity: number }[]>;
  profiles?: Record<string, StrategyProfile>;
  accountsRaw?: Record<string, unknown>;
  candleManifest?: Record<string, unknown>;
};

const g = globalThis as typeof globalThis & { __edgeosServerCache?: ServerCache };
if (!g.__edgeosServerCache) g.__edgeosServerCache = {};
const cache = g.__edgeosServerCache;

const slugify = (name: string) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "");

const makeStrategyId = (platform: string, name: string) =>
  `${platform.toLowerCase()}:${slugify(name)}`;

function parseCsvRow(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      out.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out;
}

function loadAllTrades(): Map<string, NormalizedTrade[]> {
  if (cache.tradesByStrategy) return cache.tradesByStrategy;

  const map = new Map<string, NormalizedTrade[]>();
  for (const s of strategies) map.set(s.id, []);

  const files: [Platform, string][] = [
    ["NT8", path.join(process.cwd(), "data", "reports", "nt8_normalized_trades.csv")],
    ["MT5", path.join(process.cwd(), "data", "reports", "mt5_normalized_trades.csv")],
  ];

  let seq = 1;
  for (const [platform, filePath] of files) {
    if (!fs.existsSync(/*turbopackIgnore: true*/ filePath)) continue;
    const raw = fs.readFileSync(/*turbopackIgnore: true*/ filePath, "utf8");
    const lines = raw.split(/\r?\n/);
    if (lines.length < 2) continue;
    const header = parseCsvRow(lines[0]);
    const idx = Object.fromEntries(header.map((h, i) => [h, i]));

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      if (!line) continue;
      const cols = parseCsvRow(line);
      const stratName = cols[idx["strategy"]];
      if (!stratName) continue;
      const sid = makeStrategyId(platform, stratName);
      const list = map.get(sid);
      if (!list) continue;
      list.push({
        id: seq++,
        strategyId: sid,
        platform,
        strategy: stratName,
        instrument: cols[idx["instrument"]] || "",
        side: cols[idx["side"]] || "",
        entryTimestamp: cols[idx["entry_timestamp"]] || "",
        exitTimestamp: cols[idx["exit_timestamp"]] || "",
        entryDate: cols[idx["entry_date"]] || "",
        exitDate: cols[idx["exit_date"]] || "",
        quantity: Number(cols[idx["quantity"]]) || 0,
        nativePnl: Number(cols[idx["native_pnl"]]) || 0,
        livePnl: Number(cols[idx["live_pnl"]]) || 0,
        rMultiple: Number(cols[idx["r_multiple"]]) || 0,
        durationSeconds: Number(cols[idx["duration_seconds"]]) || 0,
        pairingWarning: cols[idx["pairing_warning"]] || "",
      });
    }
  }

  for (const [, list] of map) {
    list.sort((a, b) => a.exitTimestamp.localeCompare(b.exitTimestamp));
  }

  cache.tradesByStrategy = map;
  return map;
}

export function getTradesForStrategy(strategyId: string): NormalizedTrade[] {
  return loadAllTrades().get(strategyId) ?? [];
}

export function getDailyNormalizedSeries(strategyId: string): DailyPoint[] {
  if (!cache.dailyNormalizedByStrategy) {
    cache.dailyNormalizedByStrategy = new Map();
  }
  const existing = cache.dailyNormalizedByStrategy.get(strategyId);
  if (existing) return existing;

  const trades = getTradesForStrategy(strategyId);
  const byDate = new Map<string, { pnl: number; r: number; count: number }>();
  for (const t of trades) {
    const d = t.exitDate || t.exitTimestamp.slice(0, 10);
    if (!d) continue;
    const prev = byDate.get(d) ?? { pnl: 0, r: 0, count: 0 };
    prev.pnl += t.livePnl;
    prev.r += t.rMultiple;
    prev.count += 1;
    byDate.set(d, prev);
  }

  const dates = Array.from(byDate.keys()).sort();
  let equity = 0;
  let peak = 0;
  let equityR = 0;
  let peakR = 0;
  const points: DailyPoint[] = dates.map((date) => {
    const b = byDate.get(date)!;
    equity += b.pnl;
    peak = Math.max(peak, equity);
    equityR += b.r;
    peakR = Math.max(peakR, equityR);
    return {
      date,
      dailyPnl: Math.round(b.pnl * 100) / 100,
      equity: Math.round(equity * 100) / 100,
      drawdown: Math.round((equity - peak) * 100) / 100,
      dailyR: Math.round(b.r * 1000) / 1000,
      equityR: Math.round(equityR * 1000) / 1000,
      drawdownR: Math.round((equityR - peakR) * 1000) / 1000,
      trades: b.count,
    };
  });

  cache.dailyNormalizedByStrategy.set(strategyId, points);
  return points;
}

export function getRawDailyCurves(): Map<string, { date: string; equity: number }[]> {
  if (cache.rawDailyByStrategy) return cache.rawDailyByStrategy;
  const map = new Map<string, { date: string; equity: number }[]>();
  const p = path.join(DATA_DIR, "strategies.json");
  if (fs.existsSync(p)) {
    const parsed = JSON.parse(fs.readFileSync(p, "utf8")) as {
      strategies?: { platform: string; name: string; curve?: { d: string; v: number }[] }[];
    };
    for (const s of parsed.strategies ?? []) {
      const sid = makeStrategyId(s.platform, s.name);
      if (Array.isArray(s.curve)) {
        map.set(
          sid,
          s.curve.map((pt) => ({ date: pt.d, equity: pt.v }))
        );
      }
    }
  }
  cache.rawDailyByStrategy = map;
  return map;
}

export function computeJointBookSeries(
  sleeveIds: string[],
  range = "ALL"
): {
  points: { date: string; equity: number; drawdown: number; equityR: number; drawdownR: number }[];
  totalPnl: number;
  maxDrawdown: number;
  dailyPf: number;
  dailySharpe: number;
  worstDay: number;
  positiveMonths: number;
  activeDays: number;
} {
  const byDate = new Map<string, { pnl: number; r: number }>();
  for (const sid of sleeveIds) {
    const series = getDailyNormalizedSeries(sid);
    for (const pt of series) {
      const prev = byDate.get(pt.date) ?? { pnl: 0, r: 0 };
      prev.pnl += pt.dailyPnl;
      prev.r += pt.dailyR;
      byDate.set(pt.date, prev);
    }
  }

  let dates = Array.from(byDate.keys()).sort();
  if (dates.length && range !== "ALL") {
    const last = new Date(dates[dates.length - 1] + "T00:00:00Z");
    const monthsMap: Record<string, number> = { "1M": 1, "3M": 3, "6M": 6, "1Y": 12 };
    const m = monthsMap[range];
    if (m) {
      last.setUTCMonth(last.getUTCMonth() - m);
      const cutoff = last.toISOString().slice(0, 10);
      dates = dates.filter((d) => d >= cutoff);
    }
  }

  let equity = 0;
  let peak = 0;
  let maxDd = 0;
  let equityR = 0;
  let peakR = 0;
  let wins = 0;
  let losses = 0;
  let worstDay = 0;
  const dailyPnls: number[] = [];
  const monthMap = new Map<string, number>();

  const points = dates.map((date) => {
    const b = byDate.get(date)!;
    dailyPnls.push(b.pnl);
    if (b.pnl > 0) wins += b.pnl;
    else losses += Math.abs(b.pnl);
    if (b.pnl < worstDay) worstDay = b.pnl;

    const ym = date.slice(0, 7);
    monthMap.set(ym, (monthMap.get(ym) ?? 0) + b.pnl);

    equity += b.pnl;
    peak = Math.max(peak, equity);
    const dd = equity - peak;
    if (Math.abs(dd) > maxDd) maxDd = Math.abs(dd);

    equityR += b.r;
    peakR = Math.max(peakR, equityR);

    return {
      date,
      equity: Math.round(equity * 100) / 100,
      drawdown: Math.round(dd * 100) / 100,
      equityR: Math.round(equityR * 1000) / 1000,
      drawdownR: Math.round((equityR - peakR) * 1000) / 1000,
    };
  });

  const n = dailyPnls.length;
  const mean = n ? dailyPnls.reduce((a, b) => a + b, 0) / n : 0;
  const variance =
    n > 1 ? dailyPnls.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1) : 0;
  const std = Math.sqrt(variance);
  const dailySharpe = std > 0 ? (mean / std) * Math.sqrt(252) : 0;
  const monthVals = Array.from(monthMap.values());
  const posMonths = monthVals.length
    ? monthVals.filter((v) => v > 0).length / monthVals.length
    : 0;

  return {
    points,
    totalPnl: Math.round(equity * 100) / 100,
    maxDrawdown: Math.round(maxDd * 100) / 100,
    dailyPf: losses > 0 ? Math.round((wins / losses) * 100) / 100 : 0,
    dailySharpe: Math.round(dailySharpe * 100) / 100,
    worstDay: Math.round(worstDay * 100) / 100,
    positiveMonths: Math.round(posMonths * 1000) / 1000,
    activeDays: n,
  };
}

export function computeDrawdownEpisodes(strategyId: string): DrawdownEpisode[] {
  const series = getDailyNormalizedSeries(strategyId);
  if (!series.length) return [];

  const episodes: Omit<DrawdownEpisode, "rank">[] = [];
  let peakVal = 0;
  let peakDate = series[0].date;
  let inDd = false;
  let troughVal = 0;
  let troughR = 0;
  let troughDate = series[0].date;

  for (const pt of series) {
    if (pt.equity >= peakVal) {
      if (inDd && troughVal < 0) {
        const d0 = new Date(peakDate + "T00:00:00Z").getTime();
        const d1 = new Date(pt.date + "T00:00:00Z").getTime();
        episodes.push({
          peakDate,
          troughDate,
          recoveryDate: pt.date,
          depthUsd: Math.round(Math.abs(troughVal) * 100) / 100,
          depthR: Math.round(Math.abs(troughR) * 100) / 100,
          durationDays: Math.max(1, Math.round((d1 - d0) / 86400000)),
          recovered: true,
        });
      }
      peakVal = pt.equity;
      peakDate = pt.date;
      inDd = false;
      troughVal = 0;
      troughR = 0;
    } else {
      inDd = true;
      if (pt.drawdown < troughVal) {
        troughVal = pt.drawdown;
        troughR = pt.drawdownR;
        troughDate = pt.date;
      }
    }
  }

  if (inDd && troughVal < 0) {
    const lastDate = series[series.length - 1].date;
    const d0 = new Date(peakDate + "T00:00:00Z").getTime();
    const d1 = new Date(lastDate + "T00:00:00Z").getTime();
    episodes.push({
      peakDate,
      troughDate,
      recoveryDate: null,
      depthUsd: Math.round(Math.abs(troughVal) * 100) / 100,
      depthR: Math.round(Math.abs(troughR) * 100) / 100,
      durationDays: Math.max(1, Math.round((d1 - d0) / 86400000)),
      recovered: false,
    });
  }

  return episodes
    .sort((a, b) => b.depthUsd - a.depthUsd)
    .slice(0, 8)
    .map((ep, idx) => ({ ...ep, rank: idx + 1 }));
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function runBlockBootstrapMonteCarlo(
  strategyId: string,
  options?: { seed?: number; paths?: number; horizonWeeks?: number; ruinBarrierR?: number }
) {
  const seed = options?.seed ?? 20261221;
  const numPaths = Math.min(2000, Math.max(100, options?.paths ?? 600));
  const horizonWeeks = Math.min(104, Math.max(12, options?.horizonWeeks ?? 50)); // ~250 trading days
  const ruinBarrierR = Math.abs(options?.ruinBarrierR ?? 15);

  const series = getDailyNormalizedSeries(strategyId);
  // Build complete Monday-Friday calendar blocks (5 trading days/week) from observed daily R returns
  const dailyRMap = new Map(series.map((p) => [p.date, p.dailyR]));
  const weeklyBlocks: number[][] = [];
  if (series.length) {
    const cur = new Date(series[0].date + "T00:00:00Z");
    const end = new Date(series[series.length - 1].date + "T00:00:00Z");
    // Advance to Monday
    while (cur.getUTCDay() !== 1 && cur <= end) cur.setUTCDate(cur.getUTCDate() + 1);
    while (cur <= end) {
      const week: number[] = [];
      for (let d = 0; d < 5; d++) {
        const dt = new Date(cur);
        dt.setUTCDate(cur.getUTCDate() + d);
        const key = dt.toISOString().slice(0, 10);
        week.push(dailyRMap.get(key) ?? 0);
      }
      if (week.some((x) => x !== 0)) weeklyBlocks.push(week);
      cur.setUTCDate(cur.getUTCDate() + 7);
    }
  }

  if (!weeklyBlocks.length) {
    return {
      seed,
      paths: numPaths,
      horizonWeeks,
      ruinBarrierR,
      ruinProbability: 0,
      medianFinalR: 0,
      p10FinalR: 0,
      p90FinalR: 0,
      medianMaxDdR: 0,
      p95MaxDdR: 0,
      fan: [],
      samplePaths: [],
      ddHistogram: [],
    };
  }

  const rng = mulberry32(seed);
  const stepSeries: number[][] = Array.from({ length: horizonWeeks + 1 }, () => []);
  const maxDds: number[] = [];
  const finalRs: number[] = [];
  const samplePaths: number[][] = [];
  let ruinCount = 0;

  for (let p = 0; p < numPaths; p++) {
    let eq = 0;
    let peak = 0;
    let maxDd = 0;
    let breached = false;
    const pathPts = [0];
    stepSeries[0].push(0);

    for (let w = 1; w <= horizonWeeks; w++) {
      const block = weeklyBlocks[Math.floor(rng() * weeklyBlocks.length)];
      for (const r of block) {
        eq += r;
        if (eq > peak) peak = eq;
        const dd = peak - eq;
        if (dd > maxDd) maxDd = dd;
        if (dd >= ruinBarrierR) breached = true;
      }
      stepSeries[w].push(eq);
      if (p < 14) pathPts.push(Math.round(eq * 100) / 100);
    }

    if (breached) ruinCount++;
    maxDds.push(maxDd);
    finalRs.push(eq);
    if (p < 14) samplePaths.push(pathPts);
  }

  const q = (arr: number[], p: number) => {
    const sorted = [...arr].sort((a, b) => a - b);
    const idx = Math.min(sorted.length - 1, Math.max(0, Math.floor(p * (sorted.length - 1))));
    return Math.round(sorted[idx] * 100) / 100;
  };

  const fan = stepSeries.map((vals, week) => ({
    week,
    p10: q(vals, 0.1),
    p25: q(vals, 0.25),
    p50: q(vals, 0.5),
    p75: q(vals, 0.75),
    p90: q(vals, 0.9),
  }));

  // Build 10-bin histogram of max drawdown in R
  const maxObservedDd = Math.max(...maxDds, 1);
  const binCount = 10;
  const binWidth = maxObservedDd / binCount;
  const bins = Array.from({ length: binCount }, (_, i) => ({
    label: `${(i * binWidth).toFixed(1)}-${((i + 1) * binWidth).toFixed(1)}R`,
    fromR: Math.round(i * binWidth * 10) / 10,
    count: 0,
  }));
  for (const dd of maxDds) {
    const bi = Math.min(binCount - 1, Math.floor(dd / binWidth));
    bins[bi].count++;
  }

  return {
    seed,
    paths: numPaths,
    horizonWeeks,
    ruinBarrierR,
    ruinProbability: Math.round((ruinCount / numPaths) * 1000) / 1000,
    medianFinalR: q(finalRs, 0.5),
    p10FinalR: q(finalRs, 0.1),
    p90FinalR: q(finalRs, 0.9),
    medianMaxDdR: q(maxDds, 0.5),
    p95MaxDdR: q(maxDds, 0.95),
    fan,
    samplePaths,
    ddHistogram: bins,
  };
}

export function getStrategyProfiles(): Record<string, StrategyProfile> {
  if (cache.profiles) return cache.profiles;
  const p = path.join(DATA_DIR, "strategy-profiles.json");
  cache.profiles = fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : {};
  return cache.profiles!;
}

export function getAccountsSnapshot(): Record<string, unknown> {
  if (cache.accountsRaw) return cache.accountsRaw;
  const p = path.join(DATA_DIR, "accounts.json");
  cache.accountsRaw = fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : {};
  return cache.accountsRaw!;
}

export function getCandleManifest(): Record<string, unknown> {
  if (cache.candleManifest) return cache.candleManifest;
  const p = path.join(DATA_DIR, "candles/manifest.json");
  cache.candleManifest = fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : {};
  return cache.candleManifest!;
}

export function decodeCandleYear(symbol: string, year: number): CandleBar[] {
  const safeSymbol = symbol.replace(/[^A-Z0-9]/gi, "");
  const filePath = path.join(DATA_DIR, "candles", safeSymbol, `${year}.bin`);
  if (!fs.existsSync(filePath)) return [];

  let buf = fs.readFileSync(filePath);
  if (buf.length >= 2 && buf[0] === 0x1f && buf[1] === 0x8b) {
    buf = zlib.gunzipSync(buf);
  }
  if (buf.length < 16 || buf.toString("ascii", 0, 4) !== "EOC1") {
    return [];
  }
  const count = buf.readUInt32LE(8);
  const bars: CandleBar[] = new Array(count);
  let off = 16;
  for (let i = 0; i < count; i++, off += 24) {
    bars[i] = {
      time: buf.readUInt32LE(off) * 60, // seconds
      open: buf.readInt32LE(off + 4) / 1000,
      high: buf.readInt32LE(off + 8) / 1000,
      low: buf.readInt32LE(off + 12) / 1000,
      close: buf.readInt32LE(off + 16) / 1000,
      volume: buf.readUInt32LE(off + 20),
    };
  }
  return bars;
}

export function resampleCandles(bars: CandleBar[], tfMinutes: number): CandleBar[] {
  if (tfMinutes <= 5 || !bars.length) return bars;
  const bucketSec = tfMinutes * 60;
  const out: CandleBar[] = [];
  let cur: CandleBar | null = null;
  let curBucket = -1;

  for (const b of bars) {
    const bucket = Math.floor(b.time / bucketSec) * bucketSec;
    if (bucket !== curBucket) {
      if (cur) out.push(cur);
      curBucket = bucket;
      cur = {
        time: bucket,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
        volume: b.volume,
      };
    } else if (cur) {
      if (b.high > cur.high) cur.high = b.high;
      if (b.low < cur.low) cur.low = b.low;
      cur.close = b.close;
      cur.volume += b.volume;
    }
  }
  if (cur) out.push(cur);
  return out;
}

export function getCandlesWithTradeMarkers(options: {
  symbol: string;
  strategyId?: string;
  year?: number;
  focusDate?: string;
  tf?: "5m" | "15m" | "1h" | "4h" | "1d";
  limit?: number;
}) {
  const tfMap: Record<string, number> = {
    "5m": 5,
    "15m": 15,
    "1h": 60,
    "4h": 240,
    "1d": 1440,
  };
  const tfMinutes = tfMap[options.tf ?? "1h"] ?? 60;
  const limit = Math.min(2000, Math.max(100, options.limit ?? 500));

  let targetYear = options.year ?? 2026;
  if (options.focusDate) {
    const parsedYear = Number(options.focusDate.slice(0, 4));
    if (parsedYear >= 2018 && parsedYear <= 2026) targetYear = parsedYear;
  }

  let rawBars = decodeCandleYear(options.symbol, targetYear);
  if (!rawBars.length && targetYear !== 2025) {
    targetYear = 2025;
    rawBars = decodeCandleYear(options.symbol, targetYear);
  }
  const resampled = resampleCandles(rawBars, tfMinutes);

  let effectiveFocus = options.focusDate;
  if (!effectiveFocus && options.strategyId) {
    const yearPrefix = `${targetYear}-`;
    const tradesInYear = getTradesForStrategy(options.strategyId).filter((t) =>
      t.exitDate.startsWith(yearPrefix)
    );
    if (tradesInYear.length) {
      effectiveFocus = tradesInYear[tradesInYear.length - 1].exitDate;
    }
  }

  let sliced = resampled;
  if (effectiveFocus && resampled.length > limit) {
    const focusSec = Math.floor(new Date(effectiveFocus + "T12:00:00Z").getTime() / 1000);
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < resampled.length; i++) {
      const dist = Math.abs(resampled[i].time - focusSec);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    const half = Math.floor(limit / 2);
    const start = Math.max(0, Math.min(resampled.length - limit, bestIdx - half));
    sliced = resampled.slice(start, start + limit);
  } else if (resampled.length > limit) {
    sliced = resampled.slice(resampled.length - limit);
  }

  const startSec = sliced[0]?.time ?? 0;
  const endSec = sliced[sliced.length - 1]?.time ?? 0;

  let markers: {
    time: number;
    kind: "entry" | "exit";
    side: string;
    pnl: number;
    rMultiple: number;
    tradeId: number;
    timestamp: string;
  }[] = [];

  if (options.strategyId && sliced.length) {
    const trades = getTradesForStrategy(options.strategyId);
    const bucketSec = tfMinutes * 60;
    const barTimes = new Set(sliced.map((b) => b.time));

    const snapTime = (ts: string): number | null => {
      // Parse "YYYY-MM-DD HH:MM:SS" as pseudo-UTC NY clock
      const iso = ts.replace(" ", "T") + "Z";
      const sec = Math.floor(new Date(iso).getTime() / 1000);
      if (Number.isNaN(sec) || sec < startSec - bucketSec || sec > endSec + bucketSec) {
        return null;
      }
      const snapped = Math.floor(sec / bucketSec) * bucketSec;
      if (barTimes.has(snapped)) return snapped;
      // Find nearest bar
      let nearest = sliced[0].time;
      let minDiff = Infinity;
      for (const b of sliced) {
        const diff = Math.abs(b.time - sec);
        if (diff < minDiff) {
          minDiff = diff;
          nearest = b.time;
        }
      }
      return minDiff <= 86400 ? nearest : null;
    };

    for (const t of trades) {
      const exitT = snapTime(t.exitTimestamp);
      const entryT = snapTime(t.entryTimestamp);
      if (entryT !== null) {
        markers.push({
          time: entryT,
          kind: "entry",
          side: t.side,
          pnl: t.livePnl,
          rMultiple: t.rMultiple,
          tradeId: t.id,
          timestamp: t.entryTimestamp,
        });
      }
      if (exitT !== null) {
        markers.push({
          time: exitT,
          kind: "exit",
          side: t.side,
          pnl: t.livePnl,
          rMultiple: t.rMultiple,
          tradeId: t.id,
          timestamp: t.exitTimestamp,
        });
      }
    }
    markers = markers.sort((a, b) => a.time - b.time).slice(0, 220);
  }

  const manifest = getCandleManifest() as {
    symbols?: Record<string, { attribution?: string; total_bars?: number }>;
  };
  const attribution =
    manifest.symbols?.[options.symbol]?.attribution ??
    "Verified EdgeOS EOC1 5-minute archive, New York wall clock.";

  return {
    symbol: options.symbol,
    year: targetYear,
    tf: options.tf ?? "1h",
    attribution,
    bars: sliced,
    markers,
  };
}

export function getStrategyProfile(strategyId: string): StrategyProfile | null {
  const s = getStrategy(strategyId);
  if (!s) return null;
  const key = `${s.platform}::${s.name}`;
  return getStrategyProfiles()[key] ?? null;
}
