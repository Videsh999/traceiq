import { lexicalOverlap } from "@/lib/matching/baseline";
import { rankCandidates } from "@/lib/investigation/rank";
import type {
  AgentId,
  AgentPanel,
  Investigation,
  OwnershipGrade,
  RankedView,
  RecoveryState,
  TimelineEvent,
} from "@/lib/investigation/types";

function eventId(name: string) {
  return `evt_${name}_${crypto.randomUUID()}`;
}

export function pushEvent(
  inv: Investigation,
  event: Omit<TimelineEvent, "id" | "at"> & { at?: string }
): TimelineEvent[] {
  return [
    ...inv.timeline,
    {
      id: eventId(event.name),
      at: event.at ?? new Date().toISOString(),
      name: event.name,
      agent: event.agent,
      status: event.status,
      input: event.input,
      output: event.output,
      evidence: event.evidence,
      error: event.error,
    },
  ];
}

function patchAgent(agents: AgentPanel[], id: AgentId, patch: Partial<AgentPanel>): AgentPanel[] {
  return agents.map((agent) => (agent.id === id ? { ...agent, ...patch } : agent));
}

export function freshAgents(): AgentPanel[] {
  return [
    {
      id: "vision_detective",
      name: "Vision Detective",
      mode: "demonstration",
      modeLabel: "Demonstration — no CLIP model is called",
      status: "idle",
      steps: [
        { id: "v1", label: "Open the evidence photograph", status: "pending" },
        { id: "v2", label: "Record colour and category supplied on the report", status: "pending" },
        { id: "v3", label: "Skip embedding generation", status: "pending" },
      ],
    },
    {
      id: "semantic_detective",
      name: "Semantic Detective",
      mode: "deterministic",
      modeLabel: "Deterministic lexical pass — not an embedding model",
      status: "idle",
      steps: [
        { id: "s1", label: "Normalise the lost description", status: "pending" },
        { id: "s2", label: "Tokenise for overlap scoring", status: "pending" },
        { id: "s3", label: "Hand tokens to matchmaking", status: "pending" },
      ],
    },
    {
      id: "location_intelligence",
      name: "Location Intelligence",
      mode: "deterministic",
      modeLabel: "Deterministic place and time comparison",
      status: "idle",
      steps: [
        { id: "l1", label: "Compare location text with each found report", status: "pending" },
        { id: "l2", label: "Measure the time gap", status: "pending" },
        { id: "l3", label: "Flag weak place or time fits", status: "pending" },
      ],
    },
    {
      id: "matchmaking",
      name: "Matchmaking",
      mode: "deterministic",
      modeLabel: "baseline_v1 ranking engine",
      status: "idle",
      steps: [
        { id: "m1", label: "Score every candidate with baseline_v1", status: "pending" },
        { id: "m2", label: "Sort by overall score", status: "pending" },
        { id: "m3", label: "Publish the ranked evidence", status: "pending" },
      ],
    },
    {
      id: "ownership_verification",
      name: "Ownership Verification",
      mode: "interactive",
      modeLabel: "Private challenge — graded on the server, never auto-release",
      status: "idle",
      steps: [
        { id: "o1", label: "Open questions from withheld evidence", status: "pending" },
        { id: "o2", label: "Grade answers without showing the key", status: "pending" },
        { id: "o3", label: "Hold the item for a person", status: "pending" },
      ],
    },
    {
      id: "recovery_coordinator",
      name: "Recovery Coordinator",
      mode: "interactive",
      modeLabel: "Handover workflow — starts only after human approval",
      status: "idle",
      steps: [
        { id: "r1", label: "Wait for verification and human approval", status: "pending" },
        { id: "r2", label: "Create the recovery task", status: "pending" },
        { id: "r3", label: "Confirm handover", status: "pending" },
        { id: "r4", label: "Close the case as recovered", status: "pending" },
      ],
    },
  ];
}

export function emptyVerification(questions: Array<{ id: string; prompt: string }>) {
  return {
    status: "idle" as const,
    selectedCandidateId: null,
    attempts: 0,
    lastMessage: null,
    questions,
  };
}

function doneSteps(agent: AgentPanel, details?: Record<string, string>) {
  return agent.steps.map((step) => ({
    ...step,
    status: "done" as const,
    detail: details?.[step.id] ?? step.detail,
  }));
}

export function receiveInvestigation(inv: Investigation, at: string): Investigation {
  return {
    ...inv,
    status: "investigating",
    updatedAt: at,
    timeline: pushEvent(inv, {
      at,
      name: "Investigation received",
      agent: "Case file",
      status: "recorded",
      input: `${inv.lost.title} · ${inv.lost.locationText} · ${inv.lost.at}`,
      output: `Opened against ${inv.candidates.length} found candidate${inv.candidates.length === 1 ? "" : "s"}.`,
      evidence: "Report fields only. No model was called.",
    }),
  };
}

