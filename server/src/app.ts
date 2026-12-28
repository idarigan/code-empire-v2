/**
 * Code Empire - API server
 *
 * Authentication, profile and user management.
 */

import { randomBytes } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import { activeAnnouncement, announcements } from "./announcement.ts";
import { images, posts } from "./blogs.ts";
import { courses } from "./courses.ts";
import { db } from "./db.ts";
import { sendCode } from "./mail.ts";
import { register } from "./register.ts";
import {
  allow,
  checkAdminKey,
  checkPassword,
  createCode,
  hashPassword,
  sha256,
  useCode,
} from "./security.ts";

const { APP_ORIGIN, ADMIN_EMAIL, NODE_ENV, TRUST_PROXY } =
  process.env;

const secure = NODE_ENV === "production";
const COOKIE = secure ? "__Host-session" : "session";
const SESSION_MS = 400 * 24 * 60 * 60_000;

if (!APP_ORIGIN || !ADMIN_EMAIL) {
  throw new Error("APP_ORIGIN and ADMIN_EMAIL are required");
}

// ============================================
// Admin account
// ============================================

const adminEmail = ADMIN_EMAIL.trim().toLowerCase();

await db.prepare("DELETE FROM users WHERE role = 'admin' AND email != ?").run(
  adminEmail,
);
await db.prepare(
  `INSERT INTO users (email, name, role) VALUES (?, 'مدیر', 'admin')
   ON CONFLICT(email) DO UPDATE SET role = 'admin', password = NULL`,
).run(adminEmail);

// ============================================
// Helpers
// ============================================

function send(res: ServerResponse, status: number, data: unknown = {}) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  res.end(JSON.stringify(data));
}

async function readBody(req: IncomingMessage) {
  let raw = "";
  req.setEncoding("utf8");

  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > (/^\/api\/(posts|courses)/.test(req.url ?? "") ? 200_000 : 10_000)) throw new Error("Body too large");
  }

  const data: Record<string, unknown> = JSON.parse(raw || "{}") ?? {};

  return (key: string, max = 200) =>
    typeof data[key] === "string" ? data[key].slice(0, max).trim() : "";
}

const tokenOf = (req: IncomingMessage) =>
  req.headers.cookie
    ?.split("; ")
    .find((part) => part.startsWith(`${COOKIE}=`))
    ?.slice(COOKIE.length + 1) ?? "";

const currentUser = async (req: IncomingMessage) =>
  await db
    .prepare(
      `SELECT u.id, u.email, u.name, u.bio, u.role, u.displayName, u.avatar FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ? AND s.expires > ?`,
    )
    .get(sha256(tokenOf(req)), Date.now());

const setCookie = (res: ServerResponse, value: string, maxAge: number) =>
  res.setHeader(
    "Set-Cookie",
    `${COOKIE}=${value}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}${secure ? "; Secure" : ""}`,
  );

const findUser = async (email: string) =>
  await db.prepare("SELECT id, role, password FROM users WHERE email = ?").get(email);

// ============================================
// Routes
// ============================================

