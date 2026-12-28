/**
 * Code Empire - Registration
 *
 * Checks a course request and emails it.
 */

import { db } from "./db.ts";
import { sendRegistration } from "./mail.ts";
import { allow } from "./security.ts";

const CLASSES: Record<string, string> = {
  "private-online": "خصوصی آنلاین",
  "private-offline": "خصوصی آفلاین",
  "group-online": "گروهی آنلاین",
};

type Field = (key: string, max?: number) => string;

export async function register(field: Field, ip: string) {
  if (field("website")) return 200;
  if (!(await allow(`register:${ip}`, 5))) return 429;

  const name = field("name", 100);
  const phone = field("phone", 11);
  const email = field("email", 120);
  const classType = field("classType");

  const row = await db
    .prepare("SELECT data FROM courses WHERE slug = ?")
    .get(field("course", 100));
  const course = row ? JSON.parse(String(row.data)) : null;

  if (
    !course?.classTypes.some((item: { id: string }) => item.id === classType) ||
    name.length < 3 ||
    !/^09\d{9}$/.test(phone) ||
    (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
  ) {
    return 400;
  }

  await sendRegistration(
    [
      `دوره: ${course.title}`,
      `نوع کلاس: ${CLASSES[classType]}`,
      `نام: ${name}`,
      `موبایل: ${phone}`,
      `ایمیل: ${email || "-"}`,
      `سن: ${field("age", 3) || "-"}`,
      "",
      field("note", 1000),
    ].join("\n"),
    email || undefined,
  );

  return 200;
}
