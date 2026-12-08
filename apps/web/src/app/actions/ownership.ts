"use server";

import { gradeBottleOwnership } from "@/lib/investigation/secrets";
import type { OwnershipGrade } from "@/lib/investigation/types";
import { z } from "zod";

const payloadSchema = z.object({
  caseCode: z.string().nullable(),
  candidateId: z.string().min(1).max(80),
  answers: z.record(z.string().max(40), z.string().max(200)),
});

export async function submitOwnershipChallenge(input: {
  caseCode: string | null;
  candidateId: string;
  answers: Record<string, string>;
}): Promise<OwnershipGrade> {
  const parsed = payloadSchema.safeParse(input);
  if (!parsed.success) {
    return {
      status: "failed",
      message: "The challenge could not be read. Nothing was released.",
    };
  }

  if (parsed.data.caseCode !== "bottle") {
    return {
      status: "human_review",
      message:
        "This report has no withheld evidence key in the demonstration grader. A coordinator must review it manually. Nothing is released.",
    };
  }

  return gradeBottleOwnership(parsed.data.candidateId, parsed.data.answers);
}
