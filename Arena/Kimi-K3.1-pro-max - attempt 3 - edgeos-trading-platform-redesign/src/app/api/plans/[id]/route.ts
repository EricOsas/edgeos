import { db } from "@/db";
import { deploymentPlans } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json() as { status?: string; notes?: string };
  const status = ["planned", "review", "archived"].includes(body.status ?? "") ? body.status! : "planned";
  const [plan] = await db.update(deploymentPlans).set({ status, notes: body.notes ?? "", updatedAt: new Date() }).where(eq(deploymentPlans.id, id)).returning();
  return plan ? Response.json({ plan }) : Response.json({ error: "Plan not found" }, { status: 404 });
}
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await db.delete(deploymentPlans).where(eq(deploymentPlans.id, id));
  return Response.json({ ok: true });
}
