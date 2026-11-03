# EdgeOS Technical Architecture & Data Specification (Phases 2-7)

**Document Version:** 1.0.0  
**Target Output Path:** `C:\Users\Administrator\Documents\Websites\edgeos\docs\DATA_ARCHITECTURE.md`  
**Classification:** Proprietary & Confidential — Private Trading OS  

---

## 1. Platform / Account / Strategy Filtering Logic

EdgeOS multi-dimensional filtering engine operates across global state contexts to power the Live Monitor, Command Centre, Strategy Library, and Account Manager without view pollution or silent data mixing.

### 1.1 Filter State Matrix & Selectors
- **Platform Selector:** Global scope toggle (`All` | `NT8` | `MT5`). Filters underlying execution brokers and proprietary format parsers.
- **Account Filter:** Multi-select dropdown with category grouping (`All Accounts` | `Prop Evaluations` | `Funded` | `Live` | `Paper`).
- **Strategy Filter:** Hierarchical selector grouping by Canonical Strategy → Implementation → Version.
- **Combination Logic:** Strict logical **AND** across distinct dimensions (Platform AND Account AND Strategy) and **OR** within multi-select criteria (e.g., Account A OR Account B).
- **Empty States:** 
  - *No matching records:* Explicit banner: `"No deployment activity matches the selected filter criteria."`
  - *Unallocated trades present:* Warning pill: `"[N] unallocated trades require review"`, with one-click drill-down to reconciliation queue.
  - *Stale data:* Visual warning badge when filtered deployments lack updates within the expected heartbeat window.

---

## 2. Entity Data Model & Schemas (SQL / JSON)

