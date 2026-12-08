import type {
  Investigation,
  ItemRecord,
  LifecycleStatus,
  RecoveryState,
  VerificationStatus,
} from "@/lib/investigation/types";

/**
 * Deterministic case assistant.
 * Asks only for facts that are still missing, then recommends the next
 * human step. It does not call a language model and it never treats a
 * similarity score as ownership.
 */

export type FollowUpSlot = "what" | "when" | "where" | "looks" | "distinctive";

export type FollowUp = {
  slot: FollowUpSlot;
  prompt: string;
};

export type NextAction = {
  id: string;
  label: string;
  reason: string;
};

export type CaseFacts = {
  title?: string | null;
  description?: string | null;
  categorySlug?: string | null;
  color?: string | null;
  brand?: string | null;
  locationText?: string | null;
  at?: string | null;
  distinctiveFeatures?: string | null;
};

export type AssistantPhase =
  | { kind: "intake" }
  | {
      kind: "case";
      status: LifecycleStatus;
      hasRankings: boolean;
      verification: VerificationStatus;
      humanApproval: Investigation["humanApproval"];
      recovery: RecoveryState["status"] | null;
    };

export type AssistantBrief = {
  engine: "assistant_v1";
  modeLabel: string;
  asked: FollowUp[];
  satisfied: FollowUpSlot[];
  nextActions: NextAction[];
};

const MODE_LABEL = "Deterministic follow-ups — not a language model";

const PROMPTS: Record<FollowUpSlot, string> = {
  what: "What was lost? Add a title, the kind of object, and a short description.",
  when: "When did you last have it? Add a date and time.",
  where: "Where did you last see it? Name the place.",
  looks: "What does it look like? Add a colour, or a brand if you know one.",
  distinctive:
    "What is distinctive about it? A mark, sticker, or wear that is safe to share publicly.",
};

const SLOT_ORDER: FollowUpSlot[] = ["what", "when", "where", "looks", "distinctive"];

function filled(value: string | null | undefined, min: number) {
  return (value ?? "").trim().length >= min;
}

function knownLook(color: string | null | undefined, brand: string | null | undefined) {
  const colour = (color ?? "").trim().toLowerCase();
  const colourKnown = colour.length > 0 && colour !== "unknown" && colour !== "n/a" && colour !== "none";
  return colourKnown || filled(brand, 2);
}

function hasWhen(value: string | null | undefined) {
  if (!filled(value, 4)) return false;
  return !Number.isNaN(Date.parse(value ?? ""));
}

export function followUpsFor(facts: CaseFacts): FollowUp[] {
  const missing = new Set<FollowUpSlot>();
  const whatOk =
    filled(facts.title, 3) && filled(facts.description, 10) && filled(facts.categorySlug, 2);
  if (!whatOk) missing.add("what");
  if (!hasWhen(facts.at)) missing.add("when");
  if (!filled(facts.locationText, 2)) missing.add("where");
  if (!knownLook(facts.color, facts.brand)) missing.add("looks");
  if (!filled(facts.distinctiveFeatures, 3)) missing.add("distinctive");

  return SLOT_ORDER.filter((slot) => missing.has(slot)).map((slot) => ({
    slot,
    prompt: PROMPTS[slot],
  }));
}

function intakeActions(asked: FollowUp[]): NextAction[] {
  if (asked.length > 0) {
    return [
      {
        id: "complete-report",
        label: "Answer the open questions",
        reason: "Only missing facts are asked. Filled answers are not requested again.",
      },
    ];
  }
  return [
    {
      id: "open-case",
      label: "Create the investigation",
      reason: "What, when, where, looks, and a public distinctive mark are already recorded.",
    },
  ];
}

function caseActions(phase: Extract<AssistantPhase, { kind: "case" }>, asked: FollowUp[]): NextAction[] {
  if (phase.status === "recovered" || phase.recovery === "recovered") {
    return [
      {
        id: "closed",
        label: "Case closed",
        reason: "No further action. The timeline is the record of what ran.",
      },
    ];
  }

  if (phase.recovery === "handed_over") {
    return [
      {
        id: "mark-recovered",
        label: "Mark recovered",
        reason: "Handover is confirmed. Closing the case records the recovery.",
      },
    ];
  }

  if (phase.recovery === "ready") {
    return [
      {
        id: "confirm-handover",
        label: "Confirm handover",
        reason: "Confirm only when the claimant collects the item at the desk.",
      },
    ];
  }

  if (phase.recovery === "scheduled") {
    return [
      {
        id: "mark-ready",
        label: "Mark ready for collection",
        reason: "The recovery window exists. The item is not recovered until handover is confirmed.",
      },
    ];
  }

  if (phase.humanApproval === "approved") {
    return [
      {
        id: "schedule-recovery",
        label: "Create the recovery task",
        reason: "A person approved handover. Scheduling does not mean the item has been collected.",
      },
    ];
  }

  if (phase.humanApproval === "pending") {
    return [
      {
        id: "human-decision",
        label: "Approve or deny handover",
        reason: "A similarity score is evidence, not ownership. Nothing is released without this decision.",
      },
    ];
  }

  if (phase.verification === "failed") {
    return [
      {
        id: "escalate-or-retry",
        label: "Retry the private questions or escalate",
        reason: "The item stays held. A failed attempt does not authorise release.",
      },
    ];
  }

  if (phase.verification === "pending") {
    return [
      {
        id: "answer-private",
        label: "Answer the private questions",
        reason: "Expected answers stay on the server. A pass still needs a person before handover.",
      },
    ];
  }

  if (phase.hasRankings) {
    return [
      {
        id: "open-ownership",
        label: "Select a candidate and open the ownership challenge",
        reason: "The leading baseline score is not proof of ownership and does not release the item.",
      },
    ];
  }

  const actions: NextAction[] = [];
  if (asked.length > 0) {
    actions.push({
      id: "complete-report",
      label: "Fill the missing facts",
      reason: "Missing colour, place, time, or marks are scored as missing evidence, not as a match.",
    });
  }
  actions.push({
    id: "run-investigation",
    label: "Run the investigation",
    reason: "Rank found items with baseline_v1. The order is explainable and is not an ownership decision.",
  });
  return actions;
}

export function briefFacts(facts: CaseFacts, phase: AssistantPhase = { kind: "intake" }): AssistantBrief {
  const asked = followUpsFor(facts);
  const satisfied = SLOT_ORDER.filter((slot) => !asked.some((item) => item.slot === slot));
  const nextActions = phase.kind === "intake" ? intakeActions(asked) : caseActions(phase, asked);
  return {
    engine: "assistant_v1",
    modeLabel: MODE_LABEL,
    asked,
    satisfied,
    nextActions,
  };
}

export function factsFromItem(item: Pick<
  ItemRecord,
  "title" | "description" | "categorySlug" | "color" | "brand" | "locationText" | "at" | "distinctiveFeatures"
>): CaseFacts {
  return {
    title: item.title,
    description: item.description,
    categorySlug: item.categorySlug,
    color: item.color,
    brand: item.brand,
    locationText: item.locationText,
    at: item.at,
    distinctiveFeatures: item.distinctiveFeatures,
  };
}

export function briefInvestigation(inv: Investigation): AssistantBrief {
  return briefFacts(factsFromItem(inv.lost), {
    kind: "case",
    status: inv.status,
    hasRankings: Boolean(inv.rankings && inv.rankings.length > 0),
    verification: inv.verification.status,
    humanApproval: inv.humanApproval,
    recovery: inv.recovery?.status ?? null,
  });
}
