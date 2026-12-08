"use client";

import Link from "next/link";
import { AGENTS } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateTime } from "@/lib/format";

type AgentRun = {
  id: string;
  agent: string;
  status: string;
  mode: string;
  message: string;
  duration_ms: number | null;
  created_at: string;
};

const positions: Array<React.CSSProperties> = [
  { top: "8%", left: "42%" },
  { top: "28%", left: "8%" },
  { top: "28%", right: "8%" },
  { bottom: "30%", left: "14%" },
  { bottom: "30%", right: "14%" },
  { bottom: "8%", left: "42%" },
];

export function AgentCommandCenter({ runs }: { runs: AgentRun[] }) {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <Card className="overflow-hidden bg-[var(--background-dark)] text-white">
          <CardHeader>
            <Badge variant="accent" className="w-fit">
              Workflow graph
            </Badge>
            <CardTitle className="text-white">TRACEIQ Orchestrator</CardTitle>
            <p className="text-sm text-white/65">
              Demonstration topology only. Pulses are not live inference. Real LangGraph runs arrive in
              Phase 4.
            </p>
          </CardHeader>
          <CardContent>
            <div className="relative mx-auto aspect-[4/3] w-full max-w-xl">
              <div className="absolute inset-[18%] rounded-full border border-white/15" />
              <div className="absolute inset-[32%] rounded-full border border-dashed border-emerald-400/30" />
              <div className="absolute left-1/2 top-1/2 z-10 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full bg-primary text-center text-[10px] uppercase tracking-wider">
                Orchestrator
              </div>
              {AGENTS.map((agent, index) => (
                <Link
                  key={agent.id}
                  href={`/intel/agents/${agent.id}`}
                  className="absolute z-20 max-w-[130px] rounded-xl border border-white/15 bg-white/10 px-2.5 py-2 backdrop-blur transition hover:bg-white/15"
                  style={positions[index]}
                >
                  <p className="text-[10px] text-emerald-200">0{index + 1}</p>
                  <p className="text-xs font-semibold leading-snug">{agent.name}</p>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Execution timeline</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {runs.map((run) => (
              <div
                key={run.id}
                className="rounded-xl border border-border px-3 py-2"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium">{run.agent}</p>
                  <Badge variant="outline">{run.status}</Badge>
                  <Badge variant="accent">{run.mode}</Badge>
                </div>
                <p className="mt-1 text-xs text-muted">{run.message}</p>
                <p className="mt-1 text-[11px] text-muted">
                  {formatDateTime(run.created_at)}
                  {run.duration_ms != null ? ` · ${run.duration_ms}ms` : ""}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {AGENTS.map((agent, index) => {
          const run = runs.find((r) => r.agent === agent.id);
          return (
            <Link key={agent.id} href={`/intel/agents/${agent.id}`}>
              <Card className="h-full transition hover:border-primary/40">
                <CardHeader>
                  <Badge variant="muted" className="w-fit">
                    AGENT 0{index + 1}
                  </Badge>
                  <CardTitle className="text-base">{agent.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted">{agent.mission}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Badge variant="outline">{run?.status ?? "idle"}</Badge>
                    <Badge variant="accent">{run?.mode ?? "pending_integration"}</Badge>
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
