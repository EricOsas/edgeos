import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { researchCases, researchNotes, books, strategyDrafts } from "@/db/schema";
import { getSeries, getStrategyByKey } from "@/lib/data";
import type { BookSleeve, StrategySeries } from "@/lib/data-types";

export function text(value: unknown, max = 5000) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 });
}

export function notFound(message = "Not found") {
  return NextResponse.json({ error: message }, { status: 404 });
}

export async function readBody(request: Request) {
  try {
    return (await request.json()) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export async function listResearch() {
  return db.select().from(researchCases).orderBy(desc(researchCases.updatedAt));
}

export async function getResearch(id: string) {
  const [item] = await db.select().from(researchCases).where(eq(researchCases.id, id)).limit(1);
  return item || null;
}

export async function getResearchNotes(id: string) {
  return db.select().from(researchNotes).where(eq(researchNotes.caseId, id)).orderBy(desc(researchNotes.createdAt));
}

export async function listBooks() {
  return db.select().from(books).orderBy(desc(books.updatedAt));
}

export async function listDrafts() {
  return db.select().from(strategyDrafts).orderBy(desc(strategyDrafts.updatedAt));
}

export function validStrategyKey(key: string) {
  return !key || Boolean(getStrategyByKey(key));
}

export function parseSleeves(value: unknown): BookSleeve[] | null {
  if (!Array.isArray(value)) return null;
  const result: BookSleeve[] = [];
  for (const item of value.slice(0, 12)) {
    if (!item || typeof item !== "object") return null;
    const record = item as Record<string, unknown>;
    const key = text(record.key, 200);
    const allocation = Number(record.allocation);
    if (!key || !getStrategyByKey(key) || !Number.isFinite(allocation) || allocation <= 0 || allocation > 1_000_000) return null;
    result.push({ key, allocation: Math.round(allocation * 100) / 100 });
  }
  return result;
}

export function seriesMapForKeys(keys: string[]) {
  const result: Record<string, StrategySeries> = {};
  for (const key of keys) {
    const strategy = getStrategyByKey(key);
    if (strategy) result[key] = getSeries(strategy.slug);
  }
  return result;
}
