-- Gate 7 sync storage. REVISED PROPOSAL - NOT APPLIED TO LIVE D1.
-- Applying this to the staging database is a schema change and is gated on approval.
--
-- Conventions kept deliberately narrow:
--   * every new table stamps time with unixepoch() (seconds), and no table binds a
--     timestamp as a parameter, so a row costs no bound parameter and the 100-parameter
--     limit buys the maximum number of rows. sessions/audit_events keep their existing
--     millisecond convention; each table is internally consistent and nothing compares
--     across the two.
--   * sync_runs.started_at and finished_at are both seconds. One unit, no mixing.
--   * no broker account numbers: provider_account_id is Myfxbook's internal id, and the
--     masked account label is never stored.
--   * profile-owned rows carry a composite foreign key to profiles(owner_id, id) with
--     ON DELETE CASCADE, so no observation can outlive the profile that owns it.
--
-- Rollback is DESTRUCTIVE, not a harmless schema reversal. These eight tables are the
-- only record of everything the sync has collected: monitoring scope, per-account
-- cursors, watermarks, snapshots, history, daily series, open exposure and run history.
-- Dropping them after a sync has run destroys that data with no provider-side copy, and
-- the provider cannot rebuild it by replay because get-history returns only the latest
-- 50 transactions. Take a dump and record why before running any of these statements.
--
-- Rollback (new objects only, so no pre-existing table is affected):
--   DROP INDEX IF EXISTS sync_runs_owner_started;
--   DROP TABLE IF EXISTS sync_runs;
--   DROP TABLE IF EXISTS sync_state;
--   DROP TABLE IF EXISTS monitored_accounts;
--   DROP TABLE IF EXISTS open_order_book;
--   DROP TABLE IF EXISTS open_positions;
--   DROP TABLE IF EXISTS account_daily;
--   DROP TABLE IF EXISTS account_history;
--   DROP TABLE IF EXISTS account_snapshots;

