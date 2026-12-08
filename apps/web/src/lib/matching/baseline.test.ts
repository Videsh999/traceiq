import { describe, expect, it } from "vitest";
import { scoreBaselineMatch } from "./baseline";

describe("baseline matching engine", () => {
  it("scores compatible bottle reports highly and labels engine", () => {
    const result = scoreBaselineMatch({
      lost: {
        categorySlug: "bottles",
        color: "dark blue",
        brand: "Hydro Flask",
        description: "navy insulated water bottle with dent near cap",
        locationText: "Central Library second floor",
        lostAt: "2026-03-08T10:00:00.000Z",
      },
      found: {
        categorySlug: "bottles",
        color: "navy",
        brand: "Hydro Flask",
        description: "blue water flask found near library area",
        locationText: "Library south entrance",
        foundAt: "2026-03-08T12:30:00.000Z",
      },
    });

    expect(result.engine).toBe("baseline_v1");
    expect(result.overallScore).toBeGreaterThan(0.55);
    expect(result.explanation.toLowerCase()).toContain("baseline");
    expect(result.explanation.toLowerCase()).toContain("not ai");
  });

  it("penalises contradictory categories and colours", () => {
    const result = scoreBaselineMatch({
      lost: {
        categorySlug: "wallets",
        color: "black",
        description: "leather bifold wallet",
        lostAt: "2026-03-01T10:00:00.000Z",
      },
      found: {
        categorySlug: "bottles",
        color: "red",
        description: "plastic sports bottle",
        foundAt: "2026-03-08T10:00:00.000Z",
      },
    });

    expect(result.overallScore).toBeLessThan(0.4);
    const category = result.components.find((c) => c.component === "category");
    expect(category?.evidenceType).toBe("contradictory");
  });

  it("is deterministic for identical inputs", () => {
    const input = {
      lost: {
        categorySlug: "earphones",
        color: "white",
        description: "airpods case scratched",
        locationText: "cafeteria",
        lostAt: "2026-03-08T09:00:00.000Z",
      },
      found: {
        categorySlug: "earphones",
        color: "white",
        description: "white earphone case",
        locationText: "cafeteria courtyard",
        foundAt: "2026-03-08T11:00:00.000Z",
      },
    };

    expect(scoreBaselineMatch(input)).toEqual(scoreBaselineMatch(input));
  });
});
