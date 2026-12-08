import Link from "next/link";
import { SiteHeader } from "@/components/marketing/site-header";
import { AGENTS, MATCH_WEIGHTS } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ArchitecturePage() {
  return (
    <div className="mesh-bg min-h-full">
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <Badge className="mb-4">System architecture</Badge>
        <h1 className="font-[family-name:var(--font-manrope)] text-3xl font-semibold tracking-tight">
          How TRACEIQ is engineered
        </h1>
        <p className="mt-3 max-w-2xl text-muted">
          The shipping web app runs the investigation workspace and the deterministic baseline
          matcher. CLIP embeddings and a live agent runtime are not connected. Supabase is the
          production data path when DEMO_MODE is off; the bottle case persists in the browser.
        </p>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {[
            ["apps/web", "Next.js investigation workspace, baseline ranking, labelled agent workflows"],
            ["apps/ai", "Future service for vision embeddings and agent orchestration — not live here"],
            ["supabase/", "Production Auth, Postgres, Storage, and RLS when demonstration mode is off"],
          ].map(([title, body]) => (
            <Card key={title}>
              <CardHeader>
                <CardTitle className="font-mono text-sm">{title}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted">{body}</CardContent>
            </Card>
          ))}
        </div>

        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Default match weights (configurable)</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2 sm:grid-cols-5">
            {Object.entries(MATCH_WEIGHTS).map(([key, value]) => (
              <div key={key} className="rounded-xl bg-background px-3 py-3 text-center">
                <p className="text-xs uppercase tracking-wide text-muted">{key}</p>
                <p className="mt-1 text-lg font-semibold">{Math.round(value * 100)}%</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Agent roster</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {AGENTS.map((agent, i) => (
              <div
                key={agent.id}
                className="flex flex-col gap-1 rounded-xl border border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <p className="text-sm font-medium">
                  0{i + 1}. {agent.name}
                </p>
                <p className="text-xs text-muted">{agent.mission}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <p className="mt-8 text-sm text-muted">
          Full write-up lives in the repository at{" "}
          <code className="text-xs">docs/ARCHITECTURE.md</code>. Explore the product in{" "}
          <Link href="/demo" className="text-primary underline">
            Demo Mode
          </Link>
          .
        </p>
      </main>
    </div>
  );
}
