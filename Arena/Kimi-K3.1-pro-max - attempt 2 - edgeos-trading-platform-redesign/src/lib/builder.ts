import type { Platform } from "./edgeos-data";

export type StrategySpec = {
  version: "edgeos-research-spec/1";
  name: string;
  platform: Platform;
  instrument: string;
  timeframe: string;
  direction: "Long & short" | "Long only" | "Short only";
  hypothesis: string;
  entry: string;
  exit: string;
  session: string;
  stopAtr: number;
  targetR: number;
  riskPerTrade: number;
  maxDailyLoss: number;
  commission: number;
  slippageTicks: number;
  trainPercent: number;
  validationPercent: number;
  datasetId: string;
  executionModel: string;
  baseStrategyId?: string;
  researchVariables: string;
  researchStatus: "not_run";
};

export const defaultSpec: StrategySpec = {
  version: "edgeos-research-spec/1",
  name: "NQ opening-range continuation",
  platform: "NT8",
  instrument: "NQ",
  timeframe: "1 minute",
  direction: "Long & short",
  hypothesis: "After a directional cash-open range forms, a completed-bar break in the same direction may capture continuation while avoiding entries inside the opening range.",
  entry: "After 09:45 New York, enter on the first completed 1-minute close beyond the opening range in the direction of the opening drive.",
  exit: "Exit at the target, protective stop, or 16:00 New York, whichever occurs first.",
  session: "09:30–16:00 America/New_York",
  stopAtr: 2,
  targetR: 1.5,
  riskPerTrade: 100,
  maxDailyLoss: 300,
  commission: 4,
  slippageTicks: 1,
  trainPercent: 60,
  validationPercent: 40,
  datasetId: "NQ_M1_LAST_CONTINUOUS_2021_2026_V1",
  executionModel: "Signal on completed Last bar; next-bar market order; user-specified commission and slippage. No Bid/Ask fill claim.",
  researchVariables: "Opening-range window, trend filter, stopAtr and targetR. Register exact values before testing; one factor at a time before interactions.",
  researchStatus: "not_run",
};

const numberAfter = (text: string, expression: RegExp, fallback: number) => {
  const match = text.match(expression);
  return match ? Number(match[1]) : fallback;
};

export function compileLocally(prompt: string, baseName?: string): { spec: StrategySpec; assumptions: string[] } {
  const text = prompt.trim();
  const lower = text.toLowerCase();
  const platform: Platform = /mt5|cfd|xauusd|ustec|de40|metatrader/.test(lower) ? "MT5" : "NT8";
  const instrument = /xauusd|gold/.test(lower) ? (platform === "NT8" ? "GC" : "XAUUSD")
    : /de40|dax/.test(lower) ? "DE40"
      : /eurjpy/.test(lower) ? "EURJPY"
        : /gbpjpy/.test(lower) ? "GBPJPY"
          : /usdjpy/.test(lower) ? "USDJPY"
            : /ustec/.test(lower) ? "USTEC" : "NQ";
  const entry = /pullback|pull back|vwap/.test(lower)
    ? "After the session trend filter agrees, enter on a completed-bar rejection of the pullback zone in the trend direction."
    : /mean reversion|fade|reversion/.test(lower)
      ? "When price reaches the defined extreme and the invalidation condition is absent, enter on a completed-bar reversal toward the session mean."
      : "After the opening range is complete, enter on the first completed-bar close beyond its boundary in the direction permitted by the trend filter.";
  const direction = /long only|long-only/.test(lower) ? "Long only" : /short only|short-only/.test(lower) ? "Short only" : "Long & short";
  const timeframe = /5[- ]minute|5m\b/.test(lower) ? "5 minutes" : /15[- ]minute|15m\b/.test(lower) ? "15 minutes" : "1 minute";
  const session = /tokyo/.test(lower) ? "Tokyo session; exact exchange/broker window requires confirmation"
    : /london|europe/.test(lower) ? "London session; exact exchange/broker window requires confirmation"
      : "New York cash session; exact entry and flatten windows require confirmation";
  const cleanName = baseName?.trim() || (text.length > 3 && text.length < 70 ? text.replace(/[.!?]+$/, "") : `${instrument} ${/pullback|vwap/.test(lower) ? "VWAP pullback" : /mean reversion|fade/.test(lower) ? "mean reversion" : "opening-range continuation"}`);
  const spec: StrategySpec = {
    ...defaultSpec,
    name: cleanName.slice(0, 100),
    platform,
    instrument,
    timeframe,
    direction,
    hypothesis: text || defaultSpec.hypothesis,
    entry,
    exit: "Exit at the research target, ATR protective stop, or configured session cutoff. Test each exit component separately in the research run.",
    session,
    stopAtr: numberAfter(lower, /(\d+(?:\.\d+)?)\s*(?:x\s*)?atr/, 2),
    targetR: numberAfter(lower, /(\d+(?:\.\d+)?)\s*r\b/, 1.5),
    riskPerTrade: numberAfter(lower, /(?:risk|risking)\s*\$?(\d+(?:\.\d+)?)/, 100),
    maxDailyLoss: numberAfter(lower, /(?:daily loss|daily stop|max daily)\s*\$?(\d+(?:\.\d+)?)/, 300),
    commission: platform === "NT8" ? 4 : 0,
    slippageTicks: 1,
    datasetId: instrument === "NQ" && platform === "NT8" ? "NQ_M1_LAST_CONTINUOUS_2021_2026_V1" : "EXTERNAL_DATASET_REQUIRED",
    executionModel: "Completed-bar signal; next-bar market order; explicit costs. Last-only data cannot establish Bid/Ask or queue-position fills.",
    researchStatus: "not_run",
  };
  return {
    spec,
    assumptions: [
      "Local parser used: no external AI request was made.",
      "Entry language is a structured research hypothesis, not executable strategy code.",
      platform === "MT5" && spec.commission === 0 ? "MT5 commission is set to zero until a broker-specific cost assumption is entered." : "Commission and slippage are editable assumptions, not calibrated execution results.",
      spec.datasetId === "EXTERNAL_DATASET_REQUIRED" ? "No compatible public bar dataset is attached; a versioned dataset is required before replay." : "NQ data is Last-only and not execution-validated; no backtest has been run.",
    ],
  };
}

