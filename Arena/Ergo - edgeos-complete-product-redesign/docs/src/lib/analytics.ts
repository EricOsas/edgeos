import type { StrategySeries } from "@/lib/data-types";

export interface CurvePoint {
  date: string;
  value: number;
  drawdown: number;
  daily: number;
}

export function cumulativeToDaily(curve: Array<[string, number]>): Array<[string, number]> {
  let previous = 0;
  return curve.map(([date, value]) => {
    const daily = value - previous;
    previous = value;
    return [date, daily];
  });
}

export function dailyToCumulative(daily: Array<[string, number]>): Array<[string, number]> {
  let running = 0;
  return daily.map(([date, value]) => {
    running += value;
    return [date, running];
  });
}

export function buildCurve(curve: Array<[string, number]>): CurvePoint[] {
  let peak = -Infinity;
  let previous = 0;
  return curve.map(([date, value]) => {
    peak = Math.max(peak, value);
    const point = {
      date,
      value,
      drawdown: value - peak,
      daily: value - previous,
    };
    previous = value;
    return point;
  });
}

export function buildNormalizedCurve(series: StrategySeries) {
  return buildCurve(dailyToCumulative(series.normalized));
}

export function monthlyFromDaily(daily: Array<[string, number]>) {
  const months = new Map<string, number>();
  for (const [date, value] of daily) {
    const month = date.slice(0, 7);
    months.set(month, (months.get(month) || 0) + value);
  }
  return [...months.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([month, value]) => ({ month, value }));
}

export function maxDrawdown(values: number[]) {
  let peak = -Infinity;
  let max = 0;
  for (const value of values) {
    peak = Math.max(peak, value);
    max = Math.min(max, value - peak);
  }
  return max;
}

export function dailySharpe(values: number[]) {
  if (values.length < 2) return null;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (values.length - 1);
  const deviation = Math.sqrt(variance);
  if (deviation === 0) return null;
  return (mean / deviation) * Math.sqrt(252);
}

export function profitFactor(values: number[]) {
  const gains = values.filter((v) => v > 0).reduce((a, b) => a + b, 0);
  const losses = Math.abs(values.filter((v) => v < 0).reduce((a, b) => a + b, 0));
  if (losses === 0) return null;
  return gains / losses;
}

export function correlation(a: Map<string, number>, b: Map<string, number>) {
  const dates = [...new Set([...a.keys(), ...b.keys()])].sort();
  if (dates.length < 3) return null;
  const av = dates.map((d) => a.get(d) || 0);
  const bv = dates.map((d) => b.get(d) || 0);
  const am = av.reduce((x, y) => x + y, 0) / av.length;
  const bm = bv.reduce((x, y) => x + y, 0) / bv.length;
  let numerator = 0;
  let ad = 0;
  let bd = 0;
  for (let i = 0; i < dates.length; i++) {
    const x = av[i] - am;
    const y = bv[i] - bm;
    numerator += x * y;
    ad += x * x;
    bd += y * y;
  }
  if (ad === 0 || bd === 0) return null;
  return numerator / Math.sqrt(ad * bd);
}

export interface CombinedBook {
  daily: Array<[string, number]>;
  curve: CurvePoint[];
  totalPnl: number;
  maxDrawdown: number;
  sharpe: number | null;
  profitFactor: number | null;
  positiveMonths: number | null;
  correlations: Array<{ a: string; b: string; value: number | null }>;
}

export function combineBook(
  sleeves: Array<{ key: string; allocation: number }>,
  seriesByKey: Record<string, StrategySeries>
): CombinedBook {
  const maps = sleeves.map((sleeve) => new Map(seriesByKey[sleeve.key]?.normalized || []));
  const dates = [...new Set(maps.flatMap((map) => [...map.keys()]))].sort();
  const daily: Array<[string, number]> = dates.map((date) => {
    const pnl = sleeves.reduce((sum, sleeve, index) => sum + (maps[index].get(date) || 0) * sleeve.allocation, 0);
    return [date, pnl];
  });
  const curve = buildCurve(dailyToCumulative(daily));
  const dailyValues = daily.map(([, value]) => value);
  const monthly = monthlyFromDaily(daily);
  const positiveMonths = monthly.length
    ? (monthly.filter((m) => m.value > 0).length / monthly.length) * 100
    : null;
  const correlations: CombinedBook["correlations"] = [];
  for (let i = 0; i < sleeves.length; i++) {
    for (let j = i + 1; j < sleeves.length; j++) {
      correlations.push({
        a: sleeves[i].key,
        b: sleeves[j].key,
        value: correlation(maps[i], maps[j]),
      });
    }
  }
  return {
    daily,
    curve,
    totalPnl: dailyValues.reduce((a, b) => a + b, 0),
    maxDrawdown: maxDrawdown(curve.map((point) => point.value)),
    sharpe: dailySharpe(dailyValues),
    profitFactor: profitFactor(dailyValues),
    positiveMonths,
    correlations,
  };
}

export function dateRange(daily: Array<[string, number]>) {
  if (!daily.length) return { first: null, last: null, days: 0 };
  return { first: daily[0][0], last: daily[daily.length - 1][0], days: daily.length };
}