import "server-only";

import { BOTTLE_CANDIDATE_A } from "@/lib/investigation/bottle-case";
import type { OwnershipGrade } from "@/lib/investigation/types";

const LID_MARK = /\bleft\b/i;
const STICKER_CODE = /chem(?:istry)?\s*-?\s*204/i;

/**
 * Grades withheld ownership evidence. Expected answers never leave this module.
 * A pass still does not release the item — the workspace requires human approval.
 */
export function gradeBottleOwnership(
  candidateId: string,
  answers: Record<string, string>
): OwnershipGrade {
  const lid = (answers.lid_mark ?? "").trim();
  const code = (answers.sticker_code ?? "").trim();

  if (!lid || !code) {
    return {
      status: "failed",
      message: "Both private questions need an answer before they can be checked. Nothing was released.",
    };
  }

  const lidOk = LID_MARK.test(lid);
  const codeOk = STICKER_CODE.test(code);

  if (!lidOk && !codeOk) {
    return {
      status: "failed",
      message: "Neither private answer matched the withheld evidence. The item stays held.",
    };
  }

  if (!lidOk || !codeOk) {
    return {
      status: "human_review",
      message:
        "Only part of the private evidence matched. A coordinator must review this claim. The item is not released.",
    };
  }

  if (candidateId !== BOTTLE_CANDIDATE_A) {
    return {
      status: "human_review",
      message:
        "The private answers match the lost report, but the candidate you selected is not supported by the evidence record. A coordinator must review. The item is not released.",
    };
  }

  return {
    status: "passed",
    message:
      "Private evidence matched, and the selected candidate is consistent with that record. A person still has to approve handover before anything is released.",
  };
}
