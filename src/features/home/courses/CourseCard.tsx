/**
 * Code Empire - Course card
 *
 * Glyph tile, summary, capacity meter and price for one course.
 */

import { useNavigate } from "react-router-dom";
import { Badge, Button, Card, ChevronLeftIcon, Progress } from "dara-ui";
import { CourseLogo } from "@/components/CourseLogo";
import type { Course } from "@/config/courses";
import { courseText } from "@/content/courses";
import { coursesSection } from "@/content/home";
import { formatNumber, formatPrice } from "@/lib/format";

// ============================================
// Config
// ============================================

interface Status {
  variant: "danger" | "warning" | "success";
  label: string;
}

export function CourseCard({ course }: { course: Course }) {
  const navigate = useNavigate();
  const text = courseText[course.slug];
  const { card } = coursesSection;

  if (!text) return null;

  const open = () => navigate(`/courses/${course.slug}`);
  const remaining = course.capacity - course.enrolled;
  const isFull = remaining <= 0;
  const isAlmost = !isFull && remaining <= 5;
  const percent = Math.round((course.enrolled / course.capacity) * 100);

  const status: Status = isFull
    ? { variant: "danger", label: card.full }
    : isAlmost
      ? { variant: "warning", label: card.almostFull }
      : { variant: "success", label: card.available };

  return (
    <Card
      glow="primary"
      float
      role="link"
      tabIndex={0}
      onClick={open}
      onKeyDown={(event) => {
        if (event.key === "Enter") open();
      }}
      className="flex h-full cursor-pointer flex-col gap-5"
    >
      {/* ---------- Head ---------- */}
      <div className="flex items-start justify-between gap-3">
        <CourseLogo course={course} />

        <Badge variant={status.variant} size="sm" glow>
          {status.label}
        </Badge>
      </div>

      {/* ---------- Body ---------- */}
      <div className="flex flex-col gap-1.5">
        <h3 className="font-heading text-lg font-bold text-[var(--color-text-primary)]">
          {text.title}
        </h3>
        <p className="text-sm leading-[1.9] text-[var(--color-text-secondary)]">
          {text.summary}
        </p>
      </div>

      <p className="text-xs text-[var(--color-text-tertiary)]">
        {card.prerequisite}:{" "}
        <span className="text-[var(--color-text-secondary)]">
          {text.prerequisite}
        </span>
      </p>

      {/* ---------- Capacity ---------- */}
      <div className="mt-auto flex flex-col gap-2 border-t border-[var(--color-border-secondary)] pt-4">
        <Progress
          value={percent}
          size="sm"
          color={isFull ? "danger" : isAlmost ? "warning" : "primary"}
        />
        <p className="flex items-center justify-between text-[11px] text-[var(--color-text-tertiary)]">
          <span dir="ltr" className="font-mono">
            {formatNumber(course.enrolled)} / {formatNumber(course.capacity)}
          </span>
          <span>{card.enrolled}</span>
        </p>
      </div>

      {/* ---------- Footer ---------- */}
      <div className="flex items-center justify-between gap-3">
        <span className="font-heading text-lg font-bold text-[var(--color-primary)]">
          {formatPrice(course.price)}
        </span>
        <Button
          size="sm"
          variant="primary"
          tabIndex={-1}
          rightIcon={<ChevronLeftIcon className="h-4 w-4" />}
        >
          {card.view}
        </Button>
      </div>
    </Card>
  );
}
