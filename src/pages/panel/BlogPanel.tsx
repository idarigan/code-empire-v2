/**
 * Code Empire - Blog panel
 *
 * Post list and block editor.
 */

import { useCallback, useEffect, useState } from "react";
import type * as React from "react";
import { Badge, Button, Card, Dropdown, Input, useToast } from "dara-ui";
import { api, upload as send } from "@/lib/api";
import BlockEditor from "./BlockEditor";
import EditorShell from "./EditorShell";
import type { Block } from "./BlockEditor";

// ============================================
// Config
// ============================================

const categories = ["برنامه‌نویسی", "امپراتوری", "بازی ویدئویی", "تکنولوژی"].map(
  (value) => ({ value, label: value }),
);

const empty = {
  id: 0,
  title: "",
  slug: "",
  excerpt: "",
  category: categories[0].value,
  tags: "",
  readTime: "5",
  thumbnail: "",
  authorId: "",
};

type Post = Omit<typeof empty, "readTime" | "authorId"> & {
  readTime: number;
  authorId: number | null;
  body: string;
};

export default function BlogPanel({ role }: { role: "author" | "admin" }) {
  const toast = useToast();
  const [posts, setPosts] = useState<Post[]>([]);
  const [writers, setWriters] = useState<{ value: string; label: string; icon?: React.ReactNode }[]>([]);
  const [form, setForm] = useState(empty);
  const [blocks, setBlocks] = useState<Block[]>([]);

  const [open, setOpen] = useState(false);

  const load = useCallback(() => {
    api<Post[]>("/posts")
      .then(setPosts)
      .catch(() => setPosts([]));
  }, []);

  const loadWriters = () => {
    if (role !== "admin") return;
    api<{ id: number; name: string; displayName: string; avatar: string; role: string }[]>("/users")
      .then((users) =>
        setWriters(
          users
            .filter((u) => u.role !== "instructor")
            .map((u) => ({
              value: String(u.id),
              label: u.displayName || u.name,
              icon: u.avatar ? <img src={u.avatar} alt="" className="h-5 w-5 rounded-full object-cover" /> : undefined,
            })),
        ),
      )
      .catch(() => toast.error("فهرست نویسنده‌ها دریافت نشد"));
  };

  useEffect(load, [load]);

  const set = (key: keyof typeof empty, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  // ============================================
  // Actions
  // ============================================

  const upload = async (file: File | undefined, done: (url: string) => void) => {
    if (!file) return;
    try {
      done(await send(file));
    } catch {
      toast.error("تصویر png یا jpg یا webp تا 2 مگابایت");
    }
  };

  const edit = (post?: Post) => {
    setOpen(true);
    loadWriters();
    setForm(
      post
        ? { ...post, readTime: String(post.readTime), authorId: String(post.authorId ?? "") }
        : { ...empty, slug: `post-${Date.now().toString(36)}` },
    );
    setBlocks(post ? JSON.parse(post.body) : [{ type: "text", value: "", caption: "" }]);
  };

  const save = async () => {
    try {
      await api(form.id ? `/posts/${form.id}` : "/posts", form.id ? "PUT" : "POST", {
        ...form,
        body: JSON.stringify(blocks),
      });
      toast.success("مقاله ذخیره شد");
      setOpen(false);
      load();
    } catch {
      toast.error("ذخیره نشد؛ عنوان، نشانی، نویسنده و محتوا را بررسی کن");
    }
  };

  const remove = async (id: number) => {
    if (!window.confirm("این مقاله حذف شود؟")) return;
    try {
      await api(`/posts/${id}`, "DELETE");
      setOpen(false);
      load();
    } catch {
      toast.error("حذف انجام نشد");
    }
  };

  // ============================================
  // View
  // ============================================

  const text = (key: keyof typeof empty, label: string, ltr = false) => (
    <Input
      fullWidth
      dir={ltr ? "ltr" : "rtl"}
      label={label}
      value={String(form[key])}
      onChange={(e) => set(key, e.target.value)}
    />
  );

  return (
    <Card padding="lg" className="flex flex-col gap-4">
      <h2 className="font-heading text-xl font-bold">مقاله‌ها</h2>

      {!open && (
        <>
          <Button type="button" variant="primary" className="self-start" onClick={() => edit()}>
            + مقاله جدید
          </Button>
          {posts.length === 0 && <p className="text-sm">هنوز مقاله‌ای نیست.</p>}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {posts.map((post) => (
              <Card key={post.id} float glow="primary" className="flex flex-col gap-3">
                {post.thumbnail && (
                  <img src={post.thumbnail} alt="" className="aspect-video w-full rounded-[var(--radius-md)] object-cover" />
                )}
                <Badge variant="primary" size="sm" className="self-start">{post.category}</Badge>
                <h3 className="font-heading font-bold">{post.title}</h3>
                <p className="line-clamp-2 flex-1 text-sm text-[var(--color-text-secondary)]">{post.excerpt}</p>
                <div className="flex gap-2">
                  <Button type="button" size="sm" variant="glass" onClick={() => edit(post)}>ویرایش</Button>
                  <Button type="button" size="sm" variant="danger" onClick={() => remove(post.id)}>حذف</Button>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      {open && (
        <EditorShell
          title={form.title}
          blocks={blocks}
          onBack={() => setOpen(false)}
          onSave={save}
          side={
            <>
              <Dropdown fullWidth label="دسته‌بندی" options={categories} value={form.category} onChange={(v) => set("category", v)} />
              {role === "admin" && (
                <Dropdown fullWidth label="نویسنده" options={writers} value={form.authorId} onChange={(v) => set("authorId", v)} />
              )}
              <label className="cursor-pointer rounded-[var(--radius-md)] border border-dashed border-[var(--color-border-primary)] p-3 text-center text-sm">
                {form.thumbnail ? <img src={form.thumbnail} alt="" className="w-full rounded-[var(--radius-md)]" /> : "+ تصویر بندانگشتی"}
                <input type="file" hidden accept="image/png,image/jpeg,image/webp" onChange={(e) => upload(e.target.files?.[0], (url) => set("thumbnail", url))} />
              </label>
              {text("excerpt", "خلاصه")}
              {text("tags", "برچسب‌ها (با ویرگول)")}
              {text("readTime", "زمان مطالعه (دقیقه)", true)}
              {text("slug", "نشانی انگلیسی", true)}
            </>
          }
        >
          <input dir="auto" className="w-full bg-transparent font-heading text-3xl font-bold leading-[1.8] outline-none" placeholder="عنوان مقاله..." value={form.title} onChange={(e) => set("title", e.target.value)} />
          <BlockEditor blocks={blocks} setBlocks={setBlocks} />
        </EditorShell>
      )}
    </Card>
  );
}
