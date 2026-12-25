/**
 * Code Empire - Block editor
 *
 * Headings, text, lists, hints and titled images.
 */

import { useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import { Button, useToast } from "dara-ui";
import { upload } from "@/lib/api";

// ============================================
// Config
// ============================================

type Kind = "heading" | "text" | "list" | "hint" | "image";

export interface Block {
  type: Kind;
  value: string;
  caption: string;
}

const kinds: Record<Kind, string> = {
  heading: "تیتر",
  text: "متن",
  list: "لیست",
  hint: "نکته",
  image: "تصویر",
};

const placeholders: Record<Kind, string> = {
  heading: "عنوان بخش...",
  text: "اینجا بنویس...",
  list: "هر خط یک مورد",
  hint: "یک نکته‌ی مهم...",
  image: "عنوان تصویر",
};

const field =
  "w-full resize-none bg-transparent leading-[2] text-[var(--color-text-primary)] outline-none placeholder:text-[var(--color-text-tertiary)]";

interface BlockEditorProps {
  blocks: Block[];
  setBlocks: Dispatch<SetStateAction<Block[]>>;
}

export default function BlockEditor({ blocks, setBlocks }: BlockEditorProps) {
  const toast = useToast();
  const [menu, setMenu] = useState<number | null>(null);
  const picker = useRef<HTMLInputElement>(null);
  const pickAt = useRef(0);
  const selection = useRef({ index: -1, start: 0, end: 0 });

  const patch = (index: number, data: Partial<Block>) =>
    setBlocks((prev) =>
      prev.map((block, i) => (i === index ? { ...block, ...data } : block)),
    );

  // ============================================
  // Actions
  // ============================================

  const insert = (at: number, block: Block) => {
    setBlocks((prev) => [...prev.slice(0, at), block, ...prev.slice(at)]);
    setMenu(null);
  };

  const move = (from: number, to: number) =>
    setBlocks((prev) => {
      const next = [...prev];
      [next[from], next[to]] = [next[to], next[from]];
      return next;
    });

  const addImage = async (at: number, file?: File) => {
    if (!file) return;
    try {
      insert(at, { type: "image", value: await upload(file), caption: "" });
    } catch (error) {
      toast.error(
        `آپلود نشد (${(error as Error).message}). تصویر png یا jpg یا webp تا 2 مگابایت`,
      );
    }
  };

  const link = (index: number) => {
    const url = window.prompt("نشانی پیوند", "https://");
    if (!url || !/^(https?:\/\/|mailto:|\/)[^\s)]+$/.test(url)) return;

    const { value } = blocks[index];
    const active = selection.current.index === index;
    const start = active ? selection.current.start : value.length;
    const end = active ? selection.current.end : value.length;
    const label = value.slice(start, end) || "متن پیوند";

    patch(index, {
      value: `${value.slice(0, start)}[${label}](${url})${value.slice(end)}`,
    });
  };

  // ============================================
  // View
  // ============================================

  const inserter = (at: number) => (
    <div className="flex flex-wrap items-center justify-center gap-2 py-1">
      {menu === at ? (
        <>
          {(["heading", "text", "list", "hint"] as const).map((type) => (
            <Button key={type} type="button" size="sm" variant="glass" onClick={() => insert(at, { type, value: "", caption: "" })}>
              {kinds[type]}
            </Button>
          ))}
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() => {
              pickAt.current = at;
              picker.current?.click();
            }}
          >
            🖼 {kinds.image}
          </Button>
          <Button type="button" size="sm" variant="outline" onClick={() => setMenu(null)}>✕</Button>
        </>
      ) : (
        <Button type="button" size="sm" variant="glass" onClick={() => setMenu(at)}>
          + افزودن بخش
        </Button>
      )}
    </div>
  );

  const tool = (label: string, icon: string, run: () => void, disabled = false) => (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={run}
      className="h-8 w-8 rounded-[var(--radius-md)] hover:bg-[var(--color-bg-elevated)] disabled:opacity-30"
    >
      {icon}
    </button>
  );

  return (
    <div className="flex flex-col gap-2">
      {blocks.map((block, i) => (
        <div key={i} className="flex flex-col gap-2">
          <div className="rounded-[var(--radius-md)] border border-[var(--color-border-secondary)] bg-[var(--color-bg-tertiary)]/40 p-4 focus-within:border-[var(--color-primary)]">
            <div className="mb-2 flex items-center justify-between text-xs text-[var(--color-text-tertiary)]">
              <span>{kinds[block.type]}</span>
              <div className="flex">
                {block.type !== "image" && block.type !== "heading" && tool("پیوند", "🔗", () => link(i))}
                {tool("بالا", "↑", () => move(i, i - 1), i === 0)}
                {tool("پایین", "↓", () => move(i, i + 1), i === blocks.length - 1)}
                {tool("تکثیر", "⧉", () => insert(i + 1, { ...block }))}
                {tool("حذف", "✕", () => setBlocks((prev) => prev.filter((_, j) => j !== i)))}
              </div>
            </div>

            {block.type === "image" ? (
              <>
                <img src={block.value} alt={block.caption} className="mx-auto max-h-72 rounded-[var(--radius-md)]" />
                <input dir="auto" className={`${field} mt-2 text-center text-sm`} placeholder={placeholders.image} value={block.caption} onChange={(e) => patch(i, { caption: e.target.value })} />
              </>
            ) : (
              <textarea
                dir="auto"
                rows={block.type === "heading" ? 1 : Math.max(3, block.value.split("\n").length + Math.floor(block.value.length / 80))}
                className={`${field} ${block.type === "heading" ? "font-heading text-2xl font-bold" : "text-base"}`}
                placeholder={placeholders[block.type]}
                value={block.value}
                onChange={(e) => patch(i, { value: e.target.value })}
                onSelect={(e) => {
                  selection.current = { index: i, start: e.currentTarget.selectionStart, end: e.currentTarget.selectionEnd };
                }}
              />
            )}
          </div>
          {menu === i + 1 && i + 1 < blocks.length && inserter(i + 1)}
          {menu !== i + 1 && i + 1 < blocks.length && (
            <button type="button" aria-label="افزودن بخش" onClick={() => setMenu(i + 1)} className="self-center text-[var(--color-text-tertiary)]">
              +
            </button>
          )}
        </div>
      ))}
      {inserter(blocks.length)}
      <input
        ref={picker}
        type="file"
        hidden
        accept="image/png,image/jpeg,image/webp"
        onChange={(e) => {
          addImage(pickAt.current, e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </div>
  );
}
