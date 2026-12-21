/**
 * Code Empire - Panel
 *
 * Protected profile page for every staff role.
 */

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Badge, Button, Card, Input, useToast } from "dara-ui";
import { Textarea } from "@/components/Textarea";
import { usePageTitle } from "@/hooks/usePageTitle";
import { api } from "@/lib/api";
import BlogPanel from "./BlogPanel";
import CoursePanel from "./CoursePanel";
import UsersPanel from "./UsersPanel";

interface User {
  email: string;
  name: string;
  bio: string;
  role: "author" | "instructor" | "admin";
}

const roles = { author: "نویسنده", instructor: "مدرس", admin: "مدیر" };

export default function PanelPage() {
  usePageTitle("پنل");

  const navigate = useNavigate();
  const toast = useToast();
  const [user, setUser] = useState<User | null>();

  useEffect(() => {
    api<User>("/me")
      .then(setUser)
      .catch(() => setUser(null));
  }, []);

  if (user === undefined) return null;
  if (user === null) return <Navigate to="/panel/login" replace />;

  const save = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await api("/me", "PUT", { name: user.name, bio: user.bio });
      toast.success("پروفایل ذخیره شد");
    } catch {
      toast.error("ذخیره انجام نشد");
    }
  };

  const logout = async () => {
    try {
      await api("/auth/logout", "POST");
      navigate("/panel/login");
    } catch {
      toast.error("خروج انجام نشد");
    }
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 px-5 py-10">
      <Card glow="primary" padding="lg">
        <form onSubmit={save} className="flex flex-col gap-5">
          <div className="flex items-center justify-between gap-3">
            <Badge variant="primary" glow>
              {roles[user.role]}
            </Badge>
            <span dir="ltr" className="text-sm">
              {user.email}
            </span>
          </div>

          <Input
            fullWidth
            label="نام"
            value={user.name}
            onChange={(e) => setUser({ ...user, name: e.target.value })}
          />
          <Textarea
            label="درباره من"
            maxLength={500}
            value={user.bio}
            onChange={(e) => setUser({ ...user, bio: e.target.value })}
          />

          <Button type="submit" variant="primary" fullWidth>
            ذخیره پروفایل
          </Button>
          <Button type="button" variant="outline" fullWidth onClick={logout}>
            خروج
          </Button>
        </form>
      </Card>

      {user.role === "admin" && <UsersPanel />}
      {user.role !== "instructor" && <BlogPanel role={user.role} />}
      {user.role !== "author" && <CoursePanel />}
    </main>
  );
}
