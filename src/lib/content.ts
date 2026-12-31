/**
 * Code Empire - Live content
 *
 * Fills the site's content with what is saved in the database.
 */

import { courses } from "@/config/courses";
import type { Course } from "@/config/courses";
import { articles } from "@/content/articles";
import type { Article } from "@/content/articles";
import { courseDetails } from "@/content/courseDetails";
import { courseText } from "@/content/courses";
import type { ContentSection } from "@/content/types";
import { api } from "@/lib/api";

interface Block {
  type: string;
  value: string;
}

type Row = Record<string, string> & { discount: number; readTime: number };

export interface Announcement {
  id: string;
  title: string;
  description: string;
  badge: string;
  actionLabel: string;
  href: string;
  image: string;
  expires: number;
  modal?: boolean;
}

export let announcement: Announcement | null = null;

// ============================================
// Blocks
// ============================================

function toSections(blocks: Block[]): ContentSection[] {
  const sections: ContentSection[] = [];

  for (const { type, value: text } of blocks) {
    if (type === "image") continue;

    if (type === "heading" || !sections.length) sections.push({});
    const section = sections[sections.length - 1];

    if (type === "heading") section.title = text;
    else if (type === "text") (section.paragraphs ??= []).push(text);
    else (section.hints ??= []).push(...text.split("\n").filter(Boolean));
  }

  return sections;
}

// ============================================
// Load
// ============================================

export async function loadContent() {
  const data = await api<{
    posts: Row[];
    courses: Row[];
    announcement: Announcement | null;
  }>("/public");

  announcement = data.announcement;

  if (data.posts.length) {
    const next: Article[] = data.posts.map((row) => {
      const meta = JSON.parse(row.meta);

      return {
        slug: row.slug,
        title: row.title,
        excerpt: row.excerpt,
        category: row.category,
        author: meta.author ?? row.writer ?? "امپراتوری کد",
        date: meta.date,
        readTime: row.readTime,
        tags: row.tags.split(/[,،]/).map((t) => t.trim()).filter(Boolean),
        featured: meta.featured,
        related: [],
        sections: toSections(JSON.parse(row.body)),
        faq: meta.faq ?? [],
      };
    });
    articles.splice(0, articles.length, ...next);
  }

  if (data.courses.length) {
    const next: Course[] = data.courses.map((row) => {
      const d = JSON.parse(row.data);
      const { slug, discount } = row;

      courseText[slug] = {
        title: d.title,
        summary: discount ? `${d.summary} (${discount}٪ تخفیف)` : d.summary,
        prerequisite: d.prerequisite,
      };

      courseDetails[slug] = {
        overview: d.overview,
        outcomes: d.outcomes.filter(Boolean),
        faq: d.faq,
        paragraphs: toSections(d.blocks).map((s) => ({
          title: s.title ?? "",
          paragraph: s.paragraphs,
          hints: s.hints,
        })),
      };

      return {
        slug,
        category: row.category as Course["category"],
        price: Math.round(d.price * (1 - discount / 100)),
        sessions: d.sessions,
        capacity: d.capacity,
        enrolled: d.enrolled,
        classTypes: d.classTypes,
        glyph: d.glyph ?? "</>",
        colors: d.colors ?? ["#3b82f6", "#8b5cf6"],
        rank: d.rank ?? 2,
      };
    });
    courses.splice(0, courses.length, ...next);
  }
}
