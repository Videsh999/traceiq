"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { isSupabaseConfigured } from "@/lib/config";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDateTime } from "@/lib/format";

type NotificationRow = {
  id: string;
  title: string;
  body: string;
  link: string | null;
  is_read: boolean;
  created_at: string;
};

export function NotificationsClient({
  userId,
  initial,
}: {
  userId: string;
  initial: NotificationRow[];
}) {
  const [rows, setRows] = useState(initial);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    let channel: { unsubscribe?: () => void } | null = null;
    let active = true;

    void import("@/lib/supabase/client").then(({ createClient }) => {
      if (!active) return;
      const supabase = createClient();
      const sub = supabase
        .channel(`notifications:${userId}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "notifications",
            filter: `user_id=eq.${userId}`,
          },
          (payload) => {
            setRows((prev) => [payload.new as NotificationRow, ...prev]);
          }
        )
        .subscribe();
      channel = sub;
    });

    return () => {
      active = false;
      channel?.unsubscribe?.();
    };
  }, [userId]);

  if (rows.length === 0) {
    return (
      <EmptyState
        title="No notifications yet"
        description="Baseline matches will notify the lost-item reporter when candidates appear."
      />
    );
  }

  return (
    <div className="space-y-2">
      {rows.map((row) => (
        <Card key={row.id}>
          <CardContent className="flex items-start justify-between gap-4 py-4">
            <div>
              <div className="mb-1 flex items-center gap-2">
                <p className="text-sm font-medium">{row.title}</p>
                {!row.is_read ? <Badge variant="accent">New</Badge> : null}
              </div>
              <p className="text-sm text-muted">{row.body}</p>
              <p className="mt-1 text-xs text-muted">
                {formatDateTime(row.created_at)}
              </p>
            </div>
            {row.link ? (
              <Link href={row.link} className="text-sm text-primary hover:underline">
                Open
              </Link>
            ) : null}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
