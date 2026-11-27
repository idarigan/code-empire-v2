/**
 * Code Empire - Article cover
 *
 * Loads an article image when available, with a category cover as fallback.
 */

import { useEffect, useState } from "react";
import { DocsIcon } from "dara-ui";
import { getCategoryTone } from "@/config/blog";
import { cn } from "@/lib/cn";

interface ArticleCoverProps {
  slug: string;
  category: string;
  className?: string;
}

const blogImages = import.meta.glob<string>(
  "../../assets/images/blog/*.{avif,gif,jpeg,jpg,png,webp}",
  {
    eager: true,
    import: "default",
  },
);

const imagesBySlug = Object.entries(blogImages).reduce<Record<string, string>>(
  (images, [path, src]) => {
    const filename = path.split("/").pop() ?? "";
    const slug = filename.replace(/\.(avif|gif|jpeg|jpg|png|webp)$/i, "");

    if (!images[slug] || /\.(avif|webp)$/i.test(filename)) {
      images[slug] = src;
    }

    return images;
  },
  {},
);

export function ArticleCover({ slug, category, className }: ArticleCoverProps) {
  const tone = getCategoryTone(category);
  const image = imagesBySlug[slug];
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [image]);

  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative isolate aspect-[16/9] overflow-hidden",
        className,
      )}
      style={{
        background: `radial-gradient(circle at 30% 20%, var(--color-${tone}-light), transparent 65%)`,
      }}
    >
      {image && !imageFailed ? (
        <img
          src={image}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <>
          {[0, 1, 2].map((ring) => (
            <span
              key={ring}
              className="absolute left-1/2 top-1/2 rounded-full border"
              style={{
                height: `${(ring + 1) * 38}%`,
                aspectRatio: "1",
                transform: "translate(-50%, -50%)",
                borderColor: `color-mix(in srgb, var(--color-${tone}) ${34 - ring * 9}%, transparent)`,
              }}
            />
          ))}

          <span
            className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-white"
            style={{
              background: `var(--color-${tone}-solid)`,
              boxShadow: `var(--shadow-glow-${tone})`,
            }}
          >
            <DocsIcon className="h-6 w-6" />
          </span>
        </>
      )}
    </div>
  );
}
