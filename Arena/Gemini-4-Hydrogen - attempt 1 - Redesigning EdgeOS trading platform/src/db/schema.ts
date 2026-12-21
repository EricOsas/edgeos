import {
  pgTable,
  text,
  timestamp,
  uuid,
  jsonb,
  doublePrecision,
  integer,
} from "drizzle-orm/pg-core";

export type StrategySpec = {
  name: string;
  platform: "NT8" | "MT5";
  instrument: string;
  family: string;
  session: string;
  timeframe: string;
  direction: "Long & Short" | "Long only" | "Short only";
  thesis: string;
  entryRules: string[];
  exitRules: string[];
  riskControls: string[];
  parameters: { name: string; value: string }[];
  falsification: string;
};

export type ResearchNote = {
  id: string;
  createdAt: string;
  author: string;
  body: string;
};

export type ResearchMessage = {
  id: string;
  role: "user" | "assistant";
  model: string;
  createdAt: string;
  content: string;
};

export const strategyDrafts = pgTable("strategy_drafts", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  prompt: text("prompt").notNull().default(""),
  compiler: text("compiler").notNull().default("local"),
  baseStrategyId: text("base_strategy_id"),
  spec: jsonb("spec").$type<StrategySpec>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const researchCases = pgTable("research_cases", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  strategyId: text("strategy_id").notNull(),
  status: text("status").notNull().default("active"),
  thesis: text("thesis").notNull(),
  falsificationCriterion: text("falsification_criterion").notNull(),
  notes: jsonb("notes").$type<ResearchNote[]>().notNull().default([]),
  messages: jsonb("messages").$type<ResearchMessage[]>().notNull().default([]),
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
  weights: jsonb("weights")
    .$type<{ sharpe: number; expectancy: number; consistency: number; drawdown: number }>()
    .notNull()
    .default({ sharpe: 30, expectancy: 20, consistency: 30, drawdown: 20 }),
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

export const accountSnapshots = pgTable("account_snapshots", {
  id: uuid("id").primaryKey().defaultRandom(),
  accountNumber: text("account_number").notNull(),
  firm: text("firm").notNull(),
  label: text("label").notNull(),
  platform: text("platform").notNull(),
  currency: text("currency").notNull().default("USD"),
  balance: doublePrecision("balance").notNull(),
  equity: doublePrecision("equity").notNull(),
  profit: doublePrecision("profit").notNull().default(0),
  sourceMethod: text("source_method").notNull(),
  status: text("status").notNull().default("snapshot"),
  payload: jsonb("payload").$type<Record<string, unknown>>().notNull().default({}),
  fetchedAt: text("fetched_at").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type StrategyDraftRow = typeof strategyDrafts.$inferSelect;
export type ResearchCaseRow = typeof researchCases.$inferSelect;
export type SavedBookRow = typeof savedBooks.$inferSelect;
export type DeploymentPlanRow = typeof deploymentPlans.$inferSelect;
export type AccountSnapshotRow = typeof accountSnapshots.$inferSelect;
