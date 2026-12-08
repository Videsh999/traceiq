"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AssistantPanel } from "@/components/investigation/assistant-panel";
import { briefFacts, type CaseFacts } from "@/lib/investigation/assistant";
import { deriveInvestigationAnalytics } from "@/lib/investigation/analytics";
import { BOTTLE_CASE_ID } from "@/lib/investigation/bottle-case";
import {
  createDemoInvestigation,
  ensureDemoDatabase,
  markNotificationsRead,
  resetDemoDatabase,
  useDemoDatabase,
} from "@/lib/investigation/store";
import type { LifecycleStatus } from "@/lib/investigation/types";

const FILTERS: Array<{ id: "all" | "open" | "ranked" | "verify" | "recovery"; label: string }> = [
  { id: "all", label: "All" },
  { id: "open", label: "Open" },
  { id: "ranked", label: "Ranked" },
  { id: "verify", label: "Verification" },
  { id: "recovery", label: "Recovery" },
];

const CATEGORIES = [
  { slug: "bottles", label: "Bottles & flasks" },
  { slug: "wallets", label: "Wallets & purses" },
  { slug: "electronics", label: "Electronics" },
  { slug: "earphones", label: "Earphones & audio" },
  { slug: "bags", label: "Bags & backpacks" },
  { slug: "keys", label: "Keys & access cards" },
];

function inFilter(status: LifecycleStatus, filter: (typeof FILTERS)[number]["id"]) {
  if (filter === "all") return true;
  if (filter === "open") return status === "reported" || status === "investigating";
  if (filter === "ranked") return status === "candidates_ranked";
  if (filter === "verify")
    return (
      status === "verification_pending" ||
      status === "verification_failed" ||
      status === "verification_passed" ||
      status === "human_review"
    );
  return (
    status === "approved_for_handover" ||
    status === "recovery_scheduled" ||
    status === "handed_over" ||
    status === "recovered"
  );
}

