import { pgTable, text, timestamp, uuid, jsonb, numeric } from "drizzle-orm/pg-core";
import type { BookSleeve } from "@/lib/data-types";

export const researchCases = pgTable("research_cases", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  strategyKey: text("strategy_key"),
  thesis: text("thesis").notNull().default(""),
  falsification: text("falsification").notNull().default(""),
  datasetNote: text("dataset_note").notNull().default(""),
  status: text("status").notNull().default("open"),
  conclusion: text("conclusion").notNull().default(""),
  limitations: text("limitations").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const researchNotes = pgTable("research_notes", {
  id: uuid("id").primaryKey().defaultRandom(),
  caseId: uuid("case_id")
    .notNull()
    .references(() => researchCases.id, { onDelete: "cascade" }),
  body: text("body").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const books = pgTable("books", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  description: text("description"),
  platform: text("platform").notNull().default("mixed"),
  riskBudget: numeric("risk_budget", { precision: 14, scale: 2 }).notNull().default("100"),
  sleeves: jsonb("sleeves").$type<BookSleeve[]>().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const strategyDrafts = pgTable("strategy_drafts", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  thesis: text("thesis").notNull().default(""),
  falsification: text("falsification").notNull().default(""),
  specification: jsonb("specification").$type<Record<string, string>>().notNull().default({}),
  status: text("status").notNull().default("draft"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type ResearchCase = typeof researchCases.$inferSelect;
export type ResearchNote = typeof researchNotes.$inferSelect;
export type Book = typeof books.$inferSelect;
export type StrategyDraft = typeof strategyDrafts.$inferSelect;