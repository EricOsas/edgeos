-- Link each provider connection to the Myfxbook login that discovered it.
-- Nullable: rows discovered before this migration stay readable and are
-- backfilled by the next per-credential sync.
ALTER TABLE connections ADD COLUMN credential_id TEXT;
CREATE INDEX IF NOT EXISTS connections_credential ON connections(credential_id);
