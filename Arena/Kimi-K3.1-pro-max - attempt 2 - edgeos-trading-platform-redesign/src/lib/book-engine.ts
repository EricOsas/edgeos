import { getStrategy, propFirms, strategies, type Platform, type Strategy } from "./edgeos-data";

export type Objective = "Live" | "Challenge" | "Funded" | "Recovery";
export type FitWeights = { sharpe: number; expectancy: number; consistency: number; drawdown: number };
export type ScoredStrategy = Strategy & { fitScore: number };

export const defaultWeights: Record<Objective, FitWeights> = {
  Live: { sharpe: 30, expectancy: 20, consistency: 30, drawdown: 20 },
  Challenge: { sharpe: 20, expectancy: 30, consistency: 15, drawdown: 35 },
  Funded: { sharpe: 25, expectancy: 15, consistency: 20, drawdown: 40 },
  Recovery: { sharpe: 10, expectancy: 20, consistency: 20, drawdown: 50 },
};

const scale = (value: number, min: number, max: number) => max === min ? .5 : (value - min) / (max - min);

export function rankStrategies(platform: Platform, weights: FitWeights): ScoredStrategy[] {
  const eligible = strategies.filter((s) => s.platform === platform && s.dailySharpe !== null && s.expectancyR !== null && s.positiveMonths !== null && s.riskUnitMaxDdR !== null);
  if (!eligible.length) return [];
  const values = {
    sharpe: eligible.map((s) => s.dailySharpe!), expectancy: eligible.map((s) => s.expectancyR!),
    consistency: eligible.map((s) => s.positiveMonths!), drawdown: eligible.map((s) => s.riskUnitMaxDdR!),
  };
  const ranges = Object.fromEntries(Object.entries(values).map(([key, list]) => [key, { min: Math.min(...list), max: Math.max(...list) }])) as Record<keyof FitWeights, { min: number; max: number }>;
  const totalWeight = Math.max(1, weights.sharpe + weights.expectancy + weights.consistency + weights.drawdown);
  return eligible.map((strategy) => {
    const sharpe = scale(strategy.dailySharpe!, ranges.sharpe.min, ranges.sharpe.max);
    const expectancy = scale(strategy.expectancyR!, ranges.expectancy.min, ranges.expectancy.max);
    const consistency = scale(strategy.positiveMonths!, ranges.consistency.min, ranges.consistency.max);
    const drawdown = 1 - scale(strategy.riskUnitMaxDdR!, ranges.drawdown.min, ranges.drawdown.max);
    const fitScore = 100 * (sharpe * weights.sharpe + expectancy * weights.expectancy + consistency * weights.consistency + drawdown * weights.drawdown) / totalWeight;
    return { ...strategy, fitScore: Math.round(fitScore * 10) / 10 };
  }).sort((a, b) => b.fitScore - a.fitScore);
}

export type Allocation = {
  strategyId: string;
  name: string;
  instrument: string;
  requestedRisk: number;
  unit: "lots" | "micros";
  quantity: number;
  riskPerUnit: number;
  actualRisk: number;
  riskShare: number;
  floorApplied: boolean;
};

export function sizeBook(selectedIds: string[], targetRisk: number, platform: Platform): { allocations: Allocation[]; actualRisk: number; overshoot: number } {
  const selected = selectedIds.map(getStrategy).filter((s): s is Strategy => !!s);
  if (!selected.length || targetRisk <= 0) return { allocations: [], actualRisk: 0, overshoot: 0 };
  const requested = targetRisk / selected.length;
  const preliminary = selected.map((strategy) => {
    if (platform === "MT5") {
      const riskPerLot = strategy.meanLossRiskProxy;
      const riskAt001 = riskPerLot / 100;
      const lots = Math.max(.01, Math.floor((requested / riskPerLot) * 100) / 100);
      return { strategy, requestedRisk: requested, unit: "lots" as const, quantity: lots, riskPerUnit: riskPerLot, actualRisk: lots * riskPerLot, floorApplied: requested < riskAt001 };
    }
    const riskPerMicro = strategy.meanLossRiskProxy * .1;
    const micros = Math.max(1, Math.floor(requested / riskPerMicro));
    return { strategy, requestedRisk: requested, unit: "micros" as const, quantity: micros, riskPerUnit: riskPerMicro, actualRisk: micros * riskPerMicro, floorApplied: requested < riskPerMicro };
  });
  const actualRisk = preliminary.reduce((sum, item) => sum + item.actualRisk, 0);
  return {
    allocations: preliminary.map((item) => ({ strategyId: item.strategy.id, name: item.strategy.name, instrument: item.strategy.instrument, requestedRisk: item.requestedRisk, unit: item.unit, quantity: Math.round(item.quantity * 100) / 100, riskPerUnit: Math.round(item.riskPerUnit * 100) / 100, actualRisk: Math.round(item.actualRisk * 100) / 100, riskShare: item.actualRisk / actualRisk, floorApplied: item.floorApplied })),
    actualRisk: Math.round(actualRisk * 100) / 100,
    overshoot: Math.round((actualRisk - targetRisk) * 100) / 100,
  };
}

