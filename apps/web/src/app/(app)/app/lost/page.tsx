import Link from "next/link";
import { AppShell } from "@/components/app/app-shell";
import { ReportFilters } from "@/components/app/report-filters";
import { DemoBanner } from "@/components/ui/demo-banner";
import { PageHeader } from "@/components/ui/page-header";
import { requireMembership } from "@/lib/auth/session";
import { getDemoCatalog } from "@/lib/data/repository";

export default async function MyLostReportsPage() {
  const { user, mode, supabase } = await requireMembership();
  let rows = getDemoCatalog().lost.filter((r) => r.reporter_id === user.id);

  if (mode === "live" && supabase) {
    const { data } = await supabase
      .from("lost_reports")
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
    <AppShell title="My lost reports" subtitle="Search, filter, and open item details">
      <DemoBanner />
      <PageHeader
        title="Lost belongings"
        description="Your submitted lost reports for this institution."
        actions={
          <Link
            href="/app/report-lost"
            className="inline-flex h-9 items-center rounded-xl bg-primary px-3 text-xs font-medium text-white"
          >
            New lost report
          </Link>
        }
      />
      <ReportFilters rows={rows} detailBase="/app/lost" />
    </AppShell>
  );
}
