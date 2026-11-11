-- MaguSpace 0003: shared family board and tasks
CREATE TABLE IF NOT EXISTS family_posts (
 id TEXT PRIMARY KEY,
 family_id TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
 user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
 title TEXT NOT NULL,
 body TEXT NOT NULL,
 created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_family_posts_family ON family_posts(family_id, created_at DESC);
CREATE TABLE IF NOT EXISTS family_tasks (
 id TEXT PRIMARY KEY,
 family_id TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
 creator_id TEXT REFERENCES users(id) ON DELETE SET NULL,
 title TEXT NOT NULL,
 done INTEGER NOT NULL DEFAULT 0 CHECK(done IN (0,1)),
 created_at INTEGER NOT NULL,
 updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_family_tasks_family ON family_tasks(family_id, done, created_at DESC);
