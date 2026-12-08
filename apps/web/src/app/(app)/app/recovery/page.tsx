import { AppShell } from "@/components/app/app-shell";
import { DemoBanner } from "@/components/ui/demo-banner";
import { PageHeader } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireMembership } from "@/lib/auth/session";

const steps = [
  { status: "POTENTIAL_MATCH", label: "Candidate identified", done: true },
  { status: "VERIFICATION_PENDING", label: "Ownership verification", done: false },
  { status: "HUMAN_REVIEW", label: "Staff review (if needed)", done: false },
  { status: "APPROVED_FOR_HANDOVER", label: "Handover approved", done: false },
  { status: "READY_FOR_COLLECTION", label: "Ready for collection", done: false },
  { status: "RECOVERED", label: "Recovered", done: false },
];

export default async function RecoveryTrackerPage() {
  await requireMembership();

  return (
    <AppShell title="Recovery tracker" subtitle="Secure handover workflow">
      <DemoBanner />
      <PageHeader
        title="Recovery progress"
        description="Backend status transitions are validated by workflow rules. This demo shows the path only."
      />
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle className="text-base">Navy bottle case</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {steps.map((step) => (
            <div
              key={step.status}
              className="flex items-center justify-between rounded-xl border border-border px-3 py-3"
            >
              <div>
                <p className="text-sm font-medium">{step.label}</p>
                <p className="text-xs text-muted">{step.status}</p>
              </div>
              <Badge variant={step.done ? "success" : "muted"}>
                {step.done ? "Complete" : "Pending"}
              </Badge>
            </div>
          ))}
          <p className="text-xs text-muted">
            Suggested handover location (demo): Security desk · Student Center
          </p>
        </CardContent>
      </Card>
    </AppShell>
  );
}
