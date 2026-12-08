import Link from "next/link";
import { AppShell } from "@/components/app/app-shell";
import { DemoBanner } from "@/components/ui/demo-banner";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireMembership } from "@/lib/auth/session";
import { getDemoCatalog } from "@/lib/data/repository";
import { formatDateTime } from "@/lib/format";

export default async function AppDashboardPage() {
  const { user, membership, mode, supabase } = await requireMembership();

  let lostCount = 0;
  let foundCount = 0;
  let matchCount = 0;
  let unread = 0;
  let recentLost: Array<{ id: string; title: string; status: string; created_at: string }> = [];
  let recentFound: Array<{ id: string; title: string; status: string; created_at: string }> = [];
  let matches: Array<{
    id: string;
    overall_score: number;
    explanation: string | null;
  }> = [];

  if (mode === "demonstration") {
    const demo = getDemoCatalog();
    lostCount = demo.lost.filter((r) => r.reporter_id === user.id).length;
    foundCount = demo.found.filter((r) => r.reporter_id === user.id).length;
    matchCount = demo.matches.length;
    unread = demo.notifications.filter((n) => !n.is_read).length;
    recentLost = demo.lost;
    recentFound = demo.found.filter((r) => r.reporter_id === user.id);
    matches = demo.matches;
  } else if (supabase) {
    const [
      lostRes,
      foundRes,
      matchRes,
      notifRes,
      recentLostRes,
      recentFoundRes,
      matchesRes,
    ] = await Promise.all([
      supabase
        .from("lost_reports")
        .select("*", { count: "exact", head: true })
        .eq("reporter_id", user.id)
        .is("deleted_at", null),
      supabase
        .from("found_reports")
        .select("*", { count: "exact", head: true })
        .eq("reporter_id", user.id)
        .is("deleted_at", null),
      supabase
        .from("candidate_matches")
        .select("*", { count: "exact", head: true })
        .eq("institution_id", membership.institution_id)
        .eq("status", "POTENTIAL_MATCH"),
      supabase
        .from("notifications")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("is_read", false),
      supabase
        .from("lost_reports")
        .select("id, title, status, created_at")
        .eq("reporter_id", user.id)
        .is("deleted_at", null)
        .order("created_at", { ascending: false })
        .limit(5),
      supabase
        .from("found_reports")
        .select("id, title, status, created_at")
        .eq("reporter_id", user.id)
        .is("deleted_at", null)
        .order("created_at", { ascending: false })
        .limit(5),
      supabase
        .from("candidate_matches")
        .select("id, overall_score, explanation")
        .eq("institution_id", membership.institution_id)
        .order("overall_score", { ascending: false })
        .limit(5),
    ]);
    lostCount = lostRes.count ?? 0;
    foundCount = foundRes.count ?? 0;
    matchCount = matchRes.count ?? 0;
    unread = notifRes.count ?? 0;
    recentLost = recentLostRes.data ?? [];
    recentFound = recentFoundRes.data ?? [];
    matches = matchesRes.data ?? [];
  }

  return (
    <AppShell
      title="Personal dashboard"
      subtitle={`${membership.institutions?.name ?? "Institution"} · ${mode}`}
    >
      <DemoBanner />
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <Badge variant={mode === "live" ? "success" : "accent"}>
          {mode === "live" ? "Live Supabase" : "Demonstration workspace"}
        </Badge>
        <Badge variant="outline">Unread: {unread}</Badge>
        <Badge variant="outline">Baseline matching (not AI)</Badge>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="My lost reports" value={lostCount} />
        <StatCard label="My found reports" value={foundCount} />
        <StatCard label="Potential matches" value={matchCount} />
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/investigate"
          className="inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-medium text-white"
        >
          Start an investigation
        </Link>
        <Link
          href="/app/report-lost"
          className="inline-flex h-11 items-center rounded-xl border border-border px-5 text-sm font-medium"
        >
          Report lost item
        </Link>
        <Link
          href="/app/report-found"
          className="inline-flex h-11 items-center rounded-xl border border-border px-5 text-sm font-medium"
        >
          Report found item
        </Link>
        <Link
          href="/intel/visual-search"
          className="inline-flex h-11 items-center rounded-xl px-5 text-sm font-medium text-muted hover:text-foreground"
        >
          Visual search
        </Link>
        <Link
          href="/intel/agents"
          className="inline-flex h-11 items-center rounded-xl px-5 text-sm font-medium text-muted hover:text-foreground"
        >
          Agent command
        </Link>
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        <ListCard
          title="My lost reports"
          empty="No lost reports yet."
          rows={recentLost.map((r) => ({
            id: r.id,
            title: r.title,
            meta: `${r.status} · ${formatDateTime(r.created_at)}`,
            href: `/app/lost/${r.id}`,
          }))}
        />
        <ListCard
          title="My found reports"
          empty="No found reports yet."
          rows={recentFound.map((r) => ({
            id: r.id,
            title: r.title,
            meta: `${r.status} · ${formatDateTime(r.created_at)}`,
            href: `/app/found/${r.id}`,
          }))}
        />
        <ListCard
          title="Top candidates"
          empty="No candidates yet."
          rows={matches.map((m) => ({
            id: m.id,
            title: `${(m.overall_score * 100).toFixed(0)}% score`,
            meta: m.explanation ?? "Match candidate",
            href: `/app/matches/${m.id}`,
          }))}
        />
      </div>
    </AppShell>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-3xl">{value}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-xs text-muted">
          Demonstration seed or live query — never hardcoded production KPIs in live mode.
        </p>
      </CardContent>
    </Card>
  );
}

function ListCard({
  title,
  empty,
  rows,
}: {
  title: string;
  empty: string;
  rows: Array<{ id: string; title: string; meta: string; href?: string }>;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {rows.length === 0 ? (
          <p className="text-sm text-muted">{empty}</p>
        ) : (
          rows.map((row) => (
            <div key={row.id} className="rounded-xl border border-border px-3 py-2">
              {row.href ? (
                <Link href={row.href} className="text-sm font-medium text-primary hover:underline">
                  {row.title}
                </Link>
              ) : (
                <p className="text-sm font-medium">{row.title}</p>
              )}
              <p className="text-xs text-muted">{row.meta}</p>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
