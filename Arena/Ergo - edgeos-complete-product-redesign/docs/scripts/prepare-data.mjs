/**
 * Build the EdgeOS read-only evidence bundle from the public source repositories.
 *
 * Sources (fetched 2026-12-21):
 *  - EricOsas/edgeos  data/strategies.json, data/strategy-profiles.json,
 *    data/strategy-trades.json, data/accounts.json, data/candles/*
 *  - EricOsas/Portfolio-Research reports/mt5, reports/nt8,
 *    reports/prop-firms/*
 *
 * This script never invents data. It trims, groups and formats source records.
 * Re-run it with the downloaded sources in .data-source/ to refresh the bundle.
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const SRC = process.env.EDGEOS_DATA_SOURCE || "/tmp/dl";
const GEM = path.join(SRC, "gem");
const ROOT = path.join(SRC, "root");
const PR = "/tmp/pr";
const OUT = path.resolve("src/data");

fs.mkdirSync(path.join(OUT, "series"), { recursive: true });
fs.mkdirSync(path.join(OUT, "trades"), { recursive: true });
fs.mkdirSync(path.join(OUT, "candles"), { recursive: true });

const readJson = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const slugify = (platform, name) =>
  `${platform}-${name}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function parseCsv(text) {
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else quoted = false;
      } else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
    else if (c !== "\r") field += c;
  }
  if (field.length || row.length) { row.push(field); rows.push(row); }
  return rows;
}

const strategiesDoc = readJson(path.join(ROOT, "strategies.json"));
const profiles = readJson(path.join(ROOT, "strategy-profiles.json"));
const tradeRowsDoc = readJson(path.join(ROOT, "strategy-trades.json"));
const accountsDoc = readJson(path.join(ROOT, "accounts.json"));
const candleManifest = readJson(path.join(ROOT, "candles/manifest.json"));

// Normalized per-trade R multiples, grouped to realized daily R.
const normalized = new Map();
for (const file of ["mt5_normalized_trades.csv", "nt8_normalized_trades.csv"]) {
  const rows = parseCsv(fs.readFileSync(path.join(GEM, "reports", file), "utf8"));
  const header = rows.shift();
  const idx = Object.fromEntries(header.map((h, i) => [h, i]));
  for (const r of rows) {
    const platform = r[idx.platform];
    const name = r[idx.strategy];
    const date = r[idx.exit_date];
    const multiple = Number(r[idx.r_multiple]);
    if (!platform || !name || !date || !Number.isFinite(multiple)) continue;
    const key = `${platform}::${name}`;
    if (!normalized.has(key)) normalized.set(key, new Map());
    const day = normalized.get(key);
    day.set(date, (day.get(date) || 0) + multiple);
  }
}

// Decode EOC1 (gzip) 5-minute bars for 2026.
const barCache = new Map();
function loadBars(symbol) {
  if (barCache.has(symbol)) return barCache.get(symbol);
  const file = `/tmp/bins/${symbol}-2026.bin`;
  if (!fs.existsSync(file)) { barCache.set(symbol, []); return []; }
  let buffer = fs.readFileSync(file);
  if (buffer[0] === 0x1f && buffer[1] === 0x8b) buffer = zlib.gunzipSync(buffer);
  const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  const magic = String.fromCharCode(view.getUint8(0), view.getUint8(1), view.getUint8(2), view.getUint8(3));
  if (magic !== "EOC1") throw new Error(`Unexpected candle format for ${symbol}`);
  const decimals = view.getUint8(4);
  const count = view.getUint32(8, true);
  const bars = [];
  let off = 16;
  for (let i = 0; i < count; i++, off += 24) {
    bars.push([
      view.getUint32(off, true),
      view.getInt32(off + 4, true) / 1000,
      view.getInt32(off + 8, true) / 1000,
      view.getInt32(off + 12, true) / 1000,
      view.getInt32(off + 16, true) / 1000,
      view.getUint32(off + 20, true),
    ]);
  }
  const result = { decimals, bars };
  barCache.set(symbol, result);
  return result;
}

const symbolFor = (instrument) => {
  if (instrument.startsWith("NQ")) return "NQ";
  if (instrument.startsWith("GC")) return "GC";
  return instrument;
};
const parsePseudoUtc = (s) => Date.parse(s.replace(" ", "T") + "Z");
const FUTURES = new Set(["NQ", "GC"]);

const catalog = [];
const seriesIndex = [];
const tradeIndex = [];
const candleIndex = [];

for (const s of strategiesDoc.strategies) {
  const key = `${s.platform}::${s.name}`;
  const slug = slugify(s.platform, s.name);
  const profile = profiles[key] || null;
  const tradeRecord = tradeRowsDoc[key];
  const hasTradeRows = Boolean(tradeRecord?.available && tradeRecord.rows.length);
  const symbol = symbolFor(s.instrument);
  const rawCurve = (s.curve || []).map((p) => [p.d, p.v]);
  const normMap = normalized.get(key);
  const normalizedCurve = normMap
    ? [...normMap.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([d, r]) => [d, Number(r.toFixed(4))])
    : [];

  fs.writeFileSync(
    path.join(OUT, "series", `${slug}.json`),
    JSON.stringify({ raw: rawCurve, normalized: normalizedCurve })
  );
  seriesIndex.push({ slug, key, rawPoints: rawCurve.length, normalizedPoints: normalizedCurve.length });

  if (hasTradeRows) {
    fs.writeFileSync(path.join(OUT, "trades", `${slug}.json`), JSON.stringify(tradeRecord.rows));
    tradeIndex.push({ slug, key, rows: tradeRecord.rows.length });
  }

  let candleAvailable = false;
  if (hasTradeRows && candleManifest.symbols[symbol]) {
    const decoded = loadBars(symbol);
    const bars = decoded.bars;
    if (bars.length) {
      const rows = tradeRecord.rows;
      const last = rows[rows.length - 1];
      const exitMs = parsePseudoUtc(last.exit_timestamp);
      const lo = exitMs - 4 * 86400000;
      const hi = exitMs + 86400000;
      const window = bars.filter(([m]) => m * 60000 >= lo && m * 60000 <= hi);
      if (window.length > 20) {
        const markers = rows
          .map((r) => ({
            entry: r.entry_timestamp,
            exit: r.exit_timestamp,
            side: r.side,
            quantity: r.quantity,
            netPnl: r.net_pnl,
          }))
          .filter((r) => {
            const e = parsePseudoUtc(r.entry);
            const x = parsePseudoUtc(r.exit);
            return x >= lo && e <= hi;
          });
        fs.writeFileSync(
          path.join(OUT, "candles", `${slug}.json`),
          JSON.stringify({
            symbol,
            instrument: s.instrument,
            timeframe: "5m",
            clock: candleManifest.clock,
            attribution: candleManifest.symbols[symbol].attribution,
            decimals: candleManifest.symbols[symbol].decimals,
            windowStart: new Date(lo).toISOString(),
            windowEnd: new Date(hi).toISOString(),
            bars: window,
            trades: markers,
          })
        );
        candleIndex.push({ slug, key, symbol, bars: window.length, markers: markers.length });
        candleAvailable = true;
      }
    }
  }

  catalog.push({
    slug,
    key,
    name: s.name,
    platform: s.platform,
    instrument: s.instrument,
    assetClass: FUTURES.has(symbol) ? "futures" : "cfd",
    sourceFile: s.source_file,
    status: s.status,
    trades: s.trades,
    closedTrades: s.closed_trades,
    activeDays: s.active_days,
    firstDate: s.first_date,
    lastDate: s.last_date,
    calendarSpanDays: s.calendar_span_days,
    netPnl: s.total_net_pnl_usd,
    averageEventPnl: s.average_event_net_pnl_usd,
    profitFactor: s.daily_profit_factor,
    sharpe: s.daily_sharpe_252,
    maxDrawdown: s.max_drawdown_usd,
    returnToDrawdown: s.net_profit_to_max_drawdown,
    positiveMonthShare: s.positive_active_month_share,
    positiveDaysShare: s.positive_days_share,
    bestDay: s.best_day_usd,
    worstDay: s.worst_day_usd,
    commission: s.commission_cashflow_sum_usd,
    quality: s.quality || {},
    profile: profile
      ? {
          summary: profile.summary,
          thesis: profile.thesis,
          rules: profile.rules || [],
          parameters: profile.parameters || [],
          parameterBasis: profile.parameter_basis,
          variant: profile.variant,
          sourceNote: profile.source_note,
          parameterNote: profile.parameter_note,
        }
      : null,
    tradeRowsAvailable: hasTradeRows,
    candleAvailable,
    compounding: s.name.startsWith("Gold X9") || s.name === "Tokyo Coil",
    normalizedAvailable: normalizedCurve.length > 0,
  });
}

fs.writeFileSync(path.join(OUT, "catalog.json"), JSON.stringify(catalog, null, 2));
fs.writeFileSync(path.join(OUT, "series-index.json"), JSON.stringify(seriesIndex, null, 2));
fs.writeFileSync(path.join(OUT, "trade-index.json"), JSON.stringify(tradeIndex, null, 2));
fs.writeFileSync(path.join(OUT, "candle-index.json"), JSON.stringify(candleIndex, null, 2));

// Account snapshot is already public and masked at source. Trim to monitoring fields.
const accounts = {
  schema: accountsDoc.schema,
  generatedAtUtc: accountsDoc.generatedAtUtc,
  state: accountsDoc.state,
  sourceMethod: accountsDoc.sourceMethod,
  message: accountsDoc.message,
  accounts: accountsDoc.accounts.map((a) => ({
    id: a.id,
    maskedBrokerId: a.maskedBrokerId,
    currency: a.currency,
    balance: a.balance,
    equity: a.equity,
    profit: a.profit,
    demo: a.demo,
    attribution: a.attribution,
    sourceMethod: a.sourceMethod,
    providerLastUpdateText: a.providerLastUpdateText,
    lastSuccessfulSyncUtc: a.lastSuccessfulSyncUtc,
    historyCoverage: a.historyCoverage,
    possibleGap: a.possibleGap,
    brokerTimezoneStatus: a.brokerTimezone?.status || "unresolved",
    openTrades: (a.openTrades || []).length,
    openOrders: (a.openOrders || []).length,
    recentHistory: (a.recentHistory || []).slice(0, 8),
    dailyObservations: (a.dailyObservations || []).slice(-30),
  })),
};
fs.writeFileSync(path.join(OUT, "accounts.json"), JSON.stringify(accounts, null, 2));

// Prop-firm rules and research book assignments, copied from Portfolio Research.
const firmFiles = {
  the5ers: "reports/prop-firms/The5ers-20K-Bootcamp/reports/account_rules.json",
  moneta: "reports/prop-firms/Moneta-2Step-10K/reports/account_rules.json",
  tradeify: "reports/prop-firms/Tradeify-50K-Growth-Futures/reports/account_rules.json",
  ftm: "reports/prop-firms/FundedTraderMarkets-5K-2Step/reports/account_rules.json",
};
const firms = [
  {
    slug: "the5ers-bootcamp",
    name: "The5ers Bootcamp",
    accountSize: 20000,
    platform: "MT5",
    status: "forward-evidence",
    statusLabel: "Weekly forward-test evidence available",
    rules: readJson(path.join(PR, firmFiles.the5ers.replaceAll("/", "__"))),
    recommendedBook: ["Gold X9 (Low)", "Flash ORB", "Tokyo Coil", "Open Drive", "Overnight Bias ORB", "GotobiFix EURJPY", "GotobiFix USDJPY"],
    recommendedNote: "Seven-sleeve deployed research book at 0.15% risk per sleeve through Steps 1–3; funded stage switches to a no-gold book. See stage sizing before execution.",
    sourceUrl: "https://github.com/EricOsas/Portfolio-Research/tree/main/reports/prop-firms/The5ers-20K-Bootcamp",
  },
  {
    slug: "moneta-2step",
    name: "Moneta 2-Step Standard",
    accountSize: 10000,
    platform: "MT5",
    status: "deployed",
    statusLabel: "Phase I deployment verified 20 Dec 2026",
    rules: readJson(path.join(PR, firmFiles.moneta.replaceAll("/", "__"))),
    recommendedBook: ["Gold X9", "Overnight Bias ORB"],
    recommendedNote: "Phase-1 book: Gold X9 at 0.02 lots on XAUUSD H1 and Overnight Bias ORB at 0.40 lots on NAS100 M15. Broker symbol NAS100 is not the same feed as USTEC.",
    sourceUrl: "https://github.com/EricOsas/Portfolio-Research/tree/main/reports/prop-firms/Moneta-2Step-10K",
  },
  {
    slug: "tradeify-growth",
    name: "Tradeify Growth",
    accountSize: 50000,
    platform: "NT8",
    status: "simulation",
    statusLabel: "Simulation only — no account held",
    rules: readJson(path.join(PR, firmFiles.tradeify.replaceAll("/", "__"))),
    recommendedBook: ["FVG Duo", "Flash ORB", "Gold ORB (RBE)", "Sigma ORB"],
    recommendedNote: "Challenge research leader. Whole-micro minimum sizing materially raises effective risk versus the USD 100 model request.",
    sourceUrl: "https://github.com/EricOsas/Portfolio-Research/tree/main/reports/prop-firms/Tradeify-50K-Growth-Futures",
  },
  {
    slug: "ftm-2step",
    name: "Funded Trader Markets 2-Step Plus",
    accountSize: 5000,
    platform: "MT5",
    status: "simulation",
    statusLabel: "Simulation only",
    rules: readJson(path.join(PR, firmFiles.ftm.replaceAll("/", "__"))),
    recommendedBook: [],
    recommendedNote: "Evaluated as a seven-sleeve book at a USD 25 book-risk target with the Shield Risk Protocol. The 90% add-on was declined.",
    sourceUrl: "https://github.com/EricOsas/Portfolio-Research/tree/main/reports/prop-firms/FundedTraderMarkets-5K-2Step",
  },
];
fs.writeFileSync(path.join(OUT, "prop-firms.json"), JSON.stringify(firms, null, 2));

const researchBooks = [
  { platform: "NT8", role: "Standard live", strategies: ["Opening-Shock Continuation", "Overnight Bias ORB", "Sigma ORB", "Vault Break"] },
  { platform: "NT8", role: "Challenge", strategies: ["FVG Duo", "Flash ORB", "Gold ORB (RBE)", "Sigma ORB"] },
  { platform: "NT8", role: "Funded", strategies: ["NQ Precision Bot", "Opening-Shock Continuation", "Sigma ORB", "Vault Break"], note: "Statistical screen only. NQ Precision Bot fails Tradeify's microscalping rule." },
  { platform: "NT8", role: "Recovery score", strategies: ["Flash ORB", "Gold ORB (RBE)", "Opening-Shock Continuation", "Sigma ORB"], note: "A ranking label, not approval to trade near the loss limit." },
  { platform: "MT5", role: "Standard live", strategies: ["Gold X9", "GotobiFix EURJPY", "GotobiFix USDJPY", "Tokyo Coil"] },
  { platform: "MT5", role: "Challenge", strategies: ["Gold X9", "GotobiFix EURJPY", "GotobiFix USDJPY", "Open Drive"] },
  { platform: "MT5", role: "Funded", strategies: ["Flash ORB", "Gold ORB (RBE)", "GotobiFix USDJPY", "Tokyo Coil"] },
  { platform: "MT5", role: "Recovery score", strategies: ["Gold ORB (RBE)", "GotobiFix EURJPY", "Tokyo Coil", "Vault Break"], note: "Not a near-floor recovery recommendation." },
];
fs.writeFileSync(path.join(OUT, "research-books.json"), JSON.stringify(researchBooks, null, 2));

const deployments = [
  {
    id: "moneta-phase-1",
    name: "Moneta Phase I book",
    firm: "Moneta 2-Step Standard",
    status: "running",
    statusLabel: "Running — journal verified",
    verifiedAt: "2026-12-20T23:38:18Z",
    accountLabel: "$10,000 Phase I · MonetaFunded-Live",
    note: "Owner-approved VPS deployment. This workspace holds the deployment record, not a live terminal connection. Confirm current state before acting.",
    sleeves: [
      { strategy: "Gold X9", implementation: "Gold_X9.ex5 · v6.4", symbol: "XAUUSD", timeframe: "H1", size: "0.02 lots", magic: 770101 },
      { strategy: "Overnight Bias ORB", implementation: "OvernightBiasRangeBreakout.ex5", symbol: "NAS100", timeframe: "M15", size: "0.40 lots", magic: 770102 },
    ],
    evidenceUrl: "https://github.com/EricOsas/Portfolio-Research/blob/main/reports/prop-firms/Moneta-2Step-10K/live/2026-12-20-deployment.md",
  },
  {
    id: "the5ers-bootcamp",
    name: "The5ers Bootcamp",
    firm: "The5ers Bootcamp",
    status: "evidence",
    statusLabel: "Weekly capture evidence available",
    verifiedAt: "2026-12-19T00:00:00Z",
    accountLabel: "Prop evaluation / funded research",
    note: "Weekly terminal captures and replay evidence are preserved. Capture availability does not prove continuous operation or complete history.",
    sleeves: [],
    evidenceUrl: "https://github.com/EricOsas/Portfolio-Research/tree/main/live-evidence/The5ers-20K-Bootcamp",
  },
  {
    id: "tradeify-growth",
    name: "Tradeify Growth research",
    firm: "Tradeify Growth",
    status: "planned",
    statusLabel: "Research only — no account held",
    verifiedAt: null,
    accountLabel: "$50,000 simulation",
    note: "No Tradeify account is held. Deployment is not configured.",
    sleeves: [],
    evidenceUrl: "https://github.com/EricOsas/Portfolio-Research/tree/main/reports/prop-firms/Tradeify-50K-Growth-Futures",
  },
];
fs.writeFileSync(path.join(OUT, "deployments.json"), JSON.stringify(deployments, null, 2));

fs.writeFileSync(
  path.join(OUT, "provenance.json"),
  JSON.stringify(
    {
      generatedAt: "2026-12-21",
      strategiesGeneratedAt: strategiesDoc.generated_utc,
      strategiesSource: strategiesDoc.source,
      accountsGeneratedAt: accountsDoc.generatedAtUtc,
      candleManifest,
      counts: {
        strategies: catalog.length,
        mt5: catalog.filter((s) => s.platform === "MT5").length,
        nt8: catalog.filter((s) => s.platform === "NT8").length,
        tradeLedgers: tradeIndex.length,
        candleWindows: candleIndex.length,
      },
      notes: [
        "Raw MT5 totals include balance-compounding tester runs for Gold X9 and Tokyo Coil. Use the normalized R view for cross-strategy research.",
        "CME NQ, CME GC, IC Markets USTEC and IC Markets XAUUSD remain distinct instruments and feeds.",
        "Trade-level rows are only shown where the source export provides them. Missing rows are never reconstructed.",
        "Broker/server timestamps are preserved as exported. Candle timestamps use a New York wall-clock pseudo-UTC convention.",
      ],
    },
    null,
    2
  )
);

console.log("Evidence bundle written:", {
  strategies: catalog.length,
  series: seriesIndex.length,
  tradeLedgers: tradeIndex.length,
  candleWindows: candleIndex.length,
});