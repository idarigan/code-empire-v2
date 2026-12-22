/**
 * Code Empire - Profile
 *
 * Edit name and bio, and change email with a code.
 */

import { useState } from "react";
import { Button, Card, Input, useToast } from "dara-ui";
import { Textarea } from "@/components/Textarea";
import { api } from "@/lib/api";
import type { User } from "./types";

interface ProfileProps {
  user: User;
  onChange: (user: User) => void;
}

export default function Profile({ user, onChange }: ProfileProps) {
  const toast = useToast();
  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(user.bio);
  const [email, setEmail] = useState("");
  const [secret, setSecret] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);

  const run = async (task: () => Promise<void>) => {
    try {
      await task();
    } catch {
      toast.error("انجام نشد؛ اطلاعات را بررسی کن");
    }
  };

  const save = () =>
    run(async () => {
      await api("/me", "PUT", { name, bio });
      onChange({ ...user, name, bio });
      toast.success("پروفایل ذخیره شد");
    });

  const changeEmail = () =>
    run(async () => {
      if (!sent) {
        await api("/me/email", "POST", { email, secret });
        setSent(true);
        return;
      }
      await api("/me/email/verify", "POST", { email, code });
      onChange({ ...user, email: email.trim().toLowerCase() });
      setSent(false);
      setEmail("");
      setSecret("");
      setCode("");
      toast.success("ایمیل تغییر کرد");
    });

  return (
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <Card glow="primary" padding="lg" className="flex flex-col gap-4">
        <h2 className="font-heading text-xl font-bold">مشخصات</h2>
        <Input fullWidth label="نام" value={name} onChange={(e) => setName(e.target.value)} />
        <Textarea label="درباره من" maxLength={500} value={bio} onChange={(e) => setBio(e.target.value)} />
        <Button type="button" variant="primary" onClick={save}>ذخیره</Button>
      </Card>

      <Card glow="secondary" padding="lg" className="flex flex-col gap-4">
        <h2 className="font-heading text-xl font-bold">ایمیل</h2>
        <p dir="ltr" className="text-sm">{user.email}</p>
        {user.role === "admin" ? (
          <p className="text-sm text-[var(--color-text-secondary)]">
            ایمیل مدیر فقط از تنظیمات سرور تغییر می‌کند.
          </p>
        ) : (
          <>
            <Input fullWidth dir="ltr" type="email" label="ایمیل جدید" value={email} disabled={sent} onChange={(e) => setEmail(e.target.value)} />
            {sent ? (
              <Input fullWidth dir="ltr" label="کد ارسال شده" maxLength={6} value={code} onChange={(e) => setCode(e.target.value)} />
            ) : (
              <Input fullWidth dir="ltr" type="password" label="رمز فعلی" value={secret} onChange={(e) => setSecret(e.target.value)} />
            )}
            <Button type="button" variant="secondary" onClick={changeEmail}>
              {sent ? "تایید ایمیل" : "دریافت کد"}
            </Button>
          </>
        )}
      </Card>
    </div>
  );
}
