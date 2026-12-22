/** Definitions shown next to every headline figure. Written for a trader, not a lawyer. */
export type MetricDef = {
  label: string;
  definition: string;
  caveat?: string;
};

export const METRICS: Record<string, MetricDef> = {
  totalNetPnl: {
    label: "Net P&L",
    definition: "Sum of the deal cash flows in the source export, exactly as recorded.",
    caveat: "Backtest or export result. Not a live trading result.",
  },
  dailyProfitFactor: {
    label: "Daily profit factor",
    definition: "Gross positive daily P&L divided by the absolute value of gross negative daily P&L, computed on daily totals.",
  },
  dailySharpe252: {
    label: "Sharpe (daily, ×252)",
    definition: "Mean daily P&L divided by the standard deviation of daily P&L, annualised with 252 sessions.",
    caveat: "Uses the export's own daily series. No risk-free rate is applied.",
  },
  maxDrawdown: {
    label: "Max drawdown",
    definition: "Deepest peak-to-trough decline in the recorded equity curve, in USD.",
  },
  netProfitToMaxDrawdown: {
    label: "Net P&L ÷ max drawdown",
    definition: "Total net P&L divided by the maximum drawdown. Higher means more return per unit of historical drawdown.",
  },
  positiveDaysShare: {
    label: "Positive days",
    definition: "Share of active days that closed positive.",
  },
  positiveActiveMonthShare: {
    label: "Positive months",
    definition: "Share of active months that closed positive.",
  },
  closedTrades: {
    label: "Closed trades",
    definition: "Rows with both an entry and an exit timestamp in the export.",
  },
  eventTrades: {
    label: "Deal events",
    definition: "Individual deals parsed from the export. Entry and exit deals are counted separately.",
  },
  activeDays: {
    label: "Active days",
    definition: "Calendar days on which the export records at least one event.",
  },
  dailyPnlStd: {
    label: "Daily σ",
    definition: "Standard deviation of daily P&L in USD. A measure of day-to-day variability, not of risk limits.",
  },
  bestDay: {
    label: "Best day",
    definition: "Largest single-day gain in the export.",
  },
  worstDay: {
    label: "Worst day",
    definition: "Largest single-day loss in the export.",
  },
  equity: {
    label: "Equity",
    definition: "Balance plus floating profit or loss, as reported by the account provider at the last successful sync.",
    caveat: "Snapshot value. It is only as current as the last sync.",
  },
  balance: {
    label: "Balance",
    definition: "Account balance reported by the provider, excluding open positions.",
  },
  historyCoverage: {
    label: "History coverage",
    definition: "How much history the provider returned for this account. Short coverage means account-level statistics would be incomplete.",
  },
  possibleGap: {
    label: "Possible gap",
    definition: "Set by the sync job when the returned history may not be continuous.",
  },
};

export function metric(key: keyof typeof METRICS | string): MetricDef | null {
  return (METRICS as Record<string, MetricDef>)[key] ?? null;
}