export type ValidationItem = { id: string; label: string; state: "pass" | "warning" | "pending"; detail: string };

export function validateSpec(spec: StrategySpec): ValidationItem[] {
  return [
    { id: "hypothesis", label: "Falsifiable hypothesis", state: spec.hypothesis.trim().length >= 40 ? "pass" : "warning", detail: spec.hypothesis.trim().length >= 40 ? "Behavior and market context are described." : "Describe the behavior, why it may persist, and what would invalidate it." },
    { id: "rules", label: "Entry and exit completeness", state: spec.entry.trim().length >= 30 && spec.exit.trim().length >= 20 ? "pass" : "warning", detail: "Both signal and liquidation logic must be explicit before a research run." },
    { id: "risk", label: "Risk and daily stop", state: spec.riskPerTrade > 0 && spec.maxDailyLoss >= spec.riskPerTrade ? "pass" : "warning", detail: spec.maxDailyLoss < spec.riskPerTrade ? "Daily loss budget is below one trade's risk." : "Positive per-trade risk and a daily loss budget are required." },
    { id: "split", label: "Chronological data split", state: spec.trainPercent === 60 && spec.validationPercent === 40 ? "pass" : "warning", detail: `${spec.trainPercent}% training / ${spec.validationPercent}% validation. Repository portfolio reports use 60/40.` },
    { id: "execution", label: "Execution assumptions", state: spec.slippageTicks > 0 && spec.executionModel.length > 30 ? "pass" : "warning", detail: spec.commission === 0 ? "Commission is zero; confirm that this matches the intended account." : "Commission, slippage and order eligibility are recorded in the manifest." },
    { id: "dataset", label: "Dataset readiness", state: spec.datasetId === "NQ_M1_LAST_CONTINUOUS_2021_2026_V1" ? "warning" : "pending", detail: spec.datasetId === "NQ_M1_LAST_CONTINUOUS_2021_2026_V1" ? "2.05M Last bars are available for research, but Bid/Ask, session and roll validation remain open." : "Attach and audit a versioned dataset before any replay." },
    { id: "replay", label: "Independent replay", state: "pending", detail: "Not run. This builder saves specifications and run manifests; it does not invent an equity curve." },
    { id: "holdout", label: "Out-of-sample validation", state: "pending", detail: "No validation, holdout or live-parity result exists for this draft." },
  ];
}

export function specToMarkdown(spec: StrategySpec) {
  return `# ${spec.name}\n\n**Status:** Research specification only — no replay run\n**SOP baseline:** EdgeOS Validation SOP v2.4\n**Dataset:** ${spec.datasetId}\n\n## Hypothesis\n${spec.hypothesis}\n\n## Market and session\n- Platform: ${spec.platform}\n- Instrument: ${spec.instrument}\n- Timeframe: ${spec.timeframe}\n- Direction: ${spec.direction}\n- Session: ${spec.session}\n\n## Entry\n${spec.entry}\n\n## Exit\n${spec.exit}\n\n## Initial research space\n${spec.baseStrategyId ? `- Registered baseline: ${spec.baseStrategyId} (baseline metrics are not variant results)\n` : ""}- Controlled variables: ${spec.researchVariables}\n- Protective stop: ${spec.stopAtr} ATR\n- Target: ${spec.targetR}R\n- Risk per trade: $${spec.riskPerTrade}\n- Maximum daily loss: $${spec.maxDailyLoss}\n\n## Execution assumptions\n${spec.executionModel}\n\n- Commission: $${spec.commission}\n- Slippage: ${spec.slippageTicks} tick(s)\n- Chronological split: ${spec.trainPercent}% / ${spec.validationPercent}%\n\n## Required evidence before deployment\n- Dataset, timezone, session and roll audit\n- Full-resolution independent replay\n- Costs and fill sensitivity\n- Chronological validation and untouched holdout\n- Live-versus-model parity\n`;
}
