import { getDailyR } from "@/lib/remote-data";
import { getStrategy } from "@/lib/strategies";

export const dynamic = "force-dynamic";
function random(seed: number) {
  let value = seed >>> 0;
  return () => { value |= 0; value = value + 0x6D2B79F5 | 0; let t = Math.imul(value ^ value >>> 15, 1 | value); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const quantile = (values: number[], q: number) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.max(0, Math.floor(q * (sorted.length - 1))))] ?? 0;
};

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const strategy = getStrategy(params.get("id") ?? "");
  if (!strategy) return Response.json({ error: "Unknown strategy." }, { status: 404 });
  const seed = Math.max(1, Number(params.get("seed")) || 20261221);
  const paths = Math.min(1000, Math.max(100, Number(params.get("paths")) || 500));
  const weeks = Math.min(104, Math.max(12, Number(params.get("weeks")) || 50));
  const barrier = Math.min(100, Math.max(2, Number(params.get("barrier")) || 15));
  try {
    const daily = await getDailyR(strategy);
    if (daily.length < 20) return Response.json({ error: "There are not enough completed-trade days for this stress test." }, { status: 422 });
    const dailyMap = new Map(daily);
    const blocks: number[][] = [];
    const cursor = new Date(`${daily[0][0]}T00:00:00Z`);
    const end = new Date(`${daily.at(-1)![0]}T00:00:00Z`);
    while (cursor.getUTCDay() !== 1) cursor.setUTCDate(cursor.getUTCDate() + 1);
    while (cursor <= end) {
      const block = Array.from({ length: 5 }, (_, day) => {
        const date = new Date(cursor); date.setUTCDate(date.getUTCDate() + day);
        return dailyMap.get(date.toISOString().slice(0, 10)) ?? 0;
      });
      if (block.some((value) => value !== 0)) blocks.push(block);
      cursor.setUTCDate(cursor.getUTCDate() + 7);
    }
    if (!blocks.length) return Response.json({ error: "No complete trading blocks are available." }, { status: 422 });
    const rng = random(seed);
    const byWeek: number[][] = Array.from({ length: weeks + 1 }, () => []);
    const finalR: number[] = [], maxDds: number[] = [], samples: number[][] = [];
    let breaches = 0;
    for (let path = 0; path < paths; path++) {
      let equity = 0, peak = 0, maxDd = 0, breached = false;
      const sample = [0];
      byWeek[0].push(0);
      for (let week = 1; week <= weeks; week++) {
        const block = blocks[Math.floor(rng() * blocks.length)];
        for (const value of block) {
          equity += value; peak = Math.max(peak, equity); maxDd = Math.max(maxDd, peak - equity);
          if (peak - equity >= barrier) breached = true;
        }
        byWeek[week].push(equity);
        if (path < 12) sample.push(Math.round(equity * 100) / 100);
      }
      if (path < 12) samples.push(sample);
      if (breached) breaches++;
      finalR.push(equity); maxDds.push(maxDd);
    }
    const fan = byWeek.map((values, week) => ({ week, p10: quantile(values, .1), p25: quantile(values, .25), p50: quantile(values, .5), p75: quantile(values, .75), p90: quantile(values, .9) }));
    const upper = Math.max(1, quantile(maxDds, .99));
    const histogram = Array.from({ length: 14 }, (_, index) => ({ from: index * upper / 14, to: (index + 1) * upper / 14, count: 0 }));
    maxDds.forEach((value) => { histogram[Math.min(13, Math.floor(value / upper * 14))].count++; });
    return Response.json({ seed, paths, weeks, barrier, sourceBlocks: blocks.length, breachProbability: breaches / paths, final: { p10: quantile(finalR, .1), p50: quantile(finalR, .5), p90: quantile(finalR, .9) }, drawdown: { p50: quantile(maxDds, .5), p95: quantile(maxDds, .95) }, fan, samples, histogram, methodology: "Server-side seeded resampling of complete Monday–Friday daily-R blocks. Native strategy results are unchanged. Exploratory TypeScript mirror, not the validated Python Stage 5 engine." });
  } catch { return Response.json({ error: "The normalized daily-R record could not be loaded." }, { status: 503 }); }
}
