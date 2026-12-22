import { NextResponse } from "next/server";
import { getCatalog, getSeries, searchCatalog } from "@/lib/data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";
  if (q) {
    const results = searchCatalog(q).slice(0, 8).map((strategy) => ({
      slug: strategy.slug,
      name: strategy.name,
      platform: strategy.platform,
      instrument: strategy.instrument,
    }));
    return NextResponse.json({ results });
  }
  return NextResponse.json({
    strategies: getCatalog().map((strategy) => ({
      slug: strategy.slug,
      key: strategy.key,
      name: strategy.name,
      platform: strategy.platform,
      instrument: strategy.instrument,
    })),
  });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { slug?: string } | null;
  if (!body?.slug) return NextResponse.json({ error: "A strategy slug is required" }, { status: 400 });
  const strategy = getCatalog().find((item) => item.slug === body.slug);
  if (!strategy) return NextResponse.json({ error: "Strategy not found" }, { status: 404 });
  return NextResponse.json({ strategy, series: getSeries(strategy.slug) });
}
