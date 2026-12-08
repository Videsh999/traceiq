import { AppShell } from "@/components/app/app-shell";
import { DemoBanner } from "@/components/ui/demo-banner";
import { PageHeader } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireStaff } from "@/lib/auth/session";

const queue = [
  {
    id: "ALT-001",
    severity: "medium",
    alert: "Multiple unrelated item claims in 24h",
    status: "Monitoring",
    owner: "Demo Coordinator",
  },
  {
    id: "ALT-002",
    severity: "low",
    alert: "Verification answer inconsistency (demo)",
    status: "Investigating",
    owner: "Demo Coordinator",
  },
  {
    id: "ALT-003",
    severity: "high",
    alert: "Repeated failed verification attempts",
    status: "Manual review",
    owner: "Unassigned",
  },
];

export default async function FraudShieldPage() {
  await requireStaff();

  return (
    <AppShell title="Fraud Shield" subtitle="Trust & safety · staff only">
      <DemoBanner />
      <PageHeader
        title="Risk overview"
        description="Explainable indicators for human review. Never auto-label a person as a criminal."
      />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription>Open review items</CardDescription>
            <CardTitle className="text-3xl">3</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted">Demonstration seed counts</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Avg risk signal</CardDescription>
            <CardTitle className="text-3xl">22%</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted">From labelled demo verification session</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Auto-reject</CardDescription>
            <CardTitle className="text-3xl">Off</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted">Policy: human approval required</CardContent>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle className="text-base">Human review queue</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {queue.map((row) => (
            <div
              key={row.id}
              className="flex flex-col gap-2 rounded-xl border border-border px-3 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant={
                      row.severity === "high"
                        ? "danger"
                        : row.severity === "medium"
                          ? "warning"
                          : "outline"
                    }
                  >
                    {row.severity}
                  </Badge>
                  <span className="text-sm font-medium">{row.alert}</span>
                </div>
                <p className="mt-1 text-xs text-muted">
                  {row.id} · Owner {row.owner}
                </p>
              </div>
              <Badge variant="outline">{row.status}</Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </AppShell>
  );
}
