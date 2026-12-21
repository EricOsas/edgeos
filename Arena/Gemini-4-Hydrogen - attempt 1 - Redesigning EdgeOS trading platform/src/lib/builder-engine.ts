import type { StrategySpec } from "@/db/schema";
import { strategies, type Strategy } from "./edgeos-data";

export type SimilarityMatch = {
  strategy: Strategy;
  score: number;
  overlapTerms: string[];
};

const STOPWORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "into", "after", "when",
  "then", "only", "using", "based", "rule", "rules", "trade", "trades", "strategy",
  "session", "price", "entry", "exit", "risk", "stop", "above", "below",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w));
}

export function matchSimilarStrategies(query: string, limit = 4): SimilarityMatch[] {
  const qTokens = tokenize(query);
  if (!qTokens.length) return [];

  const docs = strategies.map((s) => {
    const text = `${s.name} ${s.instrument} ${s.family} ${s.session} ${s.summary} ${s.thesis} ${s.rules.join(" ")}`;
    return { s, tokens: tokenize(text) };
  });

  const df = new Map<string, number>();
  for (const d of docs) {
    for (const tok of new Set(d.tokens)) {
      df.set(tok, (df.get(tok) ?? 0) + 1);
    }
  }

  const N = docs.length;
  const tfidf = (tokens: string[]) => {
    const tf = new Map<string, number>();
    for (const t of tokens) tf.set(t, (tf.get(t) ?? 0) + 1);
    const vec = new Map<string, number>();
    for (const [t, c] of tf) {
      const idf = Math.log((N + 1) / ((df.get(t) ?? 0) + 1)) + 1;
      vec.set(t, (c / tokens.length) * idf);
    }
    return vec;
  };

  const qVec = tfidf(qTokens);
  const qNorm = Math.sqrt(Array.from(qVec.values()).reduce((a, b) => a + b * b, 0)) || 1;

  return docs
    .map((d) => {
      const dVec = tfidf(d.tokens);
      const dNorm = Math.sqrt(Array.from(dVec.values()).reduce((a, b) => a + b * b, 0)) || 1;
      let dot = 0;
      const overlap: string[] = [];
      for (const [t, w] of qVec) {
        const dw = dVec.get(t);
        if (dw) {
          dot += w * dw;
          overlap.push(t);
        }
      }
      return {
        strategy: d.s,
        score: Math.round((dot / (qNorm * dNorm)) * 100),
        overlapTerms: overlap.slice(0, 5),
      };
    })
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export function compileLocalStrategySpec(prompt: string, preferredPlatform?: "NT8" | "MT5"): StrategySpec {
  const lower = prompt.toLowerCase();
  const isGold = /gold|xau|gc\b/.test(lower);
  const isJpy = /jpy|tokyo|gotobi|usdjpy|eurjpy|gbpjpy/.test(lower);
  const isDax = /dax|de40|europe|frankfurt|london/.test(lower);
  const platform: "NT8" | "MT5" =
    preferredPlatform ?? (/nt8|ninjatrader|nq\b|gc\b|micro|mnq|mgc/.test(lower) ? "NT8" : "MT5");

  const instrument = isGold
    ? platform === "NT8"
      ? "GC DEC26"
      : "XAUUSD"
    : isJpy
    ? "USDJPY"
    : isDax
    ? "DE40"
    : platform === "NT8"
    ? "NQ DEC26"
    : "USTEC";

  const family = /vwap/.test(lower)
    ? /pullback/.test(lower)
      ? "VWAP pullback"
      : "VWAP breakout"
    : /fvg|fair value|imbalance/.test(lower)
    ? "Fair value gap"
    : /noise|band|atr/.test(lower)
    ? "Noise Band Momentum"
    : /fix|gotobi/.test(lower)
    ? "GotobiFix"
    : "Opening range";

  const direction: StrategySpec["direction"] = /long[- ]only|only long/.test(lower)
    ? "Long only"
    : /short[- ]only|only short/.test(lower)
    ? "Short only"
    : "Long & Short";

  const session = isJpy
    ? "Tokyo session"
    : isDax
    ? "European cash hours"
    : /overnight|evening|20:05/.test(lower)
    ? "Overnight / Evening range"
    : "09:30-16:00 New York";

  const timeframe = /30m|30-min/.test(lower)
    ? "30m"
    : /15m|15-min/.test(lower)
    ? "15m"
    : /1m|1-min/.test(lower)
    ? "1m"
    : "5m";

  const cleanPrompt = prompt.trim() || "Intraday breakout after filtered session range";
  const words = cleanPrompt.split(/\s+/).slice(0, 4).join(" ");
  const name = `${instrument.split(" ")[0]} ${family} Draft (${words})`;

  return {
    name,
    platform,
    instrument,
    family,
    session,
    timeframe,
    direction,
    thesis: `Hypothesis derived from prompt: "${cleanPrompt}". Requires out-of-sample M1 replay on distinct ${instrument} source data before allocation.`,
    entryRules: [
      `Observe completed ${timeframe} bar close during ${session} on ${instrument}.`,
      `Confirm directional trigger (${direction}) aligned with ${family.toLowerCase()} structure and volatility filter.`,
      "Block new entries within 5 minutes of scheduled high-impact USD macro releases.",
    ],
    exitRules: [
      "Place initial protective stop outside range/ATR invalidation level before entry confirmation.",
      "Activate break-even or trailing step only on completed bar closes.",
      "Flatten remaining intraday exposure ahead of session cutoff.",
    ],
    riskControls: [
      platform === "MT5"
        ? "Verify whole 0.01-lot minimum 1R against target account budget."
        : "Verify whole 1-micro (MNQ/MGC) minimum 1R and 4-mini concurrent cap.",
      "Enforce daily loss clip and maximum concurrent open-position cap.",
    ],
    parameters: [
      { name: "Signal timeframe", value: timeframe },
      { name: "Session window", value: session },
      { name: "Protective stop", value: /atr/.test(lower) ? "2.5 ATR" : "0.6% / structural" },
      { name: "Trailing rule", value: "Break-even at 1.0R; trail 0.25R steps" },
      { name: "Assumed risk unit", value: platform === "MT5" ? "$25-$100 per sleeve" : "1 micro / $100-$250" },
    ],
    falsification:
      "Reject if post-cost out-of-sample expectancy drops below 0.08R, worst validation day exceeds -12R, or edge disappears under 1-tick/spread slippage stress.",
  };
}

export async function generateStrategySpecWithAI(
  prompt: string,
  preferredPlatform?: "NT8" | "MT5"
): Promise<{ spec: StrategySpec; compiler: string; notes: string }> {
  const local = compileLocalStrategySpec(prompt, preferredPlatform);
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return {
      spec: local,
      compiler: "deterministic-local",
      notes: "Compiled deterministically from EdgeOS rule templates (no server OPENAI_API_KEY configured).",
    };
  }

  try {
    const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "You are an institutional quantitative trading researcher for EdgeOS. Return ONLY valid JSON matching StrategySpec: {name, platform ('NT8'|'MT5'), instrument, family, session, timeframe, direction ('Long & Short'|'Long only'|'Short only'), thesis, entryRules (string[]), exitRules (string[]), riskControls (string[]), parameters ({name,value}[]), falsification}. Never invent backtest results or claim performance.",
          },
          {
            role: "user",
            content: `Idea: ${prompt}\nPreferred platform: ${preferredPlatform ?? "auto"}`,
          },
        ],
      }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const raw = data.choices?.[0]?.message?.content;
    if (!raw) throw new Error("Empty response");
    const parsed = JSON.parse(raw) as Partial<StrategySpec>;
    return {
      spec: {
        ...local,
        ...parsed,
        entryRules: Array.isArray(parsed.entryRules) && parsed.entryRules.length ? parsed.entryRules : local.entryRules,
        exitRules: Array.isArray(parsed.exitRules) && parsed.exitRules.length ? parsed.exitRules : local.exitRules,
        riskControls: Array.isArray(parsed.riskControls) && parsed.riskControls.length ? parsed.riskControls : local.riskControls,
        parameters: Array.isArray(parsed.parameters) && parsed.parameters.length ? parsed.parameters : local.parameters,
      },
      compiler: `openai:${model}`,
      notes: `Compiled via ${model}. Rules are unvalidated until tested on genuine M1/tick data.`,
    };
  } catch {
    return {
      spec: local,
      compiler: "deterministic-fallback",
      notes: "Fell back to deterministic local compiler.",
    };
  }
}

