# EdgeOS Technical Architecture & Data Specification (Phases 2-7)
> Historical proposal, superseded by [ARCHITECTURE.md](ARCHITECTURE.md) and the 2026-11-06 master directive. Filtering, accounts, SQL, encryption and reconciliation described below are proposed capabilities, not evidence of implementation. Preserve this document for design history.


**Document Version:** 2.0.0  
**Target Output Path:** `C:\Users\Administrator\Documents\Websites\edgeos\docs\DATA_ARCHITECTURE.md`  
**Classification:** Proprietary & Confidential — Private Trading OS  

---

## 1. Research vs Accounts Scope Separation & Strict Filtering Logic

EdgeOS enforces a strict architectural boundary between **Research Scope** (backtesting, strategy optimization, parameter discovery, Monte Carlo simulations, and out-of-sample holdout testing) and **Accounts Scope** (live broker execution, prop firm evaluation metrics, real-time daily loss limits, max drawdown buffers, and payout eligibility tracking).

### 1.1 Scope Boundaries & State Isolation
- **Research Scope (`/research`):** Operates on canonical strategies, versioned parameter sets, historical tick/bar data repositories (`data/private/runs/`), and synthetic test runs. Mutations in research scope never affect live account balances or active deployments.
- **Accounts Scope (`/accounts`, `/monitor`):** Operates on authenticated broker connections, Myfxbook synchronization feeds, raw execution statements (`data/private/accounts/`), and real-time risk buffers.

### 1.2 Multi-Dimensional Filtering Engine
EdgeOS powers the Live Monitor, Command Centre, Strategy Library, and Account Manager with a unified query filtering engine.
- **Platform Selector:** Global Scope Toggle (`All` | `NT8` | `MT5`). Filters underlying execution brokers and proprietary format parsers.
- **Account Filter:** Multi-select category grouping (`All Accounts` | `Prop Evaluations` | `Funded` | `Live` | `Paper`).
- **Strategy Filter:** Hierarchical selector grouping by Canonical Strategy → Implementation → Version.

### 1.3 Strict Logical Combination Rules (AND / OR)
- **Cross-Dimension Combination:** Strict logical **AND** (`Platform` AND `Account` AND `Strategy`).
- **Intra-Dimension Multi-Select:** Strict logical **OR** within criteria of the same dimension (e.g., `Account A` OR `Account B`).
- **Empty States & Exception Handling:**
  - *No matching records:* Explicit banner: `"No deployment activity matches the selected filter criteria."`
  - *Unallocated trades present:* Warning pill: `"[N] unallocated trades require review"`, with one-click drill-down to reconciliation queue.
  - *Stale data:* Visual warning badge when filtered deployments lack updates within the expected heartbeat window.

### 1.4 Filter Logic Truth Table

| Platform Filter | Account Filter | Strategy Filter | Resulting Data Scope | UI Banner / State |
|-----------------|----------------|-----------------|----------------------|-------------------|
| `All` | `All Accounts` | `All Strategies` | Complete system ledger across all accounts and strategies | Normal Dashboard View |
| `NT8` | `Prop Evaluations` | `Strategy Alpha v1.2` | NT8 trades executed under Prop Evaluation accounts running Strategy Alpha v1.2 | Filtered Active Monitor |
| `MT5` | `Funded` (or `Live`) | `All Strategies` | All MT5 trades across funded/live accounts (OR logic across multiple selected accounts) | Filtered Account View |
| `NT8` | `Paper` | `Strategy Beta v1.0` | Paper trading simulations for Strategy Beta on NT8 | Paper Trading View |
| `All` | `None Selected` | `Any` | Zero data records returned | `"No deployment activity matches the selected filter criteria."` |
| `Any` | `Any` | `Any` (Unallocated) | Orphaned / unallocated trades requiring reconciliation | `"[N] unallocated trades require review"` warning pill |

---

## 2. GitHub Private Repository Persistence Structure (`data/private/...`)

EdgeOS maintains sensitive data, raw proprietary strategy source files, and encrypted account snapshots inside a secure, git-ignored private directory structure (`data/private/`).

### 2.1 Directory Hierarchy
```text
C:\Users\Administrator\Documents\Websites\edgeos\
└── data\
    └── private\
        ├── accounts\
        │   ├── {account_id}\
        │   │   ├── snapshots\          # Daily JSON equity & drawdown snapshots
        │   │   ├── myfxbook_sync\      # Raw API payloads & statement backups
        │   │   ├── statements\         # Uploaded CSV/HTML broker statement archives
        │   │   └── audit\              # Reconciliation & deduplication logs
        │   └── _index.enc              # AES-256 encrypted account registry
        ├── strategies\
        │   ├── proprietary\            # Secure .cs (NT8) and .mq5 (MT5) source files
        │   └── compiled\               # Compiled assemblies / metadata descriptors
        └── runs\
            ├── backtests\              # Historical simulation run outputs & artifacts
            └── parity\                 # Parity validation test results (Python vs NT8/MT5)
```

