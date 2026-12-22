import { streamId } from "./format";
import type { Platform } from "./strategies";
import { RESEARCH_ROOT } from "./source";

export type ResearchBook = {
  id: string;
  name: string;
  platform: Platform;
  category: "Live" | "Challenge" | "Funded" | "Recovery";
  sleeveIds: string[];
  netPnl: number | null;
  maxDrawdown: number | null;
  dailyPf: number | null;
  dailySharpe: number | null;
  positiveMonths: number | null;
  worstDay: number | null;
  note: string;
};
const ids = (platform: Platform, names: string[]) => names.map((name) => streamId(platform, name));

export const researchBooks: ResearchBook[] = [
  { id: "nt8-live-1", name: "NT8 Standard Live", platform: "NT8", category: "Live", sleeveIds: ids("NT8", ["Opening-Shock Continuation", "Overnight Bias ORB", "Sigma ORB", "Vault Break"]), netPnl: 875184.76, maxDrawdown: 32603.88, dailyPf: 1.6294, dailySharpe: 2.2656, positiveMonths: .8293, worstDay: -11133.72, note: "Rank 1 in the normalized NT8 live category. One exported contract equivalent per sleeve; this is a research book, not a deployment approval." },
  { id: "nt8-challenge-1", name: "NT8 Challenge Screen", platform: "NT8", category: "Challenge", sleeveIds: ids("NT8", ["FVG Duo", "Flash ORB", "Gold ORB (RBE)", "Sigma ORB"]), netPnl: 1269518.72, maxDrawdown: 41127.08, dailyPf: 1.5750, dailySharpe: 2.2708, positiveMonths: .7234, worstDay: -20767.04, note: "Generic challenge rank 1. Firm-specific loss limits, activity rules and minimum sizing require a separate simulation." },
  { id: "nt8-funded-screen", name: "NT8 Funded Screen", platform: "NT8", category: "Funded", sleeveIds: ids("NT8", ["Flash ORB", "Gold ORB (RBE)", "Opening-Shock Continuation", "Sigma ORB"]), netPnl: 963883.24, maxDrawdown: 32363.28, dailyPf: 1.6102, dailySharpe: 2.3968, positiveMonths: .8171, worstDay: -16013.32, note: "Generic funded rank 2 and the Tradeify funded leader. It avoids NQ Precision Bot's microscalping conflict." },
  { id: "nt8-recovery-score", name: "NT8 Recovery Score", platform: "NT8", category: "Recovery", sleeveIds: ids("NT8", ["Flash ORB", "Gold ORB (RBE)", "Opening-Shock Continuation", "Sigma ORB"]), netPnl: 963883.24, maxDrawdown: 32363.28, dailyPf: 1.6102, dailySharpe: 2.3968, positiveMonths: .8171, worstDay: -16013.32, note: "A ranking label, not permission to trade near a loss floor. The underlying book is the same combination as the funded screen." },
  { id: "mt5-live-1", name: "MT5 Standard Live", platform: "MT5", category: "Live", sleeveIds: ids("MT5", ["Gold ORB (RBE)", "Gold X9 (Low)", "GotobiFix USDJPY", "Tokyo Coil"]), netPnl: 173149.48, maxDrawdown: 3266.98, dailyPf: 2.3077, dailySharpe: 3.9343, positiveMonths: .9146, worstDay: -1117.76, note: "Rank 1 normalized MT5 live book. The $100 per-trade R proxy uses per-lot cash flow, not verified initial-stop risk." },
  { id: "mt5-live-2", name: "MT5 Diversified Live", platform: "MT5", category: "Live", sleeveIds: ids("MT5", ["Gold X9 (Low)", "GotobiFix USDJPY", "Overnight Bias ORB", "Tokyo Coil"]), netPnl: 146493.66, maxDrawdown: 2403.89, dailyPf: 2.4933, dailySharpe: 4.1549, positiveMonths: .9024, worstDay: -1288.14, note: "Rank 2 normalized live book with lower historical drawdown than the leading live combination." },
  { id: "mt5-funded-1", name: "MT5 Funded Research", platform: "MT5", category: "Funded", sleeveIds: ids("MT5", ["Flash ORB", "Gold X9 (Low)", "GotobiFix USDJPY", "Tokyo Coil"]), netPnl: 140131.56, maxDrawdown: 2885.10, dailyPf: 2.3226, dailySharpe: 4.0581, positiveMonths: .9146, worstDay: -1370.34, note: "Rank 1 generic MT5 funded category. Account-specific funded rules still apply." },
  { id: "mt5-recovery-1", name: "MT5 Recovery Score", platform: "MT5", category: "Recovery", sleeveIds: ids("MT5", ["Gold ORB (RBE)", "Gold X9 (Low)", "GotobiFix USDJPY", "Tokyo Coil"]), netPnl: 173149.48, maxDrawdown: 3266.98, dailyPf: 2.3077, dailySharpe: 3.9343, positiveMonths: .9146, worstDay: -1117.76, note: "Best generic recovery score in the published MT5 table. This is not a near-floor recovery recommendation." },
];

