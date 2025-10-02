import { createClient } from '@libsql/client';
import path from 'path';
import fs from 'fs';

const DB_PATH = process.env.DATABASE_PATH || './data/swipeedit.db';

// Ensure data directory exists
const dbDir = path.dirname(DB_PATH);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

export const db = createClient({
  url: `file:${DB_PATH}`
});

export const initDatabase = async () => {
  // Users table
  await db.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      avatar TEXT,
      subscription TEXT DEFAULT 'free',
      storage_used INTEGER DEFAULT 0,
      storage_total INTEGER DEFAULT 5368709120,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    )
  `);

  // Social accounts table
  await db.execute(`
    CREATE TABLE IF NOT EXISTS social_accounts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      platform TEXT NOT NULL,
      account_name TEXT NOT NULL,
      username TEXT NOT NULL,
      account_type TEXT NOT NULL,
      access_token TEXT NOT NULL,
      refresh_token TEXT,
      token_expires_at INTEGER,
      account_id TEXT,
      followers INTEGER,
      profile_picture TEXT,
      last_sync INTEGER,
      is_active INTEGER DEFAULT 1,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // Create unique index for social accounts
  await db.execute(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_social_accounts_unique
    ON social_accounts(user_id, platform, account_id)
  `);

  // Projects table
  await db.execute(`
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      thumbnail TEXT,
      type TEXT NOT NULL,
      category TEXT,
      tags TEXT,
      is_favorite INTEGER DEFAULT 0,
      canvas_data TEXT,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // Posts table
  await db.execute(`
    CREATE TABLE IF NOT EXISTS posts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      project_id TEXT,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      media TEXT,
      platforms TEXT NOT NULL,
      scheduled_date INTEGER,
      published_date INTEGER,
      status TEXT NOT NULL DEFAULT 'draft',
      priority TEXT DEFAULT 'medium',
      hashtags TEXT,
      mentions TEXT,
      retry_count INTEGER DEFAULT 0,
      last_error TEXT,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL
    )
  `);

  // Post platforms junction table
  await db.execute(`
    CREATE TABLE IF NOT EXISTS post_platforms (
      id TEXT PRIMARY KEY,
      post_id TEXT NOT NULL,
      platform TEXT NOT NULL,
      account_id TEXT,
      platform_post_id TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      error_message TEXT,
      published_at INTEGER,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
    )
  `);

  // Calendar events table
  await db.execute(`
    CREATE TABLE IF NOT EXISTS calendar_events (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      date INTEGER NOT NULL,
      type TEXT NOT NULL,
      color TEXT,
      description TEXT,
      all_day INTEGER DEFAULT 0,
      start_time TEXT,
      end_time TEXT,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // Analytics cache table
  await db.execute(`
    CREATE TABLE IF NOT EXISTS analytics_cache (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      platform TEXT NOT NULL,
      account_id TEXT NOT NULL,
      metric_type TEXT NOT NULL,
      metric_value TEXT NOT NULL,
      period_start INTEGER NOT NULL,
      period_end INTEGER NOT NULL,
      cached_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // Create unique index for analytics cache
  await db.execute(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_analytics_cache_unique
    ON analytics_cache(user_id, platform, account_id, metric_type, period_start, period_end)
  `);

  // User settings table
  await db.execute(`
    CREATE TABLE IF NOT EXISTS user_settings (
      user_id TEXT PRIMARY KEY,
      sidebar_open INTEGER DEFAULT 1,
      theme TEXT DEFAULT 'light',
      notifications_enabled INTEGER DEFAULT 1,
      auto_save INTEGER DEFAULT 1,
      default_privacy TEXT DEFAULT 'public',
      timezone TEXT DEFAULT 'UTC',
      language TEXT DEFAULT 'sv',
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // Create indexes for better query performance
  await db.execute(`CREATE INDEX IF NOT EXISTS idx_social_accounts_user_id ON social_accounts(user_id)`);
  await db.execute(`CREATE INDEX IF NOT EXISTS idx_social_accounts_platform ON social_accounts(platform)`);
  await db.execute(`CREATE INDEX IF NOT EXISTS idx_projects_user_id ON projects(user_id)`);
  await db.execute(`CREATE INDEX IF NOT EXISTS idx_posts_user_id ON posts(user_id)`);
  await db.execute(`CREATE INDEX IF NOT EXISTS idx_posts_status ON posts(status)`);
  await db.execute(`CREATE INDEX IF NOT EXISTS idx_posts_scheduled_date ON posts(scheduled_date)`);
  await db.execute(`CREATE INDEX IF NOT EXISTS idx_post_platforms_post_id ON post_platforms(post_id)`);
  await db.execute(`CREATE INDEX IF NOT EXISTS idx_calendar_events_user_id ON calendar_events(user_id)`);
  await db.execute(`CREATE INDEX IF NOT EXISTS idx_calendar_events_date ON calendar_events(date)`);
  await db.execute(`CREATE INDEX IF NOT EXISTS idx_analytics_cache_user_id ON analytics_cache(user_id)`);

  console.log('✅ Database schema initialized');
};

export default db;