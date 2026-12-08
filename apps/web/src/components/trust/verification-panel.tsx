"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type Props = {
  status: string;
  riskScore: number;
  questions: Array<{ id: string; prompt: string }>;
  riskIndicators: Array<{
    id: string;
    type: string;
    severity: string;
    explanation: string;
  }>;
};

export function VerificationPanel({
  status,
  riskScore,
  questions,
  riskIndicators,
}: Props) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);

  return (
    <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <CardTitle>Active session</CardTitle>
            <Badge variant="warning">{status}</Badge>
          </div>
          <CardDescription>
            Questions are generated from private evidence not already disclosed publicly.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {questions.map((q, index) => (
            <div key={q.id} className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor={q.id}>
                Q{index + 1}. {q.prompt}
              </label>
              <textarea
                id={q.id}
                rows={2}
                value={answers[q.id] ?? ""}
                onChange={(e) =>
                  setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                }
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
                placeholder="Your private answer"
              />
            </div>
          ))}
          <Button
            type="button"
            onClick={() => {
              const missing = questions.some((q) => !(answers[q.id] ?? "").trim());
              if (missing) {
                setMessage("Please answer every question before submitting.");
                return;
              }
              setMessage(
                "Demonstration only: answers validated in-browser and not persisted. Live evaluation requires Supabase + Verification Agent (Phase 4)."
              );
            }}
          >
            Submit answers (demo — not persisted)
          </Button>
          {message ? (
            <p className="rounded-xl border border-accent/40 bg-accent/10 px-3 py-2 text-sm">
              {message}
            </p>
          ) : null}
          <p className="text-xs text-muted">
            Expected answers / private signals are never rendered in this UI.
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Risk indicators</CardTitle>
          <CardDescription>
            Explainable signals only — never an automatic criminal label.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm">
            Session risk score:{" "}
            <span className="font-semibold">{(riskScore * 100).toFixed(0)}%</span>
          </p>
          {riskIndicators.map((r) => (
            <div key={r.id} className="rounded-xl border border-border px-3 py-2">
              <Badge variant="outline" className="mb-1">
                {r.severity}
              </Badge>
              <p className="text-sm font-medium">{r.type}</p>
              <p className="text-xs text-muted">{r.explanation}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
