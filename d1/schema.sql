-- ==============================================================================
-- Cloudflare D1 Database Schema for VoraToon (SQLite)
-- ==============================================================================

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    avatar TEXT DEFAULT '/image.png',
    banner TEXT DEFAULT '',
    bio TEXT DEFAULT '',
    role TEXT DEFAULT 'member', -- 'member', 'vip', 'admin'
    created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);

-- 2. User Bookmarks Table (Cloud sync)
CREATE TABLE IF NOT EXISTS user_bookmarks (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    series_slug TEXT NOT NULL,
    series_title TEXT,
    series_cover TEXT,
    format TEXT,
    rating REAL,
    created_at INTEGER NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE(user_id, series_slug)
);

CREATE INDEX IF NOT EXISTS idx_user_bookmarks_user_id ON user_bookmarks(user_id);

-- 3. User Reading History Table (Cloud sync)
CREATE TABLE IF NOT EXISTS user_history (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    series_slug TEXT NOT NULL,
    series_title TEXT,
    series_cover TEXT,
    chapter_index REAL NOT NULL,
    total_chapters INTEGER DEFAULT 0,
    updated_at INTEGER NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE(user_id, series_slug)
);

CREATE INDEX IF NOT EXISTS idx_user_history_user_id ON user_history(user_id);

-- 4. Comments Table
CREATE TABLE IF NOT EXISTS comments (
    id TEXT PRIMARY KEY,
    series_slug TEXT NOT NULL,
    chapter_index REAL,
    user_id TEXT,
    user_name TEXT NOT NULL,
    user_avatar TEXT DEFAULT '/image.png',
    content TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    parent_id TEXT DEFAULT NULL
);

CREATE INDEX IF NOT EXISTS idx_comments_lookup ON comments(series_slug, chapter_index, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_comments_user_id ON comments(user_id, created_at DESC);

-- 5. Notifications Table (Global Broadcasts & User-Specific Alerts)
CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    user_id TEXT, -- NULL jika broadcast untuk SEMUA user, atau 'usr_xxx' jika personal
    type TEXT NOT NULL, -- 'broadcast', 'chapter_update', 'comment_reply', 'system'
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    image_url TEXT,
    link_url TEXT NOT NULL,
    created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, created_at DESC);

-- 6. User Notification Reads Table (Tracking read/unread status for each user)
CREATE TABLE IF NOT EXISTS user_notification_reads (
    user_id TEXT NOT NULL,
    notification_id TEXT NOT NULL,
    read_at INTEGER NOT NULL,
    PRIMARY KEY (user_id, notification_id)
);

