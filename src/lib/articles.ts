/**
 * Code Empire - Article selectors
 *
 * Lookup, related posts and filtering for the blog.
 */

import { articles } from "@/content/articles";
import type { Article } from "@/content/articles";

// ============================================
// Lookup
// ============================================

export const allArticles: Article[] = [...articles].sort((a, b) =>
  b.date.localeCompare(a.date),
);

export const getArticle = (slug: string): Article | undefined =>
  articles.find((article) => article.slug === slug);

export const getRelated = (article: Article, count = 3): Article[] => {
  const selected = article.related
    .map(getArticle)
    .filter(
      (item): item is Article => Boolean(item) && item?.slug !== article.slug,
    );

  const uniqueSelected = Array.from(
    new Map(selected.map((item) => [item.slug, item])).values(),
  );

  if (uniqueSelected.length >= count) {
    return uniqueSelected.slice(0, count);
  }

  const articleTags = new Set(article.tags.map((tag) => tag.toLowerCase()));

  const additional = allArticles
    .filter(
      (item) =>
        item.slug !== article.slug &&
        !uniqueSelected.some((selectedItem) => selectedItem.slug === item.slug),
    )
    .map((item) => {
      const matchingTags = item.tags.filter((tag) =>
        articleTags.has(tag.toLowerCase()),
      ).length;

      const sameCategory = item.category === article.category;

      return {
        article: item,
        score: matchingTags * 2 + (sameCategory ? 3 : 0),
      };
    })
    .sort(
      (a, b) =>
        b.score - a.score || b.article.date.localeCompare(a.article.date),
    )
    .map((item) => item.article);

  return [...uniqueSelected, ...additional].slice(0, count);
};

export const getCategories = (): string[] =>
  Array.from(new Set(allArticles.map((article) => article.category)));

export const getMagazineArticles = (count = 3): Article[] =>
  [...allArticles]
    .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
    .slice(0, count);

// ============================================
// Filter
// ============================================

export function filterArticles(
  query: string,
  category: string | null,
): Article[] {
  const needle = query.trim().toLowerCase();

  return allArticles.filter((article) => {
    if (category && article.category !== category) return false;
    if (!needle) return true;

    const haystack = [article.title, article.excerpt, ...article.tags]
      .join(" ")
      .toLowerCase();

    return haystack.includes(needle);
  });
}
