PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS map_posts (
 id TEXT PRIMARY KEY,
 family_id TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 body TEXT NOT NULL DEFAULT '',
 place TEXT NOT NULL DEFAULT '',
 lat REAL,
 lon REAL,
 image TEXT NOT NULL DEFAULT '',
 created_at INTEGER NOT NULL,
 CHECK ((lat IS NULL AND lon IS NULL) OR (lat IS NOT NULL AND lon IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS idx_map_posts_family_created ON map_posts(family_id,created_at DESC);
CREATE TABLE IF NOT EXISTS map_likes (
 post_id TEXT NOT NULL REFERENCES map_posts(id) ON DELETE CASCADE,
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 created_at INTEGER NOT NULL,
 PRIMARY KEY(post_id,user_id)
);
CREATE INDEX IF NOT EXISTS idx_map_likes_post ON map_likes(post_id);
