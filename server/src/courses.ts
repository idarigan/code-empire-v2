/**
 * Code Empire - Courses
 *
 * Course storage, validation and discounts.
 */

import { validBody } from "./blogs.ts";
import { db } from "./db.ts";

await db.exec(`
  CREATE TABLE IF NOT EXISTS courses (
    id INTEGER PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL,
    discount INTEGER NOT NULL DEFAULT 0,
    data TEXT NOT NULL
  )
`);

const CATEGORIES = ["web", "software", "game"];
const CLASSES = ["private-online", "private-offline", "group-online"];

type Field = (key: string, max?: number) => string;

// ============================================
// Validation
// ============================================

const isCount = (value: unknown): value is number =>
  Number.isSafeInteger(value) && Number(value) >= 0;

const isText = (value: unknown) => typeof value === "string";

function clean(raw: string) {
  const d = JSON.parse(raw);

  const valid =
    [d.title, d.summary, d.prerequisite, d.logo, d.overview].every(isText) &&
    d.title.trim() &&
    [d.price, d.sessions, d.capacity, d.enrolled].every(isCount) &&
    d.enrolled <= d.capacity &&
    (!d.logo || /^\/api\/images\/[a-f0-9]{32}\.(png|jpg|webp)$/.test(d.logo)) &&
    Array.isArray(d.outcomes) &&
    d.outcomes.every(isText) &&
    Array.isArray(d.classTypes) &&
    d.classTypes.every(
      (c: { id: string; price?: unknown }) =>
        CLASSES.includes(c?.id) && (c.price === undefined || isCount(c.price)),
    ) &&
    Array.isArray(d.faq) &&
    d.faq.every(
      (f: { question: unknown; answer: unknown }) =>
        isText(f?.question) && isText(f?.answer),
    ) &&
    validBody(JSON.stringify(d.blocks));

  if (!valid) return null;

  const { title, summary, prerequisite, logo, overview, outcomes } = d;
  const { price, sessions, capacity, enrolled, classTypes, faq, blocks } = d;

  return {
    title, summary, prerequisite, logo, overview, outcomes,
    price, sessions, capacity, enrolled, classTypes, faq, blocks,
  };
}

// ============================================
// Routes
// ============================================

export async function courses(
  route: string,
  me: Record<string, unknown>,
  field: Field,
): Promise<[number, unknown] | null> {
  const match = route.match(
    /^(GET|POST|PUT|DELETE) \/api\/(courses|discounts|prices)(?:\/(\d+))?$/,
  );
  if (!match) return null;

  const [, method, resource, id] = match;
  if (me.role !== "admin" && me.role !== "instructor") return [403, {}];

  if (resource === "prices") {
    const percent = Number(field("percent") || NaN);
    const scope = field("scope");

    if (
      method !== "POST" ||
      !Number.isInteger(percent) ||
      percent === 0 ||
      percent < -90 ||
      percent > 500 ||
      (scope !== "all" && scope !== "category")
    ) {
      return [400, {}];
    }

    const factor = 1 + percent / 100;
    const sql = `UPDATE courses SET data = json_set(
      data,
      '$.price', CAST(ROUND(json_extract(data, '$.price') * ?) AS INTEGER),
      '$.classTypes', (
        SELECT json_group_array(json(
          CASE WHEN json_extract(value, '$.price') IS NULL THEN value
          ELSE json_set(value, '$.price',
            CAST(ROUND(json_extract(value, '$.price') * ?) AS INTEGER))
          END
        ))
        FROM json_each(data, '$.classTypes')
      )
    )`;

    if (scope === "all") await db.prepare(sql).run(factor, factor);
    else {
      await db
        .prepare(`${sql} WHERE category = ?`)
        .run(factor, factor, field("target"));
    }

    return [200, {}];
  }

  if (resource === "discounts") {
    const percent = Number(field("percent") || NaN);
    const scope = field("scope");
    const target = field("target");

    if (method !== "POST" || !isCount(percent) || percent > 100) {
      return [400, {}];
    }

    const sql = "UPDATE courses SET discount = ?";

    if (scope === "all") await db.prepare(sql).run(percent);
    else if (scope === "category") {
      await db.prepare(`${sql} WHERE category = ?`).run(percent, target);
    } else if (scope === "course") {
      await db.prepare(`${sql} WHERE slug = ?`).run(percent, target);
    } else return [400, {}];

    return [200, {}];
  }

  if (method === "GET") {
    return [200, await db.prepare("SELECT * FROM courses ORDER BY id").all()];
  }

  const old = id
    ? await db.prepare("SELECT data FROM courses WHERE id = ?").get(Number(id))
    : undefined;

  if (id && !old) return [404, {}];

  if (method === "DELETE" && id) {
    await db.prepare("DELETE FROM courses WHERE id = ?").run(Number(id));
    return [200, {}];
  }

  const slug = field("slug", 100);
  const category = field("category");
  const data = clean(field("data", 150_000));

  if (!/^[a-z0-9-]+$/.test(slug) || !CATEGORIES.includes(category) || !data) {
    return [400, {}];
  }

  const taken = await db.prepare("SELECT id FROM courses WHERE slug = ?").get(slug);
  if (taken && taken.id !== Number(id)) return [409, {}];

  if (method === "PUT" && old) {
    await db.prepare(
      "UPDATE courses SET slug = ?, category = ?, data = ? WHERE id = ?",
    ).run(
      slug,
      category,
      JSON.stringify({ ...JSON.parse(String(old.data)), ...data }),
      Number(id),
    );
    return [200, {}];
  }

  if (method !== "POST" || id) return [404, {}];

  await db.prepare(
    "INSERT INTO courses (slug, category, data) VALUES (?, ?, ?)",
  ).run(slug, category, JSON.stringify(data));
  return [201, {}];
}
