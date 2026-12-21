import { pgTable, text, timestamp, uuid, jsonb, doublePrecision, integer } from "drizzle-orm/pg-core";
import type { StrategySpec } from "@/lib/builder";

export const strategyDrafts = pgTable("strategy_drafts", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  prompt: text("prompt").notNull().default(""),
  compiler: text("compiler").notNull().default("local"),
  spec: jsonb("spec").$type<StrategySpec>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const savedBooks = pgTable("saved_books", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  platform: text("platform").notNull(),
  objective: text("objective").notNull(),
  accountId: text("account_id").notNull().default("standard"),
  targetRisk: doublePrecision("target_risk").notNull(),
  sleeveIds: jsonb("sleeve_ids").$type<string[]>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const deploymentPlans = pgTable("deployment_plans", {
  id: uuid("id").primaryKey().defaultRandom(),
  bookId: text("book_id").notNull(),
  bookName: text("book_name").notNull(),
  accountId: text("account_id").notNull(),
  status: text("status").notNull().default("manual-import-ready"),
  requestedRisk: doublePrecision("requested_risk").notNull(),
  actualRisk: doublePrecision("actual_risk").notNull(),
  sleeveCount: integer("sleeve_count").notNull(),
  manifest: jsonb("manifest").$type<Record<string, unknown>>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type StrategyDraftRow = typeof strategyDrafts.$inferSelect;
export type SavedBookRow = typeof savedBooks.$inferSelect;
export type DeploymentPlanRow = typeof deploymentPlans.$inferSelect;
