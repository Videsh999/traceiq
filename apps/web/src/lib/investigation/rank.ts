import { lexicalOverlap, scoreBaselineMatch, type BaselineComponent } from "@/lib/matching/baseline";
import type { ItemRecord, RankedView } from "@/lib/investigation/types";

function component(components: BaselineComponent[], name: BaselineComponent["component"]) {
  return components.find((entry) => entry.component === name);
}

function scoreOf(components: BaselineComponent[], name: BaselineComponent["component"]) {
  return component(components, name)?.score ?? 0;
}

/**
 * Ranks found items with the deterministic baseline engine.
 * Overall order follows baseline overallScore only — never a scripted winner.
 * Attribute score is a separate blend and is not the sort key.
 */
export function rankCandidates(lost: ItemRecord, candidates: ItemRecord[]): RankedView[] {
  const seen = new Set<string>();
  const unique = candidates.filter((found) => {
    if (seen.has(found.id)) return false;
    seen.add(found.id);
    return true;
  });

  const ranked = unique.map((found) => {
    const baseline = scoreBaselineMatch({
      lost: {
        categorySlug: lost.categorySlug,
        color: lost.color,
        brand: lost.brand,
        description: lost.description,
        locationText: lost.locationText,
        lostAt: lost.at,
      },
      found: {
        categorySlug: found.categorySlug,
        color: found.color,
        brand: found.brand,
        description: found.description,
        locationText: found.locationText,
        foundAt: found.at,
      },
    });

    const categoryScore = scoreOf(baseline.components, "category");
    const colorScore = scoreOf(baseline.components, "color");
    const brandScore = scoreOf(baseline.components, "brand");
    const descriptionScore = scoreOf(baseline.components, "description");
    const locationScore = scoreOf(baseline.components, "location");
    const timeScore = scoreOf(baseline.components, "time");
    const featureScore = lexicalOverlap(lost.distinctiveFeatures, found.distinctiveFeatures);
    const attributeScore = Number(
      ((categoryScore + colorScore + brandScore + featureScore) / 4).toFixed(4)
    );

    return {
      candidateId: found.id,
      overallScore: baseline.overallScore,
      engine: baseline.engine,
      explanation: baseline.explanation,
      categoryScore,
      colorScore,
      descriptionScore,
      attributeScore,
      locationScore,
      timeScore,
      brandScore,
      featureScore,
      components: baseline.components.map((entry) => ({
        component: entry.component,
        score: entry.score,
        weight: entry.weight,
        evidenceType: entry.evidenceType,
        detail: entry.detail,
      })),
    } satisfies RankedView;
  });

  ranked.sort(
    (a, b) => b.overallScore - a.overallScore || a.candidateId.localeCompare(b.candidateId)
  );
  return ranked;
}
