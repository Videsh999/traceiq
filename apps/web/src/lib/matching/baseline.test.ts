import { describe, expect, it } from "vitest";
import { scoreBaselineMatch, type BaselineInputs } from "./baseline";

function pair(over: Partial<BaselineInputs["lost"]> = {}, foundOver: Partial<BaselineInputs["found"]> = {}): BaselineInputs {
  return {
    lost: {
      categorySlug: "bottles",
      color: "blue",
      brand: "Owala",
      description: "matte insulated water bottle",
      locationText: "Student Center cafeteria",
      lostAt: "2026-12-08T09:20:00.000Z",
      ...over,
    },
    found: {
      categorySlug: "bottles",
      color: "navy",
      brand: "Owala",
      description: "matte insulated water bottle",
      locationText: "Student Center cafeteria window",
      foundAt: "2026-12-08T11:05:00.000Z",
      ...foundOver,
    },
  };
}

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

  it("marks missing attributes instead of treating them as a match", () => {
    const result = scoreBaselineMatch(
      pair(
        { categorySlug: "", color: "", brand: "", locationText: "", lostAt: "" },
        { categorySlug: null, color: null, brand: null, locationText: null, foundAt: null }
      )
    );
    for (const name of ["category", "color", "brand", "location", "time"] as const) {
      const component = result.components.find((entry) => entry.component === name);
      expect(component?.evidenceType).toBe("missing");
      expect(component?.score).toBe(0.5);
    }
    expect(result.overallScore).toBeGreaterThan(0);
    expect(result.overallScore).toBeLessThan(0.7);
  });

  it("records colour and category contradictions without calling them ownership", () => {
    const result = scoreBaselineMatch(
      pair(
        {},
        {
          categorySlug: "wallets",
          color: "red",
          brand: "Generic",
          description: "leather card wallet",
          locationText: "auditorium",
          foundAt: "2026-11-01T09:20:00.000Z",
        }
      )
    );
    expect(result.components.find((entry) => entry.component === "category")?.evidenceType).toBe("contradictory");
    expect(result.components.find((entry) => entry.component === "color")?.evidenceType).toBe("contradictory");
    expect(result.components.find((entry) => entry.component === "time")?.evidenceType).toBe("contradictory");
    expect(result.explanation.toLowerCase()).not.toContain("ownership");
    expect(result.overallScore).toBeLessThan(0.45);
  });

  it("treats colour aliases as compatible looks", () => {
    const result = scoreBaselineMatch(pair({ color: "navy" }, { color: "dark blue" }));
    expect(result.components.find((entry) => entry.component === "color")?.evidenceType).toBe("supporting");
  });
});
