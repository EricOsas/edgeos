import { ARENA_DATA, RAW_ROOT } from "./source";
import { getStrategy, type Platform, type StrategyStream } from "./strategies";

export type CurvePoint = { date: string; equity: number; drawdown: number; dailyPnl: number };
export type TradeRecord = {
  id: string; strategyId: string; side: string; entryTimestamp: string; exitTimestamp: string; quantity: number;
  nativePnl: number; grossPnl: number; commission: number; swap: number; mae: number | null; mfe: number | null;
  sourceFile: string; pairingWarning: string; durationSeconds: number; rMultiple: number; livePnl: number; riskUnit: number;
};
type Cache = { curvePromise?: Promise<RawStrategy[]>; tradePromises?: Partial<Record<Platform, Promise<TradeRecord[]>>> };
type RawStrategy = { platform: Platform; name: string; curve?: { d: string; v: number }[] };
const globalCache = globalThis as typeof globalThis & { __edgeosRemote?: Cache };
const cache = globalCache.__edgeosRemote ?? (globalCache.__edgeosRemote = {});

async function fetchText(url: string) {
  const response = await fetch(url, { headers: { "User-Agent": "EdgeOS-Research/1.0" }, next: { revalidate: 86400 }, signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`Source returned ${response.status}`);
  return response.text();
}

async function loadRawStrategies() {
  if (!cache.curvePromise) cache.curvePromise = fetchText(ARENA_DATA).then((text) => (JSON.parse(text) as { strategies?: RawStrategy[] }).strategies ?? []);
  return cache.curvePromise;
}

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], value = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '"') {
      if (quoted && text[i + 1] === '"') { value += '"'; i++; } else quoted = !quoted;
    } else if (char === "," && !quoted) { row.push(value); value = ""; }
    else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && text[i + 1] === "\n") i++;
      row.push(value); value = "";
      if (row.some((cell) => cell !== "")) rows.push(row);
      row = [];
    } else value += char;
  }
  if (value || row.length) { row.push(value); rows.push(row); }
  return rows;
}

export async function getTrades(platform: Platform): Promise<TradeRecord[]> {
  cache.tradePromises ??= {};
  if (!cache.tradePromises[platform]) {
    cache.tradePromises[platform] = fetchText(`${RAW_ROOT}/reports/normalized-live/${platform}/reports/normalized_trade_ledger.csv`).then((text) => {
      const rows = parseCsv(text);
      const headers = rows.shift() ?? [];
      const index = Object.fromEntries(headers.map((header, i) => [header, i])) as Record<string, number>;
      const num = (row: string[], key: string) => Number(row[index[key]]) || 0;
      const nullable = (row: string[], key: string) => row[index[key]] === "" || row[index[key]] === undefined ? null : Number(row[index[key]]);
      return rows.map((row, i) => ({
        id: `${platform}-${i}`, strategyId: `${platform.toLowerCase()}:${(row[index.strategy] ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "")}`,
        side: row[index.side] ?? "", entryTimestamp: row[index.entry_timestamp] ?? "", exitTimestamp: row[index.exit_timestamp] ?? "",
        quantity: num(row, "quantity"), nativePnl: num(row, "native_pnl"), grossPnl: num(row, "gross_pnl"), commission: num(row, "commission"), swap: num(row, "swap"),
        mae: nullable(row, "mae"), mfe: nullable(row, "mfe"), sourceFile: row[index.source_file] ?? "", pairingWarning: row[index.pairing_warning] ?? "",
        durationSeconds: num(row, "duration_seconds"), rMultiple: num(row, "r_multiple"), livePnl: num(row, "live_pnl"), riskUnit: num(row, "risk_unit"),
      }));
    });
  }
  return cache.tradePromises[platform]!;
}

export async function getStrategyTrades(strategy: StrategyStream) {
  const all = await getTrades(strategy.platform);
  return all.filter((trade) => trade.strategyId === strategy.id);
}

