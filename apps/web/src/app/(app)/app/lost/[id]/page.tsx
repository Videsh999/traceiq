import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/app/app-shell";
import { DemoBanner } from "@/components/ui/demo-banner";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireMembership } from "@/lib/auth/session";
import { getDemoCatalog } from "@/lib/data/repository";
import { formatDateTime } from "@/lib/format";

export default async function LostDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireMembership();
  const item = getDemoCatalog().lost.find((r) => r.id === id);
  if (!item) notFound();

  return (
    <AppShell title="Item details" subtitle={item.title}>
      <DemoBanner />
      <div className="mb-4 flex flex-wrap gap-2">
        <Badge>{item.status}</Badge>
        {item.is_sensitive ? <Badge variant="warning">Sensitive</Badge> : null}
        <Badge variant="outline">{item.category_slug}</Badge>
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <CardHeader>
            <CardTitle>{item.title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>{item.description}</p>
            <dl className="grid gap-2 sm:grid-cols-2">
              <Field label="Colour" value={item.color} />
              <Field label="Brand" value={item.brand} />
              <Field label="Distinctive" value={item.distinctive_features} />
              <Field label="Location" value={item.location_text} />
              <Field label="Lost at" value={formatDateTime(item.lost_at)} />
            </dl>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Actions</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <Link
              href="/app/matches"
              className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-primary text-sm font-medium text-white"
            >
              View potential matches
            </Link>
            <Link
              href="/intel/visual-search"
              className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-border text-sm font-medium"
            >
              Open visual search
            </Link>
            <Link
              href="/app/lost"
              className="inline-flex h-11 w-full items-center justify-center rounded-xl text-sm font-medium text-muted hover:text-foreground"
            >
              Back to list
            </Link>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

function Field({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-muted">{label}</dt>
      <dd className="mt-0.5 font-medium">{value || "—"}</dd>
    </div>
  );
}
