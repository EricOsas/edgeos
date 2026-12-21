import { desc } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { accountSnapshots } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureSeeded();
  const rows = await db
    .select()
    .from(accountSnapshots)
    .orderBy(desc(accountSnapshots.fetchedAt));
  return NextResponse.json({ accounts: rows });
}

export async function POST(req: NextRequest) {
  await ensureSeeded();
  try {
    const body = (await req.json()) as {
      accountNumber?: string;
      firm?: string;
      label?: string;
      platform?: string;
      currency?: string;
      balance?: number;
      equity?: number;
      profit?: number;
      note?: string;
    };
    if (!body.accountNumber?.trim() || !body.firm?.trim()) {
      return NextResponse.json(
        { error: "Account number and firm/broker are required" },
        { status: 400 }
      );
    }
    const [created] = await db
      .insert(accountSnapshots)
      .values({
        accountNumber: body.accountNumber.trim(),
        firm: body.firm.trim(),
        label: body.label?.trim() || `${body.firm.trim()} · ${body.accountNumber.trim()}`,
        platform: body.platform || "MT5",
        currency: body.currency || "USD",
        balance: Number(body.balance) || 0,
        equity: Number(body.equity) || Number(body.balance) || 0,
        profit: Number(body.profit) || 0,
        sourceMethod: "manual-owner-log",
        status: "owner-logged",
        fetchedAt: new Date().toISOString(),
        payload: {
          note: body.note?.trim() || "Read-only manual snapshot logged in EdgeOS.",
        },
      })
      .returning();
    return NextResponse.json({ account: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to log account snapshot" }, { status: 500 });
  }
}
