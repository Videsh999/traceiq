"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDateTime } from "@/lib/format";

export type FilterableReport = {
  id: string;
  title: string;
  status: string;
  color?: string | null;
  brand?: string | null;
  location_text?: string | null;
  created_at: string;
  is_sensitive?: boolean;
  category_slug?: string;
};

export function ReportFilters({
  rows,
  detailBase,
}: {
  rows: FilterableReport[];
  detailBase: "/app/lost" | "/app/found";
}) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");

  const categories = useMemo(
    () =>
      [...new Set(rows.map((r) => r.category_slug).filter(Boolean))] as string[],
    [rows]
  );

  const filtered = rows.filter((row) => {
    const q = query.trim().toLowerCase();
    const hay = [row.title, row.color, row.brand, row.location_text]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    if (q && !hay.includes(q)) return false;
    if (status !== "all" && row.status !== status) return false;
    if (category !== "all" && row.category_slug !== category) return false;
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="grid gap-2 sm:grid-cols-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search title, colour, brand, location"
          className="h-11 rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary sm:col-span-1"
          aria-label="Search reports"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="h-11 rounded-xl border border-border bg-background px-3 text-sm"
          aria-label="Filter by status"
        >
          <option value="all">All statuses</option>
          {[...new Set(rows.map((r) => r.status))].map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-11 rounded-xl border border-border bg-background px-3 text-sm"
          aria-label="Filter by category"
        >
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <p className="text-xs text-muted">
        Showing {filtered.length} of {rows.length}
      </p>

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching reports"
          description="Try clearing search or filters."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((row) => (
            <Card key={row.id}>
              <CardContent className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <Link
                    href={`${detailBase}/${row.id}`}
                    className="font-medium text-primary hover:underline"
                  >
                    {row.title}
                  </Link>
                  <p className="mt-1 text-sm text-muted">
                    {[row.color, row.brand, row.location_text]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {formatDateTime(row.created_at)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{row.status}</Badge>
                  {row.is_sensitive ? (
                    <Badge variant="warning">Sensitive</Badge>
                  ) : null}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
