/**
 * Code Empire - Course panel
 *
 * Course list, editor and percentage discounts.
 */

import { useCallback, useEffect, useState } from "react";
import { Badge, Button, Card, Dropdown, Input, Progress, useToast } from "dara-ui";
import { Textarea } from "@/components/Textarea";
import { api, upload } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import BlockEditor from "./BlockEditor";
import EditorShell from "./EditorShell";
import type { Block } from "./BlockEditor";

// ============================================
// Config
// ============================================

const categories = [
  { value: "web", label: "برنامه‌نویسی وب" },
  { value: "software", label: "نرم‌افزار" },
  { value: "game", label: "بازی‌سازی" },
];

const classes = [
  { id: "private-online", label: "خصوصی آنلاین" },
  { id: "private-offline", label: "خصوصی آفلاین" },
  { id: "group-online", label: "گروهی آنلاین" },
];

const scopes = [
  { value: "category", label: "دسته‌ی انتخاب شده" },
  { value: "all", label: "همه دوره‌ها" },
];

interface Data {
  title: string;
  summary: string;
  prerequisite: string;
  logo: string;
  overview: string;
  price: number;
  sessions: number;
  capacity: number;
  enrolled: number;
  outcomes: string[];
  classTypes: { id: string; price?: number }[];
  faq: { question: string; answer: string }[];
  blocks: Block[];
}

interface Row {
  id: number;
  slug: string;
  category: string;
  discount: number;
  data: string;
}

const emptyData: Data = {
  title: "", summary: "", prerequisite: "", logo: "", overview: "",
  price: 0, sessions: 0, capacity: 0, enrolled: 0,
  outcomes: [], classTypes: [], faq: [], blocks: [],
};

