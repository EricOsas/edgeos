export type Platform = "NT8" | "MT5";

export type Strategy = {
  id: string;
  name: string;
  platform: Platform;
  instrument: string;
  family: string;
  session: string;
  summary: string;
  thesis: string;
  rules: string[];
  caveats: string[];
  trades: number;
  firstTrade: string;
  lastTrade: string;
  winRate: number;
  medianDurationSeconds: number | null;
  rawNetPnl: number;
  rawMaxDrawdown: number;
  rawDailyPf: number;
  rawDailySharpe: number;
  netPnl: number | null;
  maxDrawdown: number | null;
  dailyPf: number | null;
  dailySharpe: number | null;
  expectancyR: number | null;
  positiveMonths: number | null;
  riskUnitNetR: number | null;
  riskUnitMaxDdR: number | null;
  worstDay: number | null;
  meanLossRiskProxy: number;
  minRisk001: number | null;
  core?: boolean;
};

const sourceRoot = "https://github.com/EricOsas/Portfolio-Research/blob/main";

export const strategySource = (platform: Platform) =>
  `${sourceRoot}/reports/normalized-live/${platform}/reports/strategy_metrics.csv`;

const nt8 = (
  name: string,
  data: Omit<Strategy, "id" | "name" | "platform" | "minRisk001">,
): Strategy => ({ ...data, id: `nt8:${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "")}`, name, platform: "NT8", minRisk001: null });

const mt5 = (
  name: string,
  data: Omit<Strategy, "id" | "name" | "platform">,
): Strategy => ({ ...data, id: `mt5:${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "")}`, name, platform: "MT5" });

