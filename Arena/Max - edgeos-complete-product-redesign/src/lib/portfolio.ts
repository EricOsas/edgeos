/**
 * Deterministic book mathematics.
 *
 * Runs on the server: the browser never decides how a portfolio is combined.
 * Every input is a recorded equity curve from an export, and every output says
 * which construction produced it.
 */

type ImplLike = {
  key: string;
  instrument: string;
  platform: string;
  curve: Array<{ d: string; v: number }>;
  dailyActivity: Array<{ date: string; net_pnl: number }>;
  totalNetPnlUsd: number | null;
  maxDrawdownUsd: number | null;
  firstDate: string | null;
  lastDate: string | null;
};

export type SleeveInput = { impl: ImplLike; weight: number };

export type BookStats = {
  method: string;
  curve: Array<{ d: string; v: number }>;
  stats: {
    final: number;
    maxDrawdown: number;
    peak: number;
    trough: number;
    points: number;
    from: string;
    to: string;
  };
  sleeves: Array<{
    key: string;
    instrument: string;
    platform: string;
    weight: number;
    standaloneNet: number | null;
    standaloneMaxDd: number | null;
    firstDate: string | null;
    lastDate: string | null;
    scale: number;
  }>;
  correlation: { labels: string[]; matrix: number[][] };
  warnings: string[];
};

const pearson = (a: number[], b: number[]): number => {
  const n = Math.min(a.length, b.length);
  if (n < 3) return 0;
  let sumA = 0;
  let sumB = 0;
  for (let i = 0; i < n; i++) {
    sumA += a[i];
    sumB += b[i];
  }
  const meanA = sumA / n;
  const meanB = sumB / n;
  let num = 0;
  let denA = 0;
  let denB = 0;
  for (let i = 0; i < n; i++) {
    const da = a[i] - meanA;
    const db = b[i] - meanB;
    num += da * db;
    denA += da * da;
    denB += db * db;
  }
  const den = Math.sqrt(denA * denB);
  return den === 0 ? 0 : Number((num / den).toFixed(3));
};

export function combinedBookStats(inputs: SleeveInput[]): BookStats {
  const warnings: string[] = [];
  const totalWeight = inputs.reduce((a, s) => a + s.weight, 0);
  if (totalWeight <= 0) throw new Error("Total weight must be positive");
  const normalised = inputs.map((s) => ({ ...s, weight: (s.weight / totalWeight) * 100 }));

  for (const sleeve of normalised) {
    if (sleeve.impl.curve.length < 2) {
      warnings.push(`${sleeve.impl.key} has no equity curve and is excluded from the combined line.`);
    }
  }

  // Each sleeve is scaled so its own recorded maximum drawdown equals one unit.
  // This makes weights mean "share of historical risk", which is the only
  // interpretation that survives mixing instruments with different price scales.
  const scaled = normalised.map((s) => {
    const dd = Math.abs(s.impl.maxDrawdownUsd ?? 0) || 1;
    return { ...s, scale: (s.weight / 100) / dd };
  });

  const dates = new Set<string>();
  for (const s of scaled) for (const p of s.impl.curve) dates.add(p.d);
  const sortedDates = [...dates].sort();

  const lastValue = new Map<string, number>();
  const curve: Array<{ d: string; v: number }> = [];
  for (const date of sortedDates) {
    let value = 0;
    for (const s of scaled) {
      const point = s.impl.curve.find((p) => p.d === date);
      if (point) lastValue.set(s.impl.key, point.v);
      const base = s.impl.curve[0]?.v ?? 0;
      const current = lastValue.get(s.impl.key);
      if (current !== undefined) value += s.scale * (current - base);
    }
    curve.push({ d: date, v: Number(value.toFixed(4)) });
  }

  let peak = -Infinity;
  let worst = 0;
  let peakAt = curve[0]?.d ?? "";
  let troughAt = curve[0]?.d ?? "";
  for (const p of curve) {
    if (p.v > peak) peak = p.v;
    const dd = p.v - peak;
    if (dd < worst) {
      worst = dd;
      peakAt = curve.find((x) => x.v === peak)?.d ?? peakAt;
      troughAt = p.d;
    }
  }

  // Daily P&L correlation. Days without activity count as zero, which is stated
  // in the UI: a strategy that simply did not trade is not the same as a flat day.
  const activityDates = new Set<string>();
  for (const s of scaled) for (const a of s.impl.dailyActivity) activityDates.add(a.date);
  const orderedDates = [...activityDates].sort();
  const series = scaled.map((s) => {
    const map = new Map(s.impl.dailyActivity.map((a) => [a.date, a.net_pnl]));
    return orderedDates.map((d) => map.get(d) ?? 0);
  });
  const matrix = series.map((a) => series.map((b) => pearson(a, b)));

  const downsampled =
    curve.length > 900
      ? curve.filter((_, i) => i % Math.ceil(curve.length / 900) === 0 || i === curve.length - 1)
      : curve;

  return {
    method:
      "Each sleeve is scaled so its recorded maximum drawdown equals one unit, then weighted and summed. Correlation uses daily P&L with days of no activity counted as zero.",
    curve: downsampled,
    stats: {
      final: Number((curve[curve.length - 1]?.v ?? 0).toFixed(2)),
      maxDrawdown: Number(worst.toFixed(2)),
      peak: Number((Number.isFinite(peak) ? peak : 0).toFixed(2)),
      trough: Number(worst.toFixed(2)),
      points: curve.length,
      from: sortedDates[0] ?? "—",
      to: sortedDates[sortedDates.length - 1] ?? "—",
    },
    sleeves: scaled.map((s) => ({
      key: s.impl.key,
      instrument: s.impl.instrument,
      platform: s.impl.platform,
      weight: Number(s.weight.toFixed(1)),
      standaloneNet: s.impl.totalNetPnlUsd,
      standaloneMaxDd: s.impl.maxDrawdownUsd,
      firstDate: s.impl.firstDate,
      lastDate: s.impl.lastDate,
      scale: Number(s.scale.toExponential(3)),
    })),
    correlation: {
      labels: scaled.map((s) => s.impl.key),
      matrix,
    },
    warnings,
  };
}
