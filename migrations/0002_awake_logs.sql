CREATE TABLE IF NOT EXISTS awake_logs (
 id TEXT PRIMARY KEY,
 family_id TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 log_date TEXT NOT NULL,
 wake_status TEXT NOT NULL CHECK(wake_status IN ('awake','sleepy')),
 sleep_quality INTEGER NOT NULL CHECK(sleep_quality BETWEEN 1 AND 5),
 mood INTEGER NOT NULL CHECK(mood BETWEEN 1 AND 5),
 note TEXT NOT NULL DEFAULT '',
 created_at INTEGER NOT NULL,
 updated_at INTEGER NOT NULL,
 UNIQUE(user_id,log_date)
);
CREATE INDEX IF NOT EXISTS idx_awake_user_date ON awake_logs(user_id,log_date DESC);