### 2.2 Persistence & Security Standards
- **Encryption at Rest:** All account credentials, API tokens (Myfxbook, broker bridges), and private configuration files are encrypted using AES-256-GCM.
- **Immutable Raw Storage:** Original uploaded files and API responses are assigned a SHA-256 checksum upon arrival and stored in read-only object storage / local archive paths (`data/private/accounts/{account_id}/statements/`). Overwriting raw source files is strictly prohibited.
- **Schema Validation:** All JSON snapshots and configuration payloads are validated against strict JSON schemas prior to persistence.

---

## 3. Execution Reconciliation & Duplicate Prevention

To eliminate double counting across multiple data feeds (such as read-only Myfxbook API syncs and direct broker platform file exports from NT8/MT5), EdgeOS implements a deterministic deduplication and reconciliation engine.

### 3.1 Precedence Hierarchy
1. **Priority 1 (Highest): Direct Platform Exports & Bridge Logs (`NT8 / MT5`)** — Contains exact execution metadata, slippage, precise timestamps, and broker order IDs.
2. **Priority 2: Myfxbook API / Statement Scraping** — Serves as a secondary monitoring and reconciliation cross-check.

### 3.2 Composite Fallback Matching Algorithm
When trade records arrive from multiple sources without identical broker ticket IDs, EdgeOS generates a deterministic cryptographic fingerprint:
$$\text{Fingerprint} = \text{SHA-256}(\text{account\_id} \mathbin{\parallel} \text{symbol} \mathbin{\parallel} \text{entry\_time} \mathbin{\parallel} \text{exit\_time} \mathbin{\parallel} \text{direction} \mathbin{\parallel} \text{entry\_price} \mathbin{\parallel} \text{quantity})$$

- **Duplicate Suppression:** If a trade fingerprint already exists from a Priority 1 source (Direct Platform Export), any matching record from Priority 2 (Myfxbook) is marked as `DUPLICATE_SUPPRESSED` in `normalized_trades` and archived in the audit ledger without contributing to P&L or trade counts.
- **Partial Fills & Split Executions:**
  - Child fills belonging to the same parent order are aggregated using VWAP (Volume Weighted Average Price) for entry and exit prices.
  - Unmatched partial fills are routed to the **Reconciliation Queue** with flag `is_unallocated = TRUE` and `attribution_confidence < 1.00`.

---

## 4. Python Strategy Engine Architecture

The Python strategy engine powers research, backtesting, parameter optimization, and cross-platform parity validation while preserving proprietary intellectual property.

### 4.1 Proprietary Source Preservation
- Source code files (`.cs` for NinjaTrader 8, `.mq5` for MetaTrader 5) reside exclusively in `data/private/strategies/proprietary/` with restricted OS file permissions.
- The web frontend and external consumers receive only compiled metadata, performance summaries, and normalized JSON metrics.

### 4.2 Versioned Adapters
- **Interface Abstraction:** Python strategy wrappers inherit from a standard `BaseStrategyAdapter` interface, standardizing data input, indicator calculation, and order generation across platforms.
- **Parameter Mapping:** Strategy versions store explicit JSON parameter dictionaries (`strategy_versions.parameters`) mapped directly to `.set` files or RoboQuant configurations.

### 4.3 Bar & Tick Data Ingestion
- **Ingestion Pipeline:** Supports 1-minute OHLCV historical CSV/Parquet files and tick-by-tick feeds.
- **Replay & Simulation:** Tick data feeds simulate realistic order book depth, latency, and slippage for high-frequency parity tests.

### 4.4 Deterministic Run IDs
Every backtest or research execution generates a reproducible run ID derived via cryptographic hashing of its exact configuration space:
$$\text{Run ID} = \text{SHA-256}(\text{strategy\_id} \mathbin{\parallel} \text{version\_id} \mathbin{\parallel} \text{parameters\_hash} \mathbin{\parallel} \text{start\_date} \mathbin{\parallel} \text{end\_date} \mathbin{\parallel} \text{data\_source\_checksum})$$

### 4.5 Parity Validation
- Automated regression test suites compare Python RoboQuant simulation outputs against recorded NT8/MT5 live export results.
- **Tolerance Thresholds:** Maximum acceptable divergence of 0.05% on net P&L and exact match on trade count and direction.

