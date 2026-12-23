/**
 * Code Empire - Content import
 *
 * Copies the site's static courses and articles into the database once.
 */

import { articles } from "../../src/content/articles.ts";
import { courses } from "../../src/config/courses.ts";
import { courseDetails } from "../../src/content/courseDetails.ts";
import { courseText } from "../../src/content/courses.ts";
import "./blogs.ts";
import "./courses.ts";
import { db } from "./db.ts";

const insert = db.prepare(
  "INSERT OR IGNORE INTO courses (slug, category, data) VALUES (?, ?, ?)",
);

const block = (type: string, value: string) => ({ type, value, caption: "" });

for (const { slug, category, ...course } of courses) {
  const detail = courseDetails[slug];

  await insert.run(
    slug,
    category,
    JSON.stringify({
      ...course,
      ...courseText[slug],
      logo: "",
      classTypes: course.classTypes ?? [
        { id: "private-online" },
        { id: "private-offline" },
      ],
      overview: detail.overview,
      outcomes: detail.outcomes,
      faq: detail.faq,
      blocks: detail.paragraphs.flatMap((section) => [
        block("heading", section.title),
        ...(section.paragraph ?? []).map((value) => block("text", value)),
        ...(section.hints ?? []).map((value) => block("hint", value)),
      ]),
    }),
  );
}

console.log(`Imported ${courses.length} courses`);

const admin = await db.prepare("SELECT id FROM users WHERE role = 'admin'").get();

for (const article of articles) {
  const body = article.sections.flatMap((section) => [
    ...(section.title ? [block("heading", section.title)] : []),
    ...(section.paragraphs ?? []).map((value) => block("text", value)),
    ...(section.hints ?? []).map((value) => block("hint", value)),
  ]);
  const { slug, title, excerpt, category, tags, readTime } = article;
  const { date, author, faq, featured } = article;

  await db
    .prepare(
      `INSERT OR IGNORE INTO posts (slug, title, excerpt, category, tags,
       readTime, thumbnail, body, authorId, meta)
       VALUES (?, ?, ?, ?, ?, ?, '', ?, ?, ?)`,
    )
    .run(
      slug,
      title,
      excerpt,
      category,
      tags.join(", "),
      readTime,
      JSON.stringify(body),
      admin?.id ?? null,
      JSON.stringify({ date, author, faq, featured }),
    );
}

console.log(`Imported ${articles.length} articles`);
