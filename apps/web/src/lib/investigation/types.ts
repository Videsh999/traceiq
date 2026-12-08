export type LifecycleStatus =
  | "reported"
  | "investigating"
  | "candidates_ranked"
  | "verification_pending"
  | "verification_failed"
  | "verification_passed"
  | "human_review"
  | "approved_for_handover"
  | "recovery_scheduled"
  | "handed_over"
  | "recovered";

export type AgentId =
  | "vision_detective"
  | "semantic_detective"
  | "location_intelligence"
  | "matchmaking"
  | "ownership_verification"
  | "recovery_coordinator";

export type AgentMode = "deterministic" | "demonstration" | "interactive";

export type EvidencePhoto = {
  src: string;
  alt: string;
  caption: string;
};

export type ItemAttribute = { label: string; value: string };

export type ItemRecord = {
  id: string;
  title: string;
  description: string;
  categorySlug: string;
  categoryLabel: string;
  color: string;
  brand: string | null;
  distinctiveFeatures: string;
  locationText: string;
  at: string;
  photo: EvidencePhoto;
  storageLocation?: string;
  attributes: ItemAttribute[];
};

export type AgentStep = {
  id: string;
  label: string;
  status: "pending" | "done" | "skipped";
  detail?: string;
};

export type AgentPanel = {
  id: AgentId;
  name: string;
  mode: AgentMode;
  modeLabel: string;
  status: "idle" | "running" | "completed" | "waiting" | "queued" | "failed";
  steps: AgentStep[];
  input?: string;
  output?: string;
  evidence?: string;
  error?: string;
};

export type TimelineEvent = {
  id: string;
  at: string;
  name: string;
  agent: string;
  status: "completed" | "waiting" | "failed" | "recorded";
  input?: string;
  output?: string;
  evidence?: string;
  error?: string;
};

export type ScoreComponent = {
  component: string;
  score: number;
  weight: number;
  evidenceType: "supporting" | "contradictory" | "missing";
  detail: string;
};

export type RankedView = {
  candidateId: string;
  overallScore: number;
  engine: "baseline_v1";
  explanation: string;
  categoryScore: number;
  colorScore: number;
  descriptionScore: number;
  attributeScore: number;
  locationScore: number;
  timeScore: number;
  brandScore: number;
  featureScore: number;
  components: ScoreComponent[];
};

export type VerificationStatus = "idle" | "pending" | "passed" | "failed" | "human_review";

export type VerificationState = {
  status: VerificationStatus;
  selectedCandidateId: string | null;
  attempts: number;
  lastMessage: string | null;
  questions: Array<{ id: string; prompt: string }>;
};

export type RecoveryState = {
  status: "scheduled" | "ready" | "handed_over" | "recovered";
  location: string;
  windowStart: string;
  windowEnd: string;
  handoverNote: string;
  createdAt: string;
  recoveredAt?: string;
};

export type Investigation = {
  id: string;
  caseCode: string | null;
  title: string;
  summary: string;
  createdAt: string;
  updatedAt: string;
  status: LifecycleStatus;
  lost: ItemRecord;
  candidates: ItemRecord[];
  rankings: RankedView[] | null;
  agents: AgentPanel[];
  timeline: TimelineEvent[];
  verification: VerificationState;
  humanApproval: "not_requested" | "pending" | "approved" | "denied";
  recovery: RecoveryState | null;
  reporterName: string;
};

export type DemoNotification = {
  id: string;
  title: string;
  body: string;
  href: string;
  createdAt: string;
  read: boolean;
  investigationId: string;
};

export type DemoDatabase = {
  version: 1;
  investigations: Investigation[];
  notifications: DemoNotification[];
};

export type OwnershipGrade = {
  status: "passed" | "failed" | "human_review";
  message: string;
};
