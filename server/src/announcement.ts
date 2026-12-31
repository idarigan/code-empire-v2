/**
 * Code Empire - Announcement
 *
 * The site banner and its expiry time.
 */

import { db } from "./db.ts";

await db.exec(`
  CREATE TABLE IF NOT EXISTS announcement (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    data TEXT NOT NULL,
    expires INTEGER NOT NULL
  )
`);

type Field = (key: string, max?: number) => string;

export async function activeAnnouncement() {
  const row = await db
    .prepare("SELECT data, expires FROM announcement WHERE expires > ?")
    .get(Date.now());

  return row
    ? { ...JSON.parse(String(row.data)), expires: Number(row.expires) }
    : null;
}

export async function announcements(
  route: string,
  me: Record<string, unknown>,
  field: Field,
): Promise<[number, unknown] | null> {
  const match = route.match(/^(GET|PUT|DELETE) \/api\/announcement$/);
  if (!match) return null;
  if (me.role !== "admin") return [403, {}];

  const [, method] = match;

  if (method === "GET") return [200, await activeAnnouncement()];

  if (method === "DELETE") {
    await db.prepare("DELETE FROM announcement").run();
    return [200, {}];
  }

  const title = field("title", 120);
  const href = field("href", 300);
  const image = field("image");
  const expires = Number(field("expires"));

  if (
    !title ||
    !Number.isSafeInteger(expires) ||
    expires <= Date.now() ||
    (href && !/^(https:\/\/|\/(?!\/))\S*$/.test(href)) ||
    (image && !/^\/api\/images\/[a-f0-9]{32}\.(png|jpg|webp)$/.test(image))
  ) {
    return [400, {}];
  }

  const data = JSON.stringify({
    id: String(Date.now()),
    title,
    description: field("description", 300),
    badge: field("badge", 30),
    actionLabel: field("actionLabel", 40),
    href,
    image,
    modal: field("modal") === "1",
  });

  await db
    .prepare("INSERT OR REPLACE INTO announcement VALUES (1, ?, ?)")
    .run(data, expires);
  return [200, {}];
}
