import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { savedBooks } from "@/db/schema";

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [deleted] = await db.delete(savedBooks).where(eq(savedBooks.id, id)).returning({ id: savedBooks.id });
  if (!deleted) return NextResponse.json({ error: "Book not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
