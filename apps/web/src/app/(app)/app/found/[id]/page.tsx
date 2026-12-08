import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/app/app-shell";
import { DemoBanner } from "@/components/ui/demo-banner";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireMembership } from "@/lib/auth/session";
import { getDemoCatalog } from "@/lib/data/repository";

export default async function FoundDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireMembership();
  const item = getDemoCatalog().found.find((r) => r.id === id);
  if (!item) notFound();

  return (
    <AppShell title="Found item details" subtitle={item.title}>
      <DemoBanner />
      <div className="mb-4 flex flex-wrap gap-2">
        <Badge>{item.status}</Badge>
        {item.is_sensitive ? (
          <Badge variant="warning">Public details limited</Badge>
        ) : null}
      </div>
      <Card className="max-w-3xl">
        <CardHeader>
          <CardTitle>{item.title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p>{item.description}</p>
          {item.is_sensitive ? (
            <p className="rounded-xl border border-warning/30 bg-warning/10 px-3 py-2 text-warning">
              Distinctive private attributes are withheld from this public-facing view.
            </p>
          ) : (
            <p>
              <span className="text-muted">Distinctive: </span>
              {item.distinctive_features || "—"}
            </p>
          )}
          <p>
            <span className="text-muted">Location: </span>
            {item.location_text}
          </p>
          <p>
            <span className="text-muted">Storage: </span>
            {item.storage_location}
          </p>
          <Link
            href="/app/found"
            className="mt-2 inline-flex h-11 items-center rounded-xl border border-border px-5 text-sm font-medium"
          >
            Back
          </Link>
        </CardContent>
      </Card>
    </AppShell>
  );
}
