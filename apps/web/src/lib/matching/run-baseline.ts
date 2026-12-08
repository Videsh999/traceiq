import { scoreBaselineMatch } from "@/lib/matching/baseline";

type SupabaseLike = {
  from: (table: string) => any; // eslint-disable-line @typescript-eslint/no-explicit-any
  rpc: (fn: string, args: Record<string, unknown>) => any; // eslint-disable-line @typescript-eslint/no-explicit-any
};

const BASELINE_THRESHOLD = 0.45;

/**
 * Deterministic baseline matcher. Labelled clearly — not AI.
 */
export async function runBaselineMatchingForReport(params: {
  supabase: SupabaseLike;
  institutionId: string;
  lostReportId?: string;
  foundReportId?: string;
}) {
  const { supabase, institutionId, lostReportId, foundReportId } = params;

  let lostRows: any[] = []; // eslint-disable-line @typescript-eslint/no-explicit-any
  let foundRows: any[] = []; // eslint-disable-line @typescript-eslint/no-explicit-any

  if (lostReportId) {
    const { data: lost } = await supabase
      .from("lost_reports")
      .select(
        "id, reporter_id, title, description, color, brand, location_text, lost_at, category_id, item_categories ( slug )"
      )
      .eq("id", lostReportId)
      .single();
    if (lost) lostRows = [lost];

    const { data: founds } = await supabase
      .from("found_reports")
      .select(
        "id, reporter_id, title, description, color, brand, location_text, found_at, category_id, item_categories ( slug )"
      )
      .eq("institution_id", institutionId)
      .is("deleted_at", null)
      .neq("status", "RECOVERED")
      .neq("status", "CLOSED")
      .neq("status", "REJECTED");
    foundRows = founds ?? [];
  }

  if (foundReportId) {
    const { data: found } = await supabase
      .from("found_reports")
      .select(
        "id, reporter_id, title, description, color, brand, location_text, found_at, category_id, item_categories ( slug )"
      )
      .eq("id", foundReportId)
      .single();
    if (found) foundRows = [found];

    const { data: losts } = await supabase
      .from("lost_reports")
      .select(
        "id, reporter_id, title, description, color, brand, location_text, lost_at, category_id, item_categories ( slug )"
      )
      .eq("institution_id", institutionId)
      .is("deleted_at", null)
      .neq("status", "RECOVERED")
      .neq("status", "CLOSED")
      .neq("status", "REJECTED");
    lostRows = losts ?? [];
  }

  for (const lost of lostRows) {
    for (const found of foundRows) {
      if (lost.reporter_id === found.reporter_id) continue;

      const result = scoreBaselineMatch({
        lost: {
          categorySlug: lost.item_categories?.slug,
          color: lost.color,
          brand: lost.brand,
          description: lost.description,
          locationText: lost.location_text,
          lostAt: lost.lost_at,
        },
        found: {
          categorySlug: found.item_categories?.slug,
          color: found.color,
          brand: found.brand,
          description: found.description,
          locationText: found.location_text,
          foundAt: found.found_at,
        },
      });

      if (result.overallScore < BASELINE_THRESHOLD) continue;

      const evidence = result.components.map((c) => ({
        evidence_type: c.evidenceType,
        component: `baseline:${c.component}`,
        detail: c.detail,
        score: c.score,
        metadata: { engine: "baseline_v1", weight: c.weight },
      }));

      const semantic =
        result.components.find((c) => c.component === "description")?.score ??
        null;
      const attribute =
        ((result.components.find((c) => c.component === "color")?.score ?? 0) +
          (result.components.find((c) => c.component === "brand")?.score ?? 0) +
          (result.components.find((c) => c.component === "category")?.score ??
            0)) /
        3;
      const location =
        result.components.find((c) => c.component === "location")?.score ?? null;
      const time =
        result.components.find((c) => c.component === "time")?.score ?? null;

      const { data: matchId, error } = await supabase.rpc(
        "upsert_baseline_match",
        {
          p_institution_id: institutionId,
          p_lost_report_id: lost.id,
          p_found_report_id: found.id,
          p_overall_score: result.overallScore,
          p_semantic_score: semantic,
          p_attribute_score: attribute,
          p_location_score: location,
          p_time_score: time,
          p_explanation: result.explanation,
          p_evidence: evidence,
        }
      );

      if (error || !matchId) continue;

      await supabase.rpc("create_notification", {
        p_institution_id: institutionId,
        p_user_id: lost.reporter_id,
        p_title: "Potential match (baseline)",
        p_body: `A found item scored ${(result.overallScore * 100).toFixed(0)}% on the deterministic baseline engine — not AI vision yet.`,
        p_link: `/app/matches/${matchId}`,
      });
    }
  }
}