export type AccountRule = { label: string; value: string; note?: string };
export type AccountRecord = {
  id: string;
  firm: string;
  name: string;
  platform: Platform;
  kind: "Live evaluation" | "Purchased evaluation" | "Simulation";
  status: "Live" | "Configured" | "Simulation only";
  accountLabel: string;
  stage: string;
  balance: number | null;
  balanceAsOf: string | null;
  currency: string;
  riskModel: string;
  rules: AccountRule[];
  sleeveIds: string[];
  headline: { label: string; value: string }[];
  limitations: string[];
  evidence: { date: string; title: string; detail: string; href: string }[];
  source: string;
};

export const accounts: AccountRecord[] = [
  {
    id: "the5ers", firm: "The5ers", name: "$20,000 Bootcamp", platform: "MT5", kind: "Live evaluation", status: "Live", accountLabel: "Account 26899008", stage: "Phase 1 · $5,000 step", balance: 5171.13, balanceAsOf: "19 Dec 2026 · 06:04 local capture", currency: "USD", riskModel: "0.15% per sleeve across seven MT5 sleeves; whole 0.01-lot floors enforced",
    rules: [{ label: "Evaluation", value: "3 steps: $5k / $10k / $15k" }, { label: "Step target", value: "6% per step", note: "$300 / $600 / $900" }, { label: "Static max loss", value: "5% per step · 4% funded" }, { label: "Funded daily pause", value: "3% ($600)", note: "Closed-PnL clipping in the model" }, { label: "Split & cycle", value: "50% starting split · 14-day cycle" }],
    sleeveIds: ids("MT5", ["Gold X9 (Low)", "GotobiFix EURJPY", "GotobiFix USDJPY", "Flash ORB", "Tokyo Coil", "Open Drive", "Overnight Bias ORB"]),
    headline: [{ label: "Reach funded", value: "97.0%" }, { label: "Evaluation breach", value: "3.0%" }, { label: "First payout", value: "96.1%" }, { label: "Median first payout", value: "109 trading days" }],
    limitations: ["Probabilities are 5,000-path, 252-trading-day block-bootstrap estimates, not promises.", "The 0.01-lot Gold X9 floor already risks about $9.90, or 0.198% of the $5k first step.", "Floating-loss triggers and exact timezone/session boundaries are not visible in the exports."],
    evidence: [{ date: "19 Dec 2026", title: "Week 3 terminal capture", detail: "$5,171.13, no open positions and 12 pending XAUUSD orders at capture. Seven closed round trips produced +$43.12 reconstructed gross in the reviewed window.", href: `${RESEARCH_ROOT}/blob/main/reports/prop-firms/The5ers-20K-Bootcamp/live/2026-12-15-week3-live-vs-backtest.md` }, { date: "14 Dec 2026", title: "Week 2 parity review", detail: "21 live round trips; balance moved from $4,993.32 to $4,979.57. Generated-tick prices and live news behavior explain several tester differences.", href: `${RESEARCH_ROOT}/blob/main/reports/prop-firms/The5ers-20K-Bootcamp/live/2026-12-14-week2-live-vs-backtest.md` }, { date: "08 Dec 2026", title: "Tokyo Coil rejection logged", detail: "An invalid-price rejection was preserved in the terminal evidence. A later ordinary fill is not treated as proof that the requote branch ran.", href: `${RESEARCH_ROOT}/blob/main/reports/prop-firms/The5ers-20K-Bootcamp/live/2026-12-08-tokyocoil-10015-requote.md` }],
    source: `${RESEARCH_ROOT}/blob/main/reports/prop-firms/The5ers-20K-Bootcamp/README.md`,
  },
  {
    id: "moneta", firm: "Moneta Funded", name: "$10,000 2-Step Standard", platform: "MT5", kind: "Purchased evaluation", status: "Configured", accountLabel: "Account 811057", stage: "Phase I configured 20 Dec 2026 · no trades deployed", balance: null, balanceAsOf: null, currency: "USD", riskModel: "Whole 0.01 lots; gold-anchored phase book, then a gold-free funded book",
    rules: [{ label: "Targets", value: "Phase 1 +5% · Phase 2 +10%" }, { label: "Daily loss", value: "4% hard breach ($400)" }, { label: "Static max loss", value: "8% ($800)" }, { label: "Profitable days", value: "3 days ≥ 0.5% per phase and payout cycle" }, { label: "News & split", value: "5-minute news window · 88% split · 14-day cycle" }],
    sleeveIds: ids("MT5", ["Gold X9 (Low)", "Overnight Bias ORB"]),
    headline: [{ label: "Account state", value: "Purchased" }, { label: "Trading state", value: "No trades deployed" }, { label: "Phase 2 target", value: "10%" }, { label: "Daily loss", value: "4% hard breach" }],
    limitations: ["A purchased and configured account is not evidence of current trading activity.", "Phase 2 combines a 10% target with a 4% daily and 8% static loss limit.", "Intraday floating-loss breaches and the five-minute news window require terminal-side evidence."],
    evidence: [{ date: "20 Dec 2026", title: "Phase I configuration recorded", detail: "Gold X9 Low and Overnight Bias ORB form the phase book. Funded sleeves remain unarmed until the funded stage.", href: `${RESEARCH_ROOT}/blob/main/reports/prop-firms/Moneta-2Step-10K/live/2026-12-20-deployment.md` }],
    source: `${RESEARCH_ROOT}/blob/main/reports/prop-firms/Moneta-2Step-10K/README.md`,
  },
  {
    id: "ftm", firm: "Funded Trader Markets", name: "$5,000 2-Step Plus", platform: "MT5", kind: "Live evaluation", status: "Live", accountLabel: "Account 386370", stage: "Phase 1 armed 21 Dec 2026 · 02:39 UTC+1", balance: null, balanceAsOf: null, currency: "USD", riskModel: "$25 book 1R target across seven hedging sleeves; 70/30 split retained",
    rules: [{ label: "Targets", value: "Phase 1 +8% · Phase 2 +5%" }, { label: "Daily loss", value: "4% ($200) snapshot at 17:00 ET" }, { label: "Static max loss", value: "10% ($500) · $4,500 floor" }, { label: "Shield Risk Protocol", value: "1% ($50) combined floating loss when funded" }, { label: "Split & payout", value: "70/30 · on demand · 90% add-on declined" }],
    sleeveIds: ids("MT5", ["Gold X9 (Low)", "GotobiFix EURJPY", "GotobiFix USDJPY", "Flash ORB", "Tokyo Coil", "Open Drive", "Overnight Bias ORB"]),
    headline: [{ label: "Evaluation pass · 70%", value: "99.2%" }, { label: "Evaluation pass · 90% add-on", value: "35.2%" }, { label: "Shield failure · add-on", value: "64.8%" }, { label: "Decision", value: "Add-on declined" }],
    limitations: ["The daily-loss balance-versus-equity basis and exact payout minimum still require confirmation with FTM support.", "Funded Shield violations reduce the split in steps; the add-on also activates Shield during evaluation.", "Probabilities describe the published model and working book risk, not a guarantee for the live account."],
    evidence: [{ date: "21 Dec 2026", title: "Hedging terminal armed", detail: "Seven sleeves were armed on US100 with separate stage magics. The server and hedging mode were verified in terminal records.", href: `${RESEARCH_ROOT}/blob/main/reports/prop-firms/FundedTraderMarkets-5K-2Step/README.md` }, { date: "20 Dec 2026", title: "90% add-on rejected", detail: "Minute-grid modeling put evaluation Shield hard failure at 64.8% under the add-on, versus the retained 70% plan.", href: `${RESEARCH_ROOT}/blob/main/reports/prop-firms/FundedTraderMarkets-5K-2Step/reports/addon_report.md` }],
    source: `${RESEARCH_ROOT}/blob/main/reports/prop-firms/FundedTraderMarkets-5K-2Step/README.md`,
  },
  {
    id: "tradeify", firm: "Tradeify", name: "$50,000 Growth Futures", platform: "NT8", kind: "Simulation", status: "Simulation only", accountLabel: "No live account held", stage: "Research simulation", balance: null, balanceAsOf: null, currency: "USD", riskModel: "Whole MNQ/MGC micros, at least one micro per active sleeve; four-mini concurrent cap",
    rules: [{ label: "Evaluation target", value: "+6% ($3,000)" }, { label: "Trailing drawdown", value: "$2,000 EOD trailing · locks at $50,100" }, { label: "Soft daily pause", value: "$1,250 initially · $2,000 after $53k" }, { label: "Funded payout gate", value: "35% consistency · five days ≥ $150 · $53k balance" }, { label: "Activity & size", value: "Weekly activity · four minis / 40 micros maximum" }],
    sleeveIds: ids("NT8", ["Flash ORB", "Overnight Bias ORB"]),
    headline: [{ label: "Two-sleeve effective 1R", value: "$237.63" }, { label: "Four-sleeve leader 1R", value: "$511.97" }, { label: "Minimum payout balance", value: "$53,000" }, { label: "Account held", value: "No" }],
    limitations: ["This is a simulation only. No evaluation or funded Tradeify account is held.", "Minimum-micro sizing moves effective risk far above a $100 request.", "NQ Precision Bot is excluded by the funded microscalping rule.", "Intraday pause timing and overshoot are approximated with closed-PnL clipping."],
    evidence: [{ date: "21 Dec 2026", title: "Stage-sizing report", detail: "Whole-micro sizing and the trailing floor, rather than the four-mini cap, set the practical risk constraint.", href: `${RESEARCH_ROOT}/blob/main/reports/prop-firms/Tradeify-50K-Growth-Futures/reports/stage_sizing.md` }],
    source: `${RESEARCH_ROOT}/blob/main/reports/prop-firms/Tradeify-50K-Growth-Futures/README.md`,
  },
];

