import { reportUrl } from "./source";
import { streamId } from "./format";

export type Platform = "NT8" | "MT5";
export type StrategyFamily = {
  slug: string;
  name: string;
  category: string;
  session: string;
  summary: string;
  thesis: string;
  rules: string[];
  caveats: string[];
};
export type StrategyStream = {
  id: string;
  familySlug: string;
  name: string;
  platform: Platform;
  instrument: string;
  marketSymbol: "NQ=F" | "GC=F" | null;
  trades: number | null;
  firstTrade: string;
  lastTrade: string;
  winRate: number | null;
  expectancyR: number | null;
  netPnl: number | null;
  maxDrawdown: number | null;
  dailyPf: number | null;
  dailySharpe: number | null;
  positiveMonths: number | null;
  worstDay: number | null;
  medianDurationSeconds: number | null;
  meanLossRiskProxy: number | null;
  core?: boolean;
};

export const families: StrategyFamily[] = [
  {
    slug: "gold-orb-rbe", name: "Gold ORB (RBE)", category: "Range breakout", session: "New York evening range",
    summary: "A gold breakout built around the fixed 20:05–23:05 New York range, with separate futures and CFD implementations.",
    thesis: "A filtered evening range can define a useful volatility boundary. A break of that boundary may continue when costs and session risk are controlled.",
    rules: ["Build the 20:05–23:05 New York range and apply the 0.4% minimum-range filter.", "Trade range-edge breaks with a 0.6% protective stop and trailing activation at 2.6%.", "Stop holding strategy risk by the 11:55 New York cutoff and apply the configured USD-news guard."],
    caveats: ["Current implementation defaults are not verified as the exact settings behind the historical export.", "The MT5 Deals export has no position IDs. Exact-volume matching and FIFO fallback leave some duration and per-trade risk estimates uncertain."],
  },
  {
    slug: "gold-x9", name: "Gold X9", category: "Multi-model gold", session: "Multi-session XAUUSD",
    summary: "One gold EA with five mutually exclusive TradeFrequency presets. The presets enable different numbers of internal sub-strategies.",
    thesis: "A broader ensemble trades more often, but the extra cadence can bring clustered tail losses. Preset choice is therefore an account-risk decision, not a return ranking.",
    rules: ["Choose exactly one TradeFrequency preset per book; never combine two X9 presets.", "Use per-lot normalized results for comparison because the raw tester exports compound with balance.", "Treat the 0.01-lot risk floor as a constraint on small prop-account stages."],
    caveats: ["The raw exports grow to more than 50 lots and cannot be compared as fixed-risk curves.", "High and Very high increase activity but carry materially worse validation tail days than Low."],
  },
  {
    slug: "overnight-bias-orb", name: "Overnight Bias ORB", category: "Opening range", session: "Overnight into New York cash open",
    summary: "Directional bias from the overnight range, followed by a completed-minute opening-range breakout and an ADX filter.",
    thesis: "Where the cash open sits inside the overnight range may provide direction for a later confirmed opening-range break.",
    rules: ["Form direction from the overnight range and wait for a completed one-minute breakout after 09:00 Central.", "Apply the completed-data ADX filter before entry.", "Size with modeled costs and close remaining exposure at the session cutoff."],
    caveats: ["Current defaults are unverified against the historical Analyzer export.", "CME NQ, ICMarkets USTEC and broker-specific NAS100 or US100 histories remain separate instruments and sources."],
  },
  {
    slug: "gotobifix", name: "GotobiFix", category: "Calendar / fixing flow", session: "Tokyo fixing window",
    summary: "Japanese-fixing strategies tracked independently on EURJPY, GBPJPY and USDJPY, with a custom completed-trade ledger.",
    thesis: "Scheduled corporate settlement flows around the Tokyo fixing may create repeatable short-window movement in JPY crosses.",
    rules: ["Trade the scheduled Tokyo fixing window with fixed stop and time exits.", "Keep each currency pair as a separate trade stream and risk record.", "Check aggregate JPY exposure when several GotobiFix sleeves or Tokyo Coil share a book."],
    caveats: ["The custom ledger uses adjusted net P&L rather than the standard MT5 deal sum.", "Shared JPY exposure means three profitable standalone streams are not automatically three independent sources of return."],
  },
  {
    slug: "sigma-orb", name: "Sigma ORB", category: "Opening range", session: "New York intraday",
    summary: "A volatility-scaled opening-range breakout with markedly different futures and CFD results.",
    thesis: "Standard-deviation range thresholds may isolate opening expansion with enough strength to persist into the afternoon.",
    rules: ["Compute volatility-normalized opening-range boundaries.", "Require a qualifying break before holding exposure into the session.", "Preserve native exits when comparing the NT8 and MT5 implementations."],
    caveats: ["The NT8 per-contract loss proxy is comparatively large, which raises Tradeify's minimum-micro risk floor.", "The MT5 stream has much weaker daily results than NT8; platform parity cannot be assumed."],
  },
  {
    slug: "vault-break", name: "Vault Break", category: "VWAP breakout", session: "New York morning",
    summary: "A long-only intraday breakout above session VWAP and an ATR-scaled session-open noise band.",
    thesis: "A completed close above both session value and a volatility threshold may identify directional expansion rather than noise.",
    rules: ["Wait for a completed 30-minute close above session VWAP and session open plus 0.3 times average daily ATR.", "Allow signals from 10:00 Central until the implementation cutoff.", "Use the native protective bracket, modeled costs and owned-trade recovery."],
    caveats: ["The long-only rule creates a different market exposure from two-sided opening-range systems.", "Current implementation defaults are not attributable to the historical export."],
  },
  {
    slug: "flash-orb", name: "Flash ORB", category: "Opening range", session: "New York intraday",
    summary: "A faster-resolving opening-range breakout used in both futures and CFD research books.",
    thesis: "A clean opening-range expansion can offer a controlled intraday opportunity without requiring an all-day hold.",
    rules: ["Trigger on qualifying opening-range expansion after the cash open.", "Apply the strategy's native intraday time stop and protective management.", "Evaluate the futures and CFD streams on their own data and cost records."],
    caveats: ["A low standalone drawdown does not establish account-level safety when several sleeves trade the same index session.", "Tradeify suitability still depends on whole-micro sizing and account rules."],
  },
  {
    slug: "fvg-duo", name: "FVG Duo", category: "Fair value gap", session: "New York full session",
    summary: "A fair-value-gap imbalance strategy whose NT8 export begins in 2019, one year earlier than most of the futures set.",
    thesis: "Session fair-value gaps may capture a repeatable imbalance that can be traded with defined holding and exit rules.",
    rules: ["Identify qualifying fair-value gaps on session structure.", "Apply the native entry direction and session holding rules.", "Keep the earlier NT8 history visible when comparing sample lengths."],
    caveats: ["The NT8 sample spans 2019–2026 while most other NT8 exports start in 2020.", "USTEC and NQ versions are not a single interchangeable price history."],
  },
  {
    slug: "open-drive", name: "Open Drive", category: "Opening momentum", session: "09:30 New York",
    summary: "Cash-open momentum assessed against a 12-period EMA, with ATR protection and a Chandelier trail.",
    thesis: "The completed move at 09:30 New York, measured relative to a short EMA, may identify an opening drive that persists intraday.",
    rules: ["Assess long and short entries at 09:30 New York using the 12-period EMA filter.", "Use a 4 ATR hard stop and activate a 3 ATR Chandelier trail after 0.25 ATR of favorable movement.", "Optionally flatten at 16:00 New York and apply the configured news guard."],
    caveats: ["Its NT8 worst day is the largest single-day loss in the normalized futures set.", "Live parity notes show that generated-tick tester prices and news-calendar behavior can differ from terminal execution."],
  },
  {
    slug: "noise-band-momentum", name: "Noise Band Momentum", category: "Volatility momentum", session: "New York USTEC / European DE40",
    summary: "One EA with USTEC and DAX model streams selected by InpModel. Each stream has its own session and trade history.",
    thesis: "A volatility-adjusted noise band can separate directional movement from ordinary session fluctuations on different equity indices.",
    rules: ["Select the USTEC or DE40 model explicitly in the EA configuration.", "Track the two assets as independent trade streams for research.", "Allocate to only one stream in a live book rather than treating the same EA as two independent strategies."],
    caveats: ["The DE40 stream trades more often and has a larger drawdown.", "A live book should choose one model stream even though the screener evaluates both."],
  },
  {
    slug: "tokyo-coil", name: "Tokyo Coil", category: "Asian session breakout", session: "Tokyo hours",
    summary: "A USDJPY compression breakout that adds non-New-York session exposure to MT5 books.",
    thesis: "Overnight compression around the Asian session may resolve into a tradable break before New York becomes dominant.",
    rules: ["Measure the configured Asian-session coil and place the native breakout orders.", "Honor timed exits and the configured news-flatten setting.", "Reconcile terminal requotes, spread and size drift separately from signal parity."],
    caveats: ["Raw tester sizing compounds with balance; use normalized per-lot research for comparison.", "Week 2 live evidence includes an invalid-price rejection and week 3 shows different news-flatten behavior between terminals."],
  },
  {
    slug: "vwap-pullback", name: "VWAP Pullback", category: "VWAP pullback", session: "New York morning",
    summary: "An NT8-only session-VWAP pullback with an ADX trend-quality filter and stepped break-even management.",
    thesis: "A controlled pullback toward session value may offer continuation when trend strength is not increasing into an overextended entry.",
    rules: ["Arm from 09:50 Central and require the completed-minute ADX(14) condition to be non-rising.", "Use a 3 ATR protective stop and a 1.27R target.", "Move to break-even after two qualifying closes at 1R, then trail in 0.25R steps."],
    caveats: ["No matching MT5 export is registered.", "Current defaults are unverified against the historical Analyzer export."],
  },
  {
    slug: "opening-shock-continuation", name: "Opening-Shock Continuation", category: "Opening momentum", session: "New York cash open",
    summary: "A selective opening-liquidity continuation system with a comparatively small NT8 trade sample.",
    thesis: "An opening volatility impulse may provide useful direction when followed by a confirmed continuation entry.",
    rules: ["Wait for an opening volatility impulse after the New York cash open.", "Require the native continuation confirmation before entry.", "Evaluate sample size and weekly activity alongside standalone performance."],
    caveats: ["The NT8 record contains 482 trades, so sampling uncertainty matters.", "A low-frequency sleeve may need complementary activity to satisfy a firm's weekly trading rule."],
  },
  {
    slug: "nq-precision-bot", name: "NQ Precision Bot", category: "Precision breakout", session: "New York cash session",
    summary: "A high-hit-rate, short-hold system with thin expectancy and a specific Tradeify microscalping conflict.",
    thesis: "Short opening-liquidity bursts may be captured frequently, but the small average edge leaves little room for execution friction.",
    rules: ["Evaluate short-window breakout triggers around the New York opening window.", "Preserve the native tight profit capture and wider protective stop.", "Check duration-based prop rules before considering funded deployment."],
    caveats: ["Only 23.4% of NT8 trades exceed ten seconds, producing 17.0% of profit; it fails Tradeify's funded microscalping rule.", "Thin R expectancy makes slippage and generated-tick differences especially important."],
  },
];

