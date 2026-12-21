import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { researchCases, type ResearchMessage } from "@/db/schema";
import { reviewResearchThesisWithAI } from "@/lib/builder-engine";
import { getStrategy } from "@/lib/edgeos-data";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      caseId?: string;
      strategyId?: string;
      thesis?: string;
      falsification?: string;
      question?: string;
    };
    const strategy = getStrategy(body.strategyId ?? "");
    if (!strategy) {
      return NextResponse.json({ error: "Valid strategyId required" }, { status: 400 });
    }
    const question = body.question?.trim() || "Review this thesis against the recorded evidence.";
    const review = await reviewResearchThesisWithAI({
      strategy,
      thesis: body.thesis ?? strategy.thesis,
      falsification: body.falsification ?? "Out-of-sample expectancy drop or tail breach.",
      question,
    });

    const userMsg: ResearchMessage = {
      id: `msg-u-${Date.now()}`,
      role: "user",
      model: "trader",
      createdAt: new Date().toISOString(),
      content: question,
    };
    const aiMsg: ResearchMessage = {
      id: `msg-a-${Date.now() + 1}`,
      role: "assistant",
      model: review.model,
      createdAt: new Date().toISOString(),
      content: review.content,
    };

    if (body.caseId) {
      const [existing] = await db
        .select()
        .from(researchCases)
        .where(eq(researchCases.id, body.caseId));
      if (existing) {
        await db
          .update(researchCases)
          .set({
            messages: [...(existing.messages ?? []), userMsg, aiMsg],
            updatedAt: new Date(),
          })
          .where(eq(researchCases.id, body.caseId));
      }
    }

    return NextResponse.json({
      userMessage: userMsg,
      assistantMessage: aiMsg,
    });
  } catch {
    return NextResponse.json({ error: "Thesis review failed" }, { status: 500 });
  }
}
