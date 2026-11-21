-- Portable, owner-scoped staging auth/credential schema; no account observations yet.
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS owners (id TEXT PRIMARY KEY, github_id INTEGER NOT NULL UNIQUE);
CREATE TABLE IF NOT EXISTS oauth_identities (owner_id TEXT NOT NULL REFERENCES owners(id), provider TEXT NOT NULL CHECK(provider='github'), subject TEXT NOT NULL, login TEXT NOT NULL, PRIMARY KEY(owner_id,provider), UNIQUE(provider,subject));
CREATE TABLE IF NOT EXISTS oauth_states (state_hash TEXT PRIMARY KEY, cookie_hash TEXT NOT NULL, verifier_envelope TEXT NOT NULL, expires_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS oauth_state_expiry ON oauth_states(expires_at);
CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, owner_id TEXT NOT NULL REFERENCES owners(id), expires_at INTEGER NOT NULL, csrf_hash TEXT, created_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS session_owner_expiry ON sessions(owner_id,expires_at);
CREATE INDEX IF NOT EXISTS session_expiry ON sessions(expires_at);
CREATE TABLE IF NOT EXISTS profiles (owner_id TEXT NOT NULL REFERENCES owners(id), id TEXT NOT NULL, label TEXT NOT NULL CHECK(length(label) BETWEEN 1 AND 80), status TEXT NOT NULL CHECK(status IN ('pending','verified','failed','disconnected')), created_at INTEGER NOT NULL, probe_after INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(owner_id,id));
CREATE TRIGGER IF NOT EXISTS profile_capacity BEFORE INSERT ON profiles
WHEN NEW.status<>'disconnected' AND (SELECT count(*) FROM profiles WHERE owner_id=NEW.owner_id AND status<>'disconnected')>=8
BEGIN SELECT RAISE(ABORT,'initial-profile-limit'); END;
CREATE TRIGGER IF NOT EXISTS profile_owner_capacity BEFORE UPDATE OF owner_id ON profiles
WHEN NEW.owner_id<>OLD.owner_id AND NEW.status<>'disconnected' AND (SELECT count(*) FROM profiles WHERE owner_id=NEW.owner_id AND status<>'disconnected')>=8
BEGIN SELECT RAISE(ABORT,'initial-profile-limit'); END;
CREATE TRIGGER IF NOT EXISTS profile_status_capacity BEFORE UPDATE OF status ON profiles
WHEN NEW.status<>'disconnected' AND OLD.status='disconnected' AND (SELECT count(*) FROM profiles WHERE owner_id=NEW.owner_id AND status<>'disconnected')>=8
BEGIN SELECT RAISE(ABORT,'initial-profile-limit'); END;
CREATE TABLE IF NOT EXISTS credentials (owner_id TEXT NOT NULL, profile_id TEXT NOT NULL, envelope TEXT NOT NULL, updated_at INTEGER NOT NULL, PRIMARY KEY(owner_id,profile_id), FOREIGN KEY(owner_id,profile_id) REFERENCES profiles(owner_id,id) ON DELETE CASCADE);
CREATE TABLE IF NOT EXISTS audit_events (id TEXT PRIMARY KEY, owner_id TEXT NOT NULL REFERENCES owners(id), action TEXT NOT NULL, target TEXT, at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS audit_owner_time ON audit_events(owner_id,at);
CREATE TABLE IF NOT EXISTS rate_limits (key TEXT PRIMARY KEY, hits INTEGER NOT NULL, until INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS rate_limit_expiry ON rate_limits(until);
-- Hard staging admission bounds; expired auth state is disposable, observations are not.
CREATE TRIGGER IF NOT EXISTS oauth_state_capacity BEFORE INSERT ON oauth_states
WHEN (SELECT count(*) FROM oauth_states)>=64
BEGIN SELECT RAISE(ABORT,'transient-state-capacity'); END;
CREATE TRIGGER IF NOT EXISTS session_capacity BEFORE INSERT ON sessions
WHEN (SELECT count(*) FROM sessions)>=32
BEGIN SELECT RAISE(ABORT,'transient-state-capacity'); END;
CREATE TRIGGER IF NOT EXISTS rate_limit_capacity BEFORE INSERT ON rate_limits
WHEN NOT EXISTS (SELECT 1 FROM rate_limits WHERE key=NEW.key) AND (SELECT count(*) FROM rate_limits)>=64
BEGIN SELECT RAISE(ABORT,'transient-state-capacity'); END;
