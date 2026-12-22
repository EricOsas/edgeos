import type { AccountRecord } from "./research";
import { getStrategy } from "./strategies";

export type SuitabilityCheck = { status: "pass" | "warn" | "fail"; label: string; detail: string };
export function suitabilityChecks(account: AccountRecord, sleeveIds: string[], intendedBookRisk?: number): SuitabilityCheck[] {
  const streams = sleeveIds.map(getStrategy).filter((stream) => stream !== undefined);
  const checks: SuitabilityCheck[] = [];
  checks.push(streams.every((stream) => stream.platform === account.platform) ? { status: "pass", label: "Platform matches", detail: `Every sleeve has a ${account.platform} implementation.` } : { status: "fail", label: "Platform mismatch", detail: `${account.firm} uses ${account.platform}; one or more sleeves belongs to another platform.` });
  const x9 = streams.filter((stream) => stream.familySlug === "gold-x9");
  checks.push(x9.length <= 1 ? { status: "pass", label: "Gold X9 preset rule", detail: "At most one mutually exclusive TradeFrequency preset is present." } : { status: "fail", label: "Conflicting Gold X9 presets", detail: "Remove all but one TradeFrequency preset." });
  const noise = streams.filter((stream) => stream.familySlug === "noise-band-momentum");
  if (noise.length > 1) checks.push({ status: "fail", label: "Duplicate Noise Band model", detail: "Choose either the USTEC or DE40 stream, not both in one live book." });
  if (account.id === "tradeify") {
    checks.push(streams.some((stream) => stream.familySlug === "nq-precision-bot") ? { status: "fail", label: "Microscalping rule", detail: "NQ Precision Bot fails Tradeify's funded microscalping rule." } : { status: "pass", label: "Microscalping screen", detail: "No NQ Precision Bot sleeve is present. Other sleeves still require firm-specific verification." });
    checks.push({ status: "warn", label: "Whole-micro sizing", detail: "Minimum one-micro sizing can put effective risk far above the requested book risk. Use the published stage-sizing model before approval." });
  }
  if (account.id === "the5ers" && x9.length && intendedBookRisk !== undefined) {
    const perSleeve = intendedBookRisk / Math.max(1, streams.length);
    checks.push(perSleeve < 9.90 ? { status: "warn", label: "Gold minimum-lot floor", detail: `$${perSleeve.toFixed(2)} intended risk per sleeve is below Gold X9 Low's approximately $9.90 risk at 0.01 lot. The floor overrides the request.` } : { status: "pass", label: "Gold minimum-lot screen", detail: "The intended per-sleeve amount is above the published approximate 0.01-lot risk proxy; actual stop risk still varies." });
  }
  if (account.id === "ftm") checks.push({ status: "warn", label: "Shield requires joint floating P&L", detail: "The 1% funded Shield limit cannot be approved from standalone closed-trade curves. Use the minute-grid account model." });
  if (account.id === "moneta") checks.push({ status: "warn", label: "Stage-dependent book", detail: "Phase and funded books differ. Confirm the current stage and five-minute news controls before planning deployment." });
  if (account.status === "Simulation only") checks.push({ status: "warn", label: "Simulation only", detail: "No live account is held. This check is research, not deployment evidence." });
  return checks;
}
