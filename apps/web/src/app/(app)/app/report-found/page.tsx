import { AppShell } from "@/components/app/app-shell";
import { DemoBanner } from "@/components/ui/demo-banner";
import { FoundReportForm } from "@/components/reports/report-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireMembership } from "@/lib/auth/session";
import { getDemoCatalog } from "@/lib/data/repository";

export default async function ReportFoundPage() {
  const { mode, membership, supabase } = await requireMembership();
  const demo = getDemoCatalog();

  let categories = demo.categories;
  let locations = demo.locations.map((l) => ({
    id: l.id,
    name: l.name,
    building: l.building,
  }));

  if (mode === "live" && supabase) {
    const [catRes, locRes] = await Promise.all([
      supabase.from("item_categories").select("id, name, slug").order("name"),
      supabase
        .from("campus_locations")
        .select("id, name, building")
        .eq("institution_id", membership.institution_id)
        .is("deleted_at", null)
        .order("name"),
    ]);
    categories = catRes.data ?? categories;
    locations = locRes.data ?? locations;
  }

  return (
    <AppShell
      title="Report found item"
      subtitle="Sensitive attributes are withheld from public listings"
    >
      <DemoBanner />
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Found item report</CardTitle>
          <CardDescription>
            Mark sensitive items to redact distinctive private details from public description fields.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FoundReportForm categories={categories} locations={locations} />
        </CardContent>
      </Card>
    </AppShell>
  );
}
