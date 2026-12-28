/**
 * Code Empire - Registration page
 *
 * Step by step course request.
 */

import { useState } from "react";
import type { FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Button,
  Card,
  Dropdown,
  Input,
  Progress,
  SuccessIcon,
  useToast,
} from "dara-ui";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { Textarea } from "@/components/Textarea";
import { courses } from "@/config/courses";
import { courseText } from "@/content/courses";
import { journey } from "@/content/home";
import { registerHero } from "@/content/register";
import { usePageTitle } from "@/hooks/usePageTitle";
import { api } from "@/lib/api";
import { cn } from "@/lib/cn";
import { toLatinDigits } from "@/lib/validation";

const steps = ["انتخاب دوره", "مشخصات", "تایید و ارسال"];

export default function RegisterPage() {
  usePageTitle(registerHero.metaTitle);

  const toast = useToast();
  const [params] = useSearchParams();
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [form, setForm] = useState({
    course: courses.some((c) => c.slug === params.get("course"))
      ? String(params.get("course"))
      : "",
    classType: "",
    name: "",
    phone: "",
    email: "",
    age: "",
    note: "",
    website: "",
  });

  const set = (key: keyof typeof form, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const course = courses.find((c) => c.slug === form.course);
  const offered = (
    course?.classTypes ?? [{ id: "private-online" }, { id: "private-offline" }]
  ).map((item) => item.id as string);
  const classes = journey.classes.filter((item) => offered.includes(item.id));
  const classLabel = classes.find((c) => c.id === form.classType)?.label;

  // ============================================
  // Submit
  // ============================================

  const next = async (event: FormEvent) => {
    event.preventDefault();

    if (step === 0 && (!course || !classLabel)) {
      return toast.error("دوره و نوع کلاس را انتخاب کن");
    }
    if (
      step === 1 &&
      (form.name.trim().length < 3 || !/^09\d{9}$/.test(form.phone))
    ) {
      return toast.error("نام و شماره موبایل (09...) را درست وارد کن");
    }
    if (step < 2) return setStep(step + 1);

    setBusy(true);
    try {
      await api("/register", "POST", form);
      setDone(true);
    } catch {
      toast.error("ارسال نشد؛ دوباره تلاش کن یا از تلگرام پیام بده");
    } finally {
      setBusy(false);
    }
  };

  // ============================================
  // View
  // ============================================

  const input = (
    key: "name" | "phone" | "email" | "age",
    label: string,
    type: "text" | "tel" | "email" = "text",
  ) => (
    <Input
      fullWidth
      dir={key === "name" ? "rtl" : "ltr"}
      type={type}
      label={label}
      value={form[key]}
      onChange={(e) =>
        set(
          key,
          key === "phone" ? toLatinDigits(e.target.value) : e.target.value,
        )
      }
    />
  );

  return (
    <>
      <PageHero
        eyebrow={registerHero.eyebrow}
        title={registerHero.title}
        subtitle={registerHero.subtitle}
      />

      <Section className="pt-0 md:pt-0">
        <Card glow="primary" padding="lg" className="mx-auto max-w-2xl">
          {done ? (
            <div className="flex flex-col items-center gap-4 py-8 text-center">
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[var(--color-primary-solid)] text-white shadow-[var(--shadow-glow-primary)]">
                <SuccessIcon className="h-10 w-10" />
              </span>
              <h2 className="text-gradient-primary font-heading text-3xl font-bold">
                درخواستت ثبت شد
              </h2>
              <p className="text-sm text-[var(--color-text-secondary)]">
                به‌زودی برای هماهنگی باهات تماس می‌گیریم.
              </p>
            </div>
          ) : (
            <form onSubmit={next} noValidate className="flex flex-col gap-6">
              <ol className="flex justify-between">
                {steps.map((label, i) => (
                  <li
                    key={label}
                    className="flex flex-1 flex-col items-center gap-2 text-xs"
                  >
                    <span
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-full border font-bold transition-all",
                        i <= step
                          ? "border-transparent bg-[var(--color-primary-solid)] text-white shadow-[var(--shadow-glow-primary)]"
                          : "border-[var(--color-border-primary)]",
                      )}
                    >
                      {i < step ? "✓" : i + 1}
                    </span>
                    {label}
                  </li>
                ))}
              </ol>
              <Progress value={(step / 2) * 100} size="sm" color="gradient" />

              {step === 0 && (
                <>
                  <Dropdown
                    fullWidth
                    searchable
                    label="دوره"
                    placeholder="دوره را انتخاب کن"
                    options={courses.map((c) => ({
                      value: c.slug,
                      label: courseText[c.slug]?.title ?? c.slug,
                    }))}
                    value={form.course}
                    onChange={(value) =>
                      setForm((prev) => ({
                        ...prev,
                        course: value,
                        classType: "",
                      }))
                    }
                  />
                  {course && (
                    <div className="flex flex-wrap gap-2">
                      {classes.map((item) => (
                        <Button
                          key={item.id}
                          type="button"
                          variant={
                            form.classType === item.id ? "primary" : "glass"
                          }
                          aria-pressed={form.classType === item.id}
                          onClick={() => set("classType", item.id)}
                        >
                          {item.label}
                        </Button>
                      ))}
                    </div>
                  )}
                </>
              )}

              {step === 1 && (
                <>
                  {input("name", "نام و نام خانوادگی")}
                  {input("phone", "شماره موبایل", "tel")}
                  {input("email", "ایمیل (اختیاری)", "email")}
                  {input("age", "سن (اختیاری)")}
                  <Textarea
                    label="توضیحات (اختیاری)"
                    maxLength={1000}
                    value={form.note}
                    onChange={(e) => set("note", e.target.value)}
                  />
                  <input
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="hidden"
                    value={form.website}
                    onChange={(e) => set("website", e.target.value)}
                  />
                </>
              )}

              {step === 2 && (
                <dl className="flex flex-col gap-3 text-sm">
                  {[
                    ["دوره", courseText[form.course]?.title],
                    ["نوع کلاس", classLabel],
                    ["نام", form.name],
                    ["موبایل", form.phone],
                    ["ایمیل", form.email || "-"],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="flex justify-between gap-4 border-b border-[var(--color-border-secondary)] pb-2"
                    >
                      <dt className="text-[var(--color-text-tertiary)]">
                        {label}
                      </dt>
                      <dd dir="auto">{value}</dd>
                    </div>
                  ))}
                </dl>
              )}

              <div className="flex gap-3">
                {step > 0 && (
                  <Button
                    type="button"
                    variant="outline"
                    fullWidth
                    onClick={() => setStep(step - 1)}
                  >
                    قبلی
                  </Button>
                )}
                <Button
                  type="submit"
                  variant="primary"
                  fullWidth
                  loading={busy}
                >
                  {step < 2 ? "بعدی" : "ارسال درخواست"}
                </Button>
              </div>
            </form>
          )}
        </Card>
      </Section>
    </>
  );
}
