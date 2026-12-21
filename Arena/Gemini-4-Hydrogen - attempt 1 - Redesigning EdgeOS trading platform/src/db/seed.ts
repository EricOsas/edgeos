import { count } from "drizzle-orm";
import { db } from "./index";
import {
  accountSnapshots,
  researchCases,
  savedBooks,
  strategyDrafts,
} from "./schema";
import { getAccountsSnapshot } from "@/lib/server-data";

const g = globalThis as typeof globalThis & { __edgeosSeedPromise?: Promise<void> };

async function runSeed() {
  const [{ value: acctCount }] = await db
    .select({ value: count() })
    .from(accountSnapshots);

  if (acctCount === 0) {
    const snap = getAccountsSnapshot() as {
      generatedAtUtc?: string;
      accounts?: Array<{
        id: string;
        currency?: string;
        maskedBrokerId?: string;
        sourceMethod?: string;
        balance?: number;
        equity?: number;
        profit?: number;
        providerLastUpdateText?: string;
        openOrders?: unknown[];
        recentHistory?: unknown[];
        historyCoverage?: string;
      }>;
    };

    const ea = snap.accounts?.[0];
    await db.insert(accountSnapshots).values([
      {
        accountNumber: ea?.id ?? "12319175",
        firm: "EA Publisher Snapshot",
        label: `Broker ${ea?.maskedBrokerId ?? "••••9005"} (Live Cent)`,
        platform: "MT5",
        currency: ea?.currency ?? "USC",
        balance: ea?.balance ?? 1425.24,
        equity: ea?.equity ?? 1425.24,
        profit: ea?.profit ?? 2725.24,
        sourceMethod: ea?.sourceMethod ?? "ea-publisher",
        status: "historical-snapshot",
        fetchedAt: snap.generatedAtUtc ?? "2026-11-24T06:15:10.343Z",
        payload: {
          openOrders: ea?.openOrders ?? [],
          recentHistory: ea?.recentHistory ?? [],
          historyCoverage: ea?.historyCoverage ?? "last-50-provider-transactions",
          timezoneNote: "Broker timezone unresolved; timestamps shown verbatim.",
        },
      },
      {
        accountNumber: "26899008",
        firm: "The5ers",
        label: "$20,000 Bootcamp · Step 1 ($5k)",
        platform: "MT5",
        currency: "USD",
        balance: 5000,
        equity: 5000,
        profit: 0,
        sourceMethod: "terminal-evidence",
        status: "live-phase-1",
        fetchedAt: "2026-12-19T18:00:00Z",
        payload: {
          riskDial: "0.15% per sleeve (7 sleeves)",
          note: "Week 3 capture confirmed $7.19/$7.34/$6.67 RiskMoney with Gold X9 on 0.01-lot floor.",
        },
      },
      {
        accountNumber: "811057",
        firm: "Moneta Funded",
        label: "$10,000 2-Step Standard · Phase I",
        platform: "MT5",
        currency: "USD",
        balance: 10000,
        equity: 10000,
        profit: 0,
        sourceMethod: "prop-deployment",
        status: "live-phase-1",
        fetchedAt: "2026-12-20T12:00:00Z",
        payload: {
          riskDial: "2-sleeve Phase I book (Gold X9 Low + Overnight Bias ORB)",
          note: "Purchased Dec 20, 2026; gold-free funded sleeves remain unarmed.",
        },
      },
      {
        accountNumber: "386370",
        firm: "Funded Trader Markets",
        label: "$5,000 2-Step Plus · Phase 1",
        platform: "MT5",
        currency: "USD",
        balance: 5000,
        equity: 5000,
        profit: 0,
        sourceMethod: "prop-deployment",
        status: "live-phase-1",
        fetchedAt: "2026-12-21T02:39:00Z",
        payload: {
          riskDial: "$25.00 book 1R target (0.583% of $5k) across 7 sleeves; 70% split",
          note: "Armed Dec 21, 2026 02:39 on hedging mode (index symbol US100); 90% Shield add-on declined.",
        },
      },
    ]);
  }

  const [{ value: caseCount }] = await db
    .select({ value: count() })
    .from(researchCases);

  if (caseCount === 0) {
    await db.insert(researchCases).values([
      {
        title: "Gold X9 preset tail risk under Bootcamp $250 Step-1 floor",
        strategyId: "mt5:gold-x9-low",
        status: "validated",
        thesis:
          "Gold X9 (Low, TradeFrequency=1) retains 0.396R expectancy and 2.85 daily Sharpe while cutting worst validation day to -12.5R vs -19.7R (Moderate) and -30.1R (High).",
        falsificationCriterion:
          "Reject Low if 5,000-path 5-day block bootstrap evaluation breach exceeds 8% at 0.15%/sleeve or if live Week 1-3 RiskMoney drifts above 0.25% of Step 1.",
        notes: [
          {
            id: "n-1",
            createdAt: "2026-12-06T14:20:00Z",
            author: "EdgeOS Research",
            body: "Week 1 export check: 1,871 entries split 1:213, 2:149, 3:196, 4:409, 5:904; peak 15 simultaneous positions; worst day at 0.01 lot -$127.51 (12.9R).",
          },
          {
            id: "n-2",
            createdAt: "2026-12-19T18:10:00Z",
            author: "EdgeOS Research",
            body: "Week 3 live capture confirmed 0.01 lot sits on physical broker floor (~$9.90 1R = 0.198% of $5k). Evaluation breach modeled at 3.0% across 7-sleeve scaled book.",
          },
        ],
        messages: [
          {
            id: "m-1",
            role: "assistant",
            model: "edgeos-evidence-analyzer",
            createdAt: "2026-12-19T18:12:00Z",
            content:
              "Low (TradeFrequency=1) remains the only Gold X9 preset compatible with static 5% evaluation floors. Keep funded accounts gold-free until live floating-loss parity is proven.",
          },
        ],
      },
      {
        title: "NT8 Sigma ORB vs MT5 Sigma ORB execution divergence",
        strategyId: "nt8:sigma-orb",
        status: "active",
        thesis:
          "NT8 Sigma ORB achieves 1.66 daily Sharpe and 0.232R expectancy on CME NQ, whereas the MT5 USTEC export drops to 0.54 Sharpe and 48.2R max drawdown.",
        falsificationCriterion:
          "Falsified if aligning IC Markets USTEC session clock and spread/rollover assumptions still leaves >0.8 Sharpe gap against CME NQ M1 replay.",
        notes: [
          {
            id: "n-3",
            createdAt: "2026-12-14T09:00:00Z",
            author: "EdgeOS Research",
            body: "ICMarkets USTEC and CME NQ are kept strictly separate in EOC1 candle manifest (631,223 vs 632,932 5-minute bars). Next step: Python replay parity check.",
          },
        ],
        messages: [],
      },
    ]);
  }

  const [{ value: bookCount }] = await db
    .select({ value: count() })
    .from(savedBooks);

  if (bookCount === 0) {
    await db.insert(savedBooks).values([
      {
        name: "The5ers 7-Sleeve Phase 1 (0.15%)",
        platform: "MT5",
        objective: "Challenge",
        accountId: "the5ers",
        targetRisk: 52.78,
        sleeveIds: [
          "mt5:gold-x9-low",
          "mt5:gotobifix-eurjpy",
          "mt5:gotobifix-usdjpy",
          "mt5:flash-orb",
          "mt5:tokyo-coil",
          "mt5:open-drive",
          "mt5:overnight-bias-orb",
        ],
        weights: { sharpe: 20, expectancy: 30, consistency: 15, drawdown: 35 },
      },
      {
        name: "NT8 Standard Live Core 4",
        platform: "NT8",
        objective: "Live",
        accountId: "standard",
        targetRisk: 1000,
        sleeveIds: [
          "nt8:opening-shock-continuation",
          "nt8:overnight-bias-orb",
          "nt8:sigma-orb",
          "nt8:vault-break",
        ],
        weights: { sharpe: 30, expectancy: 20, consistency: 30, drawdown: 20 },
      },
    ]);
  }

  const [{ value: draftCount }] = await db
    .select({ value: count() })
    .from(strategyDrafts);

  if (draftCount === 0) {
    await db.insert(strategyDrafts).values([
      {
        name: "NQ Opening-Range ADX Guarded Variant",
        prompt: "Long and short NQ DEC26 5m opening range breakout after 09:30 NY with non-rising ADX filter and 2.5 ATR protective stop",
        compiler: "deterministic-local",
        baseStrategyId: "nt8:overnight-bias-orb",
        spec: {
          name: "NQ Opening-Range ADX Guarded Variant",
          platform: "NT8",
          instrument: "NQ DEC26",
          family: "Opening range",
          session: "09:30-16:00 New York",
          timeframe: "5m",
          direction: "Long & Short",
          thesis: "Tests whether requiring non-rising ADX(14) on 5m opening-range breaks trims worst-day losses without losing expectancy.",
          entryRules: [
            "Form 09:30-09:45 New York opening range on completed 5m bars.",
            "Enter breakout only when completed ADX(14) is below 32 and non-rising.",
            "Skip entries within 5 minutes of scheduled USD high-impact releases.",
          ],
          exitRules: [
            "Initial 2.5 ATR protective stop placed at fill.",
            "Move stop to break-even after 1.0R completed bar close.",
            "Flatten remaining position by 15:55 New York.",
          ],
          riskControls: [
            "Cap concurrent exposure to 2 MNQ micros per sleeve on $50k accounts.",
            "Halt new signals after -2.5R closed daily loss.",
          ],
          parameters: [
            { name: "Signal timeframe", value: "5m" },
            { name: "ADX ceiling", value: "32 (non-rising)" },
            { name: "Protective stop", value: "2.5 ATR" },
            { name: "Session cutoff", value: "15:55 New York" },
          ],
          falsification: "Reject if out-of-sample expectancy falls below 0.15R or max DD exceeds 15R on CME NQ M1 replay.",
        },
      },
    ]);
  }
}

export async function ensureSeeded() {
  if (!g.__edgeosSeedPromise) {
    g.__edgeosSeedPromise = runSeed().catch((err) => {
      g.__edgeosSeedPromise = undefined;
      throw err;
    });
  }
  return g.__edgeosSeedPromise;
}
