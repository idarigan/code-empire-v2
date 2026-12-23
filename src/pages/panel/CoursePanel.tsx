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
  { value: "course", label: "دوره‌ی باز شده" },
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
  const [scope, setScope] = useState("course");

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
    setSlug(row?.slug ?? "");
    setCategory(row?.category ?? "web");
    setData(row ? JSON.parse(row.data) : emptyData);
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

      {scope === "category" && (
        <Dropdown fullWidth label="دسته‌ی تخفیف" options={categories} value={category} onChange={setCategory} />
      )}
      <Input fullWidth dir="ltr" type="number" min={0} max={100} label="درصد تخفیف (0 برای حذف)" value={percent} onChange={(e) => setPercent(e.target.value)} />
      <Dropdown fullWidth label="اعمال روی" options={scopes} value={scope} onChange={setScope} />
      <Button type="button" variant="secondary" onClick={discount}>اعمال تخفیف</Button>

      {open && (
        <>
          <Button type="button" variant="outline" className="self-start" onClick={() => { setOpen(false); setId(0); }}>
            بازگشت
          </Button>
      <Dropdown fullWidth label="دسته‌بندی" options={categories} value={category} onChange={setCategory} />
      <Input fullWidth dir="ltr" label="نشانی انگلیسی" value={slug} onChange={(e) => setSlug(e.target.value)} />
      {text("title", "عنوان")}
      {text("summary", "زیرعنوان")}
      {text("prerequisite", "پیش‌نیاز")}
      {count("price", "قیمت (تومان)")}
      {count("sessions", "تعداد جلسه")}
      {count("capacity", "ظرفیت")}
      {count("enrolled", "شرکت‌کننده فعلی")}

      <label className="text-sm">
        لوگو
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) upload(file).then((url) => set("logo", url)).catch(() => toast.error("آپلود نشد"));
          }}
        />
      </label>
      {data.logo && <img src={data.logo} alt="" className="h-20 self-start" />}

      {classes.map((item) => {
        const chosen = data.classTypes.find((c) => c.id === item.id);
        return (
          <div key={item.id} className="flex items-end gap-2">
            <Button
              type="button"
              variant={chosen ? "primary" : "glass"}
              aria-pressed={Boolean(chosen)}
              onClick={() => set("classTypes", chosen ? data.classTypes.filter((c) => c !== chosen) : [...data.classTypes, { id: item.id }])}
            >
              {item.label}
            </Button>
            {chosen && (
              <Input
                dir="ltr"
                type="number"
                min={0}
                label="قیمت جدا (اختیاری)"
                value={String(chosen.price ?? "")}
                onChange={(e) => set("classTypes", data.classTypes.map((c) => c.id === item.id ? { id: c.id, price: e.target.value ? Number(e.target.value) : undefined } : c))}
              />
            )}
          </div>
        );
      })}

      <Textarea label="معرفی دوره" value={data.overview} onChange={(e) => set("overview", e.target.value)} />
      <Textarea label="چه چیزی یاد می‌گیری (هر خط یک مورد)" value={data.outcomes.join("\n")} onChange={(e) => set("outcomes", e.target.value.split("\n"))} />

      <BlockEditor blocks={data.blocks} setBlocks={setBlocks} />

      {data.faq.map((item, i) => (
        <div key={i} className="flex flex-col gap-2">
          <Input fullWidth label="پرسش" value={item.question} onChange={(e) => set("faq", data.faq.map((f, j) => (j === i ? { ...f, question: e.target.value } : f)))} />
          <Textarea label="پاسخ" value={item.answer} onChange={(e) => set("faq", data.faq.map((f, j) => (j === i ? { ...f, answer: e.target.value } : f)))} />
          <Button type="button" size="sm" variant="danger" onClick={() => set("faq", data.faq.filter((_, j) => j !== i))}>حذف پرسش</Button>
        </div>
      ))}
      <Button type="button" size="sm" variant="glass" onClick={() => set("faq", [...data.faq, { question: "", answer: "" }])}>+ پرسش</Button>

      <Button type="button" variant="primary" onClick={save}>ذخیره دوره</Button>
        </>
      )}
    </Card>
  );
}
