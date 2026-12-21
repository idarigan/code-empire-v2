/**
 * Code Empire - Block editor
 *
 * Headings, text, lists, hints and titled images.
 */

import type { Dispatch, SetStateAction } from "react";
import { Button, Input, useToast } from "dara-ui";
import { Textarea } from "@/components/Textarea";
import { upload as send } from "@/lib/api";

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
  list: "لیست (هر خط یک مورد)",
  hint: "نکته",
  image: "تصویر",
};

interface BlockEditorProps {
  blocks: Block[];
  setBlocks: Dispatch<SetStateAction<Block[]>>;
}

export default function BlockEditor({ blocks, setBlocks }: BlockEditorProps) {
  const toast = useToast();

  const patch = (index: number, data: Partial<Block>) =>
    setBlocks((prev) =>
      prev.map((block, i) => (i === index ? { ...block, ...data } : block)),
    );

  const upload = async (file: File | undefined, done: (url: string) => void) => {
    if (!file) return;
    try {
      done(await send(file));
    } catch {
      toast.error("تصویر png یا jpg یا webp تا 2 مگابایت");
    }
  };

  // ============================================
  // View
  // ============================================

  return (
    <div className="flex flex-col gap-4">
      {blocks.map((block, i) => (
        <div key={i} className="flex flex-col gap-2 border-t border-[var(--color-border-secondary)] pt-3">
          {block.type === "image" ? (
            <>
              <img src={block.value} alt={block.caption} className="max-h-52 self-start" />
              <Input fullWidth label="عنوان تصویر" value={block.caption} onChange={(e) => patch(i, { caption: e.target.value })} />
            </>
          ) : (
            <Textarea label={kinds[block.type]} value={block.value} onChange={(e) => patch(i, { value: e.target.value })} />
          )}
          <div className="flex gap-2">
            {block.type !== "image" && block.type !== "heading" && (
              <Button type="button" size="sm" variant="glass" onClick={() => patch(i, { value: `${block.value} [متن پیوند](https://)` })}>
                افزودن پیوند
              </Button>
            )}
            <Button type="button" size="sm" variant="outline" disabled={i === 0} onClick={() => setBlocks((prev) => {
              const next = [...prev];
              [next[i - 1], next[i]] = [next[i], next[i - 1]];
              return next;
            })}>
              بالا
            </Button>
            <Button type="button" size="sm" variant="danger" onClick={() => setBlocks((prev) => prev.filter((_, j) => j !== i))}>
              حذف بخش
            </Button>
          </div>
        </div>
      ))}

      <div className="flex flex-wrap gap-2">
        {(["heading", "text", "list", "hint"] as const).map((type) => (
          <Button key={type} type="button" size="sm" variant="glass" onClick={() => setBlocks((prev) => [...prev, { type, value: "", caption: "" }])}>
            + {kinds[type].split(" ")[0]}
          </Button>
        ))}
      </div>
      <label className="text-sm">
        + تصویر
        <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => {
          upload(e.target.files?.[0], (url) => setBlocks((prev) => [...prev, { type: "image", value: url, caption: "" }]));
          e.target.value = "";
        }} />
      </label>
    </div>
  );
}
