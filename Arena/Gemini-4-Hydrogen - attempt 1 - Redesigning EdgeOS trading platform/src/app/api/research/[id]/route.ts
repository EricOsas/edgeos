import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import {
  researchCases,
  type ResearchMessage,
  type ResearchNote,
} from "@/db/schema";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const [existing] = await db
      .select()
      .from(researchCases)
      .where(eq(researchCases.id, id));
    if (!existing) {
      return NextResponse.json({ error: "Research case not found" }, { status: 404 });
    }

    const body = (await req.json()) as {
      status?: string;
      thesis?: string;
      falsificationCriterion?: string;
      addNote?: string;
      appendMessages?: ResearchMessage[];
    };

    let nextNotes: ResearchNote[] = existing.notes ?? [];
    if (body.addNote?.trim()) {
      nextNotes = [
        ...nextNotes,
        {
          id: `note-${Date.now()}`,
          createdAt: new Date().toISOString(),
          author: "Trader",
          body: body.addNote.trim(),
        },
      ];
    }

    let nextMessages: ResearchMessage[] = existing.messages ?? [];
    if (Array.isArray(body.appendMessages) && body.appendMessages.length) {
      nextMessages = [...nextMessages, ...body.appendMessages];
    }

    const [updated] = await db
      .update(researchCases)
      .set({
        ...(body.status ? { status: body.status } : {}),
        ...(body.thesis ? { thesis: body.thesis } : {}),
        ...(body.falsificationCriterion
          ? { falsificationCriterion: body.falsificationCriterion }
          : {}),
        notes: nextNotes,
        messages: nextMessages,
        updatedAt: new Date(),
      })
      .where(eq(researchCases.id, id))
      .returning();

    return NextResponse.json({ researchCase: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update research case" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await db.delete(researchCases).where(eq(researchCases.id, id));
  return NextResponse.json({ ok: true });
}
