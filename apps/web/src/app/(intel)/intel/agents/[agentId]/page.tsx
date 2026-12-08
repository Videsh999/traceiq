import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/app/app-shell";
import { DemoBanner } from "@/components/ui/demo-banner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AGENTS } from "@/lib/constants";
import { requireMembership } from "@/lib/auth/session";
import { getDemoCatalog } from "@/lib/data/repository";

export default async function AgentDetailPage({
  params,
}: {
  params: Promise<{ agentId: string }>;
}) {
  const { agentId } = await params;
  await requireMembership();
  const agent = AGENTS.find((a) => a.id === agentId);
  if (!agent) notFound();

  const runs = getDemoCatalog().agents.filter((r) => r.agent === agentId);
  const run = runs[0];

  return (
    <AppShell title={agent.name} subtitle={agent.mission}>
      <DemoBanner />
      <div className="mb-4 flex flex-wrap gap-2">
        <Badge variant="outline">{run?.status ?? "idle"}</Badge>
        <Badge variant="accent">{run?.mode ?? "pending_integration"}</Badge>
        <Badge variant="warning">Not a live LangGraph execution</Badge>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Input / output inspector</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <pre className="overflow-x-auto rounded-xl bg-[var(--background-dark)] p-3 text-xs text-white/85">
{JSON.stringify(
  {
    agent: agent.id,
    input_schema: { report_id: "l1", mode: "demonstration" },
    output_schema: run
      ? { status: run.status, message: run.message, duration_ms: run.duration_ms }
      : { status: "idle" },
  },
  null,
  2
)}
            </pre>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Run history & controls</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {runs.length === 0 ? (
              <p className="text-sm text-muted">No runs recorded.</p>
            ) : (
              runs.map((r) => (
                <div key={r.id} className="rounded-xl border border-border px-3 py-2 text-sm">
                  <p className="font-medium">{r.status}</p>
                  <p className="text-muted">{r.message}</p>
                </div>
              ))
            )}
            <div className="flex flex-wrap gap-2">
              <Button type="button" disabled title="Requires Phase 4 orchestrator">
                Retry (pending integration)
              </Button>
              <Link
                href="/intel/agents"
                className="inline-flex h-11 items-center rounded-xl border border-border px-5 text-sm font-medium"
              >
                Back to command center
              </Link>
            </div>
            <p className="text-xs text-muted">
              Error/retry controls are present for product completeness; they stay disabled until real
              agent runs exist.
            </p>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
