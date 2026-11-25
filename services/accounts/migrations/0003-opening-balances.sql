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
