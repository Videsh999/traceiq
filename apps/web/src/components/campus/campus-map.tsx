"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Loc = {
  id: string;
  name: string;
  building: string;
  floor: string;
  zone: string;
  x: number;
  y: number;
};

type Marker = {
  id: string;
  type: "lost" | "found" | "recovery";
  location_id: string;
  label: string;
  category: string;
};

export function CampusMap({
  locations,
  markers,
}: {
  locations: Loc[];
  markers: Marker[];
}) {
  const [building, setBuilding] = useState("all");
  const [category, setCategory] = useState("all");
  const [selected, setSelected] = useState<string | null>(locations[0]?.id ?? null);

  const filteredMarkers = useMemo(() => {
    return markers.filter((m) => {
      const loc = locations.find((l) => l.id === m.location_id);
      if (!loc) return false;
      if (building !== "all" && loc.building !== building) return false;
      if (category !== "all" && m.category !== category) return false;
      return true;
    });
  }, [markers, locations, building, category]);

  const selectedLoc = locations.find((l) => l.id === selected) ?? null;
  const hotspotCounts = locations.map((l) => ({
    ...l,
    count: markers.filter((m) => m.location_id === l.id).length,
  }));

  return (
    <div className="grid gap-4 lg:grid-cols-[1.25fr_0.75fr]">
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 space-y-0">
          <div>
            <CardTitle className="text-base">Campus site map</CardTitle>
            <p className="text-xs text-muted">
              Local SVG demonstration — not live GPS. Map provider abstraction ready for Google Maps later.
            </p>
          </div>
          <Badge variant="accent">labelled demo map</Badge>
        </CardHeader>
        <CardContent>
          <div className="mb-3 flex flex-wrap gap-2">
            <select
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm"
              value={building}
              onChange={(e) => setBuilding(e.target.value)}
            >
              <option value="all">All buildings</option>
              {[...new Set(locations.map((l) => l.building))].map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
            <select
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="all">All categories</option>
              {[...new Set(markers.map((m) => m.category))].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-border bg-[#0b1f19]">
            <svg viewBox="0 0 100 80" className="h-auto w-full">
              <defs>
                <pattern id="grid" width="5" height="5" patternUnits="userSpaceOnUse">
                  <path
                    d="M 5 0 L 0 0 0 5"
                    fill="none"
                    stroke="rgba(255,255,255,0.06)"
                    strokeWidth="0.3"
                  />
                </pattern>
              </defs>
              <rect width="100" height="80" fill="url(#grid)" />
              <rect x="18" y="30" width="22" height="18" rx="1.5" fill="#145c48" opacity="0.9" />
              <rect x="48" y="18" width="20" height="16" rx="1.5" fill="#0f4a3a" />
              <rect x="54" y="48" width="24" height="14" rx="1.5" fill="#176b55" />
              <rect x="72" y="62" width="16" height="10" rx="1.5" fill="#0f4a3a" />
              <text x="20" y="40" fill="white" fontSize="2.4" opacity="0.8">
                Library
              </text>
              <text x="50" y="27" fill="white" fontSize="2.2" opacity="0.8">
                Eng
              </text>
              <text x="58" y="56" fill="white" fontSize="2.2" opacity="0.8">
                Cafe
              </text>
              <text x="74" y="68" fill="white" fontSize="2.2" opacity="0.8">
                Sports
              </text>

              {locations.map((l) => (
                <g
                  key={l.id}
                  className="cursor-pointer"
                  onClick={() => setSelected(l.id)}
                >
                  <circle
                    cx={l.x}
                    cy={l.y}
                    r={selected === l.id ? 3.2 : 2.4}
                    fill="none"
                    stroke="#d8b66a"
                    strokeWidth="0.5"
                  />
                  <circle cx={l.x} cy={l.y} r="1.1" fill="#d8b66a" />
                </g>
              ))}

              {filteredMarkers.map((m, index) => {
                const loc = locations.find((l) => l.id === m.location_id);
                if (!loc) return null;
                const offset = (index % 3) - 1;
                return (
                  <circle
                    key={m.id}
                    cx={loc.x + offset * 2}
                    cy={loc.y + 3}
                    r="1.3"
                    fill={
                      m.type === "lost"
                        ? "#f97066"
                        : m.type === "found"
                          ? "#32d583"
                          : "#d8b66a"
                    }
                  />
                );
              })}
            </svg>
          </div>
          <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#f97066]" /> Lost
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#32d583]" /> Found
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#d8b66a]" /> Recovery
            </span>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Building details</CardTitle>
          </CardHeader>
          <CardContent className="text-sm">
            {selectedLoc ? (
              <dl className="space-y-2">
                <div>
                  <dt className="text-xs text-muted">Name</dt>
                  <dd className="font-medium">{selectedLoc.name}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted">Building / floor / zone</dt>
                  <dd>
                    {selectedLoc.building} · Floor {selectedLoc.floor} · {selectedLoc.zone}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted">Filtered markers here</dt>
                  <dd>
                    {
                      filteredMarkers.filter((m) => m.location_id === selectedLoc.id)
                        .length
                    }
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="text-muted">Select a building marker.</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Lost/found hotspots</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {hotspotCounts
              .sort((a, b) => b.count - a.count)
              .map((h) => (
                <div key={h.id}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span>{h.name}</span>
                    <span className="text-muted">{h.count}</span>
                  </div>
                  <div className="h-2 rounded-full bg-border">
                    <div
                      className="h-2 rounded-full bg-accent"
                      style={{
                        width: `${Math.min(100, h.count * 25)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
