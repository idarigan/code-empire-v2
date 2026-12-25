/**
 * Code Empire - Users panel
 *
 * Admin adds and removes authors and instructors.
 */

import { useCallback, useEffect, useState } from "react";
import { Avatar, Button, Card, Dropdown, Input, useToast } from "dara-ui";
import { api } from "@/lib/api";

interface Member {
  id: number;
  email: string;
  name: string;
  role: string;
  displayName: string;
  avatar: string;
}

const roles = [
  { value: "author", label: "نویسنده" },
  { value: "instructor", label: "مدرس" },
];

export default function UsersPanel() {
  const toast = useToast();
  const [users, setUsers] = useState<Member[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("author");

  const load = useCallback(() => {
    api<Member[]>("/users")
      .then(setUsers)
      .catch(() => setUsers([]));
  }, []);

  useEffect(load, [load]);

  const add = async () => {
    try {
      await api("/users", "POST", { name, email, role });
      setName("");
      setEmail("");
      load();
    } catch {
      toast.error("کاربر اضافه نشد");
    }
  };

  const remove = async (user: Member) => {
    if (!window.confirm(`حذف ${user.name}؟`)) return;
    try {
      await api(`/users/${user.id}`, "DELETE");
      load();
    } catch {
      toast.error("حذف انجام نشد");
    }
  };

  return (
    <Card padding="lg" className="flex flex-col gap-4">
      <h2 className="font-heading text-xl font-bold">کاربران</h2>
      <Input fullWidth label="نام" value={name} onChange={(e) => setName(e.target.value)} />
      <Input fullWidth dir="ltr" label="ایمیل" value={email} onChange={(e) => setEmail(e.target.value)} />
      <Dropdown fullWidth label="نقش" options={roles} value={role} onChange={setRole} />
      <Button type="button" onClick={add}>افزودن</Button>

      {users
        .filter((user) => user.role !== "admin")
        .map((user) => (
          <div key={user.id} className="flex items-center justify-between gap-3 text-sm">
            <Avatar src={user.avatar || undefined} fallbackText={user.displayName || user.name} size="sm" />
            <span className="flex-1">
              {user.displayName || user.name} ({roles.find((r) => r.value === user.role)?.label})
            </span>
            <Button type="button" size="sm" variant="danger" onClick={() => remove(user)}>
              حذف
            </Button>
          </div>
        ))}
    </Card>
  );
}