export const operatingEvents = [
  { date: "21 Dec 2026", type: "Needs review", title: "FTM daily-loss basis remains open", detail: "Confirm whether the 4% check uses balance or equity, and confirm the payout minimum with support.", accountId: "ftm" },
  { date: "20 Dec 2026", type: "Configured", title: "Moneta has no deployed trades", detail: "The account was purchased and Phase I configured. Do not read this as live trading activity.", accountId: "moneta" },
  { date: "19 Dec 2026", type: "Evidence", title: "The5ers week 3 capture reconciled", detail: "The capture recorded $5,171.13 and no open positions. Live-versus-tester differences remain documented per trade.", accountId: "the5ers" },
  { date: "08 Dec 2026", type: "Deviation", title: "Tokyo Coil invalid-price rejection", detail: "The 10015 rejection remains in the evidence record with its own operational note.", accountId: "the5ers" },
];

export const nt8Correlation: Record<string, Record<string, number>> = {
  "FVG Duo": { "Flash ORB": .1750, "Gold ORB (RBE)": .0208, "Open Drive": .1800, "Opening-Shock Continuation": .1882, "Overnight Bias ORB": .2586, "Sigma ORB": .4342, "VWAP Pullback": .1897, "Vault Break": .2292 },
  "Flash ORB": { "FVG Duo": .1750, "Gold ORB (RBE)": -.0114, "Open Drive": .0372, "Opening-Shock Continuation": .0783, "Overnight Bias ORB": .1287, "Sigma ORB": .0967, "VWAP Pullback": .1508, "Vault Break": .3341 },
  "Gold ORB (RBE)": { "FVG Duo": .0208, "Flash ORB": -.0114, "Open Drive": -.0188, "Opening-Shock Continuation": .0428, "Overnight Bias ORB": .0440, "Sigma ORB": .0008, "VWAP Pullback": .0688, "Vault Break": .0442 },
  "Open Drive": { "FVG Duo": .1800, "Flash ORB": .0372, "Gold ORB (RBE)": -.0188, "Opening-Shock Continuation": .1122, "Overnight Bias ORB": .2012, "Sigma ORB": .1438, "VWAP Pullback": -.0047, "Vault Break": .0569 },
  "Opening-Shock Continuation": { "FVG Duo": .1882, "Flash ORB": .0783, "Gold ORB (RBE)": .0428, "Open Drive": .1122, "Overnight Bias ORB": .0345, "Sigma ORB": .1297, "VWAP Pullback": .0195, "Vault Break": .0496 },
  "Overnight Bias ORB": { "FVG Duo": .2586, "Flash ORB": .1287, "Gold ORB (RBE)": .0440, "Open Drive": .2012, "Opening-Shock Continuation": .0345, "Sigma ORB": .2942, "VWAP Pullback": .0526, "Vault Break": .2871 },
  "Sigma ORB": { "FVG Duo": .4342, "Flash ORB": .0967, "Gold ORB (RBE)": .0008, "Open Drive": .1438, "Opening-Shock Continuation": .1297, "Overnight Bias ORB": .2942, "VWAP Pullback": .1246, "Vault Break": .1719 },
  "VWAP Pullback": { "FVG Duo": .1897, "Flash ORB": .1508, "Gold ORB (RBE)": .0688, "Open Drive": -.0047, "Opening-Shock Continuation": .0195, "Overnight Bias ORB": .0526, "Sigma ORB": .1246, "Vault Break": .1042 },
  "Vault Break": { "FVG Duo": .2292, "Flash ORB": .3341, "Gold ORB (RBE)": .0442, "Open Drive": .0569, "Opening-Shock Continuation": .0496, "Overnight Bias ORB": .2871, "Sigma ORB": .1719, "VWAP Pullback": .1042 },
};

export const the5ersCadence = [
  { risk: .15, reachFunded: .9702, breach: .0298, payout: .9610, days: 109 },
  { risk: .20, reachFunded: .9178, breach: .0822, payout: .9110, days: 91 },
  { risk: .25, reachFunded: .8536, breach: .1464, payout: .8474, days: 78 },
  { risk: .30, reachFunded: .7642, breach: .2358, payout: .7592, days: 68 },
  { risk: .40, reachFunded: .6360, breach: .3640, payout: .6328, days: 56 },
  { risk: .50, reachFunded: .5414, breach: .4586, payout: .5388, days: 49 },
  { risk: .70, reachFunded: .4790, breach: .5210, payout: .4768, days: 40 },
];

export const getAccount = (id: string) => accounts.find((account) => account.id === id);
export const getResearchBook = (id: string) => researchBooks.find((book) => book.id === id);