export default function CoursePanel() {
  const toast = useToast();
  const [rows, setRows] = useState<Row[]>([]);
  const [id, setId] = useState(0);
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("web");
  const [data, setData] = useState(emptyData);
  const [percent, setPercent] = useState("");
  const [scope, setScope] = useState("all");

  const [open, setOpen] = useState(false);

  const load = useCallback(() => {
    api<Row[]>("/courses")
      .then(setRows)
      .catch(() => setRows([]));
  }, []);

  useEffect(load, [load]);

  const set = <K extends keyof Data>(key: K, value: Data[K]) =>
    setData((prev) => ({ ...prev, [key]: value }));

  const setBlocks = (next: Block[] | ((prev: Block[]) => Block[])) =>
    setData((prev) => ({
      ...prev,
      blocks: typeof next === "function" ? next(prev.blocks) : next,
    }));

  // ============================================
  // Actions
  // ============================================

  const edit = (row?: Row) => {
    setOpen(true);
    setId(row?.id ?? 0);
    setSlug(row?.slug ?? `course-${Date.now().toString(36)}`);
    setCategory(row?.category ?? "web");
    setData(row ? JSON.parse(row.data) : { ...emptyData, blocks: [{ type: "text", value: "", caption: "" }] });
  };

  const run = async (task: () => Promise<unknown>, done: string) => {
    try {
      await task();
      toast.success(done);
      load();
    } catch {
      toast.error("انجام نشد؛ اطلاعات را بررسی کن");
    }
  };

  const save = () =>
    run(async () => {
      await api(id ? `/courses/${id}` : "/courses", id ? "PUT" : "POST", {
        slug,
        category,
        data: JSON.stringify(data),
      });
      setOpen(false);
    }, "دوره ذخیره شد");

  const remove = (row: Row) => {
    if (!window.confirm("این دوره حذف شود؟")) return;
    run(async () => {
      await api(`/courses/${row.id}`, "DELETE");
      setOpen(false);
    }, "دوره حذف شد");
  };

  const discount = () => {
    if (scope === "course" && !id) return toast.error("اول یک دوره را باز کن");
    if (scope === "all" && !window.confirm("برای همه دوره‌ها اعمال شود؟")) return;

    const target =
      scope === "category" ? category : rows.find((r) => r.id === id)?.slug;

    run(
      () => api("/discounts", "POST", { scope, target, percent }),
      "تخفیف اعمال شد",
    );
  };

  const single = (row: Row) => {
    const value = window.prompt("درصد تخفیف (0 برای حذف)", String(row.discount));
    if (value === null) return;

    run(
      () => api("/discounts", "POST", { scope: "course", target: row.slug, percent: value }),
      "تخفیف اعمال شد",
    );
  };

  const reprice = (direction: 1 | -1) => {
    const value = Number(percent);
    if (!Number.isInteger(value) || value <= 0) return toast.error("یک درصد صحیح وارد کن");

    const where =
      scope === "all" ? "همه دوره‌ها" : categories.find((c) => c.value === category)?.label;
    const action = direction > 0 ? "افزایش" : "کاهش";
    if (!window.confirm(`${action} دائمی ${value}٪ قیمت ${where}؟`)) return;

    run(
      () => api("/prices", "POST", { scope, target: category, percent: String(value * direction) }),
      "قیمت‌ها تغییر کرد",
    );
  };

  // ============================================
  // View
  // ============================================

  const text = (key: "title" | "summary" | "prerequisite", label: string) => (
    <Input fullWidth label={label} value={data[key]} onChange={(e) => set(key, e.target.value)} />
  );

  const count = (key: "price" | "sessions" | "capacity" | "enrolled", label: string) => (
    <Input fullWidth dir="ltr" type="number" min={0} label={label} value={String(data[key])} onChange={(e) => set(key, Number(e.target.value))} />
  );

  return (
    <Card padding="lg" className="flex flex-col gap-4">
      <h2 className="font-heading text-xl font-bold">دوره‌ها</h2>

      {!open && (
        <>
          <Button type="button" variant="primary" className="self-start" onClick={() => edit()}>
            + دوره جدید
          </Button>
          {rows.length === 0 && <p className="text-sm">هنوز دوره‌ای نیست.</p>}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {rows.map((row) => {
              const course: Data = JSON.parse(row.data);
              const price = Math.round(course.price * (1 - row.discount / 100));
              return (
                <Card key={row.id} float glow="secondary" className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    {course.logo && <img src={course.logo} alt="" className="h-12 w-12 object-contain" />}
                    <Badge variant="primary" size="sm">{categories.find((c) => c.value === row.category)?.label}</Badge>
                    {row.discount > 0 && <Badge variant="warning" size="sm" glow>{row.discount}٪</Badge>}
                  </div>
                  <h3 className="font-heading font-bold">{course.title}</h3>
                  <p className="flex-1 text-sm text-[var(--color-text-secondary)]">{course.summary}</p>
                  <Progress value={course.capacity ? Math.round((course.enrolled / course.capacity) * 100) : 0} size="sm" color="gradient" />
                  <p className="text-sm">
                    {row.discount > 0 && <s className="me-2 opacity-60">{formatPrice(course.price)}</s>}
                    <strong>{formatPrice(price)}</strong>
                  </p>
                  <div className="flex gap-2">
                    <Button type="button" size="sm" variant="secondary" onClick={() => single(row)}>تخفیف</Button>
                    <Button type="button" size="sm" variant="glass" onClick={() => edit(row)}>ویرایش</Button>
                    <Button type="button" size="sm" variant="danger" onClick={() => remove(row)}>حذف</Button>
                  </div>
                </Card>
              );
            })}
          </div>
        </>
      )}

      {!open && (
        <div className="grid items-end gap-3 rounded-[var(--radius-md)] border border-[var(--color-border-secondary)] p-4 md:grid-cols-4">
          <Input fullWidth dir="ltr" type="number" min={0} max={100} label="درصد" value={percent} onChange={(e) => setPercent(e.target.value)} />
          <Dropdown fullWidth label="اعمال روی" options={scopes} value={scope} onChange={setScope} />
          {scope === "category" && (
            <Dropdown fullWidth label="دسته" options={categories} value={category} onChange={setCategory} />
          )}
          <Button type="button" variant="secondary" onClick={discount}>اعمال تخفیف</Button>
          <div className="flex flex-wrap gap-2 md:col-span-full">
            <Button type="button" variant="outline" onClick={() => reprice(1)}>افزایش قیمت</Button>
            <Button type="button" variant="outline" onClick={() => reprice(-1)}>کاهش قیمت</Button>
          </div>
        </div>
      )}

      {open && (
        <EditorShell
          title={data.title}
          blocks={data.blocks}
          onBack={() => { setOpen(false); setId(0); }}
          onSave={save}
          side={
            <>
              <Dropdown fullWidth label="دسته‌بندی" options={categories} value={category} onChange={setCategory} />
              <label className="cursor-pointer rounded-[var(--radius-md)] border border-dashed border-[var(--color-border-primary)] p-3 text-center text-sm">
                {data.logo ? <img src={data.logo} alt="" className="mx-auto h-24 object-contain" /> : "+ لوگوی دوره"}
                <input type="file" hidden accept="image/png,image/jpeg,image/webp" onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) upload(file).then((url) => set("logo", url)).catch(() => toast.error("آپلود نشد"));
                }} />
              </label>
              {count("price", "قیمت (تومان)")}
              {count("sessions", "تعداد جلسه")}
              {count("capacity", "ظرفیت")}
              {count("enrolled", "شرکت‌کننده فعلی")}
              {text("prerequisite", "پیش‌نیاز")}
              <span className="text-sm">نوع کلاس‌ها</span>
              {classes.map((item) => {
                const chosen = data.classTypes.find((c) => c.id === item.id);
                return (
                  <div key={item.id} className="flex flex-col gap-2">
                    <Button type="button" size="sm" variant={chosen ? "primary" : "glass"} aria-pressed={Boolean(chosen)} onClick={() => set("classTypes", chosen ? data.classTypes.filter((c) => c !== chosen) : [...data.classTypes, { id: item.id }])}>
                      {item.label}
                    </Button>
                    {chosen && (
                      <Input fullWidth dir="ltr" type="number" min={0} label="قیمت جدا (اختیاری)" value={String(chosen.price ?? "")} onChange={(e) => set("classTypes", data.classTypes.map((c) => (c.id === item.id ? { id: c.id, price: e.target.value ? Number(e.target.value) : undefined } : c)))} />
                    )}
                  </div>
                );
              })}
              <Input fullWidth dir="ltr" label="نشانی انگلیسی" value={slug} onChange={(e) => setSlug(e.target.value)} />
            </>
          }
        >
          <input dir="auto" className="w-full bg-transparent font-heading text-3xl font-bold leading-[1.8] outline-none" placeholder="عنوان دوره..." value={data.title} onChange={(e) => set("title", e.target.value)} />
          {text("summary", "زیرعنوان")}
          <Textarea label="معرفی دوره" value={data.overview} onChange={(e) => set("overview", e.target.value)} />
          <Textarea label="چه چیزی یاد می‌گیری (هر خط یک مورد)" value={data.outcomes.join("\n")} onChange={(e) => set("outcomes", e.target.value.split("\n"))} />

          <h3 className="font-heading font-bold">محتوای دوره</h3>
          <BlockEditor blocks={data.blocks} setBlocks={setBlocks} />

          <h3 className="font-heading font-bold">پرسش‌های متداول</h3>
          {data.faq.map((item, i) => (
            <Card key={i} padding="md" className="flex flex-col gap-2">
              <Input fullWidth label="پرسش" value={item.question} onChange={(e) => set("faq", data.faq.map((f, j) => (j === i ? { ...f, question: e.target.value } : f)))} />
              <Textarea label="پاسخ" value={item.answer} onChange={(e) => set("faq", data.faq.map((f, j) => (j === i ? { ...f, answer: e.target.value } : f)))} />
              <Button type="button" size="sm" variant="danger" className="self-start" onClick={() => set("faq", data.faq.filter((_, j) => j !== i))}>حذف پرسش</Button>
            </Card>
          ))}
          <Button type="button" size="sm" variant="glass" onClick={() => set("faq", [...data.faq, { question: "", answer: "" }])}>+ پرسش</Button>
        </EditorShell>
      )}
    </Card>
  );
}
