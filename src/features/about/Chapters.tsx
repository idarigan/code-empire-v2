/**
 * Code Empire - Chapters
 *
 * Alternating story rows: who we are, our mission and why us.
 */

import { Badge, Card, ScrollReveal } from "dara-ui";
import aboutImage from "@/assets/images/about/about.webp";
import missionImage from "@/assets/images/about/mission.webp";
import whyImage from "@/assets/images/about/why-us.webp";
import { Section } from "@/components/Section";
import { chapters } from "@/content/about";
import { cn } from "@/lib/cn";

// ============================================
// Config
// ============================================

const images: Record<string, string> = {
  about: aboutImage,
  mission: missionImage,
  why: whyImage,
};

// ============================================
// Visual
// ============================================

function ChapterVisual({ src, alt }: { src: string; alt: string }) {
  return (
    <Card
      glow="primary"
      padding="none"
      radius="large"
      className="overflow-hidden"
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className="aspect-square w-full object-cover"
      />
    </Card>
  );
}

// ============================================
// Section
// ============================================

export function Chapters() {
  return (
    <Section id="story">
      <div className="flex flex-col gap-16 md:gap-24">
        {chapters.items.map((item, i) => {
          const reverse = i % 2 === 1;
          const badgeVariant =
            item.variant === "accent" ? "warning" : item.variant;

          return (
            <div
              key={item.id}
              className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14"
            >
              <ScrollReveal
                animation={reverse ? "fade-left" : "fade-right"}
                className={cn(reverse && "lg:order-2")}
              >
                <ChapterVisual src={images[item.id]} alt={item.title} />
              </ScrollReveal>

              <ScrollReveal animation="fade-up" delay={120}>
                <div className="flex flex-col items-start gap-4">
                  <Badge variant={badgeVariant} size="sm" outline>
                    {item.eyebrow}
                  </Badge>

                  <h2 className="font-heading text-3xl font-bold leading-[1.35] text-[var(--color-text-primary)] md:text-4xl">
                    {item.title}
                  </h2>

                  <p className="text-sm leading-[2.1] text-[var(--color-text-secondary)] md:text-base">
                    {item.desc}
                  </p>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {item.tags.map((tag) => (
                      <Badge key={tag} variant={badgeVariant} size="sm">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </ScrollReveal>
            </div>
          );
        })}
      </div>
    </Section>
  );
}