### 2.1 Canonical Strategy
Represents the abstract trading edge concept independent of execution platform.
```sql
CREATE TABLE canonical_strategies (
    strategy_id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(128) NOT NULL,
    description TEXT,
    asset_class VARCHAR(32) NOT NULL, -- e.g., 'Futures', 'Forex', 'CFD'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

### 2.2 Strategy Implementation (MT5 vs NT8)
Captures platform-specific execution mechanisms and compilation targets.
```sql
CREATE TABLE strategy_implementations (
    implementation_id VARCHAR(64) PRIMARY KEY,
    strategy_id VARCHAR(64) REFERENCES canonical_strategies(strategy_id),
    platform VARCHAR(32) NOT NULL, -- 'NT8' or 'MT5'
    source_file_path VARCHAR(255) NOT NULL,
    is_proprietary BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

### 2.3 Strategy Version
Versioning for parameter sets, indicator calibrations, and logic revisions.
```sql
CREATE TABLE strategy_versions (
    version_id VARCHAR(64) PRIMARY KEY,
    implementation_id VARCHAR(64) REFERENCES strategy_implementations(implementation_id),
    version_tag VARCHAR(32) NOT NULL, -- e.g., 'v1.3', 'baseline'
    parameters JSONB NOT NULL, -- Exact parameter key-values (.set / RobotQuant config)
    risk_profile JSONB NOT NULL, -- Stop loss, take profit, max contracts
    is_active BOOLEAN DEFAULT TRUE,
    effective_from TIMESTAMP WITH TIME ZONE NOT NULL
);
```

### 2.4 Account
Tracks trading accounts across prop evaluations, funded, live, demo, and paper.
```sql
CREATE TABLE accounts (
    account_id VARCHAR(64) PRIMARY KEY,
    account_name VARCHAR(128) NOT NULL,
    firm_name VARCHAR(64), -- e.g., 'Tradeify', 'FTMO', 'Personal'
    account_type VARCHAR(32) NOT NULL, -- 'Prop Evaluation', 'Prop Funded', 'Live', 'Demo', 'Paper'
    initial_balance NUMERIC(12, 2) NOT NULL,
    currency VARCHAR(8) DEFAULT 'USD',
    status VARCHAR(32) DEFAULT 'Active'
);
```

### 2.5 Deployment (Strategy ↔ Account Relationship)
Maps a specific strategy version running on a specific account with sizing constraints.
```sql
CREATE TABLE deployments (
    deployment_id VARCHAR(64) PRIMARY KEY,
    version_id VARCHAR(64) REFERENCES strategy_versions(version_id),
    account_id VARCHAR(64) REFERENCES accounts(account_id),
    status VARCHAR(32) NOT NULL, -- 'Active', 'Paused', 'Stopped', 'Paper'
    allocated_contracts INT NOT NULL DEFAULT 1,
    last_sync_at TIMESTAMP WITH TIME ZONE
);
```

### 2.6 Data Source / Dataset
Provenance tracking for imported files, API syncs, and backtest runs.
```sql
CREATE TABLE data_sources (
    source_id VARCHAR(64) PRIMARY KEY,
    source_type VARCHAR(32) NOT NULL, -- 'NT8_EXPORT', 'MT5_EXPORT', 'MYFXBOOK', 'BACKTEST'
    file_checksum VARCHAR(64), -- SHA-256 hash of original raw file
    original_filename VARCHAR(255),
    imported_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    raw_payload_uri VARCHAR(255)
);
```

### 2.7 Normalized Trade & Execution Record
Unified trade ledger with deterministic attribution and cost normalization.
```sql
CREATE TABLE normalized_trades (
    trade_id VARCHAR(64) PRIMARY KEY,
    deployment_id VARCHAR(64) REFERENCES deployments(deployment_id),
    source_id VARCHAR(64) REFERENCES data_sources(source_id),
    account_id VARCHAR(64) REFERENCES accounts(account_id),
    symbol VARCHAR(32) NOT NULL,
    entry_time TIMESTAMP WITH TIME ZONE NOT NULL,
    exit_time TIMESTAMP WITH TIME ZONE NOT NULL,
    direction VARCHAR(8) NOT NULL, -- 'LONG' or 'SHORT'
    quantity INT NOT NULL,
    entry_price NUMERIC(12, 4) NOT NULL,
    exit_price NUMERIC(12, 4) NOT NULL,
    pnl_currency NUMERIC(12, 2) NOT NULL,
    commission NUMERIC(8, 2) DEFAULT 0.00,
    swap NUMERIC(8, 2) DEFAULT 0.00,
    slippage NUMERIC(8, 4) DEFAULT 0.00,
    attribution_method VARCHAR(32) NOT NULL, -- 'MAGIC_NUMBER', 'NT8_STRATEGY_NAME', 'MANUAL'
    attribution_confidence NUMERIC(3, 2) NOT NULL, -- 1.00 = exact match, <1.00 = review needed
    is_unallocated BOOLEAN DEFAULT FALSE
);
```

---

## 3. Deduplication & Provenance Rules

To prevent double counting across Myfxbook read-only web scraping/APIs and direct platform file exports (NT8/MT5 CSV/HTML):
1. **Deterministic Unique Fingerprint:** Every trade record generates a composite hash:  
   `SHA256(account_id + symbol + entry_time + exit_time + direction + entry_price + quantity)`
2. **Ingestion Priority Hierarchy:**
   - Priority 1: Direct Platform Exports (NT8 / MT5 native execution logs) — highest fidelity, contains exact execution metadata.
   - Priority 2: Myfxbook API / Statement Scraping — secondary monitoring feed.
3. **Conflict Resolution:** If a trade fingerprint exists from both Myfxbook and a direct platform export, the platform export record takes precedence. The Myfxbook duplicate is flagged as `DUPLICATE_SUPPRESSED` and stored in the audit trail without contributing to P&L or trade counts.
4. **Immutable Raw Storage:** Original uploaded files are hashed and stored in read-only object storage / local archive directory before parsing. No raw file is ever overwritten.

---

## 4. Myfxbook Integration Architecture

- **Role:** Read-only secondary monitoring and health verification feed.
- **Credential Security:** 
  - API credentials and session cookies are encrypted at rest using AES-256-GCM.
  - Secrets reside exclusively in environment variables on the backend server (`.env`), never exposed to the React frontend.
- **Polling & Rate Limiting:** Backend worker polls Myfxbook session endpoints at scheduled intervals (e.g., every 60 minutes) with exponential backoff to respect upstream rate limits.
- **Isolation:** Myfxbook data is tagged with `source_type = 'MYFXBOOK'` and reconciled against direct platform exports; discrepancies trigger automated alerts in the Command Centre.

---

## 5. Strategy Library Detail Page Design & Analytics Specs

### 5.1 Analytics & Comparison Architecture
- **In-Sample vs Out-of-Sample Split:** Clear visual demarcation and performance metric segregation between optimization periods and unseen holdout periods.
- **Metrics Calculated:** Net P&L, Win Rate, Profit Factor, Expectancy ($ per trade), Max Drawdown (percentage and absolute currency), Sharpe Ratio, Sortino Ratio, Recovery Factor, Average Trade Duration, Long/Short performance divergence.
- **Tradeify-Style Trade Card Structure:**
  - Compact visual summary card per trade showing: Ticket ID, Execution Timestamp, Instrument, Direction, Size (integer contracts), Entry/Exit Prices, Net P&L (color-coded teal/red), Commission/Fees, and Attribution Confidence badge.

---

## 6. Research Tools Specs

### 6.1 Monte Carlo Block Bootstrap
- **Methodology:** Stationary block bootstrap to preserve volatility clustering, serial correlation, and multi-trade losing streaks inherent in algorithmic futures/forex strategies.
- **Sample Size:** Configurable up to 10,000 independent simulation paths.
- **Outputs:** Cone of probable equity curves (10th, 50th, 90th percentile bands), ruin probability distribution, and maximum drawdown confidence intervals.

### 6.2 Risk of Ruin & Profit Simulator
- Calculates mathematical probability of account breaching prop-firm drawdown limits based on historical trade distribution, win rate, payout structure, and fixed/variable position sizing.

### 6.3 Regime Analysis
- Segments strategy performance across market regimes (High Volatility vs Low Volatility, Trend vs Mean Reversion, RTH vs Overnight session) using ATR and volume moving averages.

---

## 7. Market Data & Strategy Source Code Isolation

- **Proprietary Source Security:** Strategy source files (`.cs` for NT8, `.mq5` for MT5) are stored in secure server-side directories with restricted permissions. Frontend clients receive compiled metadata and performance metrics only—never source code.
- **Bar & Tick Data Requirements:** 1-minute OHLCV historical bars for backtest replication and parity testing against MT5/NT8 strategy outputs.
- **Parity Testing:** Automated regression test suite comparing Python RoboQuant backtest executions against recorded NT8/MT5 export results to verify fill logic, slippage modeling, and cost accounting.

---

## 8. Accounts Detail Page Specs

- **Real-Time Buffer Tracking:**
  - Remaining Daily Loss Allowance = `Daily Loss Limit - Current Day Realized/Unrealized P&L`
  - Remaining Max Drawdown Allowance = `High Water Mark - Max Allowable Drawdown Floor - Current Equity`
- **Payout Eligibility Engine:** Monitors prop-firm specific rules (minimum trading days, profit buffer above initial balance, consistency rule compliance) and renders a clear status badge (`Eligible`, `Locked`, `Review Required`).

---

## 9. Implementation Roadmap (Phases 1 to 6 Breakdown)

| Phase | Focus | Key Deliverables & Milestones |
|-------|-------|------------------------------|
| **Phase 1** | Foundation & Library | App shell, navigation, design system, Command Centre dashboard, Strategy Library, strategy detail views, historical import UI. |
| **Phase 2** | Live Monitor & Ingestion | Canonical identifiers, account/platform mapping, import parser pipeline, deduplication engine, daily equity snapshotter, alert engine. |
| **Phase 3** | Research & Portfolio Lab | Validation lifecycle pipeline, Monte Carlo bootstrap, portfolio risk builder, correlation matrix, normalized R-multiple analytics. |
| **Phase 4** | Prop Simulator & Accounts | Rule engine templates (Tradeify, FTMO), drawdown buffer trackers, payout eligibility calculator, account manager dashboards. |
| **Phase 5** | Security & Private Deploy | Authentication layer, role-based private access, secure secrets management, automated cron collection, failure recovery testing. |
| **Phase 6** | Production Hardening | End-to-end Playwright UI tests, live validation against real NT8/MT5 exports, performance tuning, final operational sign-off. |

---
*End of Technical Architecture Specification — EdgeOS Phases 2-7*
