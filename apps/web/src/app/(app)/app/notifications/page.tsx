import { AppShell } from "@/components/app/app-shell";
import { DemoBanner } from "@/components/ui/demo-banner";
import { NotificationsClient } from "@/components/app/notifications-client";
import { requireMembership } from "@/lib/auth/session";
import { getDemoCatalog } from "@/lib/data/repository";

export default async function NotificationsPage() {
  const { user, mode, supabase } = await requireMembership();
  let data = getDemoCatalog().notifications;

  if (mode === "live" && supabase) {
    const { data: rows } = await supabase
      .from("notifications")
      .select("id, title, body, link, is_read, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(100);
    data = rows ?? [];
  }

  return (
    <AppShell
      title="Notifications"
      subtitle={
        mode === "live"
          ? "In-app feed with Supabase Realtime"
          : "Demonstration feed — Realtime requires live Supabase"
      }
    >
      <DemoBanner />
      <NotificationsClient userId={user.id} initial={data} />
    </AppShell>
  );
}
