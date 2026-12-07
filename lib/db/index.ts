import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";

export const dataDir =
  process.env.PINSITE_DATA_DIR?.trim() || path.join(process.cwd(), "data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, "pinsite.db");

declare global {
  var __pinsiteSqlite: Database.Database | undefined;
}

const sqlite = globalThis.__pinsiteSqlite ?? new Database(dbPath);

if (process.env.NODE_ENV !== "production") {
  globalThis.__pinsiteSqlite = sqlite;
}

sqlite.pragma("busy_timeout = 5000");
sqlite.pragma("journal_mode = WAL");
sqlite.pragma("foreign_keys = ON");

sqlite.exec(`
  CREATE TABLE IF NOT EXISTS places (
    place_id TEXT PRIMARY KEY,
    raw_details TEXT NOT NULL,
    fetched_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS sites (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    place_id TEXT NOT NULL REFERENCES places(place_id),
    category TEXT NOT NULL,
    config TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'draft',
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    published_at INTEGER
  );
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    google_sub TEXT UNIQUE,
    email TEXT NOT NULL,
    name TEXT,
    picture TEXT,
    password_hash TEXT,
    phone TEXT,
    company TEXT,
    role TEXT,
    location TEXT,
    website_url TEXT,
    bio TEXT,
    billing_name TEXT,
    billing_email TEXT,
    billing_address TEXT,
    notification_prefs TEXT,
    plan TEXT NOT NULL DEFAULT 'free',
    billing_cycle TEXT NOT NULL DEFAULT 'monthly',
    created_at INTEGER NOT NULL,
    last_login_at INTEGER NOT NULL,
    updated_at INTEGER
  );
  CREATE TABLE IF NOT EXISTS usage_events (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    kind TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS jobs (
    id TEXT PRIMARY KEY,
    place_id TEXT NOT NULL,
    site_id TEXT,
    status TEXT NOT NULL DEFAULT 'pending',
    step TEXT NOT NULL DEFAULT 'found',
    error TEXT,
    created_at INTEGER NOT NULL
  );
`);

function ensureColumn(table: string, column: string, ddl: string) {
  const cols = sqlite.prepare(`PRAGMA table_info(${table})`).all() as Array<{
    name: string;
  }>;
  if (!cols.some((c) => c.name === column)) {
    try {
      sqlite.exec(`ALTER TABLE ${table} ADD COLUMN ${ddl}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (!msg.includes("duplicate column name")) throw err;
    }
  }
}

// Allow email-only accounts by relaxing legacy NOT NULL on users.google_sub if present.
try {
  const userCols = sqlite.prepare("PRAGMA table_info(users)").all() as Array<{
    name: string;
    notnull: number;
  }>;
  const googleSubCol = userCols.find((c) => c.name === "google_sub");
  if (googleSubCol?.notnull === 1) {
    sqlite.exec("BEGIN IMMEDIATE");
    try {
      const recheck = sqlite.prepare("PRAGMA table_info(users)").all() as Array<{
        name: string;
        notnull: number;
      }>;
      if (recheck.find((c) => c.name === "google_sub")?.notnull === 1) {
        sqlite.exec(`
          CREATE TABLE users_new (
            id TEXT PRIMARY KEY,
            google_sub TEXT UNIQUE,
            email TEXT NOT NULL,
            name TEXT,
            picture TEXT,
            created_at INTEGER NOT NULL,
            last_login_at INTEGER NOT NULL
          );
          INSERT INTO users_new (id, google_sub, email, name, picture, created_at, last_login_at)
            SELECT id, google_sub, email, name, picture, created_at, last_login_at FROM users;
          DROP TABLE users;
          ALTER TABLE users_new RENAME TO users;
        `);
      }
      sqlite.exec("COMMIT");
    } catch (txErr) {
      sqlite.exec("ROLLBACK");
      throw txErr;
    }
  }
} catch (err) {
  const msg = err instanceof Error ? err.message : String(err);
  if (!msg.includes("already exists")) throw err;
}

ensureColumn("users", "password_hash", "password_hash TEXT");
ensureColumn("users", "phone", "phone TEXT");
ensureColumn("users", "company", "company TEXT");
ensureColumn("users", "role", "role TEXT");
ensureColumn("users", "location", "location TEXT");
ensureColumn("users", "website_url", "website_url TEXT");
ensureColumn("users", "bio", "bio TEXT");
ensureColumn("users", "billing_name", "billing_name TEXT");
ensureColumn("users", "billing_email", "billing_email TEXT");
ensureColumn("users", "billing_address", "billing_address TEXT");
ensureColumn("users", "notification_prefs", "notification_prefs TEXT");
ensureColumn("users", "plan", "plan TEXT NOT NULL DEFAULT 'free'");
ensureColumn("users", "billing_cycle", "billing_cycle TEXT NOT NULL DEFAULT 'monthly'");
ensureColumn("users", "updated_at", "updated_at INTEGER");

ensureColumn("jobs", "site_id", "site_id TEXT");
ensureColumn("jobs", "user_id", "user_id TEXT");
ensureColumn("jobs", "template", "template TEXT");
ensureColumn("sites", "user_id", "user_id TEXT");
sqlite.exec(
  "CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)"
);
sqlite.exec(
  "CREATE INDEX IF NOT EXISTS idx_sites_user ON sites(user_id, updated_at)"
);
sqlite.exec(
  "CREATE INDEX IF NOT EXISTS idx_usage_user_kind ON usage_events(user_id, kind, created_at)"
);

export const db = drizzle(sqlite, { schema });
export { sqlite };
