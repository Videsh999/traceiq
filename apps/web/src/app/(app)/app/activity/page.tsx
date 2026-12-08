import { AppShell } from "@/components/app/app-shell";
import { DemoBanner } from "@/components/ui/demo-banner";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { requireMembership } from "@/lib/auth/session";
import { getDemoCatalog } from "@/lib/data/repository";
import { formatDateTime } from "@/lib/format";

export default async function ActivityPage() {
  await requireMembership();
  const { notifications, matches, agents } = getDemoCatalog();

  const timeline = [
    ...notifications.map((n) => ({
      id: n.id,
      at: n.created_at,
      title: n.title,
      detail: n.body,
    })),
    ...matches.map((m) => ({
      id: m.id,
      at: m.created_at,
      title: "Baseline candidate ranked",
      detail: m.explanation,
    })),
    ...agents.map((a) => ({
      id: a.id,
      at: a.created_at,
      title: `${a.agent} · ${a.status}`,
      detail: a.message,
    })),
  ].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));

  return (
    <AppShell title="My activity" subtitle="Investigation and recovery timeline">
      <DemoBanner />
      <PageHeader
        title="Activity timeline"
        description="Combined notifications, matches, and labelled demonstration agent events."
      />
      <div className="space-y-3">
        {timeline.map((item) => (
          <Card key={item.id}>
            <CardContent className="py-4">
              <p className="text-xs text-muted">{formatDateTime(item.at)}</p>
              <p className="mt-1 text-sm font-medium">{item.title}</p>
              <p className="mt-1 text-sm text-muted">{item.detail}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </AppShell>
  );
}
