import { NextResponse } from "next/server";
import { canonicalFamilies, strategies } from "@/lib/edgeos-data";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    strategies,
    canonicalFamilies,
  });
}
