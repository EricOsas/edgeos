import { db } from "@/db";
import { researchCases } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json() as Record<string, string>;
    const status = ["open", "testing", "concluded", "archived"].includes(body.status) ? body.status : "open";
    const [updated] = await db.update(researchCases).set({ title: body.title?.trim().slice(0, 140), thesis: body.thesis?.trim(), falsification: body.falsification?.trim(), notes: body.notes ?? "", conclusion: body.conclusion ?? "", status, updatedAt: new Date() }).where(eq(researchCases.id, id)).returning();
    if (!updated) return Response.json({ error: "Research case not found." }, { status: 404 });
    return Response.json({ case: updated });
  } catch { return Response.json({ error: "Changes could not be saved." }, { status: 400 }); }
}
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await db.delete(researchCases).where(eq(researchCases.id, id));
  return Response.json({ ok: true });
}
