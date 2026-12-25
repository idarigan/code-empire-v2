/**
 * Code Empire - Overview
 *
 * Profile summary and counts for the signed-in user.
 */

import { useEffect, useState } from "react";
import { Avatar, Badge, Card } from "dara-ui";
import { api } from "@/lib/api";
import { formatNumber } from "@/lib/format";
import { roles } from "./types";
import type { User } from "./types";

export default function Overview({ user }: { user: User }) {
  const [counts, setCounts] = useState<{ label: string; value: number }[]>([]);

  useEffect(() => {
    const sources = [
      { path: "/posts", label: "مقاله", show: user.role !== "instructor" },
      { path: "/courses", label: "دوره", show: user.role !== "author" },
      { path: "/users", label: "کاربر", show: user.role === "admin" },
    ].filter((source) => source.show);

    Promise.all(
      sources.map(async ({ path, label }) => ({
        label,
        value: (await api<unknown[]>(path)).length,
      })),
    )
      .then(setCounts)
      .catch(() => setCounts([]));
  }, [user.role]);

  return (
    <div className="flex flex-col gap-5">
      <Card glow="primary" padding="lg" className="flex flex-wrap items-center gap-5">
        <Avatar src={user.avatar || undefined} fallbackText={user.displayName || user.name} size="xl" glow="primary" bordered />
        <div className="flex min-w-0 flex-col items-start gap-2">
          <h1 className="text-gradient-hero font-heading text-3xl font-bold leading-[1.6]">
            سلام، {user.displayName || user.name}
          </h1>
          <Badge variant="primary" glow>{roles[user.role]}</Badge>
          <span dir="ltr" className="text-sm text-[var(--color-text-tertiary)]">{user.email}</span>
          {user.bio && <p className="text-sm text-[var(--color-text-secondary)]">{user.bio}</p>}
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        {counts.map((item) => (
          <Card key={item.label} float glow="secondary">
            <span className="text-gradient-primary font-heading text-5xl font-bold">
              {formatNumber(item.value)}
            </span>
            <p className="text-sm">{item.label}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