export const strategies: Strategy[] = [
  nt8("Gold ORB (RBE)", {
    instrument: "GC DEC26", family: "Range breakout", session: "New York evening range", core: true,
    summary: "Gold evening-range breakout using the fixed New York 20:05–23:05 range.",
    thesis: "Tests continuation after price breaks a filtered evening range, with cost-aware sizing and protective management.",
    rules: ["Build the 20:05–23:05 New York range and apply the minimum-range filter.", "Trade range-edge breakouts with direction controls, a protective stop and trailing activation.", "Stop taking or holding strategy risk by the 11:55 New York cutoff; apply the configured USD-news guard."],
    caveats: ["Current implementation defaults are not attributable to the historical Analyzer export.", "The NQ minute archive cannot validate this GC trade history."],
    trades: 1216, firstTrade: "2020-01-03", lastTrade: "2026-10-30", winRate: 0.4523, medianDurationSeconds: 26880,
    rawNetPnl: 309603.20, rawMaxDrawdown: 35135.20, rawDailyPf: 1.4186, rawDailySharpe: 1.3827,
    netPnl: 309588.00, maxDrawdown: 35135.20, dailyPf: 1.4185, dailySharpe: 1.2907, expectancyR: 0.3131, positiveMonths: 0.6667, riskUnitNetR: 380.73, riskUnitMaxDdR: 43.21, worstDay: -6269.60, meanLossRiskProxy: 813.1436,
  }),
  nt8("Vault Break", {
    instrument: "NQ DEC26", family: "VWAP breakout", session: "New York morning", core: true,
    summary: "Long-only intraday breakout above session VWAP and an ATR-scaled session-open noise band.",
    thesis: "Tests whether a completed close above both session value and a volatility threshold identifies directional expansion.",
    rules: ["Wait for a completed 30-minute close above session VWAP and session open plus 0.3 times average daily ATR.", "Allow signals from 10:00 Central until the implementation cutoff.", "Use a risk-based protective bracket, modeled costs and owned-trade recovery."],
    caveats: ["Current implementation defaults are not attributable to the historical Analyzer export."],
    trades: 1443, firstTrade: "2020-02-13", lastTrade: "2026-10-27", winRate: 0.6292, medianDurationSeconds: 2520,
    rawNetPnl: 134530.00, rawMaxDrawdown: 11275.00, rawDailyPf: 1.4337, rawDailySharpe: 1.4508,
    netPnl: 134530.00, maxDrawdown: 11275.00, dailyPf: 1.4337, dailySharpe: 1.3416, expectancyR: 0.0986, positiveMonths: 0.6049, riskUnitNetR: 142.21, riskUnitMaxDdR: 11.92, worstDay: -3615.00, meanLossRiskProxy: 945.9961,
  }),
  nt8("VWAP Pullback", {
    instrument: "NQ DEC26", family: "VWAP pullback", session: "New York morning",
    summary: "Intraday session-VWAP pullback strategy with an ADX trend-quality filter.",
    thesis: "Tests continuation from a controlled pullback toward session VWAP when trend strength is not increasing into an overextended entry.",
    rules: ["Arm from 09:50 Central and require the completed-minute ADX(14) condition to be non-rising.", "Use a 3 ATR protective stop and a 1.27R target.", "Move to break-even after two qualifying closes at 1R, then trail in 0.25R steps."],
    caveats: ["Current implementation defaults are not attributable to the historical Analyzer export.", "NT8-specific: no matching MT5 export is registered."],
    trades: 657, firstTrade: "2020-01-03", lastTrade: "2026-10-29", winRate: 0.5038, medianDurationSeconds: 1560,
    rawNetPnl: 65920.48, rawMaxDrawdown: 9701.44, rawDailyPf: 1.2991, rawDailySharpe: 0.9625,
    netPnl: 65920.48, maxDrawdown: 9701.44, dailyPf: 1.2991, dailySharpe: 0.8982, expectancyR: 0.1670, positiveMonths: 0.6220, riskUnitNetR: 109.71, riskUnitMaxDdR: 16.15, worstDay: -3184.36, meanLossRiskProxy: 600.8629,
  }),
  nt8("Overnight Bias ORB", {
    instrument: "NQ DEC26", family: "Opening range", session: "Overnight into cash open", core: true,
    summary: "Overnight-range directional-bias breakout with completed-minute confirmation and an ADX filter.",
    thesis: "Tests whether cash-open location within the overnight range supplies direction for a later confirmed opening-range break.",
    rules: ["Form direction from the overnight range and wait for completed one-minute breakout confirmation after 09:00 Central.", "Apply the completed-data ADX filter before entry.", "Size risk including modeled costs and close remaining exposure at the session cutoff."],
    caveats: ["Current implementation defaults are not attributable to the historical Analyzer export."],
    trades: 673, firstTrade: "2020-02-12", lastTrade: "2026-10-30", winRate: 0.5706, medianDurationSeconds: 12600,
    rawNetPnl: 267560.72, rawMaxDrawdown: 14851.56, rawDailyPf: 1.7123, rawDailySharpe: 1.8810,
    netPnl: 267560.72, maxDrawdown: 14851.56, dailyPf: 1.7123, dailySharpe: 1.7407, expectancyR: 0.3242, positiveMonths: 0.7037, riskUnitNetR: 218.17, riskUnitMaxDdR: 12.11, worstDay: -5519.36, meanLossRiskProxy: 1226.3853,
  }),
  nt8("Open Drive", {
    instrument: "NQ DEC26", family: "Opening momentum", session: "09:30 New York",
    summary: "New York cash-open momentum assessed at 09:30 against a short EMA.",
    thesis: "Tests whether the completed cash-open move relative to EMA identifies an opening drive that can persist intraday.",
    rules: ["Assess long and short entries at 09:30 New York using the 12-period EMA filter.", "Use a 4 ATR hard stop and activate a 3 ATR Chandelier trail after 0.25 ATR of favorable movement.", "Optionally flatten at 16:00 New York and apply the configured news guard."],
    caveats: ["Current implementation defaults are not attributable to the historical Analyzer export.", "Its historical worst day is the largest in the NT8 normalized set."],
    trades: 1760, firstTrade: "2020-01-02", lastTrade: "2026-10-30", winRate: 0.4466, medianDurationSeconds: 4200,
    rawNetPnl: 298131.40, rawMaxDrawdown: 45561.68, rawDailyPf: 1.2744, rawDailySharpe: 1.1413,
    netPnl: 305653.84, maxDrawdown: 45561.68, dailyPf: 1.2835, dailySharpe: 1.0955, expectancyR: 0.1681, positiveMonths: 0.5976, riskUnitNetR: 303.29, riskUnitMaxDdR: 45.21, worstDay: -14744.36, meanLossRiskProxy: 1007.7969,
  }),
  nt8("NQ Precision Bot", {
    instrument: "NQ DEC26", family: "Short-horizon precision", session: "New York morning",
    summary: "High-win-rate, very short-hold NQ trade stream with a small normalized expectancy.",
    thesis: "The export establishes trade timing and outcomes; the public profile does not claim an unverified entry model.",
    rules: ["Use the registered NT8 trade ledger for performance analysis.", "Evaluate holding-time and microscalping constraints before funded-account use."],
    caveats: ["Only 23.4% of trades and 17.0% of profit come from trades longer than ten seconds.", "Fails Tradeify's microscalping screen; generic funded-book inclusion is statistical only."],
    trades: 688, firstTrade: "2020-01-06", lastTrade: "2026-10-30", winRate: 0.8895, medianDurationSeconds: 0,
    rawNetPnl: 7260.32, rawMaxDrawdown: 12627.64, rawDailyPf: 1.1268, rawDailySharpe: 0.3189,
    netPnl: 7260.32, maxDrawdown: 12627.64, dailyPf: 1.1268, dailySharpe: 0.2977, expectancyR: 0.0166, positiveMonths: 0.6220, riskUnitNetR: 11.42, riskUnitMaxDdR: 19.86, worstDay: -3384.36, meanLossRiskProxy: 635.8716,
  }),
  nt8("Opening-Shock Continuation", {
    instrument: "NQ DEC26", family: "Opening continuation", session: "New York open",
    summary: "Lower-frequency opening-continuation sleeve used in the leading NT8 live and funded research books.",
    thesis: "The export measures continuation behavior around the opening shock; implementation details remain tied to the source profile.",
    rules: ["Preserve native exits and stop behavior in normalized research.", "Assess it as a distinct opening-session sleeve, not as a duplicate of Sigma ORB."],
    caveats: ["A statistical book selection is not live-deployment approval."],
    trades: 482, firstTrade: "2020-01-27", lastTrade: "2026-10-23", winRate: 0.6266, medianDurationSeconds: 1140,
    rawNetPnl: 55765.00, rawMaxDrawdown: 25000.00, rawDailyPf: 1.2405, rawDailySharpe: 0.7984,
    netPnl: 55765.00, maxDrawdown: 25000.00, dailyPf: 1.2405, dailySharpe: 0.7409, expectancyR: 0.1062, positiveMonths: 0.6585, riskUnitNetR: 51.21, riskUnitMaxDdR: 22.96, worstDay: -3215.00, meanLossRiskProxy: 1088.9894,
  }),
  nt8("Sigma ORB", {
    instrument: "NQ DEC26", family: "Opening range", session: "New York open", core: true,
    summary: "Volatility-framed opening-range breakout with the highest positive-month share in the NT8 set.",
    thesis: "The normalized export supports further book research; it does not establish future live performance.",
    rules: ["Use completed signal data and the implementation's native trade management.", "Screen portfolio fit using risk-unit drawdown and daily behavior, not net PnL alone."],
    caveats: ["Raw and normalized PnL differ slightly because the research layers treat exported costs according to their own contracts."],
    trades: 1066, firstTrade: "2020-01-08", lastTrade: "2026-10-30", winRate: 0.5797, medianDurationSeconds: 18840,
    rawNetPnl: 422052.24, rawMaxDrawdown: 34422.48, rawDailyPf: 1.5280, rawDailySharpe: 1.7981,
    netPnl: 417329.04, maxDrawdown: 34422.48, dailyPf: 1.5224, dailySharpe: 1.6604, expectancyR: 0.2323, positiveMonths: 0.7439, riskUnitNetR: 244.86, riskUnitMaxDdR: 20.20, worstDay: -10729.36, meanLossRiskProxy: 1704.3808,
  }),
  nt8("Flash ORB", {
    instrument: "NQ DEC26", family: "Opening range", session: "New York open",
    summary: "Opening-range sleeve used in both challenge and lower-risk Tradeify research configurations.",
    thesis: "The export provides a comparatively consistent daily profile for book-level screening.",
    rules: ["Retain native exits and stops when normalizing the trade stream.", "Size in whole micros for Tradeify rather than treating requested dollar risk as executable."],
    caveats: ["One MNQ micro has an approximate realized-loss proxy of $115 in the Tradeify sizing report."],
    trades: 1207, firstTrade: "2020-01-02", lastTrade: "2026-10-29", winRate: 0.5634, medianDurationSeconds: 6960,
    rawNetPnl: 182897.48, rawMaxDrawdown: 15467.96, rawDailyPf: 1.2732, rawDailySharpe: 1.3552,
    netPnl: 181201.20, maxDrawdown: 15467.96, dailyPf: 1.2706, dailySharpe: 1.2541, expectancyR: 0.1318, positiveMonths: 0.6951, riskUnitNetR: 157.57, riskUnitMaxDdR: 13.45, worstDay: -5109.36, meanLossRiskProxy: 1149.9573,
  }),
  nt8("FVG Duo", {
    instrument: "NQ DEC26", family: "Fair value gap", session: "Intraday",
    summary: "Dual fair-value-gap trade stream with the longest NT8 export history, beginning in January 2019.",
    thesis: "The normalized ledger measures a distinct gap-based sleeve for challenge-book and live-book research.",
    rules: ["Use the completed-trade export and preserve native strategy management.", "Evaluate whole-micro sizing before treating a prop-book allocation as deployable."],
    caveats: ["A one-micro MNQ allocation has an approximate realized-loss proxy of $145."],
    trades: 1407, firstTrade: "2019-01-02", lastTrade: "2026-10-29", winRate: 0.5195, medianDurationSeconds: 22200,
    rawNetPnl: 361400.48, rawMaxDrawdown: 30442.60, rawDailyPf: 1.3270, rawDailySharpe: 1.2480,
    netPnl: 361400.48, maxDrawdown: 30442.60, dailyPf: 1.3270, dailySharpe: 1.2477, expectancyR: 0.1769, positiveMonths: 0.6702, riskUnitNetR: 248.86, riskUnitMaxDdR: 20.96, worstDay: -8808.08, meanLossRiskProxy: 1452.2155,
  }),

  mt5("Gold X9 (Extremely low)", {
    instrument: "XAUUSD", family: "Gold X9", session: "Multi-session M1", minRisk001: 10.15,
    summary: "The least frequent Gold X9 preset, enabling strategy groups 1–3.",
    thesis: "Lower trade frequency reduces activity and tail exposure relative to the faster X9 presets.",
    rules: ["TradeFrequency=0 enables strategy groups 1–3.", "Treat all five X9 presets as mutually exclusive versions of one EA."],
    caveats: ["Raw dollars come from a balance-compounding tester run; use normalized per-lot results for comparison."],
    trades: 558, firstTrade: "2020-01-06", lastTrade: "2026-10-30", winRate: 0.7652, medianDurationSeconds: 12080,
    rawNetPnl: 13681578.73, rawMaxDrawdown: 634022.26, rawDailyPf: 4.6841, rawDailySharpe: 1.5895,
    netPnl: 34258.08, maxDrawdown: 1679.02, dailyPf: 3.6306, dailySharpe: 1.9127, expectancyR: 0.6139, positiveMonths: 0.7595, riskUnitNetR: 342.58, riskUnitMaxDdR: 16.79, worstDay: -1571.87, meanLossRiskProxy: 1015.4720,
  }),
  mt5("Gold X9 (Low)", {
    instrument: "XAUUSD", family: "Gold X9", session: "Multi-session M1", core: true, minRisk001: 9.90,
    summary: "The standard Gold X9 preset used in the current prop-book research, enabling groups 1–5.",
    thesis: "Balances activity against tail risk more effectively than the higher-frequency X9 settings in the prop screens.",
    rules: ["TradeFrequency=1 enables strategy groups 1–5.", "Never combine this preset with another Gold X9 preset.", "Respect the 0.01-lot risk floor when sizing small evaluation accounts."],
    caveats: ["At 0.01 lot, realized-loss proxy risk is about $9.90—already 0.198% of a $5,000 step.", "Raw dollars are compounded and are not comparable with fixed-size exports."],
    trades: 1871, firstTrade: "2020-01-02", lastTrade: "2026-10-30", winRate: 0.7974, medianDurationSeconds: 5580,
    rawNetPnl: 41844619.15, rawMaxDrawdown: 1684000.00, rawDailyPf: 3.3199, rawDailySharpe: 2.2229,
    netPnl: 74147.46, maxDrawdown: 1893.57, dailyPf: 2.9040, dailySharpe: 2.8545, expectancyR: 0.3963, positiveMonths: 0.7561, riskUnitNetR: 741.47, riskUnitMaxDdR: 18.94, worstDay: -1288.01, meanLossRiskProxy: 989.9576,
  }),
  mt5("Gold X9 (Moderate)", {
    instrument: "XAUUSD", family: "Gold X9", session: "Multi-session M1", minRisk001: 11.44,
    summary: "Mid-frequency Gold X9 preset enabling strategy groups 1–7.",
    thesis: "Adds activity relative to Low, with higher normalized drawdown and a less favorable tail profile.",
    rules: ["TradeFrequency=2 enables strategy groups 1–7.", "Use only one X9 preset in any book."],
    caveats: ["Raw dollars are balance-compounded.", "Higher activity does not imply a better prop-account choice."],
    trades: 4147, firstTrade: "2020-01-02", lastTrade: "2026-10-30", winRate: 0.8230, medianDurationSeconds: 5620,
    rawNetPnl: 69435728.12, rawMaxDrawdown: 4938708.12, rawDailyPf: 2.8890, rawDailySharpe: 2.4421,
    netPnl: 105512.65, maxDrawdown: 6564.49, dailyPf: 2.3866, dailySharpe: 2.8986, expectancyR: 0.2544, positiveMonths: 0.7927, riskUnitNetR: 1055.13, riskUnitMaxDdR: 65.64, worstDay: -2005.43, meanLossRiskProxy: 1144.0321,
  }),
  mt5("Gold X9 (High)", {
    instrument: "XAUUSD", family: "Gold X9", session: "Multi-session M1", minRisk001: 10.77,
    summary: "High-frequency Gold X9 preset enabling strategy groups 1–8.",
    thesis: "The export shows how increased frequency changes activity and tail behavior within the same EA.",
    rules: ["TradeFrequency=3 enables strategy groups 1–8.", "Do not allocate alongside another X9 preset."],
    caveats: ["The suitability report classifies High as too tail-heavy for a bought-once prop account.", "Raw dollars are balance-compounded."],
    trades: 5525, firstTrade: "2020-01-02", lastTrade: "2026-10-30", winRate: 0.8232, medianDurationSeconds: 5220,
    rawNetPnl: 80475334.63, rawMaxDrawdown: 5266885.25, rawDailyPf: 2.7681, rawDailySharpe: 2.4202,
    netPnl: 132916.01, maxDrawdown: 8183.07, dailyPf: 2.2789, dailySharpe: 2.8365, expectancyR: 0.2406, positiveMonths: 0.7439, riskUnitNetR: 1329.16, riskUnitMaxDdR: 81.83, worstDay: -3080.53, meanLossRiskProxy: 1077.3483,
  }),
  mt5("Gold X9 (Very high)", {
    instrument: "XAUUSD", family: "Gold X9", session: "Multi-session M1", minRisk001: 12.87,
    summary: "The fastest Gold X9 preset, enabling all nine strategy groups.",
    thesis: "Maximizes activity in the preset family but pays for it with weaker expectancy and tail behavior.",
    rules: ["TradeFrequency=4 enables strategy groups 1–9.", "Use alone within the X9 family and inspect worst-day behavior before sizing."],
    caveats: ["The raw MT5 shortlist is dominated by this compounded curve; it is not the standard prop preset.", "The suitability report classifies Very high as too tail-heavy for a bought-once account."],
    trades: 13403, firstTrade: "2020-01-02", lastTrade: "2026-10-30", winRate: 0.8629, medianDurationSeconds: 6300,
    rawNetPnl: 85109457.24, rawMaxDrawdown: 5192973.19, rawDailyPf: 2.6360, rawDailySharpe: 2.4691,
    netPnl: 174995.76, maxDrawdown: 9249.56, dailyPf: 2.0565, dailySharpe: 3.1385, expectancyR: 0.1306, positiveMonths: 0.8293, riskUnitNetR: 1749.96, riskUnitMaxDdR: 92.50, worstDay: -2681.22, meanLossRiskProxy: 1287.0107,
  }),
  mt5("Gold ORB (RBE)", {
    instrument: "XAUUSD", family: "Range breakout", session: "Range breakout", core: true, minRisk001: 8.23,
    summary: "MT5 gold range-breakout export with the strongest normalized expectancy in the shared ORB family.",
    thesis: "Provides gold breakout exposure distinct from the multi-module Gold X9 stream.",
    rules: ["Pair entry and exit legs by symbol, side and exact volume where possible, with FIFO fallback.", "Use per-lot normalization before comparing with other MT5 systems."],
    caveats: ["The Deals table has no position ID and contains overlapping positions; duration and trade-level risk retain pairing uncertainty."],
    trades: 1164, firstTrade: "2020-01-03", lastTrade: "2026-10-30", winRate: 0.4802, medianDurationSeconds: 28700,
    rawNetPnl: 205922.61, rawMaxDrawdown: 15255.34, rawDailyPf: 1.5542, rawDailySharpe: 1.8255,
    netPnl: 47186.15, maxDrawdown: 4708.89, dailyPf: 1.5790, dailySharpe: 1.7186, expectancyR: 0.4054, positiveMonths: 0.7037, riskUnitNetR: 471.86, riskUnitMaxDdR: 47.09, worstDay: -754.33, meanLossRiskProxy: 823.3793,
  }),
  mt5("Tokyo Coil", {
    instrument: "USDJPY", family: "Tokyo session", session: "Tokyo", core: true, minRisk001: 1.67,
    summary: "USDJPY session sleeve used in live and funded MT5 research books.",
    thesis: "Adds a currency-session return stream alongside gold and equity-index systems.",
    rules: ["Normalize cash flow by traded volume before comparing with fixed-size exports.", "Preserve the source strategy's native exits and stop behavior."],
    caveats: ["The raw export compounds from roughly 9.41 to 38.40 mean lots and is not a fixed-size comparison.", "Normalized summary metrics are available in the source CSV; this registry leaves unloaded values blank rather than infer them."],
    trades: 782, firstTrade: "2020-01-10", lastTrade: "2026-10-28", winRate: 0.4174, medianDurationSeconds: null,
    rawNetPnl: 679863.50, rawMaxDrawdown: 81592.16, rawDailyPf: 1.4986, rawDailySharpe: 1.4184,
    netPnl: null, maxDrawdown: null, dailyPf: null, dailySharpe: null, expectancyR: null, positiveMonths: 0.7317, riskUnitNetR: null, riskUnitMaxDdR: null, worstDay: -7879.87, meanLossRiskProxy: 167.0,
  }),
  mt5("Vault Break", {
    instrument: "USTEC", family: "VWAP breakout", session: "New York morning", minRisk001: 0.47,
    summary: "MT5 USTEC implementation of the Vault Break trade stream.",
    thesis: "Provides an index-breakout return stream for CFD-book research, distinct from the NT8 NQ contract export.",
    rules: ["Use the MT5 export and its per-lot normalization for MT5 book construction.", "Do not treat USTEC CFD results as directly equivalent to NQ futures."],
    caveats: ["Normalized summary values not loaded into this registry remain blank; raw values are shown on the raw basis."],
    trades: 1541, firstTrade: "2020-01-02", lastTrade: "2026-10-27", winRate: 0.6041, medianDurationSeconds: null,
    rawNetPnl: 81245.08, rawMaxDrawdown: 11054.32, rawDailyPf: 1.3167, rawDailySharpe: 1.1350,
    netPnl: null, maxDrawdown: null, dailyPf: null, dailySharpe: null, expectancyR: null, positiveMonths: 0.6098, riskUnitNetR: null, riskUnitMaxDdR: null, worstDay: -2682.00, meanLossRiskProxy: 47.0,
  }),
  mt5("Overnight Bias ORB", {
    instrument: "USTEC", family: "Opening range", session: "Overnight into cash open", core: true, minRisk001: 0.61,
    summary: "MT5 overnight-bias opening-range stream with strong normalized daily behavior.",
    thesis: "Offers a lower minimum-lot risk floor than gold while retaining opening-session exposure.",
    rules: ["Use per-lot PnL with $100 as one normalized risk unit.", "Combine with X9 only after exposing the minimum-lot risk imbalance."],
    caveats: ["At minimum size in an X9 pair, gold can dominate the intended risk split."],
    trades: 722, firstTrade: "2020-01-02", lastTrade: "2026-10-30", winRate: 0.5609, medianDurationSeconds: 11700,
    rawNetPnl: 118213.20, rawMaxDrawdown: 8913.04, rawDailyPf: 1.5817, rawDailySharpe: 1.7047,
    netPnl: 20530.32, maxDrawdown: 1131.31, dailyPf: 1.6287, dailySharpe: 1.7458, expectancyR: 0.2844, positiveMonths: 0.7195, riskUnitNetR: 205.30, riskUnitMaxDdR: 11.31, worstDay: -449.00, meanLossRiskProxy: 61.1397,
  }),
  mt5("Open Drive", {
    instrument: "USTEC", family: "Opening momentum", session: "New York open", minRisk001: 0.38,
    summary: "USTEC opening-drive stream used in generic challenge and The5ers evaluation books.",
    thesis: "Contributes opening-momentum exposure with a low 0.01-lot realized-loss proxy.",
    rules: ["Assess daily and static loss limits at book level, not from win rate alone.", "Preserve exported costs and native strategy management."],
    caveats: ["Its normalized positive-month share is lower than the leading MT5 live-book sleeves."],
    trades: 1759, firstTrade: "2020-01-02", lastTrade: "2026-10-30", winRate: 0.3883, medianDurationSeconds: 2080,
    rawNetPnl: 262356.67, rawMaxDrawdown: 30321.74, rawDailyPf: 1.3209, rawDailySharpe: 1.2223,
    netPnl: 24436.25, maxDrawdown: 5837.45, dailyPf: 1.1952, dailySharpe: 0.8953, expectancyR: 0.1389, positiveMonths: 0.5732, riskUnitNetR: 244.36, riskUnitMaxDdR: 58.37, worstDay: -698.38, meanLossRiskProxy: 37.9376,
  }),
  mt5("NQ Precision Bot", {
    instrument: "USTEC", family: "Short-horizon precision", session: "New York morning", minRisk001: 0.26,
    summary: "Short-duration USTEC trade stream recorded in a custom completed-trade ledger.",
    thesis: "The export is useful for studying short-horizon behavior but has weak normalized risk-adjusted metrics.",
    rules: ["Use Adj. Net P&L from the custom completed-trade ledger.", "Check firm-specific microscalping rules before funded use."],
    caveats: ["Median duration is 100 seconds in the normalized report.", "Not equivalent to the NT8 NQ Precision Bot export."],
    trades: 796, firstTrade: "2020-01-06", lastTrade: "2026-10-30", winRate: 0.7236, medianDurationSeconds: 100,
    rawNetPnl: 2124.95, rawMaxDrawdown: 1247.36, rawDailyPf: 1.1345, rawDailySharpe: 0.5677,
    netPnl: 2404.16, maxDrawdown: 2386.03, dailyPf: 1.0993, dailySharpe: 0.3784, expectancyR: 0.0302, positiveMonths: 0.6098, riskUnitNetR: 24.04, riskUnitMaxDdR: 23.86, worstDay: -636.26, meanLossRiskProxy: 26.2283,
  }),
  mt5("Opening-Shock Continuation", {
    instrument: "USTEC", family: "Opening continuation", session: "New York open", minRisk001: 0.54,
    summary: "Lower-frequency opening-continuation stream on USTEC.",
    thesis: "A distinct opening-session sleeve whose book value must be judged jointly with other open-sensitive systems.",
    rules: ["Use normalized per-lot cash flow for cross-system comparisons.", "Review correlated opening-session exposure before deployment."],
    caveats: ["Normalized daily Sharpe is modest despite a high raw win rate."],
    trades: 495, firstTrade: "2020-01-02", lastTrade: "2026-10-23", winRate: 0.6141, medianDurationSeconds: 1240,
    rawNetPnl: 28792.30, rawMaxDrawdown: 9975.94, rawDailyPf: 1.2056, rawDailySharpe: 0.7377,
    netPnl: 3691.32, maxDrawdown: 2489.88, dailyPf: 1.1653, dailySharpe: 0.5646, expectancyR: 0.0746, positiveMonths: 0.6098, riskUnitNetR: 36.91, riskUnitMaxDdR: 24.90, worstDay: -314.10, meanLossRiskProxy: 54.0597,
  }),
  mt5("Sigma ORB", {
    instrument: "USTEC", family: "Opening range", session: "New York open", minRisk001: 0.83,
    summary: "High-activity USTEC opening-range stream with a thin normalized edge.",
    thesis: "Useful as a research candidate, but its daily profit factor and expectancy require careful book-level scrutiny.",
    rules: ["Use the normalized trade ledger rather than raw dollar totals for sizing research.", "Do not infer NT8 Sigma ORB performance from this separate CFD export."],
    caveats: ["Normalized summary values not loaded into this registry remain blank; raw metrics remain available."],
    trades: 2149, firstTrade: "2020-01-02", lastTrade: "2026-10-30", winRate: 0.4891, medianDurationSeconds: 20640,
    rawNetPnl: 9281.31, rawMaxDrawdown: 4010.45, rawDailyPf: 1.1032, rawDailySharpe: 0.5453,
    netPnl: 11164.77, maxDrawdown: 4824.29, dailyPf: 1.1032, dailySharpe: null, expectancyR: 0.0520, positiveMonths: 0.5610, riskUnitNetR: null, riskUnitMaxDdR: null, worstDay: null, meanLossRiskProxy: 83.1303,
  }),
  mt5("Flash ORB", {
    instrument: "USTEC", family: "Opening range", session: "New York open", minRisk001: 0.65,
    summary: "USTEC opening-range sleeve used in funded and no-gold prop-book configurations.",
    thesis: "Contributes opening-range exposure without gold's binding minimum-lot risk floor.",
    rules: ["Size using whole 0.01 lots and the export's realized-loss proxy.", "Treat modeled payout figures as historical scenario estimates."],
    caveats: ["Closed-trade exports cannot reconstruct floating-loss or intraday pause timing."],
    trades: 1280, firstTrade: "2020-01-02", lastTrade: "2026-10-29", winRate: 0.5586, medianDurationSeconds: 7720,
    rawNetPnl: 9259.47, rawMaxDrawdown: 1123.31, rawDailyPf: 1.2475, rawDailySharpe: 1.2124,
    netPnl: 14168.23, maxDrawdown: 1718.81, dailyPf: 1.2475, dailySharpe: 1.2053, expectancyR: 0.1107, positiveMonths: 0.6707, riskUnitNetR: 141.68, riskUnitMaxDdR: 17.19, worstDay: -406.92, meanLossRiskProxy: 65.3538,
  }),
  mt5("Noise Band Momentum", {
    instrument: "USTEC", family: "Noise Band Momentum", session: "US session", minRisk001: 0.79,
    summary: "USTEC model of the Noise Band Momentum EA.",
    thesis: "A volatility-band momentum return stream on the US technology CFD.",
    rules: ["Select the USTEC model explicitly with the EA's model input.", "Do not allocate to both Noise Band asset streams in one live book."],
    caveats: ["The DE40 stream is the same EA and core rule on another asset and session, not an independent strategy idea."],
    trades: 793, firstTrade: "2020-01-06", lastTrade: "2026-11-27", winRate: 0.5221, medianDurationSeconds: 18000,
    rawNetPnl: 209491.68, rawMaxDrawdown: 24672.53, rawDailyPf: 1.3768, rawDailySharpe: 1.3599,
    netPnl: 18990.63, maxDrawdown: 1839.97, dailyPf: 1.4256, dailySharpe: 1.4343, expectancyR: 0.2395, positiveMonths: 0.6627, riskUnitNetR: 189.91, riskUnitMaxDdR: 18.40, worstDay: -468.13, meanLossRiskProxy: 79.1142,
  }),
  mt5("Noise Band Momentum DE40", {
    instrument: "DE40", family: "Noise Band Momentum", session: "European session", minRisk001: 0.62,
    summary: "DAX model of Noise Band Momentum, offering European-hours exposure with a larger drawdown.",
    thesis: "The same core model is tested on a different asset and session to diversify the trading clock.",
    rules: ["Select the DE40 model explicitly.", "Use this stream when European-hours exposure is specifically needed, not alongside the USTEC stream."],
    caveats: ["Trades more often and carries a much larger drawdown than the USTEC stream.", "The suitability report says a live book should allocate to one Noise Band stream, not both."],
    trades: 1189, firstTrade: "2020-01-02", lastTrade: "2026-11-27", winRate: 0.4348, medianDurationSeconds: 21600,
    rawNetPnl: 362545.24, rawMaxDrawdown: 60484.30, rawDailyPf: 1.2483, rawDailySharpe: 1.0137,
    netPnl: 15748.58, maxDrawdown: 2877.91, dailyPf: 1.2067, dailySharpe: 0.9139, expectancyR: 0.1325, positiveMonths: 0.6265, riskUnitNetR: 157.49, riskUnitMaxDdR: 28.78, worstDay: -573.71, meanLossRiskProxy: 62.3100,
  }),
  mt5("FVG Duo", {
    instrument: "USTEC", family: "Fair value gap", session: "Intraday", minRisk001: 0.87,
    summary: "USTEC fair-value-gap stream available alongside the separate NT8 NQ implementation.",
    thesis: "Adds gap-based intraday behavior to the MT5 research universe.",
    rules: ["Use the custom export dates and per-lot normalization for this MT5 stream.", "Do not treat USTEC and NQ results as interchangeable instruments."],
    caveats: ["The MT5 export extends to 18 November 2026, later than most MT5 completed-trade histories."],
    trades: 1257, firstTrade: "2020-01-06", lastTrade: "2026-11-18", winRate: 0.5195, medianDurationSeconds: 22200,
    rawNetPnl: 154355.94, rawMaxDrawdown: 15530.81, rawDailyPf: 1.3122, rawDailySharpe: 1.2680,
    netPnl: 20376.33, maxDrawdown: 1831.86, dailyPf: 1.3170, dailySharpe: 1.2448, expectancyR: 0.1621, positiveMonths: 0.6386, riskUnitNetR: 203.76, riskUnitMaxDdR: 18.32, worstDay: -575.41, meanLossRiskProxy: 87.2784,
  }),
  mt5("GotobiFix EURJPY", {
    instrument: "EURJPY", family: "GotobiFix", session: "Japanese fixing window", core: true, minRisk001: 1.04,
    summary: "EURJPY GotobiFix stream with the highest positive-month share in the normalized MT5 set.",
    thesis: "Adds a cross-yen fixing-window return stream with relatively low minimum-lot risk.",
    rules: ["Use the custom completed-trade ledger and adjusted net PnL.", "Size from the per-lot realized-loss proxy, not compounded balance curves."],
    caveats: ["The custom ledger includes a modeled cost adjustment in the raw report."],
    trades: 946, firstTrade: "2020-01-09", lastTrade: "2026-10-30", winRate: 0.6173, medianDurationSeconds: 2100,
    rawNetPnl: 34351.70, rawMaxDrawdown: 1244.74, rawDailyPf: 2.3200, rawDailySharpe: 2.3589,
    netPnl: 32994.44, maxDrawdown: 1195.56, dailyPf: 2.3200, dailySharpe: 2.3415, expectancyR: 0.3488, positiveMonths: 0.8415, riskUnitNetR: 329.94, riskUnitMaxDdR: 11.96, worstDay: -800.58, meanLossRiskProxy: 104.1136,
  }),
  mt5("GotobiFix GBPJPY", {
    instrument: "GBPJPY", family: "GotobiFix", session: "Japanese fixing window", minRisk001: 1.48,
    summary: "GBPJPY GotobiFix stream with larger risk-unit drawdown than its EURJPY counterpart.",
    thesis: "Offers another yen-cross return stream for evaluating currency concentration in MT5 books.",
    rules: ["Use adjusted net PnL from the custom completed-trade ledger.", "Check aggregate JPY-cross exposure when combining GotobiFix sleeves."],
    caveats: ["MT5-specific; no NT8 equivalent is registered."],
    trades: 953, firstTrade: "2020-01-09", lastTrade: "2026-10-30", winRate: 0.6118, medianDurationSeconds: 2100,
    rawNetPnl: 33367.09, rawMaxDrawdown: 2274.32, rawDailyPf: 1.8898, rawDailySharpe: 1.8310,
    netPnl: 22602.42, maxDrawdown: 1540.59, dailyPf: 1.8898, dailySharpe: 1.8176, expectancyR: 0.2372, positiveMonths: 0.7195, riskUnitNetR: 226.02, riskUnitMaxDdR: 15.41, worstDay: -869.95, meanLossRiskProxy: 147.6262,
  }),
  mt5("GotobiFix USDJPY", {
    instrument: "USDJPY", family: "GotobiFix", session: "Japanese fixing window", core: true, minRisk001: 1.03,
    summary: "USDJPY GotobiFix stream used in leading live, challenge and funded MT5 books.",
    thesis: "Combines a fixing-window currency stream with strong normalized daily metrics and a low lot floor.",
    rules: ["Use adjusted net PnL from the custom completed-trade ledger.", "Review overlap with Tokyo Coil, which also trades USDJPY."],
    caveats: ["Instrument overlap is not the same as return correlation; consult the source correlation matrix for joint analysis."],
    trades: 952, firstTrade: "2020-01-09", lastTrade: "2026-10-30", winRate: 0.6345, medianDurationSeconds: 2100,
    rawNetPnl: 31498.11, rawMaxDrawdown: 2076.47, rawDailyPf: 2.1854, rawDailySharpe: 2.2659,
    netPnl: 30697.80, maxDrawdown: 2023.71, dailyPf: 2.1854, dailySharpe: 2.2491, expectancyR: 0.3225, positiveMonths: 0.7439, riskUnitNetR: 306.98, riskUnitMaxDdR: 20.24, worstDay: -1117.76, meanLossRiskProxy: 102.6071,
  }),
];

