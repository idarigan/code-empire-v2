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

export function createCode(email: string, purpose: "login" | "reset") {
  const code = String(randomInt(1_000_000)).padStart(6, "0");

  db.prepare(
    "INSERT OR REPLACE INTO codes (email, purpose, hash, expires) VALUES (?, ?, ?, ?)",
  ).run(email, purpose, hashCode(code), Date.now() + 10 * 60_000);

  return code;
}

export function useCode(email: string, purpose: "login" | "reset", code: string) {
  const row = db
    .prepare(
      `UPDATE codes SET attempts = attempts + 1
       WHERE email = ? AND purpose = ? AND expires > ? AND attempts < 5
       RETURNING hash`,
    )
    .get(email, purpose, Date.now());

  if (!row || !same(String(row.hash), hashCode(code))) return false;

  db.prepare("DELETE FROM codes WHERE email = ? AND purpose = ?").run(
    email,
    purpose,
  );
  return true;
}

// ============================================
// Rate limit
// ============================================

const hits = new Map<string, { count: number; reset: number }>();

export function allow(key: string, max: number) {
  const now = Date.now();
  const entry = hits.get(key);

  if (!entry || entry.reset < now) {
    hits.set(key, { count: 1, reset: now + 15 * 60_000 });
    return true;
  }

  return ++entry.count <= max;
}

setInterval(() => {
  for (const [key, entry] of hits) {
    if (entry.reset < Date.now()) hits.delete(key);
  }
}, 60_000).unref();