export function InvestigationBoard() {
  const router = useRouter();
  const db = useDemoDatabase();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const [openForm, setOpenForm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<CaseFacts>({
    title: "",
    description: "",
    categorySlug: "bottles",
    color: "",
    brand: "",
    locationText: "",
    at: "",
    distinctiveFeatures: "",
  });
  const intakeBrief = useMemo(() => briefFacts(draft, { kind: "intake" }), [draft]);

  useEffect(() => {
    ensureDemoDatabase();
  }, []);

  const analytics = useMemo(
    () => (db ? deriveInvestigationAnalytics(db.investigations, db.notifications.length) : null),
    [db]
  );

  const rows = useMemo(() => {
    if (!db) return [];
    const needle = query.trim().toLowerCase();
    return db.investigations.filter((item) => {
      if (!inFilter(item.status, filter)) return false;
      if (!needle) return true;
      const hay = `${item.title} ${item.lost.description} ${item.lost.locationText} ${item.reporterName}`.toLowerCase();
      return hay.includes(needle);
    });
  }, [db, query, filter]);

  if (!db || !analytics) {
    return (
      <div className="mesh-bg flex min-h-dvh items-center justify-center px-6 text-sm text-muted">
        Opening the case file…
      </div>
    );
  }

  const unread = db.notifications.filter((item) => !item.read).length;

  return (
    <div className="mesh-bg min-h-dvh">
      <header className="border-b border-border/80 bg-surface/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link href="/" className="font-[family-name:var(--font-manrope)] text-lg font-semibold">
            TRACEIQ
          </Link>
          <div className="flex items-center gap-2 text-sm">
            <Link href="/admin" className="rounded-xl px-3 py-2 text-muted hover:text-foreground">
              Command center
            </Link>
            <button
              type="button"
              onClick={() => resetDemoDatabase()}
              className="rounded-xl border border-border px-3 py-2"
            >
              Reset demo
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <p className="text-sm font-medium uppercase tracking-[0.16em] text-primary">Investigation desk</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="font-[family-name:var(--font-manrope)] text-4xl font-semibold tracking-tight">
              Start an investigation
            </h1>
            <p className="mt-3 text-muted">
              Cases on this desk are stored in this browser. They stay separate from production Supabase.
              Reset demo restores the labelled seed, including the blue bottle.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/investigate/${BOTTLE_CASE_ID}`}
              className="inline-flex h-11 items-center rounded-xl bg-primary px-4 text-sm font-medium text-white"
            >
              Missing Blue Water Bottle
            </Link>
            <button
              type="button"
              onClick={() => setOpenForm((value) => !value)}
              className="inline-flex h-11 items-center rounded-xl border border-border bg-surface px-4 text-sm font-medium"
            >
              New report
            </button>
          </div>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Lost cases", analytics.total_lost],
            ["Found candidates", analytics.total_found],
            ["Ranked", analytics.ranked_matches],
            ["Recovered", analytics.recovered],
          ].map(([label, value]) => (
            <div key={String(label)} className="rounded-2xl border border-border bg-surface px-4 py-4">
              <p className="text-xs uppercase tracking-wide text-muted">{label}</p>
              <p className="mt-1 font-[family-name:var(--font-manrope)] text-3xl font-semibold">{value}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search title, place, description"
            className="h-11 min-w-[220px] flex-1 rounded-xl border border-border bg-surface px-3 text-sm"
            aria-label="Search investigations"
          />
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`h-11 rounded-xl px-3 text-sm ${filter === item.id ? "bg-primary text-white" : "border border-border bg-surface"}`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {openForm ? (
          <form
            className="mt-6 grid gap-3 rounded-3xl border border-border bg-surface p-5 sm:grid-cols-2"
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              const title = draft.title ?? "";
              const description = draft.description ?? "";
              const locationText = draft.locationText ?? "";
              const at = draft.at ?? "";
              if (title.trim().length < 3 || description.trim().length < 10 || locationText.trim().length < 2 || !at) {
                setError("Add a title, a description of at least 10 characters, a place, and a time.");
                return;
              }
              const categorySlug = draft.categorySlug ?? "bottles";
              const category = CATEGORIES.find((item) => item.slug === categorySlug) ?? CATEGORIES[0];
              const created = createDemoInvestigation({
                title,
                description,
                color: draft.color ?? "",
                brand: draft.brand ?? "",
                categorySlug: category.slug,
                categoryLabel: category.label,
                locationText,
                at: new Date(at).toISOString(),
                distinctiveFeatures: draft.distinctiveFeatures ?? "",
                reporterName: String(form.get("reporter") ?? "You"),
              });
              router.push(`/investigate/${created.id}`);
            }}
          >
            <h2 className="sm:col-span-2 font-[family-name:var(--font-manrope)] text-xl font-semibold">
              Lost item
            </h2>
            <input
              name="title"
              value={draft.title ?? ""}
              onChange={(event) => setDraft((prev) => ({ ...prev, title: event.target.value }))}
              placeholder="Title"
              className="h-11 rounded-xl border border-border px-3 text-sm"
              required
            />
            <input name="reporter" placeholder="Your name" className="h-11 rounded-xl border border-border px-3 text-sm" />
            <textarea
              name="description"
              value={draft.description ?? ""}
              onChange={(event) => setDraft((prev) => ({ ...prev, description: event.target.value }))}
              placeholder="What does it look like, and where did you last see it?"
              className="min-h-24 rounded-xl border border-border px-3 py-2 text-sm sm:col-span-2"
              required
            />
            <input
              name="color"
              value={draft.color ?? ""}
              onChange={(event) => setDraft((prev) => ({ ...prev, color: event.target.value }))}
              placeholder="Colour"
              className="h-11 rounded-xl border border-border px-3 text-sm"
            />
            <input
              name="brand"
              value={draft.brand ?? ""}
              onChange={(event) => setDraft((prev) => ({ ...prev, brand: event.target.value }))}
              placeholder="Brand, if you know it"
              className="h-11 rounded-xl border border-border px-3 text-sm"
            />
            <select
              name="category"
              value={draft.categorySlug ?? "bottles"}
              onChange={(event) => setDraft((prev) => ({ ...prev, categorySlug: event.target.value }))}
              className="h-11 rounded-xl border border-border px-3 text-sm"
            >
              {CATEGORIES.map((category) => (
                <option key={category.slug} value={category.slug}>
                  {category.label}
                </option>
              ))}
            </select>
            <input
              name="features"
              value={draft.distinctiveFeatures ?? ""}
              onChange={(event) => setDraft((prev) => ({ ...prev, distinctiveFeatures: event.target.value }))}
              placeholder="Public distinctive features"
              className="h-11 rounded-xl border border-border px-3 text-sm"
            />
            <input
              name="location"
              value={draft.locationText ?? ""}
              onChange={(event) => setDraft((prev) => ({ ...prev, locationText: event.target.value }))}
              placeholder="Last seen location"
              className="h-11 rounded-xl border border-border px-3 text-sm"
              required
            />
            <input
              name="at"
              type="datetime-local"
              value={draft.at ?? ""}
              onChange={(event) => setDraft((prev) => ({ ...prev, at: event.target.value }))}
              className="h-11 rounded-xl border border-border px-3 text-sm"
              required
            />
            <div className="sm:col-span-2">
              <AssistantPanel brief={intakeBrief} />
            </div>
            {error ? <p className="text-sm text-danger sm:col-span-2">{error}</p> : null}
            <button type="submit" className="h-11 rounded-xl bg-primary text-sm font-medium text-white sm:col-span-2">
              Create and open
            </button>
          </form>
        ) : null}

        <div className="mt-6 grid gap-3">
          {rows.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border px-4 py-8 text-sm text-muted">
              No investigations match this search.
            </p>
          ) : (
            rows.map((item) => (
              <Link
                key={item.id}
                href={`/investigate/${item.id}`}
                className="grid gap-2 rounded-2xl border border-border bg-surface px-4 py-4 transition hover:border-primary/40 sm:grid-cols-[1fr_auto]"
              >
                <div>
                  <p className="font-medium">{item.title}</p>
                  <p className="mt-1 text-sm text-muted">
                    {item.reporterName} · {item.lost.locationText}
                  </p>
                </div>
                <p className="text-sm capitalize text-primary">{item.status.replaceAll("_", " ")}</p>
              </Link>
            ))
          )}
        </div>

        <section className="mt-10 rounded-3xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-[family-name:var(--font-manrope)] text-lg font-semibold">Notifications</h2>
            {unread > 0 ? (
              <button type="button" onClick={() => markNotificationsRead()} className="text-sm text-primary">
                Mark {unread} read
              </button>
            ) : (
              <span className="text-xs text-muted">Inbox clear</span>
            )}
          </div>
          <div className="mt-3 space-y-2">
            {db.notifications.length === 0 ? (
              <p className="text-sm text-muted">Events land here after you rank, verify, or recover a case.</p>
            ) : (
              db.notifications.slice(0, 6).map((item) => (
                <Link key={item.id} href={item.href} className="block rounded-xl border border-border px-3 py-2">
                  <p className="text-sm font-medium">{item.title}</p>
                  <p className="text-xs text-muted">{item.body}</p>
                </Link>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
