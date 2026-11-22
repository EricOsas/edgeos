-- Gate 7 sync storage. PROPOSED MIGRATION - NOT APPLIED TO LIVE D1.
-- Applying this to the staging database is a schema change and is gated on approval.
--
-- Conventions kept deliberately narrow:
--   * sync tables stamp time with unixepoch() (seconds) and never bind a timestamp, so a
--     row costs no bound parameter and the 100-parameter limit buys maximum rows.
--     sessions/audit_events keep their existing millisecond convention; each table is
--     internally consistent and nothing compares across the two.
--   * no broker account numbers: provider_account_id is Myfxbook's internal id, and the
--     masked account label is never stored.
--   * no credentials, names of servers beyond the reported label, or raw provider rows.
--
-- Rollback: DROP TABLE sync_runs, sync_state, open_order_book, open_positions,
-- account_daily, account_history, account_snapshots;
-- Every object below is new, so rollback cannot affect an existing table.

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
  PRIMARY KEY (owner_id, profile_id, provider_account_id, provider_trade_id)
);
CREATE INDEX IF NOT EXISTS history_account_close ON account_history(owner_id, profile_id, provider_account_id, close_time);

CREATE TABLE IF NOT EXISTS account_daily (
  owner_id TEXT NOT NULL,
  profile_id TEXT NOT NULL,
  provider_account_id TEXT NOT NULL,
  trade_date TEXT NOT NULL,
  value REAL,
  observed_at INTEGER NOT NULL DEFAULT (unixepoch()),
  PRIMARY KEY (owner_id, profile_id, provider_account_id, trade_date)
);

-- Snapshots of current exposure. run_id makes a closed position disappear: rows this
-- run did not re-observe are deleted, in the same batch that writes the new ones.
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
  PRIMARY KEY (owner_id, profile_id, provider_account_id, position_id)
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
  PRIMARY KEY (owner_id, profile_id, provider_account_id, order_id)
);

-- The watermark lives here and commits inside the same batch as the data it certifies.
CREATE TABLE IF NOT EXISTS sync_state (
  owner_id TEXT NOT NULL,
  profile_id TEXT NOT NULL,
  provider_account_id TEXT NOT NULL,
  watermark_date TEXT,
  last_success_at INTEGER,
  last_run_id TEXT,
  last_outcome TEXT,
  deep_swept_at INTEGER NOT NULL DEFAULT 0,
  deferred TEXT,
  observed_at INTEGER NOT NULL DEFAULT (unixepoch()),
  PRIMARY KEY (owner_id, profile_id, provider_account_id)
);

-- One row per sync run, updated per account so a run is never missing from the record.
CREATE TABLE IF NOT EXISTS sync_runs (
  id TEXT NOT NULL,
  owner_id TEXT NOT NULL,
  profile_id TEXT NOT NULL,
  provider_account_id TEXT,
  started_at INTEGER NOT NULL,
  finished_at INTEGER,
  outcome TEXT NOT NULL,
  statements INTEGER NOT NULL DEFAULT 0,
  deferred TEXT,
  provider_calls INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (id, provider_account_id)
);
CREATE INDEX IF NOT EXISTS sync_runs_started ON sync_runs(started_at);