---

## 5. Entity Data Model & Schemas (SQL / JSON)

### 5.1 Canonical Strategy
```sql
CREATE TABLE canonical_strategies (
    strategy_id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(128) NOT NULL,
    description TEXT,
    asset_class VARCHAR(32) NOT NULL, -- e.g., 'Futures', 'Forex', 'CFD'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

### 5.2 Strategy Implementation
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

### 5.3 Strategy Version
```sql
CREATE TABLE strategy_versions (
    version_id VARCHAR(64) PRIMARY KEY,
    implementation_id VARCHAR(64) REFERENCES strategy_implementations(implementation_id),
    version_tag VARCHAR(32) NOT NULL, -- e.g., 'v1.3', 'baseline'
    parameters JSONB NOT NULL,
    risk_profile JSONB NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    effective_from TIMESTAMP WITH TIME ZONE NOT NULL
);
```

### 5.4 Account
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

### 5.5 Deployment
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

### 5.6 Data Source / Dataset
```sql
CREATE TABLE data_sources (
    source_id VARCHAR(64) PRIMARY KEY,
    source_type VARCHAR(32) NOT NULL, -- 'NT8_EXPORT', 'MT5_EXPORT', 'MYFXBOOK', 'BACKTEST'
    file_checksum VARCHAR(64),
    original_filename VARCHAR(255),
    imported_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    raw_payload_uri VARCHAR(255)
);
```

### 5.7 Normalized Trade & Execution Record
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
    attribution_confidence NUMERIC(3, 2) NOT NULL,
    is_unallocated BOOLEAN DEFAULT FALSE
);
```

---

## 6. Research Tools & Analytics Specs

### 6.1 Monte Carlo Block Bootstrap
- **Methodology:** Stationary block bootstrap preserving volatility clustering, serial correlation, and multi-trade losing streaks.
- **Sample Size:** Configurable up to 10,000 independent simulation paths.
- **Outputs:** Cone of probable equity curves (10th, 50th, 90th percentiles), ruin probability distribution, and max drawdown confidence intervals.

### 6.2 Risk of Ruin & Prop Simulator
- Calculates mathematical probability of breaching prop-firm drawdown thresholds based on historical trade distribution, win rate, payout structure, and position sizing.

### 6.3 Regime Analysis
- Segments strategy performance across market regimes (High vs Low Volatility, Trend vs Mean Reversion, RTH vs Overnight session) using ATR and volume moving averages.

---

## 7. Accounts Detail Page & Real-Time Buffer Specs

- **Real-Time Buffer Tracking:**
  - *Remaining Daily Loss Allowance:* $\text{Daily Loss Limit} - \text{Current Day Realized/Unrealized P\&L}$
  - *Remaining Max Drawdown Allowance:* $\text{High Water Mark} - \text{Max Allowable Drawdown Floor} - \text{Current Equity}$
- **Payout Eligibility Engine:** Monitors prop-firm specific rules (minimum trading days, profit buffer above initial balance, consistency rule compliance) and renders a clear status badge (`Eligible`, `Locked`, `Review Required`).

---

## 8. Phased Implementation Roadmap

| Phase | Focus | Key Deliverables & Milestones |
|-------|-------|------------------------------|
| **Phase 1** | Foundation & Library | App shell, navigation, design system, Command Centre dashboard, Strategy Library, strategy detail views, historical import UI. |
| **Phase 2** | Live Monitor & Ingestion | Canonical identifiers, account/platform mapping, import parser pipeline, deduplication engine, daily equity snapshotter, alert engine. |
| **Phase 3** | Research & Portfolio Lab | Validation lifecycle pipeline, Monte Carlo bootstrap, portfolio risk builder, correlation matrix, normalized R-multiple analytics. |
| **Phase 4** | Prop Simulator & Accounts | Rule engine templates (Tradeify, FTMO), drawdown buffer trackers, payout eligibility calculator, account manager dashboards. |
| **Phase 5** | Security & Private Deploy | Authentication layer, role-based private access, secure secrets management (`data/private/`), automated cron collection, failure recovery testing. |
| **Phase 6** | Strategy Engine & Parity | Python RoboQuant engine, proprietary source isolation (`.cs` / `.mq5`), deterministic run IDs, bar/tick ingestion, parity validation test suite. |
| **Phase 7** | Production Hardening | End-to-end Playwright UI tests, live validation against real NT8/MT5 exports, performance tuning, final operational sign-off. |

---
*End of Technical Architecture Specification — EdgeOS Phases 2-7*
