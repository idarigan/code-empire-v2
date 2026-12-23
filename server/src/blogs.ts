/**
 * Code Empire - Blogs
 *
 * Post storage, permissions and image uploads.
 */

import { randomBytes } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import { db } from "./db.ts";

await db.exec(`
  CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    excerpt TEXT NOT NULL,
    category TEXT NOT NULL,
    tags TEXT NOT NULL,
    readTime INTEGER NOT NULL,
    thumbnail TEXT NOT NULL,
    body TEXT NOT NULL,
    authorId INTEGER,
    meta TEXT NOT NULL DEFAULT '{}'
  )
`);

const CATEGORIES = ["برنامه‌نویسی", "امپراتوری", "بازی ویدئویی", "تکنولوژی"];
const BLOCKS = ["heading", "text", "list", "hint", "image"];
const IMAGE = /^\/api\/images\/([a-f0-9]{32}\.(png|jpg|webp))$/;

type User = Record<string, unknown> | undefined;
type Field = (key: string, max?: number) => string;

// ============================================
// Images
// ============================================

const imageType = (file: Buffer) => {
  if (file.subarray(0, 4).toString("hex") === "89504e47") return "png";
  if (file.subarray(0, 3).toString("hex") === "ffd8ff") return "jpg";
  if (file.toString("ascii", 8, 12) === "WEBP") return "webp";
  return null;
};

export async function images(
  req: IncomingMessage,
  res: ServerResponse,
  me: User,
) {
  const name = req.url?.match(IMAGE);

  if (req.method === "GET" && name) {
    const row = await db
      .prepare("SELECT data FROM images WHERE name = ?")
      .get(name[1]);
    const file = row ? Buffer.from(row.data as ArrayBuffer) : null;
    res.writeHead(file ? 200 : 404, {
      "Content-Type": `image/${name[2] === "jpg" ? "jpeg" : name[2]}`,
      "X-Content-Type-Options": "nosniff",
    });
    res.end(file);
    return true;
  }

  if (req.method !== "POST" || req.url !== "/api/images") return false;

  const reply = (status: number, data: object = {}) => {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(data));
    return true;
  };

  if (!me) return reply(401);

  const chunks: Buffer[] = [];
  let size = 0;

  for await (const chunk of req) {
    size += chunk.length;
    if (size > 2_000_000) return reply(413);
    chunks.push(chunk);
  }

  const file = Buffer.concat(chunks);
  const type = imageType(file);
  if (!type) return reply(415);

  const saved = `${randomBytes(16).toString("hex")}.${type}`;
  await db.prepare("INSERT INTO images VALUES (?, ?)").run(saved, file);
  return reply(201, { url: `/api/images/${saved}` });
}

// ============================================
// Posts
// ============================================

export const validBody = (raw: string) => {
  const blocks = JSON.parse(raw);

  return (
    Array.isArray(blocks) &&
    blocks.length > 0 &&
    blocks.every(
      (block) =>
        BLOCKS.includes(block?.type) &&
        typeof block.value === "string" &&
        typeof block.caption === "string" &&
        (block.type !== "image" || IMAGE.test(block.value)),
    )
  );
};

export async function posts(
  route: string,
  me: Record<string, unknown>,
  field: Field,
): Promise<[number, unknown] | null> {
  const match = route.match(/^(GET|POST|PUT|DELETE) \/api\/posts(?:\/(\d+))?$/);
  if (!match) return null;

  const [, method, id] = match;
  const admin = me.role === "admin";
  if (!admin && me.role !== "author") return [403, {}];

  if (method === "GET") {
    return [
      200,
      await db
        .prepare("SELECT * FROM posts WHERE ? OR authorId = ? ORDER BY id DESC")
        .all(Number(admin), Number(me.id)),
    ];
  }

  const old = id
    ? await db.prepare("SELECT authorId FROM posts WHERE id = ?").get(Number(id))
    : undefined;

  if (id && (!old || (!admin && old.authorId !== me.id))) return [404, {}];

  if (method === "DELETE") {
    await db.prepare("DELETE FROM posts WHERE id = ?").run(Number(id));
    return [200, {}];
  }

  const slug = field("slug", 100);
  const title = field("title");
  const category = field("category");
  const body = field("body", 150_000);
  const thumbnail = field("thumbnail");
  const readTime = Number(field("readTime"));
  const authorId = admin ? Number(field("authorId")) : Number(me.id);

  const writer = await db
    .prepare("SELECT id FROM users WHERE id = ? AND role != 'instructor'")
    .get(authorId);

  if (
    !/^[a-z0-9_-]+$/.test(slug) ||
    !title ||
    !writer ||
    !CATEGORIES.includes(category) ||
    !Number.isInteger(readTime) ||
    readTime < 1 ||
    (thumbnail && !IMAGE.test(thumbnail)) ||
    !validBody(body)
  ) {
    return [400, {}];
  }

  const taken = await db.prepare("SELECT id FROM posts WHERE slug = ?").get(slug);
  if (taken && taken.id !== Number(id)) return [409, {}];

  const values = [
    slug,
    title,
    field("excerpt", 500),
    category,
    field("tags", 300),
    readTime,
    thumbnail,
    body,
    authorId,
  ];

  if (method === "PUT" && id) {
    await db.prepare(
      `UPDATE posts SET slug = ?, title = ?, excerpt = ?, category = ?,
       meta = CASE WHEN authorId = ? THEN meta ELSE json_remove(meta, '$.author') END,
       tags = ?, readTime = ?, thumbnail = ?, body = ?, authorId = ?
       WHERE id = ?`,
    ).run(
      ...values.slice(0, 4),
      authorId,
      ...values.slice(4),
      Number(id),
    );
    return [200, {}];
  }

  if (method !== "POST" || id) return [404, {}];

  await db.prepare(
    `INSERT INTO posts (slug, title, excerpt, category, tags, readTime,
     thumbnail, body, authorId, meta) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(...values, JSON.stringify({ date: new Date().toISOString().slice(0, 10) }));
  return [201, {}];
}
