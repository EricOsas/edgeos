export interface StrategyProfile {
  summary: string;
  thesis: string;
  rules: string[];
  parameters: Array<{ name: string; value: string }>;
  parameterBasis: string;
  variant: string;
  sourceNote: string;
  parameterNote: string;
}

export interface StrategyQuality {
  parser?: string;
  source_file?: string;
  profit_semantics?: string;
  timezone?: string;
  sheet?: string;
  source_rows?: number;
  parsed_events?: number;
  settings?: Record<string, unknown>;
  balance_reconciliation?: {
    initial_deposit: number;
    final_balance: number;
    balance_change: number;
    sum_deal_cashflows: number;
    difference: number;
    matches_within_5c: boolean;
  } | null;
  cumulative_net_profit_check?: {
    export_cumulative_last: number;
    sum_profit_column: number;
    difference: number;
    matches_within_5c: boolean;
  };
}

export interface Strategy {
  slug: string;
  key: string;
  name: string;
  platform: "MT5" | "NT8";
  instrument: string;
  assetClass: "futures" | "cfd";
  sourceFile: string;
  status: string;
  trades: number;
  closedTrades: number;
  activeDays: number;
  firstDate: string;
  lastDate: string;
  calendarSpanDays: number;
  netPnl: number;
  averageEventPnl: number;
  profitFactor: number;
  sharpe: number;
  maxDrawdown: number;
  returnToDrawdown: number;
  positiveMonthShare: number;
  positiveDaysShare: number;
  bestDay: number;
  worstDay: number;
  commission: number;
  quality: StrategyQuality;
  profile: StrategyProfile | null;
  tradeRowsAvailable: boolean;
  candleAvailable: boolean;
  compounding: boolean;
  normalizedAvailable: boolean;
}

export interface StrategySeries {
  /** Cumulative exported cash PnL by day. */
  raw: Array<[string, number]>;
  /** Realized daily R multiples from normalized trade ledgers. */
  normalized: Array<[string, number]>;
}

export interface TradeRow {
  entry_timestamp: string;
  exit_timestamp: string;
  instrument: string;
  side: string;
  quantity: number;
  net_pnl: number;
}

export interface CandleTrade {
  entry: string;
  exit: string;
  side: string;
  quantity: number;
  netPnl: number;
}

export interface CandleWindow {
  symbol: string;
  instrument: string;
  timeframe: string;
  clock: string;
  attribution: string;
  decimals: number;
  windowStart: string;
  windowEnd: string;
  /** [epochMinute, open, high, low, close, volume] */
  bars: Array<[number, number, number, number, number, number]>;
  trades: CandleTrade[];
}

export interface AccountSnapshot {
  id: string;
  maskedBrokerId: string;
  currency: string;
  balance: number;
  equity: number;
  profit: number;
  demo: boolean;
  attribution: string;
  sourceMethod: string;
  providerLastUpdateText: string;
  lastSuccessfulSyncUtc: string;
  historyCoverage: string;
  possibleGap: boolean;
  brokerTimezoneStatus: string;
  openTrades: number;
  openOrders: number;
  recentHistory: Array<Record<string, unknown>>;
  dailyObservations: Array<Record<string, unknown>>;
}

export interface AccountsDocument {
  schema: string;
  generatedAtUtc: string;
  state: string;
  sourceMethod: string;
  message: string | null;
  accounts: AccountSnapshot[];
}

export interface PropFirm {
  slug: string;
  name: string;
  accountSize: number;
  platform: "MT5" | "NT8";
  status: "deployed" | "forward-evidence" | "simulation" | "research";
  statusLabel: string;
  rules: Record<string, unknown>;
  recommendedBook: string[];
  recommendedNote: string;
  sourceUrl: string;
}

export interface ResearchBook {
  platform: "MT5" | "NT8";
  role: string;
  strategies: string[];
  note?: string;
}

export interface DeploymentRecord {
  id: string;
  name: string;
  firm: string;
  status: "running" | "evidence" | "planned";
  statusLabel: string;
  verifiedAt: string | null;
  accountLabel: string;
  note: string;
  sleeves: Array<{
    strategy: string;
    implementation: string;
    symbol: string;
    timeframe: string;
    size: string;
    magic: number;
  }>;
  evidenceUrl: string;
}

export interface BookSleeve {
  key: string;
  allocation: number;
}

export interface BookDefinition {
  id: string;
  name: string;
  description: string | null;
  platform: string;
  riskBudget: number;
  sleeves: BookSleeve[];
  createdAt: Date;
  updatedAt: Date;
}