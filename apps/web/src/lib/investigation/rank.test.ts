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
    const leader = ranked[0]!;
    expect(leader.components.find((entry) => entry.component === "color")?.evidenceType).toBe("supporting");
    const weakest = ranked[2]!;
    expect(weakest.components.some((entry) => entry.evidenceType === "contradictory")).toBe(true);
  });

  it("drops duplicate candidate ids and breaks equal scores by id", () => {
    const twinA = { ...bottleCandidates[1]!, id: "cand_dup_b" };
    const twinB = { ...bottleCandidates[1]!, id: "cand_dup_a" };
    const ranked = rankCandidates(bottleLost, [bottleCandidates[0]!, twinA, twinA, twinB]);
    expect(ranked.map((item) => item.candidateId)).toEqual([
      "cand_a_cafeteria",
      "cand_dup_a",
      "cand_dup_b",
    ]);
    expect(ranked[1]?.overallScore).toBe(ranked[2]?.overallScore);
  });

  it("still ranks a candidate when colour and brand are missing", () => {
    const sparse = {
      ...bottleCandidates[0]!,
      id: "cand_sparse",
      color: "",
      brand: null,
      distinctiveFeatures: "",
    };
    const ranked = rankCandidates(bottleLost, [sparse]);
    expect(ranked).toHaveLength(1);
    expect(ranked[0]?.components.find((entry) => entry.component === "color")?.evidenceType).toBe("missing");
    expect(ranked[0]?.components.find((entry) => entry.component === "brand")?.evidenceType).toBe("missing");
  });
});
