import { describe, expect, it } from "vitest";
import { buildBottleInvestigation } from "@/lib/investigation/catalog";
import type { Investigation } from "@/lib/investigation/types";
import {
  advanceRecovery,
  applyOwnershipGrade,
  decideHandover,
  openOwnershipChallenge,
  publishRankings,
  scheduleRecovery,
  scoreInvestigation,
  selectCandidate,
} from "@/lib/investigation/workflow";

const AT = "2026-12-08T12:00:00.000Z";

const task = {
  location: "Student Center security desk",
  windowStart: "2026-12-09T10:00:00.000Z",
  windowEnd: "2026-12-09T11:30:00.000Z",
  handoverNote: "Photo identification at the desk.",
};

function rankedBottle(): Investigation {
  const start = buildBottleInvestigation();
  return publishRankings(start, scoreInvestigation(start), AT);
}

describe("ownership and recovery transitions", () => {
  it("ranks without granting ownership or scheduling recovery", () => {
    const ranked = rankedBottle();
    expect(ranked.status).toBe("candidates_ranked");
    expect(ranked.humanApproval).toBe("not_requested");
    expect(ranked.recovery).toBeNull();
    expect(ranked.verification.status).toBe("idle");
    expect(ranked.rankings?.[0]?.candidateId).toBe("cand_a_cafeteria");
  });

  it("walks verification, approval, and recovery in order", () => {
    let inv = selectCandidate(rankedBottle(), "cand_a_cafeteria", AT);
    inv = openOwnershipChallenge(inv, AT);
    expect(inv.verification.status).toBe("pending");
    inv = applyOwnershipGrade(
      inv,
      { status: "passed", message: "Private evidence matched. A person still has to approve handover." },
      AT
    );
    expect(inv.humanApproval).toBe("pending");
    expect(inv.recovery).toBeNull();
    inv = decideHandover(inv, "approved", AT);
    inv = scheduleRecovery(inv, task, AT);
    expect(inv.recovery?.status).toBe("scheduled");
    expect(inv.status).toBe("recovery_scheduled");
    inv = advanceRecovery(inv, "ready", AT);
    inv = advanceRecovery(inv, "handed_over", AT);
    inv = advanceRecovery(inv, "recovered", AT);
    expect(inv.status).toBe("recovered");
    expect(inv.recovery?.status).toBe("recovered");
    expect(inv.recovery?.recoveredAt).toBe(AT);
  });

  it("refuses recovery before approval and refuses skipped handover states", () => {
    const ranked = rankedBottle();
    const fresh = buildBottleInvestigation();
    expect(scheduleRecovery(ranked, task, AT)).toBe(ranked);
    expect(advanceRecovery(ranked, "ready", AT)).toBe(ranked);
    expect(decideHandover(ranked, "approved", AT)).toBe(ranked);
    expect(openOwnershipChallenge(fresh, AT)).toBe(fresh);

    let inv = selectCandidate(ranked, "cand_a_cafeteria", AT);
    expect(applyOwnershipGrade(inv, { status: "passed", message: "skip" }, AT)).toBe(inv);
    inv = openOwnershipChallenge(inv, AT);
    inv = applyOwnershipGrade(inv, { status: "passed", message: "Matched. Still held." }, AT);
    const denied = decideHandover(inv, "denied", AT);
    expect(denied.humanApproval).toBe("denied");
    expect(scheduleRecovery(denied, task, AT)).toBe(denied);

    const approved = decideHandover(inv, "approved", AT);
    const scheduled = scheduleRecovery(approved, task, AT);
    expect(advanceRecovery(scheduled, "recovered", AT)).toBe(scheduled);
    expect(advanceRecovery(scheduled, "handed_over", AT)).toBe(scheduled);
    const closed = advanceRecovery(
      advanceRecovery(advanceRecovery(scheduled, "ready", AT), "handed_over", AT),
      "recovered",
      AT
    );
    expect(advanceRecovery(closed, "ready", AT)).toBe(closed);
  });

  it("rejects an empty collection desk and a second recovery task", () => {
    let inv = openOwnershipChallenge(selectCandidate(rankedBottle(), "cand_a_cafeteria", AT), AT);
    inv = applyOwnershipGrade(inv, { status: "passed", message: "Held for review." }, AT);
    inv = decideHandover(inv, "approved", AT);
    expect(scheduleRecovery(inv, { ...task, location: "   " }, AT)).toBe(inv);
    const scheduled = scheduleRecovery(inv, task, AT);
    expect(scheduleRecovery(scheduled, { ...task, location: "Other desk" }, AT)).toBe(scheduled);
  });
});
