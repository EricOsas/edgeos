import { NextRequest, NextResponse } from "next/server";
import {
  generateStrategySpecWithAI,
  matchSimilarStrategies,
} from "@/lib/builder-engine";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      prompt?: string;
      preferredPlatform?: "NT8" | "MT5";
    };
    const prompt = body.prompt?.trim() ?? "";
    if (!prompt) {
      return NextResponse.json({ error: "Enter a strategy idea or rule description" }, { status: 400 });
    }
    const compiled = await generateStrategySpecWithAI(prompt, body.preferredPlatform);
    const matches = matchSimilarStrategies(prompt, 4);
    return NextResponse.json({
      ...compiled,
      matches: matches.map((m) => ({
        strategyId: m.strategy.id,
        name: m.strategy.name,
        platform: m.strategy.platform,
        instrument: m.strategy.instrument,
        score: m.score,
        overlapTerms: m.overlapTerms,
        dailySharpe: m.strategy.dailySharpe,
        expectancyR: m.strategy.expectancyR,
      })),
    });
  } catch {
    return NextResponse.json({ error: "Compilation failed" }, { status: 500 });
  }
}
