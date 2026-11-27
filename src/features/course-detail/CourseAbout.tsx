/**
 * Code Empire - Course about
 *
 * Overview, learning outcomes, detailed content and FAQs.
 */

import { Accordion, Card, ScrollReveal } from "dara-ui";
import type { AccordionItem } from "dara-ui";
import { ContentBlocks } from "@/components/ContentBlocks";
import { courseDetails } from "@/content/courseDetails";
import { coursePage } from "@/content/coursesPage";

export function CourseAbout({ slug }: { slug: string }) {
  const detail = courseDetails[slug];

  if (!detail) return null;

  const sections = [
    {
      title: coursePage.overviewTitle,
      paragraphs: [detail.overview],
    },
    {
      title: coursePage.outcomesTitle,
      hints: detail.outcomes,
    },
    ...detail.paragraphs.map((section) => ({
      title: section.title,
      paragraphs: section.paragraph,
      hints: section.hints,
    })),
  ];

  const faqItems: AccordionItem[] = detail.faq.map((item, i) => ({
    id: String(i + 1),
    title: item.question,
    content: (
      <p className="leading-[2]" dir="auto">
        {item.answer}
      </p>
    ),
  }));

  return (
    <ScrollReveal animation="fade-up">
      <Card padding="lg" className="flex flex-col gap-10">
        <ContentBlocks headingLevel={2} sections={sections} />

        {faqItems.length > 0 && (
          <section className="flex flex-col gap-5">
            <h2 className="font-heading text-2xl font-bold text-[var(--color-text-primary)]">
              {coursePage.faqTitle}
            </h2>

            <Accordion items={faqItems} defaultOpenItems={["1"]} />
          </section>
        )}
      </Card>
    </ScrollReveal>
  );
}
