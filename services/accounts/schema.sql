-- Accounts storage for the EdgeOS site Worker (edgeos-ai) on D1 Free.
-- Schema only: this file never carries account data, credentials or statements.
-- All timestamps are ISO-8601 UTC strings ending in Z.
-- Unavailable provider fields stay NULL, and field_coverage records what the source
-- method could not supply, so a missing value is never mistaken for a zero.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS accounts (
  id            TEXT PRIMARY KEY,
  label         TEXT NOT NULL,
  provider      TEXT NOT NULL DEFAULT 'myfxbook' CHECK (provider IN ('myfxbook')),
  broker        TEXT,
  account_number TEXT,
  base_currency TEXT,
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS accounts_identity
  ON accounts(provider, broker, account_number)
  WHERE account_number IS NOT NULL;

CREATE TABLE IF NOT EXISTS connections (
  id                 TEXT PRIMARY KEY,
  account_id         TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  source_method      TEXT NOT NULL CHECK (source_method IN ('ea-publisher','mt5-native','unknown')),
  provider_ref       TEXT,
  credential_id      TEXT,
  provider_timezone  TEXT,
  status             TEXT NOT NULL DEFAULT 'pending'
                     CHECK (status IN ('pending','active','stale','failed','deferred','retired')),
  stale_after_minutes INTEGER,
  last_attempt_at    TEXT,
  last_success_at    TEXT,
  created_at         TEXT NOT NULL,
  updated_at         TEXT NOT NULL,
  UNIQUE (account_id, source_method)
);

CREATE TABLE IF NOT EXISTS account_observations (
  id              TEXT PRIMARY KEY,
  connection_id   TEXT NOT NULL REFERENCES connections(id) ON DELETE CASCADE,
  observed_at     TEXT NOT NULL,
  source_method   TEXT NOT NULL CHECK (source_method IN ('ea-publisher','mt5-native','unknown')),
  balance         REAL,
  equity          REAL,
  floating_pl     REAL,
  gain_pct        REAL,
  drawdown_pct    REAL,
  currency        TEXT,
  positions_count INTEGER,
  field_coverage  TEXT NOT NULL DEFAULT '{}',
  UNIQUE (connection_id, observed_at)
);

CREATE TABLE IF NOT EXISTS open_positions (
  id            TEXT PRIMARY KEY,
  connection_id TEXT NOT NULL REFERENCES connections(id) ON DELETE CASCADE,
  observed_at   TEXT NOT NULL,
  ticket        TEXT NOT NULL,
  symbol        TEXT NOT NULL,
  side          TEXT CHECK (side IN ('buy','sell')),
  volume        REAL,
  open_price    REAL,
  current_price REAL,
  stop_loss     REAL,
  take_profit   REAL,
  unrealized_pl REAL,
  opened_at     TEXT,
  UNIQUE (connection_id, observed_at, ticket)
);

CREATE TABLE IF NOT EXISTS pending_orders (
  id            TEXT PRIMARY KEY,
  connection_id TEXT NOT NULL REFERENCES connections(id) ON DELETE CASCADE,
  observed_at   TEXT NOT NULL,
  ticket        TEXT NOT NULL,
  symbol        TEXT NOT NULL,
  side          TEXT CHECK (side IN ('buy','sell')),
  order_type    TEXT,
  volume        REAL,
  price         REAL,
  stop_loss     REAL,
  take_profit   REAL,
  placed_at     TEXT,
  UNIQUE (connection_id, observed_at, ticket)
);

CREATE TABLE IF NOT EXISTS history_trades (
  id            TEXT PRIMARY KEY,
  connection_id TEXT NOT NULL REFERENCES connections(id) ON DELETE CASCADE,
  ticket        TEXT NOT NULL,
  symbol        TEXT,
  side          TEXT CHECK (side IN ('buy','sell')),
  volume        REAL,
  open_at       TEXT,
  close_at      TEXT,
  open_price    REAL,
  close_price   REAL,
  profit        REAL,
  comment       TEXT,
  magic         TEXT,
  UNIQUE (connection_id, ticket)
);

CREATE TABLE IF NOT EXISTS sync_runs (
  id             TEXT PRIMARY KEY,
  connection_id  TEXT NOT NULL REFERENCES connections(id) ON DELETE CASCADE,
  started_at     TEXT NOT NULL,
  finished_at    TEXT,
  outcome        TEXT NOT NULL CHECK (outcome IN ('ok','partial','failed','deferred','skipped')),
  error_code     TEXT,
  request_budget INTEGER,
  requests_used  INTEGER,
  rows_written   INTEGER,
  watermark      TEXT
);

CREATE INDEX IF NOT EXISTS sync_runs_connection ON sync_runs(connection_id, started_at DESC);

CREATE TABLE IF NOT EXISTS audit_log (
  id     TEXT PRIMARY KEY,
  at     TEXT NOT NULL,
  actor  TEXT NOT NULL,
  action TEXT NOT NULL,
  detail TEXT NOT NULL DEFAULT '{}'
);

-- Per-connection Myfxbook site credentials for the Accounts feature.
-- Only the sealed ciphertext lives here: no plaintext email or password is stored,
-- and every route returns the masked email instead.

CREATE TABLE IF NOT EXISTS myfxbook_credentials (
  id                    TEXT PRIMARY KEY,
  owner_id              TEXT NOT NULL,
  label                 TEXT NOT NULL,
  email_masked          TEXT NOT NULL,
  credential_ciphertext TEXT NOT NULL,
  credential_version    TEXT NOT NULL DEFAULT 'v1',
  status                TEXT NOT NULL DEFAULT 'unverified'
                        CHECK (status IN ('unverified','active','failed','deferred','retired')),
  last_attempt_at       TEXT,
  last_error_code       TEXT,
  created_at            TEXT NOT NULL,
  updated_at            TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS myfxbook_credentials_owner
  ON myfxbook_credentials(owner_id, created_at);

-- Owner-provided opening balances. Historical equity needs a declared starting point;
-- the first observed balance is NOT a historical start and is never substituted for one.

CREATE TABLE IF NOT EXISTS connection_opening_balances (
  connection_id TEXT PRIMARY KEY REFERENCES connections(id) ON DELETE CASCADE,
  amount        REAL NOT NULL,
  currency      TEXT,
  effective_at  TEXT NOT NULL,
  source        TEXT NOT NULL DEFAULT 'owner-provided'
                CHECK (source IN ('owner-provided','broker-statement')),
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL
);