type MetricInput = Omit<StrategyStream, "id" | "familySlug" | "marketSymbol"> & { marketSymbol?: "NQ=F" | "GC=F" | null };
const make = (familySlug: string, input: MetricInput): StrategyStream => ({
  ...input,
  id: streamId(input.platform, input.name),
  familySlug,
  marketSymbol: input.marketSymbol ?? (input.platform === "NT8" ? (input.instrument.startsWith("GC") ? "GC=F" : "NQ=F") : null),
});
const common = (platform: Platform, instrument: string, name: string, trades: number, firstTrade: string, lastTrade: string) => ({ platform, instrument, name, trades, firstTrade, lastTrade });

export const strategies: StrategyStream[] = [
  make("fvg-duo", { ...common("NT8", "NQ DEC26", "FVG Duo", 1407, "2019-01-02", "2026-10-29"), winRate: .5195, expectancyR: .1769, netPnl: 361400.48, maxDrawdown: 30442.60, dailyPf: 1.3270, dailySharpe: 1.2477, positiveMonths: .6702, worstDay: -8808.08, medianDurationSeconds: 22200, meanLossRiskProxy: 1452.22 }),
  make("flash-orb", { ...common("NT8", "NQ DEC26", "Flash ORB", 1207, "2020-01-02", "2026-10-29"), winRate: .5634, expectancyR: .1318, netPnl: 181201.20, maxDrawdown: 15467.96, dailyPf: 1.2706, dailySharpe: 1.2541, positiveMonths: .6951, worstDay: -5109.36, medianDurationSeconds: 6960, meanLossRiskProxy: 1149.96 }),
  make("gold-orb-rbe", { ...common("NT8", "GC DEC26", "Gold ORB (RBE)", 1216, "2020-01-03", "2026-10-30"), winRate: .4523, expectancyR: .3131, netPnl: 309588, maxDrawdown: 35135.20, dailyPf: 1.4185, dailySharpe: 1.2907, positiveMonths: .6667, worstDay: -6269.60, medianDurationSeconds: 26880, meanLossRiskProxy: 813.14, core: true }),
  make("nq-precision-bot", { ...common("NT8", "NQ DEC26", "NQ Precision Bot", 688, "2020-01-06", "2026-10-30"), winRate: .8895, expectancyR: .0166, netPnl: 7260.32, maxDrawdown: 12627.64, dailyPf: 1.1268, dailySharpe: .2977, positiveMonths: .6220, worstDay: -3384.36, medianDurationSeconds: 0, meanLossRiskProxy: 635.87 }),
  make("open-drive", { ...common("NT8", "NQ DEC26", "Open Drive", 1760, "2020-01-02", "2026-10-30"), winRate: .4466, expectancyR: .1681, netPnl: 305653.84, maxDrawdown: 45561.68, dailyPf: 1.2835, dailySharpe: 1.0955, positiveMonths: .5976, worstDay: -14744.36, medianDurationSeconds: 4200, meanLossRiskProxy: 1007.80 }),
  make("opening-shock-continuation", { ...common("NT8", "NQ DEC26", "Opening-Shock Continuation", 482, "2020-01-27", "2026-10-23"), winRate: .6266, expectancyR: .1062, netPnl: 55765, maxDrawdown: 25000, dailyPf: 1.2405, dailySharpe: .7409, positiveMonths: .6585, worstDay: -3215, medianDurationSeconds: 1140, meanLossRiskProxy: 1088.99 }),
  make("overnight-bias-orb", { ...common("NT8", "NQ DEC26", "Overnight Bias ORB", 673, "2020-02-12", "2026-10-30"), winRate: .5706, expectancyR: .3242, netPnl: 267560.72, maxDrawdown: 14851.56, dailyPf: 1.7123, dailySharpe: 1.7407, positiveMonths: .7037, worstDay: -5519.36, medianDurationSeconds: 12600, meanLossRiskProxy: 1226.39, core: true }),
  make("sigma-orb", { ...common("NT8", "NQ DEC26", "Sigma ORB", 1066, "2020-01-08", "2026-10-30"), winRate: .5797, expectancyR: .2323, netPnl: 417329.04, maxDrawdown: 34422.48, dailyPf: 1.5224, dailySharpe: 1.6604, positiveMonths: .7439, worstDay: -10729.36, medianDurationSeconds: 18840, meanLossRiskProxy: 1704.38, core: true }),
  make("vwap-pullback", { ...common("NT8", "NQ DEC26", "VWAP Pullback", 657, "2020-01-03", "2026-10-29"), winRate: .5038, expectancyR: .1670, netPnl: 65920.48, maxDrawdown: 9701.44, dailyPf: 1.2991, dailySharpe: .8982, positiveMonths: .6220, worstDay: -3184.36, medianDurationSeconds: 1560, meanLossRiskProxy: 600.86 }),
  make("vault-break", { ...common("NT8", "NQ DEC26", "Vault Break", 1443, "2020-02-13", "2026-10-27"), winRate: .6292, expectancyR: .0986, netPnl: 134530, maxDrawdown: 11275, dailyPf: 1.4337, dailySharpe: 1.3416, positiveMonths: .6049, worstDay: -3615, medianDurationSeconds: 2520, meanLossRiskProxy: 946.00, core: true }),

  make("fvg-duo", { ...common("MT5", "USTEC", "FVG Duo", 1257, "2020-01-06", "2026-11-18"), winRate: .5195, expectancyR: .1621, netPnl: 20376.33, maxDrawdown: 1831.86, dailyPf: 1.3170, dailySharpe: 1.2448, positiveMonths: .6386, worstDay: -575.41, medianDurationSeconds: 22200, meanLossRiskProxy: 87.28 }),
  make("flash-orb", { ...common("MT5", "USTEC", "Flash ORB", 1280, "2020-01-02", "2026-10-29"), winRate: .5586, expectancyR: .1107, netPnl: 14168.23, maxDrawdown: 1718.81, dailyPf: 1.2475, dailySharpe: 1.2053, positiveMonths: .6707, worstDay: -406.92, medianDurationSeconds: 7720, meanLossRiskProxy: 65.35 }),
  make("gold-orb-rbe", { ...common("MT5", "XAUUSD", "Gold ORB (RBE)", 1164, "2020-01-03", "2026-10-30"), winRate: .4802, expectancyR: .4054, netPnl: 47186.15, maxDrawdown: 4708.89, dailyPf: 1.5790, dailySharpe: 1.7186, positiveMonths: .7037, worstDay: -754.33, medianDurationSeconds: 28700, meanLossRiskProxy: 823.38, core: true }),
  make("gold-x9", { ...common("MT5", "XAUUSD", "Gold X9 (Extremely low)", 558, "2020-01-06", "2026-10-30"), winRate: .7652, expectancyR: .6139, netPnl: 34258.08, maxDrawdown: 1679.02, dailyPf: 3.6306, dailySharpe: 1.9127, positiveMonths: .7595, worstDay: -1571.87, medianDurationSeconds: 12080, meanLossRiskProxy: 1015.47 }),
  make("gold-x9", { ...common("MT5", "XAUUSD", "Gold X9 (Low)", 1871, "2020-01-02", "2026-10-30"), winRate: .7974, expectancyR: .3963, netPnl: 74147.46, maxDrawdown: 1893.57, dailyPf: 2.9040, dailySharpe: 2.8545, positiveMonths: .7561, worstDay: -1288.01, medianDurationSeconds: 5580, meanLossRiskProxy: 989.96, core: true }),
  make("gold-x9", { ...common("MT5", "XAUUSD", "Gold X9 (Moderate)", 4147, "2020-01-02", "2026-10-30"), winRate: .8230, expectancyR: .2544, netPnl: 105512.65, maxDrawdown: 6564.49, dailyPf: 2.3866, dailySharpe: 2.8986, positiveMonths: .7927, worstDay: -2005.43, medianDurationSeconds: 5620, meanLossRiskProxy: 1144.03 }),
  make("gold-x9", { ...common("MT5", "XAUUSD", "Gold X9 (High)", 5525, "2020-01-02", "2026-10-30"), winRate: .8232, expectancyR: .2406, netPnl: 132916.01, maxDrawdown: 8183.07, dailyPf: 2.2789, dailySharpe: 2.8365, positiveMonths: .7439, worstDay: -3080.53, medianDurationSeconds: 5220, meanLossRiskProxy: 1077.35 }),
  make("gold-x9", { ...common("MT5", "XAUUSD", "Gold X9 (Very high)", 13403, "2020-01-02", "2026-10-30"), winRate: .8629, expectancyR: .1306, netPnl: 174995.76, maxDrawdown: 9249.56, dailyPf: 2.0565, dailySharpe: 3.1385, positiveMonths: .8293, worstDay: -2681.22, medianDurationSeconds: 6300, meanLossRiskProxy: 1287.01 }),
  make("gotobifix", { ...common("MT5", "EURJPY", "GotobiFix EURJPY", 946, "2020-01-09", "2026-10-30"), winRate: .6173, expectancyR: .3488, netPnl: 32994.44, maxDrawdown: 1195.56, dailyPf: 2.3200, dailySharpe: 2.3415, positiveMonths: .8415, worstDay: -800.58, medianDurationSeconds: 2100, meanLossRiskProxy: 104.11, core: true }),
  make("gotobifix", { ...common("MT5", "GBPJPY", "GotobiFix GBPJPY", 953, "2020-01-09", "2026-10-30"), winRate: .6118, expectancyR: .2372, netPnl: 22602.42, maxDrawdown: 1540.59, dailyPf: 1.8898, dailySharpe: 1.8176, positiveMonths: .7195, worstDay: -869.95, medianDurationSeconds: 2100, meanLossRiskProxy: 147.63 }),
  make("gotobifix", { ...common("MT5", "USDJPY", "GotobiFix USDJPY", 952, "2020-01-09", "2026-10-30"), winRate: .6345, expectancyR: .3225, netPnl: 30697.80, maxDrawdown: 2023.71, dailyPf: 2.1854, dailySharpe: 2.2491, positiveMonths: .7439, worstDay: -1117.76, medianDurationSeconds: 2100, meanLossRiskProxy: 102.61, core: true }),
  make("nq-precision-bot", { ...common("MT5", "USTEC", "NQ Precision Bot", 796, "2020-01-06", "2026-10-30"), winRate: .7236, expectancyR: .0302, netPnl: 2404.16, maxDrawdown: 2386.03, dailyPf: 1.0993, dailySharpe: .3784, positiveMonths: .6098, worstDay: -636.26, medianDurationSeconds: 100, meanLossRiskProxy: 26.23 }),
  make("noise-band-momentum", { ...common("MT5", "USTEC", "Noise Band Momentum", 793, "2020-01-06", "2026-11-27"), winRate: .5221, expectancyR: .2395, netPnl: 18990.63, maxDrawdown: 1839.97, dailyPf: 1.4256, dailySharpe: 1.4343, positiveMonths: .6627, worstDay: -468.13, medianDurationSeconds: 18000, meanLossRiskProxy: 79.11 }),
  make("noise-band-momentum", { ...common("MT5", "DE40", "Noise Band Momentum DE40", 1189, "2020-01-02", "2026-11-27"), winRate: .4348, expectancyR: .1325, netPnl: 15748.58, maxDrawdown: 2877.91, dailyPf: 1.2067, dailySharpe: .9139, positiveMonths: .6265, worstDay: -573.71, medianDurationSeconds: 21600, meanLossRiskProxy: 62.31 }),
  make("open-drive", { ...common("MT5", "USTEC", "Open Drive", 1759, "2020-01-02", "2026-10-30"), winRate: .3883, expectancyR: .1389, netPnl: 24436.25, maxDrawdown: 5837.45, dailyPf: 1.1952, dailySharpe: .8953, positiveMonths: .5732, worstDay: -698.38, medianDurationSeconds: 2080, meanLossRiskProxy: 37.94 }),
  make("opening-shock-continuation", { ...common("MT5", "USTEC", "Opening-Shock Continuation", 495, "2020-01-02", "2026-10-23"), winRate: .6141, expectancyR: .0746, netPnl: 3691.32, maxDrawdown: 2489.88, dailyPf: 1.1653, dailySharpe: .5646, positiveMonths: .6098, worstDay: -314.10, medianDurationSeconds: 1240, meanLossRiskProxy: 54.06 }),
  make("overnight-bias-orb", { ...common("MT5", "USTEC", "Overnight Bias ORB", 722, "2020-01-02", "2026-10-30"), winRate: .5609, expectancyR: .2844, netPnl: 20530.32, maxDrawdown: 1131.31, dailyPf: 1.6287, dailySharpe: 1.7458, positiveMonths: .7195, worstDay: -449.00, medianDurationSeconds: 11700, meanLossRiskProxy: 61.14 }),
  make("sigma-orb", { ...common("MT5", "USTEC", "Sigma ORB", 2149, "2020-01-02", "2026-10-30"), winRate: .4891, expectancyR: .0520, netPnl: 11164.77, maxDrawdown: 4824.29, dailyPf: 1.1032, dailySharpe: null, positiveMonths: null, worstDay: null, medianDurationSeconds: 20640, meanLossRiskProxy: 83.13 }),
  make("tokyo-coil", { ...common("MT5", "USDJPY", "Tokyo Coil", 0, "", ""), trades: null, winRate: null, expectancyR: null, netPnl: null, maxDrawdown: null, dailyPf: null, dailySharpe: null, positiveMonths: null, worstDay: null, medianDurationSeconds: null, meanLossRiskProxy: null }),
  make("vault-break", { ...common("MT5", "USTEC", "Vault Break", 0, "", ""), trades: null, winRate: null, expectancyR: null, netPnl: null, maxDrawdown: null, dailyPf: null, dailySharpe: null, positiveMonths: null, worstDay: null, medianDurationSeconds: null, meanLossRiskProxy: null }),
];

export const getStrategy = (id: string) => strategies.find((strategy) => strategy.id === id);
export const getFamily = (slug: string) => families.find((family) => family.slug === slug);
export const getStrategyFamily = (id: string) => {
  const stream = getStrategy(id);
  return stream ? getFamily(stream.familySlug) : undefined;
};
export const implementationsFor = (familySlug: string) => strategies.filter((strategy) => strategy.familySlug === familySlug);
export const primaryStream = (familySlug: string) => implementationsFor(familySlug).find((s) => s.core) ?? implementationsFor(familySlug)[0];
export const strategySource = (strategy: StrategyStream) => reportUrl(strategy.platform);
export const metricsAreComplete = (strategy: StrategyStream) => strategy.netPnl !== null && strategy.dailyPf !== null;
export const categories = Array.from(new Set(families.map((family) => family.category))).sort();
export const instruments = Array.from(new Set(strategies.map((strategy) => strategy.instrument))).sort();
