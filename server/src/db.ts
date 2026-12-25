/**
 * Code Empire - Database
 *
 * SQLite schema for users, sessions and email codes.
 */

import { mkdirSync } from "node:fs";
import { createClient } from "@libsql/client";
import type { InValue } from "@libsql/client";

const { TURSO_DATABASE_URL, TURSO_AUTH_TOKEN } = process.env;

if (!TURSO_DATABASE_URL) mkdirSync("data", { recursive: true });

const client = createClient({
  url: TURSO_DATABASE_URL || "file:data/local.db",
  authToken: TURSO_AUTH_TOKEN,
});

export const db = {
  exec: (sql: string) => client.executeMultiple(sql),
  prepare: (sql: string) => {
    const query = (args: InValue[]) => client.execute({ sql, args });

    return {
      get: async (...args: InValue[]) => (await query(args)).rows[0],
      all: async (...args: InValue[]) => (await query(args)).rows,
      run: async (...args: InValue[]) => void (await query(args)),
    };
  },
};

await db.exec(`

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    bio TEXT NOT NULL DEFAULT '',
    role TEXT NOT NULL CHECK (role IN ('author', 'instructor', 'admin')),
    password TEXT
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS codes (
    email TEXT NOT NULL,
    purpose TEXT NOT NULL,
    hash TEXT NOT NULL,
    expires INTEGER NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (email, purpose)
  );

  CREATE TABLE IF NOT EXISTS images (name TEXT PRIMARY KEY, data BLOB NOT NULL);

  CREATE TABLE IF NOT EXISTS limits (
    key TEXT PRIMARY KEY,
    count INTEGER NOT NULL,
    reset INTEGER NOT NULL
  );
`);

for (const column of ["displayName", "avatar"]) {
  await db
    .exec(`ALTER TABLE users ADD COLUMN ${column} TEXT NOT NULL DEFAULT ''`)
    .catch((error) => {
      if (!String(error).includes("duplicate column")) throw error;
    });
}
