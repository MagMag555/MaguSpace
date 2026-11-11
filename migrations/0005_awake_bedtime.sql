-- MaguSpace 0005: awake status preferences and automatic bedtime
ALTER TABLE awake_logs ADD COLUMN is_automatic INTEGER NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS awake_settings (
 id TEXT PRIMARY KEY,
 family_id TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
 user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
 bedtime TEXT,
 time_zone TEXT NOT NULL DEFAULT 'Europe/Berlin',
 updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_awake_settings_family ON awake_settings(family_id);
