/**
 * Code Empire - Article course CTA
 *
 * A course recommendation attached to each article.
 */

import { useNavigate } from "react-router-dom";
import { Badge, Button, ScrollReveal } from "dara-ui";
import { CourseLogo } from "@/components/CourseLogo";
import { Section } from "@/components/Section";
import { getCourse } from "@/lib/courses";
import { courseText } from "@/content/courses";

interface ArticleCourseCtaProps {
  courseSlug: string;
}

export function ArticleCourseCta({ courseSlug }: ArticleCourseCtaProps) {
  const navigate = useNavigate();
  const course = getCourse(courseSlug);

  if (!course) return null;

  const text = courseText[course.slug];

  if (!text) return null;

  return (
    <Section>
      <ScrollReveal animation="fade-up">
        <div className="relative isolate overflow-hidden rounded-[28px] border border-[var(--color-border-primary)] bg-[var(--color-bg-secondary)] p-6 shadow-[var(--shadow-glow-primary)] md:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -end-24 -top-28 h-72 w-72 rounded-full opacity-20 blur-[90px]"
            style={{ background: "var(--color-primary)" }}
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 -start-24 h-72 w-72 rounded-full opacity-15 blur-[90px]"
            style={{ background: "var(--color-secondary)" }}
          />

          <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_auto]">
            <div className="flex flex-col items-start gap-5">
              <Badge variant="primary" glow>
                مسیر پیشنهادی امپراتوری کد
              </Badge>

              <div className="flex flex-col gap-3">
                <h2 className="max-w-2xl font-heading text-2xl font-bold leading-[1.7] text-[var(--color-text-primary)] md:text-4xl">
                  حالا وقتشه از خوندن، به ساختن برسی!
                </h2>

                <p className="max-w-2xl text-sm leading-[2] text-[var(--color-text-secondary)] md:text-base">
                  اگر این موضوع برات جذاب بود، قدم بعدی یادگیری عملی و ساختن
                  پروژه‌های خودته. ما مسیر شروع رو برات آماده کردیم.
                </p>
              </div>

              <div className="flex w-full flex-col gap-4 md:flex-row md:items-stretch">
                <div className="flex flex-col gap-5 sm:flex-row justify-between items-cente w-full rounded-4xl border border-[var(--color-border-secondary)] bg-[var(--color-bg-primary)]/60 p-5">
                  <div className="flex gap-5 sm:flex-row sm:items-center">
                    <CourseLogo
                      course={course}
                      size="md"
                      className="h-16 w-16"
                    />

                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="text-xs font-medium text-[var(--color-primary)]">
                        دوره پیشنهادی برای این مقاله
                      </span>

                      <h3 className="font-heading text-lg font-bold text-[var(--color-text-primary)]">
                        {text.title}
                      </h3>

                      <p className="text-sm leading-[1.8] text-[var(--color-text-secondary)]">
                        {text.summary}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <Button
                      variant="primary"
                      size="md"
                      onClick={() => navigate(`/courses/${course.slug}`)}
                    >
                      مشاهده دوره و شروع مسیر
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <div className="hidden items-center justify-center lg:flex">
              <div
                className="relative flex h-52 w-52 items-center justify-center rounded-full border border-[var(--color-primary)]/20"
                style={{
                  background: "var(--gradient-primary)",
                  boxShadow: "var(--shadow-glow-primary)",
                }}
              >
                <div className="absolute inset-3 rounded-full border border-white/20" />

                <CourseLogo
                  course={course}
                  size="lg"
                  className="h-28 w-28 rounded-3xl shadow-2xl"
                />
              </div>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </Section>
  );
}
