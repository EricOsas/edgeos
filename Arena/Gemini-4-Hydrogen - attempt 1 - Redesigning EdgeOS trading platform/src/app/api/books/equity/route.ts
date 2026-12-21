import { NextRequest, NextResponse } from "next/server";
import { computeJointBookSeries } from "@/lib/server-data";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      sleeveIds?: string[];
      range?: string;
    };
    const sleeveIds = Array.isArray(body.sleeveIds) ? body.sleeveIds.slice(0, 10) : [];
    const range = typeof body.range === "string" ? body.range : "ALL";
    const result = computeJointBookSeries(sleeveIds, range);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }
}
