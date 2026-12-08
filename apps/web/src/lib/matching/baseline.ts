/**
 * TRACEIQ Baseline Matching Engine (deterministic, non-AI)
 *
 * Explicitly NOT computer vision or LLM intelligence.
 * Used until Phase 3 visual/semantic models are online.
 */

export type BaselineInputs = {
  lost: {
    categorySlug?: string | null;
    color?: string | null;
    brand?: string | null;
    description: string;
    locationText?: string | null;
    lostAt?: string | null;
  };
  found: {
    categorySlug?: string | null;
    color?: string | null;
    brand?: string | null;
    description: string;
    locationText?: string | null;
    foundAt?: string | null;
  };
};

export type BaselineComponent = {
  component: "category" | "color" | "brand" | "description" | "location" | "time";
  score: number;
  weight: number;
  evidenceType: "supporting" | "contradictory" | "missing";
  detail: string;
};

export type BaselineResult = {
  engine: "baseline_v1";
  overallScore: number;
  components: BaselineComponent[];
  explanation: string;
};

const WEIGHTS = {
  category: 0.25,
  color: 0.2,
  brand: 0.1,
  description: 0.25,
  location: 0.1,
  time: 0.1,
} as const;

const COLOR_ALIASES: Record<string, string> = {
  navy: "blue",
  "dark blue": "blue",
  "light blue": "blue",
  azure: "blue",
  charcoal: "black",
  grey: "gray",
  silver: "gray",
  crimson: "red",
  maroon: "red",
  beige: "tan",
  cream: "tan",
};

function normalize(value?: string | null): string {
  return (value ?? "").trim().toLowerCase().replace(/\s+/g, " ");
}

function normalizeColor(value?: string | null): string {
  const raw = normalize(value);
  return COLOR_ALIASES[raw] ?? raw;
}

function tokenize(text: string): Set<string> {
  return new Set(
    normalize(text)
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length > 2)
  );
}

/** Deterministic lexical overlap used by investigation ranking. Not an embedding. */
export function lexicalOverlap(a?: string | null, b?: string | null): number {
  return jaccard(tokenize(a ?? ""), tokenize(b ?? ""));
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  for (const token of a) if (b.has(token)) inter += 1;
  const union = a.size + b.size - inter;
  return union === 0 ? 0 : inter / union;
}

function hoursBetween(a?: string | null, b?: string | null): number | null {
  if (!a || !b) return null;
  const da = Date.parse(a);
  const db = Date.parse(b);
  if (Number.isNaN(da) || Number.isNaN(db)) return null;
  return Math.abs(da - db) / (1000 * 60 * 60);
}

