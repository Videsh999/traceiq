import Link from "next/link";
import { AppShell } from "@/components/app/app-shell";
import { ReportFilters } from "@/components/app/report-filters";
import { DemoBanner } from "@/components/ui/demo-banner";
import { PageHeader } from "@/components/ui/page-header";
import { requireMembership } from "@/lib/auth/session";
import { getDemoCatalog } from "@/lib/data/repository";

export default async function MyFoundReportsPage() {
  const { mode, supabase, user } = await requireMembership();
  let rows = getDemoCatalog().found.filter((r) => r.reporter_id === user.id);

  if (mode === "live" && supabase) {
    const { data } = await supabase
      .from("found_reports")
      .select(
        "id, title, status, color, brand, location_text, created_at, is_sensitive, item_categories(slug)"
      )
      .eq("reporter_id", user.id)
      .is("deleted_at", null)
      .order("created_at", { ascending: false });
    rows = (data ?? []).map((row: Record<string, unknown>) => ({
      ...(row as (typeof rows)[number]),
      category_slug:
        (row.item_categories as { slug?: string } | null)?.slug ?? undefined,
    }));
  }

  return (
    <AppShell title="My found reports" subtitle="Items you reported as found">
      <DemoBanner />
      <PageHeader
        title="Found belongings"
        description="Sensitive reports withhold private distinctive attributes from public views."
        actions={
          <Link
            href="/app/report-found"
            className="inline-flex h-9 items-center rounded-xl border border-border px-3 text-xs font-medium"
          >
            New found report
          </Link>
        }
      />
      <ReportFilters rows={rows} detailBase="/app/found" />
    </AppShell>
  );
}
