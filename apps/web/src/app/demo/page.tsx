import Link from "next/link";
import { SiteHeader } from "@/components/marketing/site-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BOTTLE_CASE_ID } from "@/lib/investigation/bottle-case";

const modules = [
  { href: "/app", label: "User dashboard" },
  { href: "/intel/visual-search", label: "Visual search workspace" },
  { href: "/intel/agents", label: "Agent Command Center" },
  { href: "/app/map", label: "Campus intelligence map" },
  { href: "/app/verification", label: "Verification center" },
  { href: "/admin/fraud", label: "Fraud Shield" },
  { href: "/admin", label: "Institution analytics" },
];

export default function DemoPage() {
  return (
    <div className="mesh-bg min-h-full">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <Badge variant="warning" className="mb-4">
          Clearly labelled demonstration environment
        </Badge>
        <h1 className="font-[family-name:var(--font-manrope)] text-3xl font-semibold tracking-tight">
          Explore TRACEIQ without Supabase
        </h1>
        <p className="mt-3 text-muted">
          Demonstration mode uses seed data only. Agent timelines are labelled demonstration
          executions — never presented as live LangGraph runs. Visual similarity scores are not
          fabricated.
        </p>
        <Card className="mt-8 border-primary/30">
          <CardHeader>
            <CardTitle>The Missing Blue Water Bottle</CardTitle>
            <CardDescription>
              Full investigation: three found candidates, baseline ranking, private ownership
              check, human approval, and recovery. Stored in this browser.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Link
              href={`/investigate/${BOTTLE_CASE_ID}`}
              className="inline-flex h-11 items-center rounded-xl bg-primary px-4 text-sm font-medium text-white"
            >
              Open the case
            </Link>
            <Link
              href="/investigate"
              className="inline-flex h-11 items-center rounded-xl border border-border px-4 text-sm font-medium"
            >
              Investigation desk
            </Link>
          </CardContent>
        </Card>
        <Card className="mt-4">
          <CardHeader>
            <CardTitle>Module shortcuts</CardTitle>
            <CardDescription>
              Open the full product UX. Persist/auth require Supabase (see /setup).
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2 sm:grid-cols-2">
            {modules.map((m) => (
              <Link
                key={m.href}
                href={m.href}
                className="inline-flex h-11 w-full items-center justify-start rounded-xl border border-border px-4 text-sm font-medium transition hover:bg-background"
              >
                {m.label}
              </Link>
            ))}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
