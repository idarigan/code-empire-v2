/**
 * Code Empire - Panel login
 *
 * Staff and admin sign in, email code and password setup.
 */

import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Card, Input, useToast } from "dara-ui";
import { Brand } from "@/components/Brand";
import { usePageTitle } from "@/hooks/usePageTitle";
import { api } from "@/lib/api";

type Mode = "staff" | "admin" | "reset";

const modes: { value: Mode; label: string }[] = [
  { value: "staff", label: "نویسنده / مدرس" },
  { value: "admin", label: "مدیر" },
  { value: "reset", label: "تعیین رمز" },
];

export default function LoginPage() {
  usePageTitle("ورود به پنل");

  const navigate = useNavigate();
  const toast = useToast();
  const [mode, setMode] = useState<Mode>("staff");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState("");
  const [secret, setSecret] = useState("");
  const [code, setCode] = useState("");

  const restart = (next: Mode) => {
    setMode(next);
    setSent(false);
    setSecret("");
    setCode("");
  };

  // ============================================
  // Submit
  // ============================================

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);

    try {
      if (mode === "reset" && !sent) {
        await api("/auth/password/request", "POST", { email });
        setSent(true);
      } else if (mode === "reset") {
        await api("/auth/password/reset", "POST", { email, code, secret });
        toast.success("رمز ثبت شد؛ حالا وارد شو");
        restart("staff");
      } else if (!sent) {
        await api("/auth/login", "POST", { email, secret, mode });
        setSent(true);
      } else {
        await api("/auth/verify", "POST", { email, code });
        navigate("/panel");
      }
    } catch (error) {
      toast.error(
        error instanceof Error && error.message === "429"
          ? "تلاش زیاد بود؛ 15 دقیقه دیگر امتحان کن"
          : "اطلاعات وارد شده پذیرفته نشد",
      );
    } finally {
      setBusy(false);
    }
  };

  // ============================================
  // View
  // ============================================

  const showSecret = mode === "reset" ? sent : !sent;

  return (
    <main className="flex min-h-screen items-center justify-center px-5">
      <Card glow="primary" padding="lg" className="w-full max-w-md">
        <form onSubmit={submit} className="flex flex-col gap-5">
          <Brand className="self-center" />

          <div className="flex justify-center gap-2">
            {modes.map((item) => (
              <Button
                key={item.value}
                type="button"
                size="sm"
                variant={mode === item.value ? "primary" : "glass"}
                aria-pressed={mode === item.value}
                onClick={() => restart(item.value)}
              >
                {item.label}
              </Button>
            ))}
          </div>

          <Input
            fullWidth
            required
            dir="ltr"
            type="email"
            label="ایمیل"
            value={email}
            disabled={sent}
            onChange={(e) => setEmail(e.target.value)}
          />

          {showSecret && (
            <Input
              fullWidth
              required
              dir="ltr"
              type="password"
              minLength={mode === "reset" ? 12 : undefined}
              label={
                mode === "admin"
                  ? "ADMIN KEY"
                  : mode === "reset"
                    ? "رمز جدید (حداقل 12 نویسه)"
                    : "رمز عبور"
              }
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
            />
          )}

          {sent && (
            <Input
              fullWidth
              required
              dir="ltr"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              label="کد ارسال شده به ایمیل"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          )}

          <Button type="submit" variant="primary" fullWidth loading={busy}>
            {sent ? "تایید" : "دریافت کد"}
          </Button>

          {sent && (
            <Button type="button" variant="outline" fullWidth onClick={() => restart(mode)}>
              شروع دوباره
            </Button>
          )}
        </form>
      </Card>
    </main>
  );
}
