import { describe, expect, it } from "vitest";
import { submitOwnershipChallenge } from "@/app/actions/ownership";
import { BOTTLE_CANDIDATE_A } from "@/lib/investigation/bottle-case";
import { gradeBottleOwnership } from "@/lib/investigation/secrets";

const KEY_LEAK = /chem(?:istry)?\s*-?\s*204/i;

describe("ownership verification", () => {
  it("passes only the supported candidate and never returns the answer key", () => {
    const passed = gradeBottleOwnership(BOTTLE_CANDIDATE_A, {
      lid_mark: "left side of the lid",
      sticker_code: "CHEM-204",
    });
    expect(passed.status).toBe("passed");
    expect(passed.message.toLowerCase()).toContain("approve");
    expect(passed.message).not.toMatch(KEY_LEAK);
    expect(JSON.stringify(passed)).not.toMatch(KEY_LEAK);
  });

  it("fails both wrong answers, reviews a partial match, and holds the wrong candidate", () => {
    expect(
      gradeBottleOwnership(BOTTLE_CANDIDATE_A, { lid_mark: "right", sticker_code: "math-101" }).status
    ).toBe("failed");
    expect(
      gradeBottleOwnership(BOTTLE_CANDIDATE_A, { lid_mark: "", sticker_code: "" }).status
    ).toBe("failed");
    expect(
      gradeBottleOwnership(BOTTLE_CANDIDATE_A, { lid_mark: "left", sticker_code: "no" }).status
    ).toBe("human_review");
    const wrongItem = gradeBottleOwnership("cand_b_library", {
      lid_mark: "left",
      sticker_code: "chemistry 204",
    });
    expect(wrongItem.status).toBe("human_review");
    expect(wrongItem.message.toLowerCase()).toContain("not released");
  });

  it("rejects unauthorized or unreadable challenge submissions", async () => {
    const invalid = await submitOwnershipChallenge({
      caseCode: "bottle",
      candidateId: "",
      answers: { lid_mark: "left" },
    });
    expect(invalid.status).toBe("failed");

    const otherCase = await submitOwnershipChallenge({
      caseCode: "wallet",
      candidateId: BOTTLE_CANDIDATE_A,
      answers: { lid_mark: "left", sticker_code: "CHEM-204" },
    });
    expect(otherCase.status).toBe("human_review");
    expect(otherCase.message.toLowerCase()).toContain("nothing is released");

    const oversized = await submitOwnershipChallenge({
      caseCode: "bottle",
      candidateId: "x".repeat(81),
      answers: { lid_mark: "left" },
    });
    expect(oversized.status).toBe("failed");
  });
});
