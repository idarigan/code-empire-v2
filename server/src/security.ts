/**
 * Code Empire - Security
 *
 * Hashing, email codes and rate limiting.
 */

import {
  createHash,
  createHmac,
  randomBytes,
  randomInt,
  scrypt,
  timingSafeEqual,
} from "node:crypto";
import { db } from "./db.ts";

const { ADMIN_KEY = "", CODE_SECRET = "" } = process.env;

if (ADMIN_KEY.length < 32 || CODE_SECRET.length < 32) {
  throw new Error("ADMIN_KEY and CODE_SECRET need at least 32 characters");
}

// ============================================
// Hashing
// ============================================

export const sha256 = (value: string) =>
  createHash("sha256").update(value).digest("hex");

const same = (a: string, b: string) =>
  timingSafeEqual(Buffer.from(sha256(a)), Buffer.from(sha256(b)));

const derive = (password: string, salt: string) =>
  new Promise<string>((resolve, reject) =>
    scrypt(
      password,
      salt,
      64,
      { N: 2 ** 15, r: 8, p: 1, maxmem: 2 ** 26 },
      (error, key) => (error ? reject(error) : resolve(key.toString("hex"))),
    ),
  );

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${await derive(password, salt)}`;
}

export async function checkPassword(password: string, stored?: string | null) {
  const [salt, hash] = (stored ?? "none:none").split(":");
  const actual = await derive(password, salt);
  return Boolean(stored) && same(actual, hash);
}

export const checkAdminKey = (key: string) => same(key, ADMIN_KEY);

// ============================================
// Email codes
// ============================================

const hashCode = (code: string) =>
  createHmac("sha256", CODE_SECRET).update(code).digest("hex");

export async function createCode(email: string, purpose: string) {
  const code = String(randomInt(1_000_000)).padStart(6, "0");

  await db.prepare(
    "INSERT OR REPLACE INTO codes (email, purpose, hash, expires) VALUES (?, ?, ?, ?)",
  ).run(email, purpose, hashCode(code), Date.now() + 10 * 60_000);

  return code;
}

export async function useCode(email: string, purpose: string, code: string) {
  const row = await db
    .prepare(
      `UPDATE codes SET attempts = attempts + 1
       WHERE email = ? AND purpose = ? AND expires > ? AND attempts < 5
       RETURNING hash`,
    )
    .get(email, purpose, Date.now());

  if (!row || !same(String(row.hash), hashCode(code))) return false;

  await db.prepare("DELETE FROM codes WHERE email = ? AND purpose = ?").run(
    email,
    purpose,
  );
  return true;
}

// ============================================
// Rate limit
// ============================================

export async function allow(key: string, max: number) {
  const now = Date.now();

  const row = await db
    .prepare(
      `INSERT INTO limits VALUES (?, 1, ?) ON CONFLICT(key) DO UPDATE SET
       count = CASE WHEN reset < ? THEN 1 ELSE count + 1 END,
       reset = CASE WHEN reset < ? THEN excluded.reset ELSE reset END
       RETURNING count`,
    )
    .get(key, now + 15 * 60_000, now, now);

  return Number(row.count) <= max;
}