export const getStrategy = (id: string) => strategies.find((strategy) => strategy.id === id);

export type ResearchBook = {
  id: string;
  name: string;
  platform: Platform;
  category: "Live" | "Challenge" | "Funded" | "Recovery";
  sleeveIds: string[];
  netPnl: number;
  maxDrawdown: number;
  dailyPf: number;
  dailySharpe: number;
  positiveMonths: number;
  worstDay: number;
  note: string;
};

const idFor = (platform: Platform, name: string) => `${platform.toLowerCase()}:${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "")}`;

export const researchBooks: ResearchBook[] = [
  { id: "nt8-live-1", name: "NT8 Standard Live", platform: "NT8", category: "Live", sleeveIds: ["Opening-Shock Continuation", "Overnight Bias ORB", "Sigma ORB", "Vault Break"].map((n) => idFor("NT8", n)), netPnl: 875184.76, maxDrawdown: 32603.88, dailyPf: 1.6294, dailySharpe: 2.2656, positiveMonths: 0.8293, worstDay: -11133.72, note: "Rank 1 live category; one exported contract equivalent per sleeve." },
  { id: "nt8-challenge-1", name: "NT8 Challenge", platform: "NT8", category: "Challenge", sleeveIds: ["FVG Duo", "Flash ORB", "Gold ORB (RBE)", "Sigma ORB"].map((n) => idFor("NT8", n)), netPnl: 1269518.72, maxDrawdown: 41127.08, dailyPf: 1.5750, dailySharpe: 2.2708, positiveMonths: 0.7234, worstDay: -20767.04, note: "Generic challenge screen; firm rules require a separate simulation." },
  { id: "nt8-funded-screen", name: "NT8 Generic Funded Screen", platform: "NT8", category: "Funded", sleeveIds: ["NQ Precision Bot", "Opening-Shock Continuation", "Sigma ORB", "Vault Break"].map((n) => idFor("NT8", n)), netPnl: 614884.36, maxDrawdown: 32204.00, dailyPf: 1.5486, dailySharpe: 2.0002, positiveMonths: 0.7805, worstDay: -13888.72, note: "Statistical screen only. NQ Precision Bot fails Tradeify's microscalping rule." },
  { id: "nt8-tradeify-funded", name: "Tradeify Funded Research", platform: "NT8", category: "Funded", sleeveIds: ["Flash ORB", "Gold ORB (RBE)", "Opening-Shock Continuation", "Sigma ORB"].map((n) => idFor("NT8", n)), netPnl: 963883.24, maxDrawdown: 32363.28, dailyPf: 1.6102, dailySharpe: 2.3968, positiveMonths: 0.8171, worstDay: -16013.32, note: "Rank 2 generic funded book and the Tradeify funded-stage research combination." },
  { id: "mt5-live-1", name: "MT5 Standard Live", platform: "MT5", category: "Live", sleeveIds: ["Gold ORB (RBE)", "Gold X9 (Low)", "GotobiFix USDJPY", "Tokyo Coil"].map((n) => idFor("MT5", n)), netPnl: 173149.48, maxDrawdown: 3266.98, dailyPf: 2.3077, dailySharpe: 3.9343, positiveMonths: 0.9146, worstDay: -1117.76, note: "Rank 1 normalized-live category; MT5 uses a fixed $100 risk proxy per completed trade." },
  { id: "mt5-funded-1", name: "MT5 Funded Research", platform: "MT5", category: "Funded", sleeveIds: ["Flash ORB", "Gold X9 (Low)", "GotobiFix USDJPY", "Tokyo Coil"].map((n) => idFor("MT5", n)), netPnl: 140131.56, maxDrawdown: 2885.10, dailyPf: 2.3226, dailySharpe: 4.0581, positiveMonths: 0.9146, worstDay: -1370.34, note: "Rank 1 normalized funded category; not a substitute for firm-specific rules." },
  { id: "mt5-live-2", name: "MT5 Diversified Live", platform: "MT5", category: "Live", sleeveIds: ["Gold X9 (Low)", "GotobiFix USDJPY", "Overnight Bias ORB", "Tokyo Coil"].map((n) => idFor("MT5", n)), netPnl: 146493.66, maxDrawdown: 2403.89, dailyPf: 2.4933, dailySharpe: 4.1549, positiveMonths: 0.9024, worstDay: -1288.14, note: "Rank 2 live category with a lower historical normalized maximum drawdown." },
  { id: "mt5-recovery-1", name: "MT5 Recovery Score", platform: "MT5", category: "Recovery", sleeveIds: ["Gold ORB (RBE)", "Gold X9 (Low)", "GotobiFix USDJPY", "Tokyo Coil"].map((n) => idFor("MT5", n)), netPnl: 173149.48, maxDrawdown: 3266.98, dailyPf: 2.3077, dailySharpe: 3.9343, positiveMonths: 0.9146, worstDay: -1117.76, note: "A ranking label only—not approval to trade near an account loss floor." },
];

