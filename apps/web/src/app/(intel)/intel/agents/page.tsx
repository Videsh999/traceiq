import { AppShell } from "@/components/app/app-shell";
import { DemoBanner } from "@/components/ui/demo-banner";
import { PageHeader } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { AgentCommandCenter } from "@/components/intel/agent-command-center";
import { requireMembership } from "@/lib/auth/session";
import { getDemoCatalog } from "@/lib/data/repository";

export default async function AgentsPage() {
  await requireMembership();
  const { agents } = getDemoCatalog();

  return (
    <AppShell
      title="Agent Command Center"
      subtitle="Six specialists · labelled demonstration executions"
    >
      <DemoBanner />
      <PageHeader
        title="Multi-agent monitoring"
        description="Clear separation: real executions vs local demonstration vs pending integrations."
        actions={<Badge variant="accent">demonstration runs only</Badge>}
      />
      <AgentCommandCenter runs={agents} />
    </AppShell>
  );
}
