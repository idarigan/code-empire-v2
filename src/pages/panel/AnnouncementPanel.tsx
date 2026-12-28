/**
 * Code Empire - Announcement panel
 *
 * Publish or remove the site banner.
 */

import { useEffect, useState } from "react";
import type { ComponentProps } from "react";
import { AnnouncementBanner, Button, Card, Input, useToast } from "dara-ui";
import { api, upload } from "@/lib/api";

const empty = {
  title: "",
  description: "",
  badge: "",
  actionLabel: "",
  href: "",
  image: "",
  expires: "",
};

const toLocal = (time: number) =>
  new Date(time - new Date(time).getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);

export default function AnnouncementPanel() {
  const toast = useToast();
  const [form, setForm] = useState(empty);

  useEffect(() => {
    api<(typeof empty & { expires: number }) | null>("/announcement")
      .then((data) => {
        if (data) setForm({ ...data, expires: toLocal(data.expires) });
      })
      .catch(() => toast.error("اطلاعیه دریافت نشد"));
  }, []);

  // ============================================
  // Actions
  // ============================================

  const set = (key: keyof typeof empty, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const save = async () => {
    try {
      await api("/announcement", "PUT", {
        ...form,
        expires: String(new Date(form.expires).getTime()),
      });
      toast.success("اطلاعیه منتشر شد");
    } catch {
      toast.error("عنوان، پیوند و زمان پایان را بررسی کن");
    }
  };

  const remove = async () => {
    try {
      await api("/announcement", "DELETE");
      setForm(empty);
      toast.success("اطلاعیه حذف شد");
    } catch {
      toast.error("حذف انجام نشد");
    }
  };

  // ============================================
  // View
  // ============================================

  const text = (key: keyof typeof empty, label: string, type = "text") => (
    <Input
      fullWidth
      dir={key === "href" || key === "expires" ? "ltr" : "rtl"}
      type={type as ComponentProps<typeof Input>["type"]}
      label={label}
      value={form[key]}
      onChange={(e) => set(key, e.target.value)}
    />
  );

  return (
    <Card padding="lg" className="flex flex-col gap-4">
      <h2 className="font-heading text-xl font-bold">اطلاعیه سایت</h2>

      {form.title && (
        <AnnouncementBanner
          key={form.title}
          id="panel-preview"
          fixed={false}
          dismissible={false}
          title={form.title}
          description={form.description}
          badge={form.badge}
          image={form.image || undefined}
          href={form.href}
          actionLabel={form.actionLabel}
        />
      )}

      {text("title", "عنوان")}
      {text("description", "توضیح")}
      {text("badge", "برچسب کوچک (اختیاری)")}
      {text("actionLabel", "متن دکمه (اختیاری)")}
      {text("href", "پیوند دکمه (https:// یا /courses)")}
      {text("expires", "زمان پایان", "datetime-local")}

      <label className="cursor-pointer text-sm text-[var(--color-primary)]">
        تصویر پس‌زمینه (اختیاری)
        <input
          type="file"
          hidden
          accept="image/png,image/jpeg,image/webp"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) {
              upload(file)
                .then((url) => set("image", url))
                .catch(() => toast.error("آپلود نشد"));
            }
          }}
        />
      </label>
      {form.image && (
        <Button type="button" size="sm" variant="outline" onClick={() => set("image", "")}>
          حذف تصویر
        </Button>
      )}

      <Button type="button" variant="primary" onClick={save}>انتشار</Button>
      <Button type="button" variant="danger" onClick={remove}>حذف اطلاعیه</Button>
    </Card>
  );
}
