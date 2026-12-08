import { describe, expect, it } from "vitest";
import { scoreBaselineMatch } from "@/lib/matching/baseline";
import { bottleCandidates, bottleLost } from "@/lib/investigation/bottle-case";
import { rankCandidates } from "@/lib/investigation/rank";

describe("missing blue water bottle ranking", () => {
  it("ranks candidates with baseline_v1 and does not hardcode the winner", () => {
    const ranked = rankCandidates(bottleLost, bottleCandidates);
    const direct = bottleCandidates.map((found) =>
      scoreBaselineMatch({
        lost: {
          categorySlug: bottleLost.categorySlug,
          color: bottleLost.color,
          brand: bottleLost.brand,
          description: bottleLost.description,
          locationText: bottleLost.locationText,
          lostAt: bottleLost.at,
        },
        found: {
          categorySlug: found.categorySlug,
          color: found.color,
          brand: found.brand,
          description: found.description,
          locationText: found.locationText,
          foundAt: found.at,
        },
      })
    );

    expect(ranked.map((item) => item.engine)).toEqual(["baseline_v1", "baseline_v1", "baseline_v1"]);
    expect(ranked.map((item) => item.overallScore)).toEqual(
      direct.map((item) => item.overallScore).sort((a, b) => b - a)
    );
    expect(ranked[0]?.candidateId).toBe("cand_a_cafeteria");
    expect(ranked[0]!.overallScore).toBeGreaterThan(ranked[1]!.overallScore);
    expect(ranked[1]!.overallScore).toBeGreaterThan(ranked[2]!.overallScore);
    expect(ranked[0]!.explanation.toLowerCase()).toContain("not ai");
    expect(ranked.every((item) => item.overallScore !== 0.78)).toBe(true);
  });
});
