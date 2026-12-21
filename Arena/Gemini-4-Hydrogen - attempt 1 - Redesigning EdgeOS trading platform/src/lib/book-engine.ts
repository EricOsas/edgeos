import {
  getStrategy,
  propFirms,
  strategies,
  type Platform,
  type Strategy,
} from "./edgeos-data";

export type Objective = "Live" | "Challenge" | "Funded" | "Recovery";
export type FitWeights = {
  sharpe: number;
  expectancy: number;
  consistency: number;
  drawdown: number;
};
export type ScoredStrategy = Strategy & { fitScore: number };

export const defaultWeights: Record<Objective, FitWeights> = {
  Live: { sharpe: 30, expectancy: 20, consistency: 30, drawdown: 20 },
  Challenge: { sharpe: 20, expectancy: 30, consistency: 15, drawdown: 35 },
  Funded: { sharpe: 25, expectancy: 15, consistency: 20, drawdown: 40 },
  Recovery: { sharpe: 10, expectancy: 20, consistency: 20, drawdown: 50 },
};

const scale = (value: number, min: number, max: number) =>
  max === min ? 0.5 : (value - min) / (max - min);

export function rankStrategies(
  platform: Platform,
  weights: FitWeights
): ScoredStrategy[] {
  const eligible = strategies.filter((s) => s.platform === platform);
  if (!eligible.length) return [];

  const ranges = {
    sharpe: {
      min: Math.min(...eligible.map((s) => s.dailySharpe)),
      max: Math.max(...eligible.map((s) => s.dailySharpe)),
    },
    expectancy: {
      min: Math.min(...eligible.map((s) => s.expectancyR)),
      max: Math.max(...eligible.map((s) => s.expectancyR)),
    },
    consistency: {
      min: Math.min(...eligible.map((s) => s.positiveMonths)),
      max: Math.max(...eligible.map((s) => s.positiveMonths)),
    },
    drawdown: {
      min: Math.min(...eligible.map((s) => s.riskUnitMaxDdR)),
      max: Math.max(...eligible.map((s) => s.riskUnitMaxDdR)),
    },
  };

  const totalWeight = Math.max(
    1,
    weights.sharpe + weights.expectancy + weights.consistency + weights.drawdown
  );

  return eligible
    .map((strategy) => {
      const sharpe = scale(
        strategy.dailySharpe,
        ranges.sharpe.min,
        ranges.sharpe.max
      );
      const expectancy = scale(
        strategy.expectancyR,
        ranges.expectancy.min,
        ranges.expectancy.max
      );
      const consistency = scale(
        strategy.positiveMonths,
        ranges.consistency.min,
        ranges.consistency.max
      );
      const drawdown =
        1 -
        scale(
          strategy.riskUnitMaxDdR,
          ranges.drawdown.min,
          ranges.drawdown.max
        );
      const fitScore =
        (100 *
          (sharpe * weights.sharpe +
            expectancy * weights.expectancy +
            consistency * weights.consistency +
            drawdown * weights.drawdown)) /
        totalWeight;
      return { ...strategy, fitScore: Math.round(fitScore * 10) / 10 };
    })
    .sort((a, b) => b.fitScore - a.fitScore);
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

export function sizeBook(
  selectedIds: string[],
  targetRisk: number,
  platform: Platform
): { allocations: Allocation[]; actualRisk: number; overshoot: number } {
  const selected = selectedIds
    .map(getStrategy)
    .filter((s): s is Strategy => !!s);
  if (!selected.length || targetRisk <= 0) {
    return { allocations: [], actualRisk: 0, overshoot: 0 };
  }

  const requested = targetRisk / selected.length;
  const preliminary = selected.map((strategy) => {
    if (platform === "MT5") {
      const riskPerLot = strategy.meanLossRiskProxy;
      const riskAt001 = riskPerLot / 100;
      const lots = Math.max(
        0.01,
        Math.floor((requested / riskPerLot) * 100) / 100
      );
      return {
        strategy,
        requestedRisk: requested,
        unit: "lots" as const,
        quantity: lots,
        riskPerUnit: riskPerLot,
        actualRisk: lots * riskPerLot,
        floorApplied: requested < riskAt001,
      };
    }

    const riskPerMicro = strategy.meanLossRiskProxy * 0.1;
    const micros = Math.max(1, Math.floor(requested / riskPerMicro));
    return {
      strategy,
      requestedRisk: requested,
      unit: "micros" as const,
      quantity: micros,
      riskPerUnit: riskPerMicro,
      actualRisk: micros * riskPerMicro,
      floorApplied: requested < riskPerMicro,
    };
  });

  const actualRisk = preliminary.reduce((sum, item) => sum + item.actualRisk, 0);
  return {
    allocations: preliminary.map((item) => ({
      strategyId: item.strategy.id,
      name: item.strategy.name,
      instrument: item.strategy.instrument,
      requestedRisk: Math.round(item.requestedRisk * 100) / 100,
      unit: item.unit,
      quantity: Math.round(item.quantity * 100) / 100,
      riskPerUnit: Math.round(item.riskPerUnit * 100) / 100,
      actualRisk: Math.round(item.actualRisk * 100) / 100,
      riskShare: actualRisk > 0 ? item.actualRisk / actualRisk : 0,
      floorApplied: item.floorApplied,
    })),
    actualRisk: Math.round(actualRisk * 100) / 100,
    overshoot: Math.round((actualRisk - targetRisk) * 100) / 100,
  };
}

export type RuleCheck = {
  id: string;
  state: "pass" | "warning" | "error";
  label: string;
  detail: string;
};

export function evaluateBook(
  selectedIds: string[],
  platform: Platform,
  accountId: string,
  targetRisk: number
): { checks: RuleCheck[]; sizing: ReturnType<typeof sizeBook>; hasErrors: boolean } {
  const selected = selectedIds
    .map(getStrategy)
    .filter((s): s is Strategy => !!s);
  const sizing = sizeBook(selectedIds, targetRisk, platform);
  const checks: RuleCheck[] = [];
  const firm = propFirms.find((item) => item.id === accountId);

  checks.push({
    id: "sleeves",
    state: selected.length ? "pass" : "error",
    label: "Sleeve count",
    detail: selected.length
      ? `${selected.length} sleeve${selected.length === 1 ? "" : "s"} selected.`
      : "Choose at least one sleeve.",
  });

  const wrongPlatform = selected.filter((s) => s.platform !== platform);
  checks.push({
    id: "platform",
    state: wrongPlatform.length ? "error" : "pass",
    label: "Platform alignment",
    detail: wrongPlatform.length
      ? `${wrongPlatform.map((s) => s.name).join(", ")} belong to the other platform.`
      : firm
      ? `${firm.firm} runs on ${platform}.`
      : `All selected sleeves use ${platform}.`,
  });

  const x9 = selected.filter((s) => s.family === "Gold X9");
  if (x9.length) {
    checks.push({
      id: "x9",
      state: x9.length > 1 ? "error" : "pass",
      label: "Gold X9 preset exclusion",
      detail:
        x9.length > 1
          ? "The five Gold X9 TradeFrequency presets are one EA. Keep only one preset."
          : `${x9[0].name} is the single X9 preset in this book.`,
    });
  }

  const noise = selected.filter((s) => s.family === "Noise Band Momentum");
  if (noise.length) {
    checks.push({
      id: "noise",
      state: noise.length > 1 ? "error" : "pass",
      label: "Noise Band Momentum stream rule",
      detail:
        noise.length > 1
          ? "USTEC and DE40 are two InpModel streams of one EA. Pick one asset stream."
          : `${noise[0].instrument} stream selected alone.`,
    });
  }

  if (accountId === "tradeify") {
    const precision = selected.filter((s) => s.name === "NQ Precision Bot");
    checks.push({
      id: "microscalping",
      state: precision.length ? "error" : "pass",
      label: "Tradeify microscalping rule",
      detail: precision.length
        ? "NQ Precision Bot fails Tradeify's funded microscalping hold-time rule."
        : "No NQ Precision Bot sleeve present.",
    });

    const micros = sizing.allocations.reduce((sum, item) => sum + item.quantity, 0);
    checks.push({
      id: "exposure",
      state: micros > 40 ? "error" : micros > 20 ? "warning" : "pass",
      label: "Four-mini concurrent cap",
      detail: `${micros} total micros (${(micros / 10).toFixed(1)} mini equivalents) against the 4-mini (40-micro) ceiling.`,
    });

    checks.push({
      id: "trail",
      state: sizing.actualRisk > 1000 ? "warning" : "pass",
      label: "Trailing drawdown buffer",
      detail: sizing.actualRisk
        ? `$2,000 EOD trail / $${sizing.actualRisk.toFixed(2)} book 1R = ${(2000 / sizing.actualRisk).toFixed(1)}R buffer.`
        : "Enter a positive risk target to compute the trailing buffer.",
    });
  }

  if (accountId === "ftm") {
    checks.push({
      id: "shield",
      state: "warning",
      label: "FTM Shield Risk Protocol (1% / $50)",
      detail:
        "Funded accounts auto-close at $50 combined floating loss. Decline the 90% evaluation add-on to avoid the 64.8% Shield evaluation breach rate.",
    });
  }

  if (accountId === "the5ers") {
    checks.push({
      id: "stage",
      state: "warning",
      label: "Stage-switch protocol",
      detail:
        "The deployed The5ers plan runs 7 sleeves at 0.15% in Steps 1-3, then drops Gold X9 in the funded stage.",
    });
  }

  if (accountId === "moneta") {
    checks.push({
      id: "moneta-news",
      state: "warning",
      label: "Moneta terminal guards",
      detail:
        "Enforce the 2% same-symbol floating loss cap and 5-minute news blackout in MT5 EA settings.",
    });
  }

  const usdJpyOverlap = selected.filter((s) => s.instrument === "USDJPY");
  if (usdJpyOverlap.length > 1) {
    checks.push({
      id: "usdjpy",
      state: "warning",
      label: "USDJPY concentration",
      detail: `${usdJpyOverlap.map((s) => s.name).join(" + ")} share USDJPY. Check joint drawdown behavior.`,
    });
  }

  if (sizing.overshoot > 0) {
    checks.push({
      id: "floor",
      state: "warning",
      label: "Minimum-size floor overshoot",
      detail: `Minimum ${platform === "MT5" ? "0.01-lot" : "1-micro"} sizing lifts actual book 1R to $${sizing.actualRisk.toFixed(2)} vs $${targetRisk.toFixed(2)} requested.`,
    });
  } else if (selected.length) {
    checks.push({
      id: "floor",
      state: "pass",
      label: "Sizing floor",
      detail: `Actual book 1R ($${sizing.actualRisk.toFixed(2)}) stays within the $${targetRisk.toFixed(2)} target.`,
    });
  }

  return {
    checks,
    sizing,
    hasErrors: checks.some((c) => c.state === "error"),
  };
}

export function buildManifest(input: {
  bookName: string;
  platform: Platform;
  objective: Objective;
  accountId: string;
  targetRisk: number;
  sizing: ReturnType<typeof sizeBook>;
  checks: RuleCheck[];
}) {
  return {
    schema: "edgeos-manual-import-manifest/1",
    generatedAtUtc: new Date().toISOString(),
    executionPolicy: "monitor-only-no-autonomous-orders",
    bookName: input.bookName,
    platform: input.platform,
    objective: input.objective,
    accountId: input.accountId,
    requestedBookRiskUsd: input.targetRisk,
    actualBookRiskUsd: input.sizing.actualRisk,
    overshootUsd: input.sizing.overshoot,
    allocations: input.sizing.allocations,
    preflightChecks: input.checks,
    humanApprovalRequired: true,
  };
}
