/**
 * Code Empire - Panel
 *
 * Sidebar dashboard for every staff role.
 */

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import {
  Button,
  DocsIcon,
  FolderIcon,
  HomeIcon,
  SettingsIcon,
  Sidebar,
  ThemeChanger,
  UserIcon,
  useToast,
} from "dara-ui";
import type { SidebarGroup } from "dara-ui";
import { Brand } from "@/components/Brand";
import { usePageTitle } from "@/hooks/usePageTitle";
import { api } from "@/lib/api";
import AnnouncementPanel from "./AnnouncementPanel";
import BlogPanel from "./BlogPanel";
import CoursePanel from "./CoursePanel";
import Overview from "./Overview";
import Profile from "./Profile";
import UsersPanel from "./UsersPanel";
import type { User } from "./types";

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

  const logout = async () => {
    try {
      await api("/auth/logout", "POST");
      navigate("/panel/login");
    } catch {
      toast.error("خروج انجام نشد");
    }
  };

  // ============================================
  // Menu
  // ============================================

  const page = (content: ReactNode) => (
    <div className="h-screen overflow-y-auto p-4 md:p-8">
      <div className="mb-5 flex justify-end gap-2">
        <ThemeChanger iconOnly size="sm" />
        <Button type="button" size="sm" variant="glass" onClick={() => navigate("/")}>
          سایت
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={logout}>
          خروج
        </Button>
      </div>
      {content}
    </div>
  );

  const content = [
    ...(user.role !== "instructor"
      ? [{ id: "blogs", label: "مقاله‌ها", icon: <DocsIcon />, content: page(<BlogPanel role={user.role} />) }]
      : []),
    ...(user.role !== "author"
      ? [{ id: "courses", label: "دوره‌ها", icon: <FolderIcon />, content: page(<CoursePanel />) }]
      : []),
    ...(user.role === "admin"
      ? [{ id: "banner", label: "اطلاعیه", icon: <HomeIcon />, content: page(<AnnouncementPanel />) },
         { id: "users", label: "کاربران", icon: <UserIcon />, content: page(<UsersPanel />) }]
      : []),
  ];

  const groups: SidebarGroup[] = [
    {
      label: "پنل",
      defaultExpanded: true,
      items: [
        { id: "overview", label: "نمای کلی", icon: <HomeIcon />, content: page(<Overview user={user} />) },
        ...content,
      ],
    },
    {
      label: "حساب",
      defaultExpanded: true,
      items: [
        { id: "profile", label: "ویرایش پروفایل", icon: <SettingsIcon />, content: page(<Profile user={user} onChange={setUser} />) },
      ],
    },
  ];

  return (
    <main className="h-screen overflow-hidden">
      <Sidebar
        groups={groups}
        defaultActiveItemId="overview"
        height="100vh"
        brand={<Brand />}
      />
    </main>
  );
}
