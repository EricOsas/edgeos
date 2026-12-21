import { NextResponse } from "next/server";
import { compileLocally, defaultSpec, type StrategySpec } from "@/lib/builder";

export const dynamic = "force-dynamic";

function normalizeSpec(value: unknown): StrategySpec | null {
  if (!value || typeof value !== "object") return null;
  const candidate = value as Partial<StrategySpec>;
  if (typeof candidate.name !== "string" || typeof candidate.hypothesis !== "string" || typeof candidate.entry !== "string") return null;
  const numeric = (key: keyof StrategySpec, fallback: number) => typeof candidate[key] === "number" && Number.isFinite(candidate[key]) ? candidate[key] as number : fallback;
  return {
    ...defaultSpec,
    ...candidate,
    version: "edgeos-research-spec/1",
    platform: candidate.platform === "MT5" ? "MT5" : "NT8",
    direction: ["Long & short", "Long only", "Short only"].includes(candidate.direction ?? "") ? candidate.direction as StrategySpec["direction"] : "Long & short",
    stopAtr: numeric("stopAtr", 2), targetR: numeric("targetR", 1.5), riskPerTrade: numeric("riskPerTrade", 100),
    maxDailyLoss: numeric("maxDailyLoss", 300), commission: numeric("commission", 0), slippageTicks: numeric("slippageTicks", 1),
    trainPercent: 60, validationPercent: 40, researchStatus: "not_run",
  };
}

export async function POST(request: Request) {
  const body = await request.json() as { prompt?: string; baseName?: string };
  const prompt = body.prompt?.trim() ?? "";
  if (prompt.length < 20) return NextResponse.json({ error: "Describe the market behavior in at least 20 characters." }, { status: 400 });
  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    const local = compileLocally(prompt, body.baseName);
    return NextResponse.json({ ...local, mode: "local", notice: "No OPENAI_API_KEY is configured. The deterministic local compiler structured this draft; no AI response was simulated." });
  }
  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: "You convert trading hypotheses into reproducible research specifications. Never claim a backtest, performance, validation or live readiness. Return only one JSON object with keys: name, platform (NT8 or MT5), instrument, timeframe, direction (Long & short, Long only, Short only), hypothesis, entry, exit, session, stopAtr number, targetR number, riskPerTrade number, maxDailyLoss number, commission number, slippageTicks number, datasetId, executionModel. Use chronological 60/40 research assumptions. Use NQ_M1_LAST_CONTINUOUS_2021_2026_V1 only for NT8 NQ, otherwise EXTERNAL_DATASET_REQUIRED. Preserve uncertainty and make all execution assumptions explicit." },
          { role: "user", content: prompt.slice(0, 8000) },
        ],
      }),
      signal: AbortSignal.timeout(30000),
    });
    if (!response.ok) throw new Error(`Model request failed with ${response.status}`);
    const payload = await response.json() as { choices?: { message?: { content?: string } }[] };
    const content = payload.choices?.[0]?.message?.content;
    if (!content) throw new Error("Model returned no specification");
    const spec = normalizeSpec(JSON.parse(content));
    if (!spec) throw new Error("Model returned an incomplete specification");
    return NextResponse.json({ spec, mode: "openai", assumptions: ["A configured OpenAI model structured this research draft.", "No backtest or validation was run. Review every generated rule and assumption before saving."], notice: "AI draft generated. Treat every field as a reviewable hypothesis, never as verified trading logic." });
  } catch {
    const local = compileLocally(prompt, body.baseName);
    return NextResponse.json({ ...local, mode: "local", notice: "The configured AI request failed, so the deterministic local compiler was used. This fallback is labeled and no AI result is being claimed." });
  }
}
