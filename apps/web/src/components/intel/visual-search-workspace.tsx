"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { VisualSearchResponse } from "@/lib/vision/types";

type Candidate = {
  id: string;
  title: string;
  subtitle: string;
  /** Demo UI may show baseline scores only when labelled */
  baselineScore: number | null;
  visualScore: number | null;
};

const DEMO_CANDIDATES: Candidate[] = [
  {
    id: "f1",
    title: "Blue metal water flask",
    subtitle: "Cafeteria · baseline candidate",
    baselineScore: 0.78,
    visualScore: null,
  },
  {
    id: "f2",
    title: "Black wallet (sensitive)",
    subtitle: "Engineering · not a bottle match",
    baselineScore: 0.18,
    visualScore: null,
  },
];

export function VisualSearchWorkspace({
  categories,
}: {
  categories: Array<{ id: string; name: string; slug: string }>;
}) {
  const [previews, setPreviews] = useState<string[]>([]);
  const [selectedObject, setSelectedObject] = useState(0);
  const [compareId, setCompareId] = useState<string | null>("f1");
  const [textQuery, setTextQuery] = useState("");
  const [category, setCategory] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [history, setHistory] = useState<string[]>([]);

  const response: VisualSearchResponse = useMemo(
    () => ({
      status: "pending_integration",
      results: [],
      message:
        "CLIP / visual embedding search is pending Phase 3. This workspace is UI-complete and will call typed VisualSearchResponse contracts — it will not invent live similarity scores.",
    }),
    []
  );

  function onFiles(files: FileList | null) {
    const list = Array.from(files ?? []).slice(0, 4);
    setPreviews(list.map((f) => URL.createObjectURL(f)));
    if (list[0]) {
      setHistory((h) => [`Search draft · ${list[0].name}`, ...h].slice(0, 8));
    }
  }

  const compare = DEMO_CANDIDATES.find((c) => c.id === compareId) ?? null;

  return (
    <div className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Query image</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <label
            htmlFor="vs-upload"
            className="flex min-h-56 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-background/70 px-4 text-center text-sm text-muted transition hover:border-primary/40"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              onFiles(e.dataTransfer.files);
            }}
          >
            {previews[0] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previews[0]}
                alt="Query preview"
                className="max-h-64 rounded-xl object-contain"
              />
            ) : (
              <>
                <p className="font-medium text-foreground">Drag & drop photographs</p>
                <p className="mt-1">or click to upload (JPEG / PNG / WebP)</p>
              </>
            )}
            <input
              id="vs-upload"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="hidden"
              onChange={(e) => onFiles(e.target.files)}
            />
          </label>

          {previews.length > 0 ? (
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted">
                Detected items (UI placeholder — Phase 3 detection)
              </p>
              <div className="flex gap-2">
                {previews.map((src, index) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setSelectedObject(index)}
                    className={`overflow-hidden rounded-xl border-2 ${
                      selectedObject === index
                        ? "border-primary"
                        : "border-border"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" className="h-16 w-16 object-cover" />
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-muted">
                Image quality: pending model runtime · Embedding status: unavailable until Phase 3
              </p>
            </div>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-sm font-medium" htmlFor="text_query">
                Text-assisted visual search
              </label>
              <input
                id="text_query"
                value={textQuery}
                onChange={(e) => setTextQuery(e.target.value)}
                className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm"
                placeholder="navy bottle with dent near cap"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="category">
                Object category
              </label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm"
              >
                <option value="">Any</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="date">
                Date filter
              </label>
              <input
                id="date"
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              onClick={() =>
                setHistory((h) =>
                  [
                    `Draft saved · ${category || "any"} · ${textQuery || "no text"}${
                      dateFilter ? ` · ${dateFilter}` : ""
                    }`,
                    ...h,
                  ].slice(0, 8)
                )
              }
            >
              Save search draft
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setPreviews([]);
                setTextQuery("");
                setCategory("");
                setDateFilter("");
              }}
            >
              Reset
            </Button>
          </div>

          <div className="rounded-xl border border-border bg-background/60 px-3 py-2 text-xs text-muted">
            Integration status: <strong>{response.status}</strong> — {response.message}
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">Candidate gallery</CardTitle>
            <Badge variant="outline">{DEMO_CANDIDATES.length} shown</Badge>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2">
              {DEMO_CANDIDATES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCompareId(c.id)}
                  className={`rounded-2xl border p-3 text-left transition ${
                    compareId === c.id
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/30"
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between">
                    <Badge variant="accent">
                      {c.baselineScore == null
                        ? "n/a"
                        : `${Math.round(c.baselineScore * 100)}% baseline`}
                    </Badge>
                    <Badge variant="outline">
                      visual {c.visualScore == null ? "pending" : `${Math.round(c.visualScore * 100)}%`}
                    </Badge>
                  </div>
                  <div className="mb-2 flex h-28 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#0c5a46_0%,#081b16_100%)] text-xs text-white/80">
                    Image placeholder
                  </div>
                  <p className="text-sm font-medium">{c.title}</p>
                  <p className="text-xs text-muted">{c.subtitle}</p>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Side-by-side comparison</CardTitle>
          </CardHeader>
          <CardContent>
            {compare ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <ComparePane label="Query" hint="Uploaded reference" />
                <ComparePane label="Candidate" hint={compare.title} />
                <ul className="sm:col-span-2 grid gap-2 text-sm sm:grid-cols-2">
                  {[
                    "Shape silhouette",
                    "Colour family",
                    "Material cues",
                    "Visible marks",
                    "Patterns / logos",
                    "Attribute differences",
                  ].map((row) => (
                    <li
                      key={row}
                      className="rounded-xl border border-border px-3 py-2 text-muted"
                    >
                      {row}: <span className="text-foreground">awaiting Phase 3 vision attributes</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="text-sm text-muted">Select a candidate to compare.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Search history</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {history.length === 0 ? (
              <p className="text-sm text-muted">No local search drafts yet.</p>
            ) : (
              history.map((item) => (
                <p key={item} className="rounded-xl border border-border px-3 py-2 text-sm">
                  {item}
                </p>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ComparePane({ label, hint }: { label: string; hint: string }) {
  return (
    <div className="rounded-2xl border border-border p-3">
      <p className="text-xs uppercase tracking-wide text-muted">{label}</p>
      <div className="mt-2 flex h-36 items-center justify-center rounded-xl bg-background text-xs text-muted">
        {hint}
      </div>
    </div>
  );
}
