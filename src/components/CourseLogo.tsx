/**
 * Code Empire - Course logo
 *
 * Course image on its gradient tile, falling back to the letter glyph.
 */

import { useState } from "react";
import type { Course } from "@/config/courses";
import { cn } from "@/lib/cn";

// ============================================
// Logos
// ============================================

const files = import.meta.glob(
  "../assets/images/courses/*-logo.{svg,png,webp}",
  {
    eager: true,
    query: "?url",
    import: "default",
  },
) as Record<string, string>;

const logos: Record<string, string> = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [
    path
      .split("/")
      .pop()!
      .replace(/-logo\.\w+$/, ""),
    url,
  ]),
);

// ============================================
// Sizes
// ============================================

const sizes = {
  md: "h-14 w-14 rounded-[var(--radius-md)] p-3 text-lg",
  lg: "h-24 w-24 rounded-[var(--radius-lg)] p-5 text-3xl",
};

interface CourseLogoProps {
  course: Course;
  size?: keyof typeof sizes;
  className?: string;
}

export function CourseLogo({
  course,
  size = "md",
  className,
}: CourseLogoProps) {
  const [failed, setFailed] = useState(false);
  const src = logos[course.slug];

  return (
    <span
      dir="ltr"
      className={cn(
        "flex shrink-0 items-center justify-center font-mono font-bold text-white",
        sizes[size],
        className,
      )}
      style={{
        background: `linear-gradient(135deg, ${course.colors[0]}, ${course.colors[1]})`,
        boxShadow: "var(--shadow-glow-primary)",
      }}
    >
      {src && !failed ? (
        <img
          src={src}
          alt=""
          draggable={false}
          onError={() => setFailed(true)}
          className="h-full w-full object-contain"
        />
      ) : (
        course.glyph
      )}
    </span>
  );
}