export type RuleCheck = { id: string; state: "pass" | "warning" | "error"; label: string; detail: string };

export function evaluateBook(selectedIds: string[], platform: Platform, accountId: string, targetRisk: number): { checks: RuleCheck[]; sizing: ReturnType<typeof sizeBook>; hasErrors: boolean } {
  const selected = selectedIds.map(getStrategy).filter((s): s is Strategy => !!s);
  const sizing = sizeBook(selectedIds, targetRisk, platform);
  const checks: RuleCheck[] = [];
  const firm = propFirms.find((item) => item.id === accountId);
  checks.push({ id: "sleeves", state: selected.length ? "pass" : "error", label: "Sleeve selection", detail: selected.length ? `${selected.length} sleeve${selected.length === 1 ? "" : "s"} selected.` : "Select at least one sleeve." });
  const wrongPlatform = selected.filter((s) => s.platform !== platform);
  checks.push({ id: "platform", state: wrongPlatform.length ? "error" : "pass", label: "Platform consistency", detail: wrongPlatform.length ? `${wrongPlatform.map((s) => s.name).join(", ")} do not match ${platform}.` : firm ? `${firm.firm} research uses ${platform}.` : `All selected streams use ${platform}.` });
  const x9 = selected.filter((s) => s.family === "Gold X9");
  if (x9.length) checks.push({ id: "x9", state: x9.length > 1 ? "error" : "pass", label: "Gold X9 preset exclusion", detail: x9.length > 1 ? "Five frequency presets are mutually exclusive versions of one EA. Keep only one." : `${x9[0].name} is the sole X9 preset.` });
  const noise = selected.filter((s) => s.family === "Noise Band Momentum");
  if (noise.length) checks.push({ id: "noise", state: noise.length > 1 ? "error" : "pass", label: "Noise Band stream exclusion", detail: noise.length > 1 ? "USTEC and DE40 are two asset streams of one EA; the suitability report says choose one for a live book." : `${noise[0].instrument} stream selected; the other asset stream is excluded.` });
  if (accountId === "tradeify") {
    const precision = selected.filter((s) => s.name === "NQ Precision Bot");
    checks.push({ id: "microscalping", state: precision.length ? "error" : "pass", label: "Tradeify microscalping screen", detail: precision.length ? "NQ Precision Bot fails the funded microscalping rule in the research report." : "No NQ Precision Bot sleeve is present; other activity and payout gates still apply." });
    checks.push({ id: "max-book", state: selected.length > 4 ? "error" : "pass", label: "Research book scope", detail: selected.length > 4 ? "The Tradeify study screens one-to-four-sleeve books." : "Within the one-to-four-sleeve research scope." });
    const micros = sizing.allocations.reduce((sum, item) => sum + item.quantity, 0);
    checks.push({ id: "exposure", state: micros > 40 ? "error" : micros > 20 ? "warning" : "pass", label: "Four-mini concurrent cap", detail: `${micros} total micros if all sleeves are concurrent (${(micros / 10).toFixed(1)} mini equivalents). Model cap: 4 minis.` });
    checks.push({ id: "trail", state: sizing.actualRisk > 1000 ? "warning" : "pass", label: "Trailing-drawdown buffer", detail: sizing.actualRisk ? `$2,000 trail / $${sizing.actualRisk.toFixed(2)} book 1R = ${(2000 / sizing.actualRisk).toFixed(1)}R. This ignores correlated daily losses and intraday timing.` : "Size the book to calculate the buffer." });
  }
  if (accountId === "ftm") checks.push({ id: "shield", state: "warning", label: "Shield Risk Protocol", detail: "The 1% floating-loss rule cannot be validated from this closed-PnL sizing screen. The separate minute-grid study governs that risk." });
  if (accountId === "the5ers") checks.push({ id: "stage", state: "warning", label: "Stage-specific books", detail: "This composer is aligned to Phase 1. The deployed plan switches to a no-gold funded book; do not carry this selection forward automatically." });
  if (accountId === "moneta") checks.push({ id: "moneta-news", state: "warning", label: "Unmodeled Moneta constraints", detail: "The 2% same-symbol floating-loss trigger and 5-minute high-impact news window require terminal-side checks." });
  if (accountId === "ftm" && selected.length !== 7) checks.push({ id: "ftm-book", state: "warning", label: "Deployed FTM book shape", detail: `The published live configuration has seven sleeves; this custom screen has ${selected.length}.` });
  const usdJpyOverlap = selected.filter((s) => s.instrument === "USDJPY");
  if (usdJpyOverlap.length > 1) checks.push({ id: "instrument-overlap", state: "warning", label: "USDJPY concentration", detail: `${usdJpyOverlap.map((s) => s.name).join(" + ")} share an instrument. Consult the source correlation matrix; instrument overlap is not itself a correlation estimate.` });
  if (sizing.overshoot > 0) checks.push({ id: "floor", state: "warning", label: "Minimum-size overshoot", detail: `Whole ${platform === "MT5" ? "0.01-lot" : "micro"} sizing produces $${sizing.actualRisk.toFixed(2)} actual book 1R against a $${targetRisk.toFixed(2)} request.` });
  else if (selected.length) checks.push({ id: "floor", state: "pass", label: "Sizing floor", detail: `Rounded actual book 1R is $${sizing.actualRisk.toFixed(2)}, at or below the requested target.` });
  checks.push({ id: "joint-replay", state: "warning", label: "Joint book evidence", detail: "This is a metric screen and sizing manifest. No new joint equity replay, correlation estimate, Monte Carlo run or deployment approval has been created." });
  return { checks, sizing, hasErrors: checks.some((check) => check.state === "error") };
}

