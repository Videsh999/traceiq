import Link from "next/link";
import { AppShell } from "@/components/app/app-shell";
import { DemoBanner } from "@/components/ui/demo-banner";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireMembership } from "@/lib/auth/session";
import { getDemoCatalog } from "@/lib/data/repository";

export default async function MatchesPage() {
  const { membership, mode, supabase } = await requireMembership();
  let matches = getDemoCatalog().matches;

  if (mode === "live" && supabase) {
    const { data } = await supabase
      .from("candidate_matches")
      .select(
        "id, overall_score, visual_score, semantic_score, attribute_score, location_score, time_score, explanation, status, created_at"
      )
      .eq("institution_id", membership.institution_id)
      .order("overall_score", { ascending: false })
      .limit(50);
    matches = (data ?? []) as typeof matches;
  }

  return (
    <AppShell
      title="Potential matches"
      subtitle="Candidate explorer · baseline scores labelled non-AI"
    >
      <DemoBanner />
      <Badge variant="accent" className="mb-4">
        Engine: baseline_v1 (not AI vision / not LLM)
      </Badge>
      {matches.length === 0 ? (
        <EmptyState
          title="No candidates yet"
          description="Submit complementary lost and found reports to generate baseline candidates."
        />
      ) : (
        <div className="space-y-3">
          {matches.map((match) => (
            <Card key={match.id}>
              <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
                <div>
                  <CardTitle className="text-base">
                    {(match.overall_score * 100).toFixed(1)}% baseline score
                  </CardTitle>
                  <p className="mt-1 text-sm text-muted">{match.explanation}</p>
                </div>
                <Link
                  href={`/app/matches/${match.id}`}
                  className="text-sm font-medium text-primary hover:underline"
                >
                  Evidence
                </Link>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2 text-xs text-muted">
                <span>semantic {fmt(match.semantic_score)}</span>
                <span>attrs {fmt(match.attribute_score)}</span>
                <span>location {fmt(match.location_score)}</span>
                <span>time {fmt(match.time_score)}</span>
                <span>
                  visual{" "}
                  {match.visual_score == null ? "n/a (Phase 3)" : fmt(match.visual_score)}
                </span>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  );
}

function fmt(value: number | null) {
  if (value == null) return "—";
  return `${(value * 100).toFixed(0)}%`;
}
