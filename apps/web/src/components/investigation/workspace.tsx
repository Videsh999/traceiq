"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { submitOwnershipChallenge } from "@/app/actions/ownership";
import { AssistantPanel } from "@/components/investigation/assistant-panel";
import { EvidencePhoto } from "@/components/investigation/evidence-photo";
import { briefInvestigation } from "@/lib/investigation/assistant";
import { formatDateTime } from "@/lib/format";
import {
  ensureDemoDatabase,
  resetDemoDatabase,
  saveInvestigation,
  useDemoDatabase,
} from "@/lib/investigation/store";
import type { AgentPanel, Investigation, ItemRecord, LifecycleStatus, RankedView } from "@/lib/investigation/types";
import {
  advanceRecovery,
  applyOwnershipGrade,
  completeLocation,
  completeSemantic,
  completeVision,
  decideHandover,
  openOwnershipChallenge,
  publishRankings,
  receiveInvestigation,
  scheduleRecovery,
  scoreInvestigation,
  selectCandidate,
} from "@/lib/investigation/workflow";

const PHASES = ["Reported", "Investigate", "Rank", "Verify", "Human review", "Recover"] as const;

function phaseIndex(status: LifecycleStatus) {
  if (status === "reported") return 0;
  if (status === "investigating") return 1;
  if (status === "candidates_ranked") return 2;
  if (
    status === "verification_pending" ||
    status === "verification_failed" ||
    status === "verification_passed"
  ) {
    return 3;
  }
  if (status === "human_review" || status === "approved_for_handover") return 4;
  return 5;
}