export type PropFirm = {
  id: string;
  firm: string;
  account: string;
  platform: Platform;
  balance: number;
  status: string;
  stage: string;
  riskModel: string;
  rules: { label: string; value: string }[];
  sleeveIds: string[];
  headline: { label: string; value: string }[];
  limitations: string[];
  source: string;
};

const the5ersSleeves = ["Gold X9 (Low)", "GotobiFix EURJPY", "GotobiFix USDJPY", "Flash ORB", "Tokyo Coil", "Open Drive", "Overnight Bias ORB"].map((n) => idFor("MT5", n));

export const propFirms: PropFirm[] = [
  {
    id: "the5ers", firm: "The5ers", account: "$20,000 Bootcamp", platform: "MT5", balance: 20000, status: "Live", stage: "Phase 1 · $5,000 step", riskModel: "0.15% per sleeve; real 0.01-lot floors",
    rules: [{ label: "Evaluation", value: "3 steps: $5k / $10k / $15k" }, { label: "Step target", value: "6%" }, { label: "Static max loss", value: "5% per step; 4% funded" }, { label: "Funded daily pause", value: "3%" }, { label: "Split / payout", value: "50% · 14-day cycle" }],
    sleeveIds: the5ersSleeves,
    headline: [{ label: "Reach funded", value: "97.0%" }, { label: "Evaluation breach", value: "3.0%" }, { label: "First payout", value: "96.1%" }, { label: "Median first payout", value: "109 trading days" }],
    limitations: ["5,000-path, 252-trading-day historical scenario model—not a guarantee.", "Funded daily pause is approximated with closed-PnL clipping.", "Intraday timing, floating-loss breaches and the 5% scale-up ladder are not modeled."],
    source: `${sourceRoot}/reports/prop-firms/The5ers-20K-Bootcamp/README.md`,
  },
  {
    id: "moneta", firm: "Moneta Funded", account: "$10,000 2-Step Standard", platform: "MT5", balance: 10000, status: "Live", stage: "Phase I configured · account 811057", riskModel: "Whole 0.01 lots; stage-specific dollar targets",
    rules: [{ label: "Targets", value: "Phase 1 +5% · Phase 2 +10%" }, { label: "Daily loss", value: "4% hard breach" }, { label: "Static max loss", value: "8%" }, { label: "Profitable days", value: "3 days ≥0.5% per phase/cycle" }, { label: "Split / payout", value: "88% · 14-day cycle" }],
    sleeveIds: ["Gold X9 (Low)", "Overnight Bias ORB"].map((n) => idFor("MT5", n)),
    headline: [{ label: "Both phases · $50 target", value: "99.4%" }, { label: "Evaluation breach", value: "0.0%" }, { label: "Modeled payout", value: "98.5%" }, { label: "Median", value: "124 trading days" }],
    limitations: ["Headline figures are the X9 + OBR $50-target simulation, not live results.", "The 2% same-symbol floating-loss trigger and news window are not modeled.", "Intraday and floating-loss breaches cannot be reconstructed from closed trades."],
    source: `${sourceRoot}/reports/prop-firms/Moneta-2Step-10K/reports/stage_sizing.md`,
  },
  {
    id: "ftm", firm: "Funded Trader Markets", account: "$5,000 2-Step Plus", platform: "MT5", balance: 5000, status: "Live", stage: "Phase 1 armed · account 386370", riskModel: "$25 book 1R target · 70/30 split · Shield Risk Protocol",
    rules: [{ label: "Targets", value: "Phase 1 +8% · Phase 2 +5%" }, { label: "Daily loss", value: "4% · 17:00 ET snapshot" }, { label: "Static max loss", value: "10% · $4,500 floor" }, { label: "Profitable days", value: "3 per phase · 5 per payout" }, { label: "Payout", value: "On demand · 70/30" }],
    sleeveIds: the5ersSleeves,
    headline: [{ label: "Evaluation pass", value: "99.2–99.3%" }, { label: "12-month payout", value: "$434–438" }, { label: "90% add-on eval pass", value: "35.2–37.2%" }, { label: "Decision", value: "90% add-on declined" }],
    limitations: ["Committed snapshot study; not rebuilt by the main CI report engine.", "Shield Protocol uses minute-grid floating PnL in its separate add-on model.", "Daily-loss balance-vs-equity basis and payout minimum remain open with support."],
    source: `${sourceRoot}/reports/prop-firms/FundedTraderMarkets-5K-2Step/README.md`,
  },
  {
    id: "tradeify", firm: "Tradeify", account: "$50,000 Growth Futures", platform: "NT8", balance: 50000, status: "Simulation only", stage: "No account held", riskModel: "Whole micros · four-mini concurrent exposure cap",
    rules: [{ label: "Trailing drawdown", value: "$2,000 EOD · $50,100 locked floor" }, { label: "Initial soft DLL", value: "$1,250 · closed-PnL clip" }, { label: "Funded consistency", value: "35% payout rule" }, { label: "Payout gates", value: "5 days >$150 · $53,000 balance" }, { label: "Activity", value: "At least one trade per full week" }],
    sleeveIds: ["Flash ORB", "Overnight Bias ORB"].map((n) => idFor("NT8", n)),
    headline: [{ label: "Lower-risk pair pass", value: "86.4%" }, { label: "Evaluation breach", value: "12.8%" }, { label: "Modeled payout", value: "64.1%" }, { label: "Median payout", value: "164 trading days" }],
    limitations: ["Headline figures describe the Flash ORB + Overnight Bias ORB one-micro alternative.", "No Tradeify account is held and nothing is deployed.", "Intraday timing, overshoot and synchronized equity replay are unavailable."],
    source: `${sourceRoot}/reports/prop-firms/Tradeify-50K-Growth-Futures/reports/stage_sizing.md`,
  },
];

