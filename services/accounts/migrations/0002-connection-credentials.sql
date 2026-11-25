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