function pause(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function ScoreRow({ label, score }: { label: string; score: number }) {
  const width = Math.max(0, Math.min(100, Math.round(score * 100)));
  return (
    <div>
      <div className="flex justify-between text-[11px] text-muted">
        <span>{label}</span>
        <span className="tabular-nums text-foreground">{width}%</span>
      </div>
      <div className="mt-1 h-1.5 rounded-full bg-border">
        <div className="h-1.5 rounded-full bg-primary" style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}

export function InvestigationWorkspace({ investigationId }: { investigationId: string }) {
  const db = useDemoDatabase();
  const [running, setRunning] = useState(false);
  const runLock = useRef(false);
  const [grading, setGrading] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [desk, setDesk] = useState("Student Center security desk");
  const [note, setNote] = useState("Photo identification at the desk. Item stays bagged until handover.");

  useEffect(() => {
    ensureDemoDatabase();
  }, []);

  const investigation = db?.investigations.find((item) => item.id === investigationId) ?? null;

  useEffect(() => {
    if (!investigation) return;
    const selected = investigation.candidates.find(
      (item) => item.id === investigation.verification.selectedCandidateId
    );
    if (selected?.storageLocation) setDesk(selected.storageLocation);
  }, [investigation]);

  if (!db) {
    return (
      <div className="mesh-bg flex min-h-dvh items-center justify-center text-sm text-muted">
        Opening the case file…
      </div>
    );
  }

  if (!investigation) {
    return (
      <div className="mesh-bg flex min-h-dvh flex-col items-center justify-center gap-3 px-6 text-center">
        <p className="font-[family-name:var(--font-manrope)] text-2xl font-semibold">Case not in this browser</p>
        <Link href="/investigate" className="text-sm text-primary underline">
          Back to the investigation desk
        </Link>
      </div>
    );
  }

  const inv = investigation;
  const rankedCards = inv.rankings
    ? inv.rankings.flatMap((ranking) => {
        const candidate = inv.candidates.find((item) => item.id === ranking.candidateId);
        return candidate ? [{ candidate, ranking }] : [];
      })
    : inv.candidates.map((candidate) => ({ candidate, ranking: null as RankedView | null }));
  const selected = inv.candidates.find((item) => item.id === inv.verification.selectedCandidateId) ?? null;
  const leading = inv.rankings?.[0];
  const leadingItem = inv.candidates.find((item) => item.id === leading?.candidateId) ?? null;

  function persist(next: Investigation, title?: string, body?: string) {
    saveInvestigation(
      next,
      title
        ? { title, body: body ?? next.title, href: `/investigate/${next.id}`, investigationId: next.id }
        : undefined
    );
  }

  function current() {
    return ensureDemoDatabase().investigations.find((item) => item.id === investigationId) ?? inv;
  }

  async function runInvestigation() {
    if (runLock.current) return;
    const start = current();
    if (start.rankings) return;
    runLock.current = true;
    setRunning(true);
    try {
    let next = receiveInvestigation(start, new Date().toISOString());
    next = {
      ...next,
      agents: next.agents.map((agent) =>
        agent.id === "vision_detective" ? { ...agent, status: "running" } : agent
      ),
    };
    persist(next);
    await pause(420);
    next = completeVision(current(), new Date().toISOString());
    next = {
      ...next,
      agents: next.agents.map((agent) =>
        agent.id === "semantic_detective" ? { ...agent, status: "running" } : agent
      ),
    };
    persist(next);
    await pause(420);
    next = completeSemantic(current(), new Date().toISOString());
    next = {
      ...next,
      agents: next.agents.map((agent) =>
        agent.id === "location_intelligence" ? { ...agent, status: "running" } : agent
      ),
    };
    persist(next);
    await pause(420);
    const scored = scoreInvestigation(current());
    const inReportOrder = current().candidates.flatMap((candidate) => {
      const ranking = scored.find((item) => item.candidateId === candidate.id);
      return ranking ? [ranking] : [];
    });
    next = completeLocation(current(), new Date().toISOString(), inReportOrder);
    next = {
      ...next,
      agents: next.agents.map((agent) =>
        agent.id === "matchmaking" ? { ...agent, status: "running" } : agent
      ),
    };
    persist(next);
    await pause(420);
    next = publishRankings(current(), scored, new Date().toISOString());
    const top = next.rankings?.[0];
    const topItem = next.candidates.find((item) => item.id === top?.candidateId);
    persist(
      next,
      "Candidates ranked",
      top
        ? `${topItem?.title ?? "Candidate"} leads at ${(top.overallScore * 100).toFixed(1)}% on baseline_v1.`
        : "No candidates."
    );
    } finally {
      runLock.current = false;
      setRunning(false);
    }
  }

  async function grade() {
    const live = current();
    if (!live.verification.selectedCandidateId || grading) return;
    setGrading(true);
    const result = await submitOwnershipChallenge({
      caseCode: live.caseCode,
      candidateId: live.verification.selectedCandidateId,
      answers,
    });
    const next = applyOwnershipGrade(current(), result, new Date().toISOString());
    persist(next, "Ownership update", result.message);
    setGrading(false);
  }

  return (
    <div className="mesh-bg flex min-h-dvh flex-col text-foreground xl:h-dvh">
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-surface/90 px-4 backdrop-blur">
        <div className="flex min-w-0 items-center gap-3">
          <Link href="/" className="font-[family-name:var(--font-manrope)] font-semibold">
            TRACEIQ
          </Link>
          <span className="hidden text-muted sm:inline">/</span>
          <p className="truncate text-sm">{inv.title}</p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="rounded-full bg-accent/20 px-2 py-1 text-[#6b5420]">Demonstration dataset</span>
          <Link href="/investigate" className="rounded-xl px-2 py-2 text-muted hover:text-foreground">
            All cases
          </Link>
          <button type="button" className="rounded-xl border border-border px-2 py-2" onClick={() => resetDemoDatabase()}>
            Reset demo
          </button>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-1 xl:grid-cols-[300px_minmax(0,1fr)_340px]">
        <aside className="min-h-0 overflow-y-auto border-b border-border p-4 xl:border-b-0 xl:border-r">
          <p className="text-[11px] uppercase tracking-[0.16em] text-muted">Lost item</p>
          <h1 className="mt-1 font-[family-name:var(--font-manrope)] text-2xl font-semibold leading-tight">
            {inv.lost.title}
          </h1>
          <p className="mt-2 text-sm text-muted">{inv.summary}</p>
          <EvidencePhoto
            src={inv.lost.photo.src}
            alt={inv.lost.photo.alt}
            className="mt-4 w-full"
          />
          <p className="mt-2 text-[11px] text-muted">{inv.lost.photo.caption}</p>
          <dl className="mt-4 space-y-2 text-sm">
            {[
              ["Reporter", inv.reporterName],
              ["Category", inv.lost.categoryLabel],
              ["Colour", inv.lost.color],
              ["Brand", inv.lost.brand ?? "Unknown"],
              ["Place", inv.lost.locationText],
              ["When", formatDateTime(inv.lost.at)],
              ["Public features", inv.lost.distinctiveFeatures || "None recorded"],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-[11px] uppercase tracking-wide text-muted">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm leading-relaxed">{inv.lost.description}</p>
        </aside>

        <main className="min-h-0 overflow-y-auto p-4 sm:p-5">
          <ol className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {PHASES.map((label, index) => {
              const active = index <= phaseIndex(inv.status);
              return (
                <li
                  key={label}
                  className={`rounded-xl border px-2 py-2 text-center text-[11px] ${active ? "border-primary bg-primary text-white" : "border-border bg-surface text-muted"}`}
                >
                  {label}
                </li>
              );
            })}
          </ol>

          <section className="mt-5">
            <div className="flex items-end justify-between gap-3">
              <h2 className="font-[family-name:var(--font-manrope)] text-xl font-semibold">Agent collaboration</h2>
              <p className="text-[11px] text-muted">Steps update only after each pass finishes.</p>
            </div>
            <div className="mt-3 grid gap-3 lg:grid-cols-2">
              {inv.agents.map((agent) => (
                <AgentCard key={agent.id} agent={agent} />
              ))}
            </div>
          </section>

          <section className="mt-6">
            <h2 className="font-[family-name:var(--font-manrope)] text-xl font-semibold">Match explorer</h2>
            <p className="mt-1 text-sm text-muted">
              Side-by-side found items. Overall rank is the baseline engine. Attribute score blends
              category, colour, brand, and public feature overlap, and does not decide the order.
            </p>
            <div className="mt-3 grid gap-3 lg:grid-cols-3">
              {rankedCards.map(({ candidate, ranking }, index) => (
                <CandidateCard
                  key={candidate.id}
                  candidate={candidate}
                  ranking={ranking}
                  place={ranking ? index + 1 : null}
                  selected={candidate.id === inv.verification.selectedCandidateId}
                  onSelect={() => persist(selectCandidate(current(), candidate.id, new Date().toISOString()))}
                />
              ))}
            </div>
          </section>

          <section className="mt-6" aria-live="polite">
            <h2 className="font-[family-name:var(--font-manrope)] text-xl font-semibold">Timeline</h2>
            {inv.timeline.length === 0 ? (
              <p className="mt-3 rounded-2xl border border-dashed border-border px-4 py-6 text-sm text-muted">
                No events yet. Starting the investigation writes the first record.
              </p>
            ) : (
              <ol className="mt-3 space-y-2">
                {inv.timeline.map((event) => (
                  <li key={event.id} className="rise rounded-2xl border border-border bg-surface px-3 py-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-medium">{event.name}</p>
                      <span className="text-[11px] uppercase tracking-wide text-muted">{event.status}</span>
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      {event.agent} · {formatDateTime(event.at)}
                    </p>
                    {event.input ? <p className="mt-2 text-xs"><span className="text-muted">Input. </span>{event.input}</p> : null}
                    {event.output ? <p className="mt-1 text-xs"><span className="text-muted">Output. </span>{event.output}</p> : null}
                    {event.evidence ? <p className="mt-1 text-xs"><span className="text-muted">Evidence. </span>{event.evidence}</p> : null}
                    {event.error ? <p className="mt-1 text-xs text-danger">{event.error}</p> : null}
                  </li>
                ))}
              </ol>
            )}
          </section>

          {inv.recovery ? (
            <section className="mt-6 rounded-3xl border border-border bg-surface p-4">
              <h2 className="font-[family-name:var(--font-manrope)] text-xl font-semibold">Recovery</h2>
              <p className="mt-1 text-sm text-muted">{inv.recovery.location}</p>
              <p className="text-sm">
                {formatDateTime(inv.recovery.windowStart)} → {formatDateTime(inv.recovery.windowEnd)}
              </p>
              <ol className="mt-4 grid gap-2 sm:grid-cols-4">
                {(["scheduled", "ready", "handed_over", "recovered"] as const).map((step) => {
                  const order = ["scheduled", "ready", "handed_over", "recovered"];
                  const reached = order.indexOf(inv.recovery!.status) >= order.indexOf(step);
                  return (
                    <li
                      key={step}
                      className={`rounded-xl px-3 py-3 text-xs capitalize ${reached ? "bg-primary text-white" : "bg-background text-muted"}`}
                    >
                      {step.replaceAll("_", " ")}
                    </li>
                  );
                })}
              </ol>
              <p className="mt-3 text-sm">{inv.recovery.handoverNote}</p>
            </section>
          ) : null}
        </main>

        <aside className="min-h-0 overflow-y-auto border-t border-border bg-surface/60 p-4 xl:border-l xl:border-t-0">
          <AssistantPanel brief={briefInvestigation(inv)} />
          <p className="mt-5 text-[11px] uppercase tracking-[0.16em] text-muted">Next action</p>
          <h2 className="mt-1 font-[family-name:var(--font-manrope)] text-xl font-semibold capitalize">
            {inv.status.replaceAll("_", " ")}
          </h2>
          <p className="mt-2 text-sm text-muted">
            A similarity score is evidence. It never releases the item by itself.
          </p>

          {!inv.rankings ? (
            <button
              type="button"
              disabled={running}
              onClick={() => void runInvestigation()}
              className="mt-4 h-11 w-full rounded-xl bg-primary text-sm font-medium text-white disabled:opacity-60"
            >
              {running ? "Investigation running…" : "Run investigation"}
            </button>
          ) : null}

          {leading && leadingItem ? (
            <div className="mt-4 rounded-2xl border border-border bg-background p-3">
              <p className="text-[11px] uppercase tracking-wide text-muted">Leading baseline score</p>
              <p className="mt-1 text-3xl font-semibold tabular-nums">
                {(leading.overallScore * 100).toFixed(1)}%
              </p>
              <p className="text-sm">{leadingItem.title}</p>
              <p className="mt-2 text-xs text-muted">{leading.explanation}</p>
              <div className="mt-3 space-y-2">
                <ScoreRow label="Category" score={leading.categoryScore} />
                <ScoreRow label="Colour" score={leading.colorScore} />
                <ScoreRow label="Description" score={leading.descriptionScore} />
                <ScoreRow label="Attribute" score={leading.attributeScore} />
                <ScoreRow label="Location" score={leading.locationScore} />
                <ScoreRow label="Time" score={leading.timeScore} />
              </div>
            </div>
          ) : null}

          {inv.rankings && inv.verification.status === "idle" ? (
            <button
              type="button"
              disabled={!selected}
              onClick={() => persist(openOwnershipChallenge(current(), new Date().toISOString()))}
              className="mt-4 h-11 w-full rounded-xl bg-primary text-sm font-medium text-white disabled:opacity-50"
            >
              {selected ? "Open ownership challenge" : "Select a candidate first"}
            </button>
          ) : null}

          {inv.verification.status === "pending" ? (
            <form
              className="mt-4 space-y-3"
              onSubmit={(event) => {
                event.preventDefault();
                void grade();
              }}
            >
              <p className="text-sm font-medium">Private questions</p>
              {inv.verification.questions.length === 0 ? (
                <p className="text-sm text-muted">
                  This case has no withheld key. Submitting sends it to human review.
                </p>
              ) : (
                inv.verification.questions.map((question) => (
                  <label key={question.id} className="block text-sm">
                    {question.prompt}
                    <textarea
                      value={answers[question.id] ?? ""}
                      onChange={(event) =>
                        setAnswers((prev) => ({ ...prev, [question.id]: event.target.value }))
                      }
                      className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
                      rows={2}
                    />
                  </label>
                ))
              )}
              <button
                type="submit"
                disabled={grading}
                className="h-11 w-full rounded-xl bg-primary text-sm font-medium text-white disabled:opacity-60"
              >
                {grading ? "Checking…" : "Submit for grading"}
              </button>
              <p className="text-[11px] text-muted">
                Grading runs on the server. The answer key is not in this page, and a pass still needs a person.
              </p>
            </form>
          ) : null}

          {inv.verification.lastMessage ? (
            <p className="mt-4 rounded-2xl border border-accent/40 bg-accent/10 px-3 py-3 text-sm">
              {inv.verification.lastMessage}
            </p>
          ) : null}

          {inv.verification.status === "failed" && inv.humanApproval !== "pending" ? (
            <button
              type="button"
              className="mt-3 h-11 w-full rounded-xl border border-border text-sm"
              onClick={() => {
                const live = current();
                persist(
                  applyOwnershipGrade(
                    live,
                    {
                      status: "human_review",
                      message: "Escalated after a failed attempt. A coordinator must decide. The item is not released.",
                    },
                    new Date().toISOString()
                  ),
                  "Escalated to human review",
                  "A failed ownership attempt was sent to a person."
                );
              }}
            >
              Escalate to human review
            </button>
          ) : null}

          {inv.humanApproval === "pending" ? (
            <div className="mt-4 space-y-2">
              <p className="text-sm">
                Human approval is required. Verification status: {inv.verification.status.replaceAll("_", " ")}.
                {inv.verification.status === "passed"
                  ? " Passing does not release the item."
                  : " Approving from review is an explicit override, and collection still waits for the recovery steps."}
              </p>
              <button
                type="button"
                className="h-11 w-full rounded-xl bg-accent text-sm font-medium text-[#17241F]"
                onClick={() =>
                  persist(
                    decideHandover(current(), "approved", new Date().toISOString()),
                    "Handover approved",
                    "A person approved the next recovery step. The item is not collected yet."
                  )
                }
              >
                Approve handover
              </button>
              <button
                type="button"
                className="h-11 w-full rounded-xl border border-border text-sm"
                onClick={() =>
                  persist(
                    decideHandover(current(), "denied", new Date().toISOString()),
                    "Handover denied",
                    "A person kept the item held."
                  )
                }
              >
                Deny release
              </button>
            </div>
          ) : null}

          {inv.humanApproval === "approved" && !inv.recovery ? (
            <form
              className="mt-4 space-y-2"
              onSubmit={(event) => {
                event.preventDefault();
                const start = new Date();
                start.setDate(start.getDate() + 1);
                start.setHours(10, 0, 0, 0);
                const end = new Date(start);
                end.setHours(11, 30, 0, 0);
                persist(
                  scheduleRecovery(
                    current(),
                    {
                      location: desk,
                      windowStart: start.toISOString(),
                      windowEnd: end.toISOString(),
                      handoverNote: note,
                    },
                    new Date().toISOString()
                  ),
                  "Recovery scheduled",
                  `Collect at ${desk}.`
                );
              }}
            >
              <label className="block text-sm">
                Collection desk
                <input
                  value={desk}
                  onChange={(event) => setDesk(event.target.value)}
                  className="mt-1 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm"
                />
              </label>
              <label className="block text-sm">
                Handover note
                <textarea
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  rows={3}
                  className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
                />
              </label>
              <button type="submit" className="h-11 w-full rounded-xl bg-primary text-sm font-medium text-white">
                Create recovery task
              </button>
              <p className="text-[11px] text-muted">Window is the next morning, 10:00–11:30 on this computer’s clock.</p>
            </form>
          ) : null}

          {inv.recovery?.status === "scheduled" ? (
            <button
              type="button"
              className="mt-4 h-11 w-full rounded-xl bg-primary text-sm font-medium text-white"
              onClick={() =>
                persist(advanceRecovery(current(), "ready", new Date().toISOString()), "Ready for collection")
              }
            >
              Mark ready for collection
            </button>
          ) : null}
          {inv.recovery?.status === "ready" ? (
            <button
              type="button"
              className="mt-4 h-11 w-full rounded-xl bg-primary text-sm font-medium text-white"
              onClick={() =>
                persist(advanceRecovery(current(), "handed_over", new Date().toISOString()), "Handover confirmed")
              }
            >
              Confirm handover
            </button>
          ) : null}
          {inv.recovery?.status === "handed_over" ? (
            <button
              type="button"
              className="mt-4 h-11 w-full rounded-xl bg-primary text-sm font-medium text-white"
              onClick={() =>
                persist(advanceRecovery(current(), "recovered", new Date().toISOString()), "Recovered", "The bottle case is closed as recovered.")
              }
            >
              Mark recovered
            </button>
          ) : null}
          {inv.status === "recovered" ? (
            <p className="mt-4 rounded-2xl bg-primary px-3 py-3 text-sm text-white">
              Recovered. The timeline above is the record of what actually ran.
            </p>
          ) : null}
        </aside>
      </div>
    </div>
  );
}

function AgentCard({ agent }: { agent: AgentPanel }) {
  return (
    <article className="rounded-2xl border border-border bg-surface p-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold">{agent.name}</h3>
          <p className="mt-1 text-[11px] leading-relaxed text-muted">{agent.modeLabel}</p>
        </div>
        <span className="rounded-full bg-background px-2 py-1 text-[10px] uppercase tracking-wide text-muted">
          {agent.status}
        </span>
      </div>
      <ul className="mt-3 space-y-1.5">
        {agent.steps.map((step) => (
          <li key={step.id} className="text-xs">
            <span className={step.status === "pending" ? "text-muted" : "text-foreground"}>
              {step.status === "done" ? "●" : step.status === "skipped" ? "○" : "·"} {step.label}
            </span>
            {step.detail ? <span className="mt-0.5 block pl-4 text-[11px] text-muted">{step.detail}</span> : null}
          </li>
        ))}
      </ul>
      {agent.output ? <p className="mt-3 text-xs leading-relaxed text-foreground/80">{agent.output}</p> : null}
      {agent.evidence ? <p className="mt-1 text-[11px] text-muted">{agent.evidence}</p> : null}
      {agent.error ? <p className="mt-1 text-[11px] text-danger">{agent.error}</p> : null}
    </article>
  );
}

function CandidateCard({
  candidate,
  ranking,
  place,
  selected,
  onSelect,
}: {
  candidate: ItemRecord;
  ranking: RankedView | null;
  place: number | null;
  selected: boolean;
  onSelect: () => void;
}) {
  const contradictions = ranking?.components.filter((entry) => entry.evidenceType === "contradictory") ?? [];
  const supporting = ranking?.components.filter((entry) => entry.evidenceType === "supporting") ?? [];
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`rounded-2xl border p-3 text-left ${selected ? "border-primary bg-primary/5" : "border-border bg-surface"}`}
    >
      <EvidencePhoto src={candidate.photo.src} alt={candidate.photo.alt} variant="thumb" className="w-full" />
      <div className="mt-3 flex items-start justify-between gap-2">
        <h3 className="text-sm font-semibold">{candidate.title}</h3>
        <span className="text-sm font-semibold tabular-nums">
          {ranking ? `${(ranking.overallScore * 100).toFixed(1)}%` : "—"}
        </span>
      </div>
      <p className="mt-1 text-[11px] text-muted">{place ? `Rank ${place}` : "Not ranked yet"} · {candidate.locationText}</p>
      <ul className="mt-2 space-y-1 text-[11px] text-muted">
        {candidate.attributes.slice(0, 4).map((attribute) => (
          <li key={attribute.label}>
            {attribute.label}: {attribute.value}
          </li>
        ))}
      </ul>
      {ranking ? (
        <div className="mt-3 space-y-1 text-[11px]">
          <p>Supports: {supporting.map((entry) => entry.component).join(", ") || "none"}</p>
          <p className="text-danger">Contradicts: {contradictions.map((entry) => entry.detail).join(" ") || "none"}</p>
        </div>
      ) : null}
    </button>
  );
}
