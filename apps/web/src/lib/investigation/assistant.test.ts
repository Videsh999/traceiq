import { describe, expect, it } from "vitest";
import { briefFacts, briefInvestigation, followUpsFor } from "@/lib/investigation/assistant";
import { bottleLost } from "@/lib/investigation/bottle-case";
import { buildBottleInvestigation } from "@/lib/investigation/catalog";
import { publishRankings, scoreInvestigation } from "@/lib/investigation/workflow";

describe("case assistant", () => {
  it("asks what, when, where, looks, and distinctive once when the report is empty", () => {
    const asked = followUpsFor({});
    expect(asked.map((item) => item.slot)).toEqual(["what", "when", "where", "looks", "distinctive"]);
    expect(new Set(asked.map((item) => item.slot)).size).toBe(asked.length);
  });

  it("does not repeat a question once that fact is present", () => {
    const partial = followUpsFor({
      title: "Blue bottle",
      description: "Insulated bottle lost near the cafeteria window seats",
      categorySlug: "bottles",
      at: "2026-12-08T09:20:00.000Z",
      locationText: "Student Center cafeteria",
      color: "blue",
    });
    expect(partial.map((item) => item.slot)).toEqual(["distinctive"]);

    const withBrandOnly = followUpsFor({
      title: "Blue bottle",
      description: "Insulated bottle lost near the cafeteria window seats",
      categorySlug: "bottles",
      at: "2026-12-08T09:20:00.000Z",
      locationText: "Student Center cafeteria",
      color: "unknown",
      brand: "Owala",
      distinctiveFeatures: "Matte finish",
    });
    expect(withBrandOnly).toEqual([]);
  });

  it("skips follow-ups on the seeded bottle and recommends running the investigation", () => {
    const brief = briefInvestigation(buildBottleInvestigation());
    expect(brief.engine).toBe("assistant_v1");
    expect(brief.asked).toEqual([]);
    expect(brief.satisfied).toEqual(["what", "when", "where", "looks", "distinctive"]);
    expect(brief.nextActions.map((action) => action.id)).toEqual(["run-investigation"]);
    expect(brief.modeLabel.toLowerCase()).toContain("not a language model");
    expect(bottleLost.color).toBe("blue");
  });

  it("recommends ownership review after ranking and says a score is not ownership", () => {
    const start = buildBottleInvestigation();
    const ranked = publishRankings(start, scoreInvestigation(start), "2026-12-08T12:00:00.000Z");
    const brief = briefInvestigation(ranked);
    expect(brief.asked).toEqual([]);
    expect(brief.nextActions.map((action) => action.id)).toEqual(["open-ownership"]);
    expect(brief.nextActions[0]?.reason.toLowerCase()).toContain("not proof of ownership");
  });

  it("on intake, drops a question as soon as the field is filled", () => {
    const empty = briefFacts({}, { kind: "intake" });
    expect(empty.nextActions[0]?.id).toBe("complete-report");
    const ready = briefFacts(
      {
        title: "Blue bottle",
        description: "Insulated bottle lost near the cafeteria window seats",
        categorySlug: "bottles",
        at: "2026-12-08T09:20",
        locationText: "Student Center cafeteria",
        color: "navy",
        distinctiveFeatures: "Dent on the lid",
      },
      { kind: "intake" }
    );
    expect(ready.asked).toEqual([]);
    expect(ready.nextActions[0]?.id).toBe("open-case");
  });
});