export function completeVision(inv: Investigation, at: string): Investigation {
  const current = inv.agents.find((agent) => agent.id === "vision_detective");
  if (!current) return inv;
  const output =
    "Photograph referenced. Colour and category were copied from the report. No CLIP embedding was computed.";
  return {
    ...inv,
    updatedAt: at,
    agents: patchAgent(inv.agents, "vision_detective", {
      status: "completed",
      input: `${inv.lost.photo.src} · colour ${inv.lost.color} · ${inv.lost.categoryLabel}`,
      output,
      evidence: "Demonstration vision workflow. Embedding generation is future work.",
      steps: doneSteps(current, {
        v3: "CLIP is not connected in this build, so this step was skipped on purpose.",
      }).map((step) => (step.id === "v3" ? { ...step, status: "skipped" as const } : step)),
    }),
    timeline: pushEvent(inv, {
      at,
      name: "Vision pass recorded",
      agent: "Vision Detective",
      status: "completed",
      input: inv.lost.photo.alt,
      output,
      evidence: "Labelled demonstration. Not a live vision model.",
    }),
  };
}

export function completeSemantic(inv: Investigation, at: string): Investigation {
  const current = inv.agents.find((agent) => agent.id === "semantic_detective");
  if (!current) return inv;
  const overlapPreview = inv.candidates
    .map((candidate) => {
      const score = lexicalOverlap(inv.lost.description, candidate.description);
      return `${candidate.title.split("—")[0]?.trim() ?? candidate.id} ${(score * 100).toFixed(0)}% token overlap`;
    })
    .join("; ");
  const output = `Lexical overlap prepared for matchmaking. ${overlapPreview}.`;
  return {
    ...inv,
    updatedAt: at,
    agents: patchAgent(inv.agents, "semantic_detective", {
      status: "completed",
      input: inv.lost.description,
      output,
      evidence: "Token overlap only. This is not a semantic embedding.",
      steps: doneSteps(current),
    }),
    timeline: pushEvent(inv, {
      at,
      name: "Description tokenised",
      agent: "Semantic Detective",
      status: "completed",
      input: inv.lost.description,
      output,
      evidence: "Deterministic lexical similarity.",
    }),
  };
}

export function completeLocation(inv: Investigation, at: string, rankings: RankedView[]): Investigation {
  const current = inv.agents.find((agent) => agent.id === "location_intelligence");
  if (!current) return inv;
  const lines = rankings.map((ranking) => {
    const candidate = inv.candidates.find((item) => item.id === ranking.candidateId);
    const place = ranking.components.find((entry) => entry.component === "location");
    const time = ranking.components.find((entry) => entry.component === "time");
    return `${candidate?.title ?? ranking.candidateId}: ${place?.detail ?? ""} ${time?.detail ?? ""}`.trim();
  });
  const output = lines.join(" ");
  return {
    ...inv,
    updatedAt: at,
    agents: patchAgent(inv.agents, "location_intelligence", {
      status: "completed",
      input: inv.lost.locationText,
      output,
      evidence: "Place and time components from baseline_v1.",
      steps: doneSteps(current),
    }),
    timeline: pushEvent(inv, {
      at,
      name: "Place and time compared",
      agent: "Location Intelligence",
      status: "completed",
      input: `${inv.lost.locationText} at ${inv.lost.at}`,
      output,
      evidence: lines.join(" | "),
    }),
  };
}

export function scoreInvestigation(inv: Investigation) {
  return rankCandidates(inv.lost, inv.candidates);
}

