/**
 * Code Empire - Search field
 *
 * Text field with a leading magnifying glass, styled to match Dara UI's Input.
 */

import { useId } from "react";
import type { InputHTMLAttributes } from "react";
import { SearchIcon } from "@/components/icons";
import { cn } from "@/lib/cn";

interface SearchFieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type"
> {
  label?: string;
}

export function SearchField({
  label,
  className,
  id,
  ...props
}: SearchFieldProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;

  return (
    <div className="flex w-full flex-col gap-1.5">
      {label && (
        <label
          htmlFor={fieldId}
          className="text-sm font-medium text-[var(--color-text-secondary)]"
        >
          {label}
        </label>
      )}

      <div className="relative">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 start-4 flex items-center text-[var(--color-text-tertiary)]"
        >
          <SearchIcon className="h-4 w-4" />
        </span>

        <input
          id={fieldId}
          type="text"
          role="searchbox"
          inputMode="search"
          dir="auto"
          autoComplete="off"
          className={cn(
            "h-12 w-full rounded-[14px] border border-[var(--color-border-primary)] bg-[var(--color-bg-tertiary)] ps-11 pe-4 font-sans text-base text-[var(--color-text-primary)] outline-none transition-all duration-180",
            "placeholder:text-[var(--color-text-tertiary)] hover:bg-[var(--color-bg-elevated)] focus:border-[var(--color-primary)] focus:bg-[var(--color-bg-elevated)] focus:shadow-[var(--shadow-glow-primary)]",
            className,
          )}
          {...props}
        />
      </div>
    </div>
  );
}
