import { AppShell } from "@/components/app/app-shell";
import { DemoBanner } from "@/components/ui/demo-banner";
import { PageHeader } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { VisualSearchWorkspace } from "@/components/intel/visual-search-workspace";
import { requireMembership } from "@/lib/auth/session";
import { getDemoCatalog } from "@/lib/data/repository";

export default async function VisualSearchPage() {
  await requireMembership();
  const { categories } = getDemoCatalog();

  return (
    <AppShell
      title="Visual search"
      subtitle="Computer-vision workspace · embeddings pending Phase 3"
    >
      <DemoBanner />
      <PageHeader
        title="Visual discovery engine"
        description="Upload references, configure filters, compare candidates. Live CLIP similarity is intentionally unavailable until Phase 3."
        actions={<Badge variant="warning">No fabricated visual scores</Badge>}
      />
      <VisualSearchWorkspace categories={categories} />
    </AppShell>
  );
}