export function publishRankings(inv: Investigation, rankings: RankedView[], at: string): Investigation {
  const current = inv.agents.find((agent) => agent.id === "matchmaking");
  const top = rankings[0];
  const topItem = inv.candidates.find((item) => item.id === top?.candidateId);
  const output = rankings
    .map((ranking, index) => {
      const item = inv.candidates.find((candidate) => candidate.id === ranking.candidateId);
      return `#${index + 1} ${item?.title ?? ranking.candidateId} ${(ranking.overallScore * 100).toFixed(1)}%`;
    })
    .join("; ");

  let next: Investigation = {
    ...inv,
    rankings,
    status: "candidates_ranked",
    updatedAt: at,
    agents: current
      ? patchAgent(inv.agents, "matchmaking", {
          status: "completed",
          input: `${inv.candidates.length} candidates`,
          output,
          evidence: top?.explanation,
          steps: doneSteps(current),
        })
      : inv.agents,
    timeline: pushEvent({ ...inv, rankings }, {
      at,
      name: "Candidates ranked",
      agent: "Matchmaking",
      status: "completed",
      input: "baseline_v1",
      output,
      evidence: top?.explanation ?? "No candidates.",
    }),
  };

  next = {
    ...next,
    agents: next.agents.map((agent) => {
      if (agent.id === "ownership_verification") {
        return {
          ...agent,
          status: "waiting" as const,
          output: "Waiting for the claimant to open the private challenge.",
        };
      }
      if (agent.id === "recovery_coordinator") {
        return {
          ...agent,
          status: "queued" as const,
          output: "Queued until verification and a human approval exist. Nothing is scheduled yet.",
        };
      }
      return agent;
    }),
    timeline: pushEvent(next, {
      at,
      name: "Ownership challenge waiting",
      agent: "Ownership Verification",
      status: "waiting",
      input: topItem ? `Leading baseline candidate: ${topItem.title}` : "No candidate",
      output: "Questions stay closed until someone opens the challenge. The item is not released.",
    }),
  };

  return next;
}

export function selectCandidate(inv: Investigation, candidateId: string, at: string): Investigation {
  return {
    ...inv,
    updatedAt: at,
    verification: { ...inv.verification, selectedCandidateId: candidateId },
  };
}

export function openOwnershipChallenge(inv: Investigation, at: string): Investigation {
  if (!inv.rankings || inv.rankings.length === 0) return inv;
  if (inv.verification.status !== "idle") return inv;
  const ownership = inv.agents.find((agent) => agent.id === "ownership_verification");
  return {
    ...inv,
    status: "verification_pending",
    updatedAt: at,
    humanApproval: "not_requested",
    verification: {
      ...inv.verification,
      status: "pending",
      lastMessage: "Answer from memory. The expected text is not on this page.",
    },
    agents: ownership
      ? patchAgent(inv.agents, "ownership_verification", {
          status: "waiting",
          input: inv.verification.selectedCandidateId ?? "No candidate selected",
          output: "Challenge open. Answers have not been graded yet.",
          steps: ownership.steps.map((step) =>
            step.id === "o1" ? { ...step, status: "done" as const } : step
          ),
        })
      : inv.agents,
    timeline: pushEvent(inv, {
      at,
      name: "Ownership challenge opened",
      agent: "Ownership Verification",
      status: "waiting",
      input: inv.verification.selectedCandidateId ?? "No candidate selected",
      output: "Private questions shown. Grading has not run.",
    }),
  };
}

export function applyOwnershipGrade(
  inv: Investigation,
  grade: OwnershipGrade,
  at: string
): Investigation {
  const retryOrGrade = inv.verification.status === "pending";
  const escalateFailed = inv.verification.status === "failed" && grade.status === "human_review";
  if (!retryOrGrade && !escalateFailed) return inv;

  const ownership = inv.agents.find((agent) => agent.id === "ownership_verification");
  const passed = grade.status === "passed";
  const failed = grade.status === "failed";
  const status = failed ? "verification_failed" : "human_review";
  const steps = ownership
    ? ownership.steps.map((step) => {
        if (step.id === "o1" || step.id === "o2") return { ...step, status: "done" as const };
        if (step.id === "o3") {
          return {
            ...step,
            status: "done" as const,
            detail: "Release stays blocked until a person approves handover.",
          };
        }
        return step;
      })
    : [];

  return {
    ...inv,
    status,
    updatedAt: at,
    humanApproval: passed || grade.status === "human_review" ? "pending" : inv.humanApproval,
    recovery: null,
    verification: {
      ...inv.verification,
      status: grade.status,
      attempts: inv.verification.attempts + 1,
      lastMessage: grade.message,
    },
    agents: ownership
      ? patchAgent(inv.agents, "ownership_verification", {
          status: failed ? "failed" : "completed",
          output: grade.message,
          error: failed ? grade.message : undefined,
          evidence: "Server grader. Expected answers were not returned to the browser.",
          steps,
        })
      : inv.agents,
    timeline: pushEvent(inv, {
      at,
      name:
        grade.status === "passed"
          ? "Ownership evidence passed"
          : grade.status === "failed"
            ? "Ownership evidence failed"
            : "Ownership sent to human review",
      agent: "Ownership Verification",
      status: failed ? "failed" : "completed",
      input: `Attempt ${inv.verification.attempts + 1}`,
      output: grade.message,
      error: failed ? grade.message : undefined,
      evidence: "Item remains held.",
    }),
  };
}

