"use client";

import { useState } from "react";
import Link from "next/link";
import { EvidencePhoto } from "@/components/investigation/evidence-photo";
import { bottleCandidates, bottleLost, BOTTLE_CASE_ID } from "@/lib/investigation/bottle-case";
import { rankCandidates } from "@/lib/investigation/rank";
import type { RankedView } from "@/lib/investigation/types";

export function InvestigationPreview() {
  const [ranked, setRanked] = useState<RankedView[] | null>(null);

  const cards = ranked
    ? ranked.flatMap((ranking) => {
        const candidate = bottleCandidates.find((item) => item.id === ranking.candidateId);
        return candidate ? [{ candidate, ranking }] : [];
      })
    : bottleCandidates.map((candidate) => ({ candidate, ranking: null as RankedView | null }));

  return (
    <section id="preview" className="border-t border-border bg-surface/70 py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-sm font-medium uppercase tracking-[0.16em] text-primary">
              Interactive investigation preview
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-manrope)] text-3xl font-semibold tracking-tight">
              The Missing Blue Water Bottle
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              Three found items sit beside one lost report. Ranking uses the deterministic baseline
              engine in this page — category, colour, description, attributes, place, and time.
              It does not call CLIP.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setRanked(rankCandidates(bottleLost, bottleCandidates))}
            className="inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-medium text-white"
          >
            {ranked ? "Recompute ranking" : "Rank the candidates"}
          </button>
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <article className="rounded-3xl border border-border bg-background p-4">
            <p className="text-[11px] uppercase tracking-[0.14em] text-muted">Lost report</p>
            <EvidencePhoto
              src={bottleLost.photo.src}
              alt={bottleLost.photo.alt}
              className="mt-3 w-full"
            />
            <h3 className="mt-4 font-[family-name:var(--font-manrope)] text-xl font-semibold">
              {bottleLost.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{bottleLost.description}</p>
            <p className="mt-3 text-xs text-muted">
              {bottleLost.locationText} · {bottleLost.color} · {bottleLost.brand}
            </p>
          </article>

          <div className="grid gap-3">
            {cards.map(({ candidate, ranking }, index) => (
              <article
                key={candidate.id}
                className="grid grid-cols-[96px_1fr] gap-3 rounded-2xl border border-border bg-background p-3"
              >
                <EvidencePhoto
                  src={candidate.photo.src}
                  alt={candidate.photo.alt}
                  variant="thumb"
                  className="h-28 w-full"
                />
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-sm font-semibold">{candidate.title}</h3>
                    <span className="shrink-0 text-sm font-semibold tabular-nums text-primary">
                      {ranking ? `${(ranking.overallScore * 100).toFixed(1)}%` : "Unranked"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{candidate.locationText}</p>
                  {ranking ? (
                    <p className="mt-2 text-xs text-foreground/80">
                      Rank {index + 1} · attribute {(ranking.attributeScore * 100).toFixed(0)}% ·{" "}
                      {ranking.components
                        .filter((entry) => entry.evidenceType === "contradictory")
                        .map((entry) => entry.component)
                        .join(", ") || "no contradictions"}
                    </p>
                  ) : (
                    <p className="mt-2 text-xs text-muted">Waiting for the baseline engine.</p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-accent/40 bg-accent/10 px-4 py-4">
          <p className="max-w-2xl text-sm text-foreground/80">
            {ranked
              ? "Those percentages were just computed. Open the full workspace to run the six workflows, the private ownership check, and recovery."
              : "The full case keeps the same engine, then adds verification and a handover that a person must approve."}
          </p>
          <Link
            href={`/investigate/${BOTTLE_CASE_ID}`}
            className="inline-flex h-11 items-center rounded-xl bg-accent px-4 text-sm font-medium text-[#17241F]"
          >
            Open this case
          </Link>
        </div>
      </div>
    </section>
  );
}