export async function reviewResearchThesisWithAI(input: {
  question: string;
  thesis: string;
  falsification: string;
  strategy: Strategy;
}) {
  const { question, thesis, falsification, strategy } = input;
  const apiKey = process.env.OPENAI_API_KEY;

  if (apiKey) {
    try {
      const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.25,
          messages: [
            {
              role: "system",
              content:
                "You are an evidence-first trading research reviewer inside EdgeOS. Use plain, direct English. Never invent trades, prices, or future performance. Ground every point in the provided recorded metrics and caveats.",
            },
            {
              role: "user",
              content: JSON.stringify({
                strategy: {
                  name: strategy.name,
                  platform: strategy.platform,
                  instrument: strategy.instrument,
                  trades: strategy.trades,
                  expectancyR: strategy.expectancyR,
                  dailySharpe: strategy.dailySharpe,
                  riskUnitMaxDdR: strategy.riskUnitMaxDdR,
                  worstDay: strategy.worstDay,
                  minRisk001: strategy.minRisk001,
                  caveats: strategy.caveats,
                },
                thesis,
                falsification,
                question,
              }),
            },
          ],
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          choices?: { message?: { content?: string } }[];
        };
        const content = data.choices?.[0]?.message?.content?.trim();
        if (content) return { model, content };
      }
    } catch {
      // fall through to deterministic analysis
    }
  }

  // Deterministic, strictly factual quantitative review
  const ddToNetRatio =
    strategy.riskUnitNetR > 0
      ? (strategy.riskUnitMaxDdR / strategy.riskUnitNetR) * 100
      : 0;
  const floorNote =
    strategy.platform === "MT5" && strategy.minRisk001 !== null
      ? `At 0.01 lot, minimum 1R is $${strategy.minRisk001.toFixed(2)} (${strategy.instrument}).`
      : `NT8 per-contract 1R proxy is $${strategy.meanLossRiskProxy.toFixed(2)} ($${(
          strategy.meanLossRiskProxy * 0.1
        ).toFixed(2)} per micro).`;

  const lines = [
    `Evidence check on ${strategy.name} (${strategy.platform} · ${strategy.instrument}):`,
    `1. Sample & edge: ${strategy.trades.toLocaleString()} completed trades (${strategy.firstTrade} to ${strategy.lastTrade}) produced ${strategy.expectancyR.toFixed(3)}R expectancy, ${strategy.dailyPf.toFixed(2)} daily PF, and ${strategy.dailySharpe.toFixed(2)} daily Sharpe.`,
    `2. Tail & drawdown pressure: Normalized max drawdown is ${strategy.riskUnitMaxDdR.toFixed(1)}R (${ddToNetRatio.toFixed(1)}% of total net R), with a worst normalized day of $${Math.abs(strategy.worstDay).toLocaleString("en-US", { maximumFractionDigits: 2 })}.`,
    `3. Sizing floor: ${floorNote}`,
    `4. Falsification alignment: Your criterion ("${falsification}") should explicitly test whether ${strategy.caveats[0] ?? "historical spread/slippage assumptions"} hold out of sample.`,
    question ? `5. Direct note on "${question}": Compare normalized per-lot/per-contract curves against live terminal parity before adjusting live risk.` : "",
  ].filter(Boolean);

  return {
    model: "edgeos-evidence-analyzer",
    content: lines.join("\n\n"),
  };
}