export const operatingEvents = [
  { date: "2026-12-21", type: "Deployment", title: "Funded Trader Markets Phase 1 armed", detail: "Seven MT5 sleeves on account 386370; hedging mode verified and 90% add-on declined.", href: `${sourceRoot}/reports/prop-firms/FundedTraderMarkets-5K-2Step/README.md` },
  { date: "2026-12-20", type: "Risk", title: "Gold X9 funded-stage decision recorded", detail: "The5ers no-gold funded book separates minimum-lot evaluation constraints from funded sizing.", href: `${sourceRoot}/reports/prop-firms/The5ers-20K-Bootcamp/live/2026-12-20-gold-x9-funded-decision.md` },
  { date: "2026-12-20", type: "Deployment", title: "Moneta Phase I configuration published", detail: "Gold X9 (Low) + Overnight Bias ORB selected; funded sleeves remain unarmed in the account index.", href: `${sourceRoot}/reports/prop-firms/README.md` },
  { date: "2026-12-19", type: "Evidence", title: "The5ers chart inputs captured", detail: "Live inputs confirm the 0.15% sleeve policy and Gold X9's binding 0.01-lot floor.", href: `${sourceRoot}/reports/prop-firms/The5ers-20K-Bootcamp/README.md` },
  { date: "2026-12-15", type: "Parity", title: "Week 3 live-versus-model note added", detail: "Forward-test verification is kept separate from raw terminal exports, which remain the portfolio proof.", href: `${sourceRoot}/reports/prop-firms/The5ers-20K-Bootcamp/live/2026-12-15-week3-live-vs-backtest.md` },
];

