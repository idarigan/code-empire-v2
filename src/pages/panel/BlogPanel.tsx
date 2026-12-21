/**
 * Code Empire - Blog panel
 *
 * Post list and block editor.
 */

import { useCallback, useEffect, useState } from "react";
import { Button, Card, Dropdown, Input, useToast } from "dara-ui";
import { api, upload as send } from "@/lib/api";
import BlockEditor from "./BlockEditor";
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
  const [writers, setWriters] = useState<{ value: string; label: string }[]>([]);
  const [form, setForm] = useState(empty);
  const [blocks, setBlocks] = useState<Block[]>([]);

  const load = useCallback(() => {
    api<Post[]>("/posts")
      .then(setPosts)
      .catch(() => setPosts([]));
  }, []);

  const loadWriters = () => {
    if (role !== "admin") return;
    api<{ id: number; name: string; role: string }[]>("/users")
      .then((users) =>
        setWriters(
          users
            .filter((u) => u.role !== "instructor")
            .map((u) => ({ value: String(u.id), label: u.name })),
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
    loadWriters();
    setForm(
      post
        ? { ...post, readTime: String(post.readTime), authorId: String(post.authorId ?? "") }
        : empty,
    );
    setBlocks(post ? JSON.parse(post.body) : []);
  };

  const save = async () => {
    try {
      await api(form.id ? `/posts/${form.id}` : "/posts", form.id ? "PUT" : "POST", {
        ...form,
        body: JSON.stringify(blocks),
      });
      toast.success("مقاله ذخیره شد");
      edit();
      load();
    } catch {
      toast.error("ذخیره نشد؛ عنوان، نشانی، نویسنده و محتوا را بررسی کن");
    }
  };

  const remove = async (id: number) => {
    if (!window.confirm("این مقاله حذف شود؟")) return;
    try {
      await api(`/posts/${id}`, "DELETE");
      edit();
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

      {posts.map((post) => (
        <div key={post.id} className="flex items-center gap-2 text-sm">
          <span className="flex-1">{post.title}</span>
          <Button type="button" size="sm" variant="glass" onClick={() => edit(post)}>
            ویرایش
          </Button>
          <Button type="button" size="sm" variant="danger" onClick={() => remove(post.id)}>
            حذف
          </Button>
        </div>
      ))}
      <Button type="button" variant="outline" onClick={() => edit()}>
        مقاله جدید
      </Button>

      {text("title", "عنوان")}
      {text("slug", "نشانی انگلیسی (my-first-post)", true)}
      {text("excerpt", "خلاصه")}
      {text("tags", "برچسب‌ها (با ویرگول جدا کن)")}
      {text("readTime", "زمان مطالعه (دقیقه)", true)}
      <Dropdown fullWidth label="دسته‌بندی" options={categories} value={form.category} onChange={(v) => set("category", v)} />
      {role === "admin" && (
        <div onPointerEnter={() => !writers.length && loadWriters()} onFocus={() => !writers.length && loadWriters()}>
          <Dropdown fullWidth label="نویسنده" options={writers} value={form.authorId} onChange={(v) => set("authorId", v)} />
        </div>
      )}

      <label className="text-sm">
        تصویر بندانگشتی
        <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => upload(e.target.files?.[0], (url) => set("thumbnail", url))} />
      </label>
      {form.thumbnail && <img src={form.thumbnail} alt="" className="max-h-40 self-start" />}

      <BlockEditor blocks={blocks} setBlocks={setBlocks} />

      <Button type="button" variant="primary" onClick={save}>
        ذخیره مقاله
      </Button>
    </Card>
  );
}