CREATE TABLE IF NOT EXISTS account_snapshots (
  owner_id TEXT NOT NULL,
  profile_id TEXT NOT NULL,
  provider_account_id TEXT NOT NULL,
  name TEXT,
  currency TEXT,
  demo INTEGER NOT NULL DEFAULT 0,
  balance REAL,
  equity REAL,
  gain REAL,
  drawdown REAL,
  deposits REAL,
  profit_factor REAL,
  server TEXT,
  first_trade_date TEXT,
  last_update_date TEXT,
  stale_days INTEGER,
  revision INTEGER NOT NULL DEFAULT 1,
  observed_at INTEGER NOT NULL DEFAULT (unixepoch()),
  PRIMARY KEY (owner_id, profile_id, provider_account_id),
  FOREIGN KEY (owner_id, profile_id) REFERENCES profiles(owner_id, id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS account_history (
  owner_id TEXT NOT NULL,
  profile_id TEXT NOT NULL,
  provider_account_id TEXT NOT NULL,
  provider_trade_id TEXT NOT NULL,
  symbol TEXT,
  side TEXT,
  volume REAL,
  open_time TEXT,
  close_time TEXT,
  profit REAL,
  observed_at INTEGER NOT NULL DEFAULT (unixepoch()),
  PRIMARY KEY (owner_id, profile_id, provider_account_id, provider_trade_id),
  FOREIGN KEY (owner_id, profile_id) REFERENCES profiles(owner_id, id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS history_account_close ON account_history(owner_id, profile_id, provider_account_id, close_time);

CREATE TABLE IF NOT EXISTS account_daily (
  owner_id TEXT NOT NULL,
  profile_id TEXT NOT NULL,
  provider_account_id TEXT NOT NULL,
  trade_date TEXT NOT NULL,
  value REAL,
  observed_at INTEGER NOT NULL DEFAULT (unixepoch()),
  PRIMARY KEY (owner_id, profile_id, provider_account_id, trade_date),
  FOREIGN KEY (owner_id, profile_id) REFERENCES profiles(owner_id, id) ON DELETE CASCADE
);

-- Snapshots of current exposure. run_id makes a closed position disappear: rows this run
-- did not re-observe are deleted, in the same batch that writes the new ones, and only
-- when the collection was actually fetched and mapped.
CREATE TABLE IF NOT EXISTS open_positions (
  owner_id TEXT NOT NULL,
  profile_id TEXT NOT NULL,
  provider_account_id TEXT NOT NULL,
  position_id TEXT NOT NULL,
  symbol TEXT,
  side TEXT,
  volume REAL,
  price REAL,
  stop_loss REAL,
  take_profit REAL,
  run_id TEXT NOT NULL,
  observed_at INTEGER NOT NULL DEFAULT (unixepoch()),
  PRIMARY KEY (owner_id, profile_id, provider_account_id, position_id),
  FOREIGN KEY (owner_id, profile_id) REFERENCES profiles(owner_id, id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS open_order_book (
  owner_id TEXT NOT NULL,
  profile_id TEXT NOT NULL,
  provider_account_id TEXT NOT NULL,
  order_id TEXT NOT NULL,
  symbol TEXT,
  side TEXT,
  volume REAL,
  price REAL,
  stop_loss REAL,
  take_profit REAL,
  run_id TEXT NOT NULL,
  observed_at INTEGER NOT NULL DEFAULT (unixepoch()),
  PRIMARY KEY (owner_id, profile_id, provider_account_id, order_id),
  FOREIGN KEY (owner_id, profile_id) REFERENCES profiles(owner_id, id) ON DELETE CASCADE
);

-- The monitoring set. Polling is limited to these accounts; every other discovered
-- account stays visible through its cached summary and receives no deep read.
CREATE TABLE IF NOT EXISTS monitored_accounts (
  owner_id TEXT NOT NULL,
  profile_id TEXT NOT NULL,
  provider_account_id TEXT NOT NULL,
  selected_at INTEGER NOT NULL DEFAULT (unixepoch()),
  PRIMARY KEY (owner_id, profile_id, provider_account_id),
  FOREIGN KEY (owner_id, profile_id) REFERENCES profiles(owner_id, id) ON DELETE CASCADE
);

-- The watermark lives here and commits inside the same batch as the data it certifies.
-- observed_at is when the row was seen; last_success_at only moves on a complete sync.
-- daily_cursor is where the next backfill window starts, or null once the lookback has
-- been walked end to end. It is what lets a deep sweep fit inside one invocation budget.
CREATE TABLE IF NOT EXISTS sync_state (
  owner_id TEXT NOT NULL,
  profile_id TEXT NOT NULL,
  provider_account_id TEXT NOT NULL,
  watermark_date TEXT,
  daily_cursor TEXT,
  last_success_at INTEGER,
  last_run_id TEXT,
  last_outcome TEXT,
  deep_swept_at INTEGER NOT NULL DEFAULT 0,
  deferred TEXT,
  observed_at INTEGER NOT NULL DEFAULT (unixepoch()),
  PRIMARY KEY (owner_id, profile_id, provider_account_id),
  FOREIGN KEY (owner_id, profile_id) REFERENCES profiles(owner_id, id) ON DELETE CASCADE
);

-- One row per run and account, so a run is never missing from the record even when only
-- some of its accounts committed. provider_account_id is required, not optional.
CREATE TABLE IF NOT EXISTS sync_runs (
  id TEXT NOT NULL,
  owner_id TEXT NOT NULL,
  profile_id TEXT NOT NULL,
  provider_account_id TEXT NOT NULL,
  started_at INTEGER NOT NULL,
  finished_at INTEGER,
  outcome TEXT NOT NULL CHECK (outcome IN ('ok','deferred','partial','failed','cached')),
  statements INTEGER NOT NULL DEFAULT 0,
  deferred TEXT,
  provider_calls INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (id, provider_account_id),
  FOREIGN KEY (owner_id, profile_id) REFERENCES profiles(owner_id, id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS sync_runs_owner_started ON sync_runs(owner_id, started_at DESC);
