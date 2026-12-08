import { notFound } from "next/navigation";
import { AppShell } from "@/components/app/app-shell";
import { DemoBanner } from "@/components/ui/demo-banner";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireMembership } from "@/lib/auth/session";
import { getDemoCatalog } from "@/lib/data/repository";

export default async function MatchDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { membership, mode, supabase } = await requireMembership();
  const demo = getDemoCatalog();

  let match:
    | {
        id: string;
        overall_score: number;
        visual_score: number | null;
        semantic_score: number | null;
        attribute_score: number | null;
        location_score: number | null;
        time_score: number | null;
        explanation: string | null;
        status: string;
      }
    | null = demo.matches.find((m) => m.id === id) ?? null;

  let evidence: Array<{
    id: string;
    component: string;
    evidence_type: string;
    detail: string;
    score: number | null;
  }> = demo.evidence.filter((e) => e.match_id === id);

  if (mode === "live" && supabase) {
    const { data } = await supabase
      .from("candidate_matches")
      .select("*")
      .eq("id", id)
      .eq("institution_id", membership.institution_id)
      .maybeSingle();
    match = data;
    const { data: ev } = await supabase
      .from("match_evidence")
      .select("*")
      .eq("match_id", id)
      .order("created_at", { ascending: true });
    evidence = ev ?? [];
  }

  if (!match) notFound();

  return (
    <AppShell title="Match evidence" subtitle={`Candidate ${id}`}>
      <DemoBanner />
      <Badge variant="accent" className="mb-4">
        baseline_v1 — reproducible, non-AI
      </Badge>
      <Card className="mb-4">
        <CardHeader>
          <CardTitle>
            Overall {(match.overall_score * 100).toFixed(1)}% · {match.status}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted">{match.explanation}</CardContent>
      </Card>
      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {[
          ["Visual", match.visual_score],
          ["Semantic", match.semantic_score],
          ["Attributes", match.attribute_score],
          ["Location", match.location_score],
          ["Time", match.time_score],
        ].map(([label, score]) => (
          <Card key={String(label)}>
            <CardContent className="py-4">
              <p className="text-xs text-muted">{label}</p>
              <p className="text-lg font-semibold">
                {score == null ? "Pending" : `${Math.round(Number(score) * 100)}%`}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="space-y-2">
        {evidence.map((row) => (
          <Card key={row.id}>
            <CardContent className="flex items-start justify-between gap-4 py-4">
              <div>
                <p className="text-sm font-medium">
                  {row.component} · {row.evidence_type}
                </p>
                <p className="text-sm text-muted">{row.detail}</p>
              </div>
              <Badge variant="outline">
                {row.score == null ? "—" : `${(row.score * 100).toFixed(0)}%`}
              </Badge>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card className="mt-4">
        <CardHeader>
          <CardTitle className="text-base">Investigation timeline</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted">
          <p>1. Reports ingested</p>
          <p>2. Baseline components scored</p>
          <p>3. Evidence persisted</p>
          <p>4. Notification created for possible owner</p>
          <p>5. Visual embedding comparison — pending Phase 3</p>
        </CardContent>
      </Card>
    </AppShell>
  );
}
