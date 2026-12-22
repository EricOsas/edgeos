import { db } from "@/db";
import { workspacePreferences } from "@/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";
const id = "workspace";
const clean = (body: Record<string, unknown>) => ({
  theme: ["dark", "light", "system"].includes(String(body.theme)) ? String(body.theme) : "dark",
  accent: ["mint", "sky", "amber", "violet"].includes(String(body.accent)) ? String(body.accent) : "mint",
  density: ["comfortable", "compact"].includes(String(body.density)) ? String(body.density) : "comfortable",
  reducedMotion: Boolean(body.reducedMotion),
  chartReplaySpeed: Math.min(8, Math.max(1, Number(body.chartReplaySpeed) || 1)),
});

export async function GET() {
  await db.insert(workspacePreferences).values({ id }).onConflictDoNothing();
  const [preferences] = await db.select().from(workspacePreferences).where(eq(workspacePreferences.id, id)).limit(1);
  return Response.json({ preferences });
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json() as Record<string, unknown>;
    const values = { id, ...clean(body), updatedAt: new Date() };
    const [preferences] = await db.insert(workspacePreferences).values(values).onConflictDoUpdate({ target: workspacePreferences.id, set: values }).returning();
    return Response.json({ preferences });
  } catch {
    return Response.json({ error: "Preferences could not be saved." }, { status: 400 });
  }
}
