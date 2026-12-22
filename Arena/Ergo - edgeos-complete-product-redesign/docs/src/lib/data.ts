import "server-only";

import catalogJson from "@/data/catalog.json";
import accountsJson from "@/data/accounts.json";
import propFirmsJson from "@/data/prop-firms.json";
import researchBooksJson from "@/data/research-books.json";
import deploymentsJson from "@/data/deployments.json";
import provenanceJson from "@/data/provenance.json";
import { SERIES } from "@/data/series";
import { TRADES } from "@/data/trades";
import { CANDLES } from "@/data/candles";
import type {
  AccountsDocument,
  CandleWindow,
  DeploymentRecord,
  PropFirm,
  ResearchBook,
  Strategy,
  StrategySeries,
  TradeRow,
} from "@/lib/data-types";

const catalog = catalogJson as unknown as Strategy[];

export function getCatalog() {
  return catalog;
}

export function getStrategy(slug: string) {
  return catalog.find((strategy) => strategy.slug === slug) || null;
}

export function getStrategyByKey(key: string) {
  return catalog.find((strategy) => strategy.key === key) || null;
}

export function getSeries(slug: string): StrategySeries {
  return SERIES[slug] || { raw: [], normalized: [] };
}

export function getTrades(slug: string): TradeRow[] {
  return TRADES[slug] || [];
}

export function getCandleWindow(slug: string): CandleWindow | null {
  return CANDLES[slug] || null;
}

export function getAccounts(): AccountsDocument {
  return accountsJson as unknown as AccountsDocument;
}

export function getPropFirms(): PropFirm[] {
  return propFirmsJson as unknown as PropFirm[];
}

export function getResearchBooks(): ResearchBook[] {
  return researchBooksJson as unknown as ResearchBook[];
}

export function getDeployments(): DeploymentRecord[] {
  return deploymentsJson as unknown as DeploymentRecord[];
}

export function getProvenance() {
  return provenanceJson;
}

export function getRelatedImplementations(strategy: Strategy) {
  return catalog.filter(
    (candidate) => candidate.slug !== strategy.slug && candidate.name === strategy.name
  );
}

export function resolveStrategyKeys(keys: string[]) {
  const set = new Set(keys);
  return catalog.filter((strategy) => set.has(strategy.key));
}

export function searchCatalog(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return catalog;
  return catalog.filter((strategy) =>
    [strategy.name, strategy.platform, strategy.instrument, strategy.profile?.summary || ""]
      .join(" ")
      .toLowerCase()
      .includes(q)
  );
}