export function decideHandover(
  inv: Investigation,
  decision: "approved" | "denied",
  at: string
): Investigation {
  if (inv.humanApproval !== "pending") return inv;
  const approved = decision === "approved";
  return {
    ...inv,
    status: approved ? "approved_for_handover" : "human_review",
    humanApproval: decision,
    updatedAt: at,
    recovery: approved ? inv.recovery : null,
    agents: inv.agents.map((agent) => {
      if (agent.id !== "recovery_coordinator") return agent;
      return {
        ...agent,
        status: approved ? ("waiting" as const) : ("queued" as const),
        output: approved
          ? "A person approved handover. Create the recovery task when the desk is ready."
          : "Handover was denied. The recovery task stays unscheduled.",
        steps: agent.steps.map((step) =>
          step.id === "r1" && approved ? { ...step, status: "done" as const } : step
        ),
      };
    }),
    timeline: pushEvent(inv, {
      at,
      name: approved ? "Human approval recorded" : "Handover denied",
      agent: "Coordinator",
      status: approved ? "completed" : "failed",
      input: `Verification ${inv.verification.status}`,
      output: approved
        ? "A person approved handover. The recovery task is not created until the coordinator schedules it."
        : "A person denied release. The item stays held.",
      error: approved ? undefined : "Release denied.",
    }),
  };
}

export function scheduleRecovery(
  inv: Investigation,
  task: Omit<RecoveryState, "status" | "createdAt">,
  at: string
): Investigation {
  if (inv.humanApproval !== "approved" || inv.recovery) return inv;
  if (!task.location.trim() || !task.windowStart || !task.windowEnd) return inv;
  const recoveryAgent = inv.agents.find((agent) => agent.id === "recovery_coordinator");
  const recovery: RecoveryState = {
    ...task,
    status: "scheduled",
    createdAt: at,
  };
  return {
    ...inv,
    status: "recovery_scheduled",
    updatedAt: at,
    recovery,
    agents: recoveryAgent
      ? patchAgent(inv.agents, "recovery_coordinator", {
          status: "waiting",
          input: `${task.location} · ${task.windowStart} → ${task.windowEnd}`,
          output: "Recovery task created. Handover is not confirmed yet.",
          steps: recoveryAgent.steps.map((step) =>
            step.id === "r1" || step.id === "r2" ? { ...step, status: "done" as const } : step
          ),
        })
      : inv.agents,
    timeline: pushEvent(inv, {
      at,
      name: "Recovery task created",
      agent: "Recovery Coordinator",
      status: "completed",
      input: task.location,
      output: `Window ${task.windowStart} to ${task.windowEnd}. Status: scheduled.`,
      evidence: task.handoverNote,
    }),
  };
}

const RECOVERY_NEXT: Record<RecoveryState["status"], RecoveryState["status"] | null> = {
  scheduled: "ready",
  ready: "handed_over",
  handed_over: "recovered",
  recovered: null,
};

export function advanceRecovery(
  inv: Investigation,
  nextStatus: RecoveryState["status"],
  at: string
): Investigation {
  if (!inv.recovery) return inv;
  if (RECOVERY_NEXT[inv.recovery.status] !== nextStatus) return inv;
  const recoveryAgent = inv.agents.find((agent) => agent.id === "recovery_coordinator");
  const recovered = nextStatus === "recovered";
  const handed = nextStatus === "handed_over" || recovered;
  const ready = nextStatus === "ready" || handed;
  const name =
    nextStatus === "ready"
      ? "Marked ready for collection"
      : nextStatus === "handed_over"
        ? "Handover confirmed"
        : "Item recovered";

  return {
    ...inv,
    status: nextStatus === "ready" ? "recovery_scheduled" : nextStatus === "handed_over" ? "handed_over" : "recovered",
    updatedAt: at,
    recovery: {
      ...inv.recovery,
      status: nextStatus,
      recoveredAt: recovered ? at : inv.recovery.recoveredAt,
    },
    agents: recoveryAgent
      ? patchAgent(inv.agents, "recovery_coordinator", {
          status: recovered ? "completed" : "waiting",
          output: name,
          steps: recoveryAgent.steps.map((step) => {
            if (step.id === "r1" || step.id === "r2") return { ...step, status: "done" as const };
            if (step.id === "r3" && handed) return { ...step, status: "done" as const };
            if (step.id === "r4" && recovered) return { ...step, status: "done" as const };
            if (step.id === "r3" && ready && nextStatus === "ready") return step;
            return step;
          }),
        })
      : inv.agents,
    timeline: pushEvent(inv, {
      at,
      name,
      agent: "Recovery Coordinator",
      status: "completed",
      input: inv.recovery.location,
      output: `Recovery status is now ${nextStatus.replaceAll("_", " ")}.`,
      evidence: inv.recovery.handoverNote,
    }),
  };
}
