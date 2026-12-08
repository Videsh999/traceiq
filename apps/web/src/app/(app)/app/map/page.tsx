import { AppShell } from "@/components/app/app-shell";
import { CampusMap } from "@/components/campus/campus-map";
import { DemoBanner } from "@/components/ui/demo-banner";
import { PageHeader } from "@/components/ui/page-header";
import { requireMembership } from "@/lib/auth/session";
import { getDemoCatalog } from "@/lib/data/repository";

export default async function CampusMapPage() {
  await requireMembership();
  const { locations, lost, found } = getDemoCatalog();

  const markers = [
    ...lost.map((r) => ({
      id: r.id,
      type: "lost" as const,
      location_id: r.location_id,
      label: r.title,
      category: r.category_slug,
    })),
    ...found.map((r) => ({
      id: r.id,
      type: "found" as const,
      location_id: r.location_id,
      label: r.title,
      category: r.category_slug,
    })),
    {
      id: "rec1",
      type: "recovery" as const,
      location_id: "33333333-3333-3333-3333-333333333302",
      label: "Security desk handover",
      category: "recovery",
    },
  ];

  return (
    <AppShell title="Campus intelligence" subtitle="Interactive site map · local SVG demo">
      <DemoBanner />
      <PageHeader
        title="Campus Memory Map"
        description="Building markers, lost/found pins, filters, and hotspot analytics. Provider-ready abstraction — no fabricated live geo telemetry."
      />
      <CampusMap locations={locations} markers={markers} />
    </AppShell>
  );
}
