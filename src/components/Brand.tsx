/**
 * Code Empire - Brand
 *
 * Gradient wordmark shared by the navbar and footer.
 */

import { siteMeta } from "@/config/site";
import { cn } from "@/lib/cn";

export function Brand({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex min-h-11 items-center gap-2 font-heading text-lg font-bold tracking-tight",
        className,
      )}
      dir="ltr"
    >
      <span className="text-gradient-primary mt-1">{siteMeta.brand}</span>
      <img src="/favicon.ico" alt="" className="h-8 w-8 shrink-0" />
    </span>
  );
}
