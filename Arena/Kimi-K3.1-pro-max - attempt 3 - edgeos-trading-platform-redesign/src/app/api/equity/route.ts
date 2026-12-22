import { getEquitySeries } from "@/lib/remote-data";

export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const ids = (params.get("ids") ?? "").split(",").filter(Boolean).slice(0, 8);
  const weights = params.get("weights")?.split(",").map(Number);
  try {
    if (!ids.length || ids.length > 8) return Response.json({ error: "Select between one and eight strategies." }, { status: 400 });
    const result = await getEquitySeries(ids, weights);
    return Response.json(result, { headers: { "Cache-Control": "private, max-age=300" } });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "The published curve could not be loaded." }, { status: 503 });
  }
}