export function buildManifest(input: { bookId: string; bookName: string; platform: Platform; objective: Objective; accountId: string; targetRisk: number; weights: FitWeights; evaluation: ReturnType<typeof evaluateBook> }) {
  return {
    schema: "edgeos-deployment-manifest/1",
    generatedAt: new Date().toISOString(),
    executionStatus: "not_sent_manual_terminal_import_required",
    book: { id: input.bookId, name: input.bookName, platform: input.platform, objective: input.objective },
    account: input.accountId === "standard" ? { id: "standard", name: `Standard ${input.platform} research account` } : (() => { const firm = propFirms.find((item) => item.id === input.accountId); return { id: input.accountId, name: firm ? `${firm.firm} ${firm.account}` : input.accountId, stage: firm?.stage }; })(),
    riskBasis: input.platform === "NT8" ? "One exported contract equivalent; sizing shown in micros using training-sample mean absolute losing trade PnL per contract × 0.1." : "Training-sample per-lot mean absolute losing trade PnL; $100 = 1R in normalized reports; sizing shown in whole 0.01 lots.",
    requestedBookRisk: input.targetRisk,
    actualBookRisk: input.evaluation.sizing.actualRisk,
    allocations: input.evaluation.sizing.allocations,
    metricScreenWeights: input.weights,
    preflight: input.evaluation.checks,
    limitations: ["No terminal connection or trade request was sent.", "No new joint backtest or Monte Carlo simulation was run.", "Realized-loss proxy is not verified initial-stop risk.", "Confirm instrument mapping, contract/lot settings, magic numbers, sessions, news rules and account state in the terminal."],
  };
}