export function scoreBaselineMatch(input: BaselineInputs): BaselineResult {
  const components: BaselineComponent[] = [];

  // Category
  const lostCat = normalize(input.lost.categorySlug);
  const foundCat = normalize(input.found.categorySlug);
  if (!lostCat || !foundCat) {
    components.push({
      component: "category",
      score: 0.5,
      weight: WEIGHTS.category,
      evidenceType: "missing",
      detail: "Category missing on one or both reports.",
    });
  } else if (lostCat === foundCat) {
    components.push({
      component: "category",
      score: 1,
      weight: WEIGHTS.category,
      evidenceType: "supporting",
      detail: `Categories match (${lostCat}).`,
    });
  } else {
    components.push({
      component: "category",
      score: 0,
      weight: WEIGHTS.category,
      evidenceType: "contradictory",
      detail: `Categories differ (${lostCat} vs ${foundCat}).`,
    });
  }

  // Colour
  const lostColor = normalizeColor(input.lost.color);
  const foundColor = normalizeColor(input.found.color);
  if (!lostColor || !foundColor) {
    components.push({
      component: "color",
      score: 0.5,
      weight: WEIGHTS.color,
      evidenceType: "missing",
      detail: "Colour missing on one or both reports.",
    });
  } else if (lostColor === foundColor) {
    components.push({
      component: "color",
      score: 1,
      weight: WEIGHTS.color,
      evidenceType: "supporting",
      detail: `Colours compatible (${lostColor}).`,
    });
  } else {
    components.push({
      component: "color",
      score: 0.15,
      weight: WEIGHTS.color,
      evidenceType: "contradictory",
      detail: `Colours differ (${lostColor} vs ${foundColor}).`,
    });
  }

  // Brand
  const lostBrand = normalize(input.lost.brand);
  const foundBrand = normalize(input.found.brand);
  if (!lostBrand || !foundBrand) {
    components.push({
      component: "brand",
      score: 0.5,
      weight: WEIGHTS.brand,
      evidenceType: "missing",
      detail: "Brand unknown on one or both reports.",
    });
  } else if (lostBrand === foundBrand) {
    components.push({
      component: "brand",
      score: 1,
      weight: WEIGHTS.brand,
      evidenceType: "supporting",
      detail: `Brands match (${lostBrand}).`,
    });
  } else {
    components.push({
      component: "brand",
      score: 0.1,
      weight: WEIGHTS.brand,
      evidenceType: "contradictory",
      detail: `Brands differ (${lostBrand} vs ${foundBrand}).`,
    });
  }

  // Description (token Jaccard — deterministic baseline, not embeddings)
  const descScore = jaccard(
    tokenize(input.lost.description),
    tokenize(input.found.description)
  );
  components.push({
    component: "description",
    score: descScore,
    weight: WEIGHTS.description,
    evidenceType: descScore >= 0.25 ? "supporting" : descScore === 0 ? "missing" : "contradictory",
    detail: `Token overlap ${(descScore * 100).toFixed(0)}% (baseline lexical similarity — not AI embeddings).`,
  });

  // Location
  const lostLoc = normalize(input.lost.locationText);
  const foundLoc = normalize(input.found.locationText);
  if (!lostLoc || !foundLoc) {
    components.push({
      component: "location",
      score: 0.5,
      weight: WEIGHTS.location,
      evidenceType: "missing",
      detail: "Location text missing on one or both reports.",
    });
  } else {
    const locScore = jaccard(tokenize(lostLoc), tokenize(foundLoc));
    components.push({
      component: "location",
      score: locScore,
      weight: WEIGHTS.location,
      evidenceType: locScore >= 0.2 ? "supporting" : "contradictory",
      detail: `Location token overlap ${(locScore * 100).toFixed(0)}%.`,
    });
  }

  // Time window
  const hours = hoursBetween(input.lost.lostAt, input.found.foundAt);
  if (hours === null) {
    components.push({
      component: "time",
      score: 0.5,
      weight: WEIGHTS.time,
      evidenceType: "missing",
      detail: "Timestamp missing on one or both reports.",
    });
  } else if (hours <= 24) {
    components.push({
      component: "time",
      score: 1,
      weight: WEIGHTS.time,
      evidenceType: "supporting",
      detail: `Events within ${hours.toFixed(1)} hours.`,
    });
  } else if (hours <= 72) {
    components.push({
      component: "time",
      score: 0.6,
      weight: WEIGHTS.time,
      evidenceType: "supporting",
      detail: `Events within ${hours.toFixed(1)} hours (same multi-day window).`,
    });
  } else if (hours <= 168) {
    components.push({
      component: "time",
      score: 0.3,
      weight: WEIGHTS.time,
      evidenceType: "contradictory",
      detail: `Events ${hours.toFixed(0)} hours apart — weak temporal fit.`,
    });
  } else {
    components.push({
      component: "time",
      score: 0.05,
      weight: WEIGHTS.time,
      evidenceType: "contradictory",
      detail: `Events ${hours.toFixed(0)} hours apart — poor temporal fit.`,
    });
  }

  const overallScore = components.reduce(
    (sum, c) => sum + c.score * c.weight,
    0
  );

  const supporting = components
    .filter((c) => c.evidenceType === "supporting")
    .map((c) => c.component);
  const contradictory = components
    .filter((c) => c.evidenceType === "contradictory")
    .map((c) => c.component);

  const explanation = [
    `Baseline engine score ${(overallScore * 100).toFixed(1)}% (not AI).`,
    supporting.length ? `Supporting: ${supporting.join(", ")}.` : null,
    contradictory.length ? `Contradictory: ${contradictory.join(", ")}.` : null,
  ]
    .filter(Boolean)
    .join(" ");

  return {
    engine: "baseline_v1",
    overallScore: Number(overallScore.toFixed(4)),
    components,
    explanation,
  };
}
