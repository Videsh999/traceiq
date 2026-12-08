import Link from "next/link";
import { AppShell } from "@/components/app/app-shell";
import { DemoCommandCenter } from "@/components/admin/demo-command-center";
import { DemoBanner } from "@/components/ui/demo-banner";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireStaff } from "@/lib/auth/session";
import { getDemoCatalog } from "@/lib/data/repository";
import { formatDateTime } from "@/lib/format";

export default async function AdminDashboardPage() {
  const { membership, mode, supabase } = await requireStaff();
  const demo = getDemoCatalog();

  let lost = demo.lost.length;
  let found = demo.found.length;
  let pendingMatches = demo.matches.length;
  let members = mode === "demonstration" ? 2 : 0;
  let recentLost = demo.lost;
  let recentFound = demo.found;

  if (mode === "live" && supabase) {
    const institutionId = membership.institution_id;
    const [lostRes, foundRes, matchRes, memberRes, recentLostRes, recentFoundRes] =
      await Promise.all([
        supabase
          .from("lost_reports")
          .select("*", { count: "exact", head: true })
          .eq("institution_id", institutionId)
          .is("deleted_at", null),
        supabase
          .from("found_reports")
          .select("*", { count: "exact", head: true })
          .eq("institution_id", institutionId)
          .is("deleted_at", null),
        supabase
          .from("candidate_matches")
          .select("*", { count: "exact", head: true })
          .eq("institution_id", institutionId)
          .eq("status", "POTENTIAL_MATCH"),
        supabase
          .from("institution_memberships")
          .select("*", { count: "exact", head: true })
          .eq("institution_id", institutionId)
          .eq("is_active", true),
        supabase
          .from("lost_reports")
          .select("id, title, status, created_at, is_sensitive")
          .eq("institution_id", institutionId)
          .is("deleted_at", null)
          .order("created_at", { ascending: false })
          .limit(10),
        supabase
          .from("found_reports")
          .select("id, title, status, created_at, is_sensitive")
          .eq("institution_id", institutionId)
          .is("deleted_at", null)
          .order("created_at", { ascending: false })
          .limit(10),
      ]);
    lost = lostRes.count ?? 0;
    found = foundRes.count ?? 0;
    pendingMatches = matchRes.count ?? 0;
    members = memberRes.count ?? 0;
    recentLost = (recentLostRes.data ?? []) as typeof recentLost;
    recentFound = (recentFoundRes.data ?? []) as typeof recentFound;
  }

  return (
    <AppShell
      title="Institution admin"
      subtitle={`${membership.institutions?.name ?? "Institution"} · ${membership.role}`}
    >
      <DemoBanner />
      <div className="mb-4 flex flex-wrap gap-2">
        <Badge variant="success">Staff-gated</Badge>
        {mode === "demonstration" ? (
          <Badge variant="warning">Demo elevates to coordinator for UX review</Badge>
        ) : null}
        <Link
          href="/admin/fraud"
          className="inline-flex h-9 items-center rounded-xl border border-border px-3 text-xs font-medium"
        >
          Fraud Shield
        </Link>
        <Link
          href="/intel/agents"
          className="inline-flex h-9 items-center rounded-xl px-3 text-xs font-medium text-muted hover:text-foreground"
        >
          Agent monitoring
        </Link>
      </div>

      {mode === "demonstration" ? <DemoCommandCenter /> : (
        <div className="grid gap-4 md:grid-cols-4">
          {[
            ["Lost reports", lost],
            ["Found reports", found],
            ["Pending matches", pendingMatches],
            ["Active members", members],
          ].map(([label, value]) => (
            <Card key={String(label)}>
              <CardHeader className="pb-2">
                <CardDescription>{label}</CardDescription>
                <CardTitle className="text-3xl">{value}</CardTitle>
              </CardHeader>
            </Card>
          ))}
        </div>
      )}

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <ModerationList
          title={mode === "demonstration" ? "Catalogue lost reports" : "Recent lost"}
          rows={recentLost}
        />
        <ModerationList
          title={mode === "demonstration" ? "Catalogue found reports" : "Recent found"}
          rows={recentFound}
        />
      </div>
    </AppShell>
  );
}

function ModerationList({
  title,
  rows,
}: {
  title: string;
  rows: Array<{
    id: string;
    title: string;
    status: string;
    created_at: string;
    is_sensitive: boolean;
  }>;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {rows.map((row) => (
          <div
            key={row.id}
            className="flex items-center justify-between rounded-xl border border-border px-3 py-2"
          >
            <div>
              <p className="text-sm font-medium">{row.title}</p>
              <p className="text-xs text-muted">
                {row.status} · {formatDateTime(row.created_at)}
              </p>
            </div>
            {row.is_sensitive ? <Badge variant="warning">Sensitive</Badge> : null}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