async function handle(req: IncomingMessage, res: ServerResponse) {
  const route = `${req.method} ${req.url}`;

  if (req.method !== "GET" && req.headers.origin !== APP_ORIGIN) {
    return send(res, 403);
  }

  if (route === "GET /api/public") {
    return send(res, 200, {
      posts: await db
        .prepare(
          `SELECT p.*, COALESCE(NULLIF(u.displayName, ''), u.name) AS writer FROM posts p
           LEFT JOIN users u ON u.id = p.authorId`,
        )
        .all(),
      courses: await db.prepare("SELECT * FROM courses ORDER BY id").all(),
      announcement: await activeAnnouncement(),
    });
  }

  if (await images(req, res, await currentUser(req))) return;

  const field = await readBody(req);
  const email = field("email").toLowerCase();

  if (route.startsWith("POST /api/auth/") && route !== "POST /api/auth/logout") {
    const ip =
      TRUST_PROXY === "1"
        ? String(req.headers["x-real-ip"])
        : String(req.socket.remoteAddress);

    if (!await allow(`ip:${ip}`, 30) || !await allow(`email:${email}`, 10)) {
      return send(res, 429);
    }
  }

  // ---------- Public ----------

  if (route === "POST /api/register") {
    const ip =
      TRUST_PROXY === "1"
        ? String(req.headers["x-real-ip"])
        : String(req.socket.remoteAddress);
    return send(res, await register(field, ip));
  }

  if (route === "POST /api/auth/login") {
    const user = await findUser(email);
    const secret = field("secret");
    const valid =
      field("mode") === "admin"
        ? checkAdminKey(secret) && user?.role === "admin"
        : await checkPassword(secret, user?.password as string | undefined);

    if (!valid) return send(res, 401);

    await sendCode(email, await createCode(email, "login"));
    return send(res, 200);
  }

  if (route === "POST /api/auth/verify") {
    const user = await findUser(email);
    if (!user || !await useCode(email, "login", field("code"))) return send(res, 401);

    const token = randomBytes(32).toString("base64url");
    await db.prepare("DELETE FROM sessions WHERE expires < ?").run(Date.now());
    await db.prepare("INSERT INTO sessions VALUES (?, ?, ?)").run(
      sha256(token),
      user.id,
      Date.now() + SESSION_MS,
    );
    setCookie(res, token, SESSION_MS / 1000);
    return send(res, 200);
  }

  if (route === "POST /api/auth/password/request") {
    const user = await findUser(email);
    if (user && user.role !== "admin") {
      await sendCode(email, await createCode(email, "reset"));
    }
    return send(res, 200);
  }

  if (route === "POST /api/auth/password/reset") {
    const user = await findUser(email);
    const password = field("secret");
    if (password.length < 12) return send(res, 400);
    if (!user || user.role === "admin") return send(res, 401);
    if (!await useCode(email, "reset", field("code"))) return send(res, 401);

    await db.prepare("UPDATE users SET password = ? WHERE id = ?").run(
      await hashPassword(password),
      user.id,
    );
    await db.prepare("DELETE FROM sessions WHERE user_id = ?").run(user.id);
    return send(res, 200);
  }

  // ---------- Signed in ----------

  const me = await currentUser(req);
  if (!me) return send(res, 401);

  if (route === "GET /api/me") {
    const token = tokenOf(req);

    await db
      .prepare("UPDATE sessions SET expires = ? WHERE token = ?")
      .run(Date.now() + SESSION_MS, sha256(token));
    setCookie(res, token, SESSION_MS / 1000);
    return send(res, 200, me);
  }

  if (route === "PUT /api/me") {
    const name = field("name", 80);
    const avatar = field("avatar");
    if (name.length < 2) return send(res, 400);
    if (avatar && !/^\/api\/images\/[a-f0-9]{32}\.(png|jpg|webp)$/.test(avatar)) {
      return send(res, 400);
    }

    await db.prepare("UPDATE users SET name = ?, bio = ?, displayName = ?, avatar = ? WHERE id = ?").run(
      name,
      field("bio", 500),
      field("displayName", 80),
      avatar,
      me.id,
    );
    return send(res, 200);
  }

  if (route === "POST /api/auth/logout") {
    await db.prepare("DELETE FROM sessions WHERE token = ?").run(
      sha256(tokenOf(req)),
    );
    setCookie(res, "", 0);
    return send(res, 200);
  }

  const post = await posts(route, me, field);
  if (post) return send(res, ...post);

  const course = await courses(route, me, field);
  if (course) return send(res, ...course);

  if (route.startsWith("POST /api/me/email")) {
    if (me.role === "admin") return send(res, 403);
    if (!await allow(`change:${me.id}`, 10)) return send(res, 429);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return send(res, 400);
    if (await findUser(email)) return send(res, 409);

    if (route === "POST /api/me/email") {
      const user = await findUser(String(me.email));
      const valid = await checkPassword(
        field("secret"),
        user?.password as string | undefined,
      );
      if (!valid) return send(res, 401);

      await sendCode(email, await createCode(email, `email:${me.id}`));
      return send(res, 200);
    }

    if (route !== "POST /api/me/email/verify") return send(res, 404);
    if (!await useCode(email, `email:${me.id}`, field("code"))) {
      return send(res, 401);
    }

    await db.prepare("UPDATE users SET email = ? WHERE id = ?").run(email, me.id);
    await db.prepare("DELETE FROM sessions WHERE user_id = ? AND token != ?").run(
      me.id,
      sha256(tokenOf(req)),
    );
    return send(res, 200);
  }

  const banner = await announcements(route, me, field);
  if (banner) return send(res, ...banner);

  // ---------- Admin only ----------

  if (me.role !== "admin") return send(res, 403);

  if (route === "GET /api/users") {
    return send(
      res,
      200,
      await db.prepare("SELECT id, email, name, role, displayName, avatar FROM users").all(),
    );
  }

  if (route === "POST /api/users") {
    const role = field("role");
    const name = field("name", 80);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || name.length < 2) {
      return send(res, 400);
    }
    if (role !== "author" && role !== "instructor") return send(res, 400);
    if (await findUser(email)) return send(res, 409);

    await db.prepare("INSERT INTO users (email, name, role) VALUES (?, ?, ?)").run(
      email,
      name,
      role,
    );
    return send(res, 201);
  }

  const remove = route.match(/^DELETE \/api\/users\/(\d+)$/);
  if (remove) {
    await db.prepare("DELETE FROM users WHERE id = ? AND role != 'admin'").run(
      Number(remove[1]),
    );
    await db.prepare("DELETE FROM sessions WHERE user_id = ?").run(
      Number(remove[1]),
    );
    await db.prepare("UPDATE posts SET authorId = NULL WHERE authorId = ?").run(
      Number(remove[1]),
    );
    return send(res, 200);
  }

  return send(res, 404);
}

export default async function app(req: IncomingMessage, res: ServerResponse) {
  try {
    await handle(req, res);
  } catch (error) {
    console.error(error);
    if (!res.headersSent) send(res, 400);
  }
}