export const datasetFacts = [
  { value: "2,054,636", label: "Continuous NQ Last bars" },
  { value: "24", label: "Quarterly contracts stitched" },
  { value: "23", label: "Volume-based transitions" },
  { value: "0", label: "Duplicate or non-monotonic timestamps" },
];

export const formatMoney = (value: number | null, maximumFractionDigits = 0) => {
  if (value === null || Number.isNaN(value)) return "—";
  const abs = Math.abs(value);
  const formatted = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits, minimumFractionDigits: maximumFractionDigits > 0 ? 2 : 0 }).format(abs);
  return value < 0 ? `−${formatted}` : formatted;
};

export const formatCompactMoney = (value: number | null) => {
  if (value === null) return "—";
  const abs = Math.abs(value);
  const formatted = new Intl.NumberFormat("en-US", { notation: "compact", style: "currency", currency: "USD", maximumFractionDigits: 1 }).format(abs);
  return value < 0 ? `−${formatted}` : formatted;
};

export const formatPercent = (value: number | null, digits = 1) => value === null ? "—" : `${(value * 100).toFixed(digits)}%`;

export const strategyDuration = (seconds: number | null) => {
  if (seconds === null) return "—";
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.round(seconds / 60)}m`;
  return `${(seconds / 3600).toFixed(1)}h`;
};