function metrics(points: CurvePoint[]) {
  let grossWin = 0, grossLoss = 0, worstDay = 0, sum = 0, sumSq = 0;
  const months = new Map<string, number>();
  points.forEach((point) => {
    if (point.dailyPnl > 0) grossWin += point.dailyPnl; else grossLoss += Math.abs(point.dailyPnl);
    worstDay = Math.min(worstDay, point.dailyPnl); sum += point.dailyPnl; sumSq += point.dailyPnl ** 2;
    months.set(point.date.slice(0, 7), (months.get(point.date.slice(0, 7)) ?? 0) + point.dailyPnl);
  });
  const n = points.length;
  const variance = n > 1 ? (sumSq - n * (sum / n) ** 2) / (n - 1) : 0;
  return {
    netPnl: points.at(-1)?.equity ?? 0,
    maxDrawdown: Math.abs(Math.min(0, ...points.map((point) => point.drawdown))),
    dailyPf: grossLoss > 0 ? grossWin / grossLoss : null,
    dailySharpe: variance > 0 ? (sum / n) / Math.sqrt(variance) * Math.sqrt(252) : null,
    positiveMonths: months.size ? Array.from(months.values()).filter((value) => value > 0).length / months.size : null,
    worstDay, activeDays: n,
  };
}

function drawdownEpisodes(points: CurvePoint[]) {
  const episodes: { peakDate: string; troughDate: string; recoveryDate: string | null; depth: number; durationDays: number }[] = [];
  let peak = 0, peakDate = points[0]?.date ?? "", trough = 0, troughDate = peakDate, active = false;
  for (const point of points) {
    if (point.equity >= peak) {
      if (active && trough < 0) episodes.push({ peakDate, troughDate, recoveryDate: point.date, depth: Math.abs(trough), durationDays: Math.round((new Date(point.date).getTime() - new Date(peakDate).getTime()) / 86400000) });
      peak = point.equity; peakDate = point.date; trough = 0; active = false;
    } else {
      active = true;
      const dd = point.equity - peak;
      if (dd < trough) { trough = dd; troughDate = point.date; }
    }
  }
  if (active && trough < 0) episodes.push({ peakDate, troughDate, recoveryDate: null, depth: Math.abs(trough), durationDays: Math.round((new Date(points.at(-1)!.date).getTime() - new Date(peakDate).getTime()) / 86400000) });
  return episodes.sort((a, b) => b.depth - a.depth).slice(0, 8);
}

export async function getEquitySeries(ids: string[], weights?: number[]) {
  const selected = ids.map(getStrategy).filter((strategy): strategy is StrategyStream => Boolean(strategy));
  if (!selected.length || selected.length !== ids.length) throw new Error("Unknown strategy identifier");
  const raw = await loadRawStrategies();
  const curves = selected.map((strategy) => {
    const record = raw.find((item) => item.platform === strategy.platform && item.name === strategy.name);
    if (!record?.curve?.length) throw new Error(`No published curve for ${strategy.name}`);
    return record.curve.filter((point) => point.d && Number.isFinite(point.v)).sort((a, b) => a.d.localeCompare(b.d));
  });
  const daily = new Map<string, number>();
  curves.forEach((curve, curveIndex) => {
    let previous = 0;
    const weight = weights?.[curveIndex] === undefined ? 1 : weights[curveIndex] / 100;
    curve.forEach((point) => {
      const delta = (point.v - previous) * weight;
      previous = point.v;
      daily.set(point.d, (daily.get(point.d) ?? 0) + delta);
    });
  });
  let equity = 0, peak = 0;
  const points: CurvePoint[] = Array.from(daily.entries()).sort(([a], [b]) => a.localeCompare(b)).map(([date, dailyPnl]) => {
    equity += dailyPnl; peak = Math.max(peak, equity);
    return { date, equity: Math.round(equity * 100) / 100, dailyPnl: Math.round(dailyPnl * 100) / 100, drawdown: Math.round((equity - peak) * 100) / 100 };
  });
  return { points, metrics: metrics(points), episodes: drawdownEpisodes(points), evidence: selected.length === 1 && !weights ? "Raw exported cumulative net P&L; original exported sizing" : "Daily raw-export P&L joined by exit date; configured multipliers applied", strategies: selected.map((strategy) => ({ id: strategy.id, name: strategy.name, platform: strategy.platform })) };
}

export async function getDailyR(strategy: StrategyStream) {
  const trades = await getStrategyTrades(strategy);
  const byDate = new Map<string, number>();
  trades.forEach((trade) => byDate.set(trade.exitTimestamp.slice(0, 10), (byDate.get(trade.exitTimestamp.slice(0, 10)) ?? 0) + trade.rMultiple));
  return Array.from(byDate.entries()).sort(([a], [b]) => a.localeCompare(b));
}
