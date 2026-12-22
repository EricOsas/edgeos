import { boolean, doublePrecision, integer, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const researchCases = pgTable("research_cases", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  strategyId: text("strategy_id").notNull(),
  thesis: text("thesis").notNull(),
  falsification: text("falsification").notNull(),
  status: text("status").notNull().default("open"),
  notes: text("notes").notNull().default(""),
  conclusion: text("conclusion").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const savedBooks = pgTable("saved_books", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  platform: text("platform").notNull(),
  category: text("category").notNull().default("Custom"),
  sleeveIds: jsonb("sleeve_ids").$type<string[]>().notNull(),
  weights: jsonb("weights").$type<number[]>().notNull(),
  riskPerTrade: doublePrecision("risk_per_trade"),
  notes: text("notes").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const builderDrafts = pgTable("builder_drafts", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  hypothesis: text("hypothesis").notNull(),
  falsification: text("falsification").notNull().default(""),
  platform: text("platform").notNull(),
  instrument: text("instrument").notNull(),
  timeframe: text("timeframe").notNull(),
  specification: jsonb("specification").$type<Record<string, string>>().notNull(),
  status: text("status").notNull().default("draft"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const deploymentPlans = pgTable("deployment_plans", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  accountId: text("account_id").notNull(),
  bookName: text("book_name").notNull(),
  sleeveIds: jsonb("sleeve_ids").$type<string[]>().notNull(),
  intendedRisk: doublePrecision("intended_risk").notNull(),
  status: text("status").notNull().default("planned"),
  notes: text("notes").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const workspacePreferences = pgTable("workspace_preferences", {
  id: text("id").primaryKey().default("workspace"),
  theme: text("theme").notNull().default("dark"),
  accent: text("accent").notNull().default("mint"),
  density: text("density").notNull().default("comfortable"),
  reducedMotion: boolean("reduced_motion").notNull().default(false),
  chartReplaySpeed: integer("chart_replay_speed").notNull().default(1),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
