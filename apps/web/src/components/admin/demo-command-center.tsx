"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AnalyticsCharts } from "@/components/admin/analytics-charts";
import { deriveInvestigationAnalytics } from "@/lib/investigation/analytics";
import { ensureDemoDatabase, resetDemoDatabase, useDemoDatabase } from "@/lib/investigation/store";
import { formatDateTime } from "@/lib/format";

export function DemoCommandCenter() {
  const db = useDemoDatabase();

  useEffect(() => {
    ensureDemoDatabase();
  }, []);

  if (!db) {
    return (
      <div className="rounded-3xl border border-border bg-surface px-4 py-8 text-sm text-muted">
        Reading the investigation dataset in this browser…
      </div>
    );
  }

  const analytics = deriveInvestigationAnalytics(db.investigations, db.notifications.filter((item) => !item.read).length);
  const figures = [
    ["Lost cases", analytics.total_lost],
    ["Distinct found items", analytics.total_found],
    ["Pending", analytics.pending_investigations],
    ["Ranked", analytics.ranked_matches],
    ["Recovered", analytics.recovered],
    ["Recovery rate", `${Math.round(analytics.recovery_rate * 100)}%`],
    ["Avg recovery hours", analytics.average_recovery_hours],
    ["Unread notices", analytics.notifications],
  ];

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-primary">Command center</p>
          <h2 className="font-[family-name:var(--font-manrope)] text-2xl font-semibold">
            Figures from the active demonstration dataset
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-muted">
            Counts, charts, and the case list below are calculated from investigations saved in this
            browser. Reset clears them back to the labelled seed. Production Supabase is not written.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/investigate" className="inline-flex h-10 items-center rounded-xl bg-primary px-3 text-xs font-medium text-white">
            Open investigations
          </Link>
          <button type="button" onClick={() => resetDemoDatabase()} className="h-10 rounded-xl border border-border px-3 text-xs">
            Reset demo
          </button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {figures.map(([label, value]) => (
          <article key={String(label)} className="rounded-2xl border border-border bg-surface px-4 py-3">
            <p className="text-xs text-muted">{label}</p>
            <p className="mt-1 font-[family-name:var(--font-manrope)] text-2xl font-semibold">{value}</p>
          </article>
        ))}
      </div>

      <AnalyticsCharts analytics={analytics} />

      <div className="overflow-hidden rounded-2xl border border-border bg-surface">
        <div className="border-b border-border px-4 py-3 text-sm font-medium">Open case file</div>
        <div className="divide-y divide-border">
          {db.investigations.map((item) => (
            <Link key={item.id} href={`/investigate/${item.id}`} className="flex items-center justify-between gap-3 px-4 py-3 text-sm hover:bg-background">
              <span>
                <span className="font-medium">{item.title}</span>
                <span className="mt-0.5 block text-xs text-muted">
                  {item.reporterName} · updated {formatDateTime(item.updatedAt)}
                </span>
              </span>
              <span className="capitalize text-primary">{item.status.replaceAll("_", " ")}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
