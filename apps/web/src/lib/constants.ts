export const PRODUCT = {
  name: "TRACEIQ",
  tagline: "Every Clue. Every Match. Every Recovery.",
  category:
    "Lost and found investigations with explainable matching, private verification, and human handover",
} as const;

export const MATCH_WEIGHTS = {
  visual: 0.3,
  semantic: 0.25,
  attribute: 0.2,
  location: 0.15,
  time: 0.1,
} as const;

export const AGENTS = [
  {
    id: "vision_detective",
    name: "Vision Detective",
    mission: "Understand photographs of lost and found objects.",
  },
  {
    id: "semantic_detective",
    name: "Semantic Detective",
    mission: "Understand incomplete natural-language descriptions.",
  },
  {
    id: "location_intelligence",
    name: "Location Intelligence",
    mission: "Analyse where and when an item may have been lost or found.",
  },
  {
    id: "matchmaking",
    name: "Matchmaking Intelligence",
    mission: "Fuse evidence and rank candidate matches.",
  },
  {
    id: "ownership_verification",
    name: "Ownership Verification",
    mission: "Prevent fraudulent claims without leaking private evidence.",
  },
  {
    id: "recovery_coordinator",
    name: "Recovery Coordinator",
    mission: "Coordinate secure handover and recovery workflows.",
  },
] as const;

export const WORKFLOW_STATUSES = [
  "REPORTED_LOST",
  "REPORTED_FOUND",
  "INVESTIGATING",
  "POTENTIAL_MATCH",
  "VERIFICATION_PENDING",
  "VERIFICATION_REQUIRED",
  "HUMAN_REVIEW",
  "APPROVED_FOR_HANDOVER",
  "READY_FOR_COLLECTION",
  "RECOVERED",
  "CLOSED",
  "REJECTED",
] as const;

export type WorkflowStatus = (typeof WORKFLOW_STATUSES)[number];
