/**
 * Code Empire - Editor shell
 *
 * Writing area, settings sidebar and preview.
 */

import { useState } from "react";
import type { ReactNode } from "react";
import { Button, Card } from "dara-ui";
import type { Block } from "./BlockEditor";

interface EditorShellProps {
  title: string;
  blocks: Block[];
  onBack: () => void;
  onSave: () => void;
  side: ReactNode;
  children: ReactNode;
}

// ============================================
// Preview
// ============================================

function Preview({ title, blocks }: { title: string; blocks: Block[] }) {
  return (
    <Card padding="lg" className="flex flex-col gap-4">
      <h1 className="text-gradient-hero font-heading text-3xl font-bold leading-[1.6]">{title}</h1>
      {blocks.map((block, i) => {
        if (block.type === "heading") {
          return <h2 key={i} className="font-heading text-2xl font-bold">{block.value}</h2>;
        }
        if (block.type === "image") {
          return (
            <figure key={i}>
              <img src={block.value} alt={block.caption} className="w-full rounded-[var(--radius-md)]" />
              <figcaption className="text-center text-sm">{block.caption}</figcaption>
            </figure>
          );
        }
        if (block.type === "list") {
          return (
            <ul key={i} className="list-inside list-disc leading-[2.2]">
              {block.value.split("\n").filter(Boolean).map((line, j) => <li key={j}>{line}</li>)}
            </ul>
          );
        }
        return (
          <p key={i} className={`whitespace-pre-wrap leading-[2.2] ${block.type === "hint" ? "rounded-[var(--radius-md)] bg-[var(--color-success-light)] p-4" : ""}`}>
            {block.value}
          </p>
        );
      })}
    </Card>
  );
}

// ============================================
// Layout
// ============================================

export default function EditorShell({ title, blocks, onBack, onSave, side, children }: EditorShellProps) {
  const [preview, setPreview] = useState(false);

  return (
    <div className="flex flex-col gap-5">
      <div className="sticky top-0 z-30 flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border-secondary)] bg-[var(--color-bg-secondary)] p-3">
        <Button type="button" size="sm" variant="outline" onClick={onBack}>بازگشت</Button>
        <span className="flex-1 truncate text-sm font-bold">{title || "بدون عنوان"}</span>
        <Button type="button" size="sm" variant="glass" onClick={() => setPreview(!preview)}>
          {preview ? "ویرایش" : "پیش‌نمایش"}
        </Button>
        <Button type="button" size="sm" variant="primary" onClick={onSave}>ذخیره</Button>
      </div>

      {preview ? (
        <Preview title={title} blocks={blocks} />
      ) : (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="flex min-w-0 flex-col gap-4">{children}</div>
          <Card padding="md" className="flex flex-col gap-4">{side}</Card>
        </div>
      )}
    </div>
  );
}
