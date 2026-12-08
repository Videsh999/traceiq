/**
 * TRACEIQ labelled demonstration dataset.
 * Never present as persistent production data.
 */

/** Shown when DEMO_MODE is on and public Supabase env is missing. */
export const DEMO_BANNER_PENDING_SUPABASE =
  "LOCAL DEMONSTRATION DATA — not live production records. Supabase integration pending.";

/**
 * Shown when public Supabase env is present but DEMO_MODE=true still forces
 * the labelled seed workspace (live persistence gated until DEMO_MODE=false).
 */
export const DEMO_BANNER_DEMO_MODE_GATED =
  "DEMONSTRATION / SEED WORKSPACE — labelled seed data, not live production records. Supabase public config is present; live persistence remains gated until DEMO_MODE=false.";

/** @deprecated Prefer getDemoBannerMessage() — kept for callers that need a static string. */
export const DEMO_BANNER = DEMO_BANNER_PENDING_SUPABASE;

export function getDemoBannerMessage(supabaseConfigured: boolean): string {
  return supabaseConfigured
    ? DEMO_BANNER_DEMO_MODE_GATED
    : DEMO_BANNER_PENDING_SUPABASE;
}

export const demoInstitution = {
  id: "11111111-1111-1111-1111-111111111111",
  name: "TRACEIQ Demo University",
  slug: "traceiq-demo",
};

export const demoUser = {
  id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
  email: "demo.student@traceiq.local",
  full_name: "Demo Student",
};

export const demoStaff = {
  id: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
  email: "demo.admin@traceiq.local",
  full_name: "Demo Coordinator",
};

export const demoCategories = [
  { id: "c1", slug: "bottles", name: "Bottles & flasks" },
  { id: "c2", slug: "wallets", name: "Wallets & purses" },
  { id: "c3", slug: "electronics", name: "Electronics" },
  { id: "c4", slug: "earphones", name: "Earphones & audio" },
  { id: "c5", slug: "bags", name: "Bags & backpacks" },
  { id: "c6", slug: "keys", name: "Keys & access cards" },
];

export const demoLocations = [
  {
    id: "33333333-3333-3333-3333-333333333301",
    name: "Central Library",
    building: "Library",
    floor: "2",
    zone: "academic",
    x: 28,
    y: 42,
  },
  {
    id: "33333333-3333-3333-3333-333333333302",
    name: "Cafeteria Courtyard",
    building: "Student Center",
    floor: "G",
    zone: "dining",
    x: 62,
    y: 58,
  },
  {
    id: "33333333-3333-3333-3333-333333333303",
    name: "Engineering Block A",
    building: "Engineering",
    floor: "1",
    zone: "academic",
    x: 48,
    y: 28,
  },
  {
    id: "33333333-3333-3333-3333-333333333304",
    name: "Sports Complex Lobby",
    building: "Sports",
    floor: "G",
    zone: "recreation",
    x: 78,
    y: 72,
  },
];

export const demoLostReports = [
  {
    id: "l1",
    title: "Navy insulated water bottle",
    description:
      "Dark blue Hydro Flask with a dent near the cap. Last seen at Central Library study desks.",
    category_id: "c1",
    category_slug: "bottles",
    color: "navy",
    brand: "Hydro Flask",
    distinctive_features: "Dent near cap, university sticker",
    location_id: "33333333-3333-3333-3333-333333333301",
    location_text: "Central Library, 2nd floor",
    lost_at: "2026-03-07T10:15:00.000Z",
    status: "POTENTIAL_MATCH" as const,
    is_sensitive: false,
    reporter_id: demoUser.id,
    created_at: "2026-03-07T11:00:00.000Z",
    image_url: null as string | null,
  },
  {
    id: "l2",
    title: "Black leather bifold wallet",
    description: "Slim black wallet, no cards visible publicly. Lost near Engineering Block A.",
    category_id: "c2",
    category_slug: "wallets",
    color: "black",
    brand: "Unknown",
    distinctive_features: "Private — withheld",
    location_id: "33333333-3333-3333-3333-333333333303",
    location_text: "Engineering Block A lobby",
    lost_at: "2026-03-06T16:40:00.000Z",
    status: "VERIFICATION_PENDING" as const,
    is_sensitive: true,
    reporter_id: demoUser.id,
    created_at: "2026-03-06T17:10:00.000Z",
    image_url: null as string | null,
  },
  {
    id: "l3",
    title: "White AirPods case",
    description: "Scratched white case with a blue keychain loop.",
    category_id: "c4",
    category_slug: "earphones",
    color: "white",
    brand: "Apple",
    distinctive_features: "Blue keychain loop, scratch on hinge",
    location_id: "33333333-3333-3333-3333-333333333302",
    location_text: "Cafeteria Courtyard",
    lost_at: "2026-03-05T13:00:00.000Z",
    status: "REPORTED_LOST" as const,
    is_sensitive: false,
    reporter_id: demoUser.id,
    created_at: "2026-03-05T14:20:00.000Z",
    image_url: null as string | null,
  },
];

export const demoFoundReports = [
  {
    id: "f1",
    title: "Blue metal water flask",
    description: "Navy flask found near cafeteria entrance. Possible Hydro Flask style.",
    category_id: "c1",
    category_slug: "bottles",
    color: "navy",
    brand: "Hydro Flask",
    distinctive_features: "Dented lid area",
    location_id: "33333333-3333-3333-3333-333333333302",
    location_text: "Cafeteria Courtyard",
    found_at: "2026-03-07T12:45:00.000Z",
    status: "POTENTIAL_MATCH" as const,
    is_sensitive: false,
    storage_location: "Security desk",
    reporter_id: demoUser.id,
    created_at: "2026-03-07T13:05:00.000Z",
    image_url: null as string | null,
  },
  {
    id: "f2",
    title: "Black wallet (sensitive)",
    description: "Black bifold wallet… [sensitive details withheld from public listing]",
    category_id: "c2",
    category_slug: "wallets",
    color: "black",
    brand: null,
    distinctive_features: null,
    location_id: "33333333-3333-3333-3333-333333333303",
    location_text: "Engineering Block A",
    found_at: "2026-03-06T18:00:00.000Z",
    status: "VERIFICATION_REQUIRED" as const,
    is_sensitive: true,
    storage_location: "Coordinator office",
    reporter_id: demoUser.id,
    created_at: "2026-03-06T18:20:00.000Z",
    image_url: null as string | null,
  },
];

export const demoMatches = [
  {
    id: "m1",
    lost_report_id: "l1",
    found_report_id: "f1",
    overall_score: 0.78,
    visual_score: null as number | null,
    semantic_score: 0.62,
    attribute_score: 0.91,
    location_score: 0.35,
    time_score: 0.95,
    status: "POTENTIAL_MATCH" as const,
    explanation:
      "Baseline engine score 78.0% (not AI). Supporting: category, color, brand, description, time. Contradictory: location.",
    engine: "baseline_v1" as const,
    created_at: "2026-03-07T13:10:00.000Z",
  },
];

export const demoMatchEvidence = [
  {
    id: "e1",
    match_id: "m1",
    evidence_type: "supporting",
    component: "baseline:category",
    detail: "Categories match (bottles).",
    score: 1,
  },
  {
    id: "e2",
    match_id: "m1",
    evidence_type: "supporting",
    component: "baseline:color",
    detail: "Colours compatible (navy).",
    score: 1,
  },
  {
    id: "e3",
    match_id: "m1",
    evidence_type: "supporting",
    component: "baseline:brand",
    detail: "Brands match (hydro flask).",
    score: 1,
  },
  {
    id: "e4",
    match_id: "m1",
    evidence_type: "supporting",
    component: "baseline:description",
    detail: "Token overlap 42% (baseline lexical similarity — not AI embeddings).",
    score: 0.42,
  },
  {
    id: "e5",
    match_id: "m1",
    evidence_type: "contradictory",
    component: "baseline:location",
    detail: "Location token overlap 15%.",
    score: 0.15,
  },
  {
    id: "e6",
    match_id: "m1",
    evidence_type: "supporting",
    component: "baseline:time",
    detail: "Events within 2.5 hours.",
    score: 1,
  },
];

export const demoNotifications = [
  {
    id: "n1",
    title: "Potential match (baseline)",
    body: "A found item scored 78% on the deterministic baseline engine — not AI vision yet.",
    link: "/app/matches/m1",
    is_read: false,
    created_at: "2026-03-07T13:10:00.000Z",
  },
  {
    id: "n2",
    title: "Verification requested",
    body: "Answer ownership questions for your black wallet claim. Answers stay private.",
    link: "/app/verification",
    is_read: false,
    created_at: "2026-03-06T19:00:00.000Z",
  },
];

export const demoAgentRuns = [
  {
    id: "ar1",
    agent: "vision_detective",
    status: "completed" as const,
    mode: "demonstration" as const,
    message: "DEMO: Image quality assessed. Embedding generation pending Phase 3.",
    duration_ms: 420,
    created_at: "2026-03-07T13:08:01.000Z",
  },
  {
    id: "ar2",
    agent: "semantic_detective",
    status: "completed" as const,
    mode: "demonstration" as const,
    message: "DEMO: Description normalised for baseline lexical overlap.",
    duration_ms: 180,
    created_at: "2026-03-07T13:08:02.000Z",
  },
  {
    id: "ar3",
    agent: "location_intelligence",
    status: "completed" as const,
    mode: "demonstration" as const,
    message: "DEMO: Library vs cafeteria proximity scored.",
    duration_ms: 95,
    created_at: "2026-03-07T13:08:03.000Z",
  },
  {
    id: "ar4",
    agent: "matchmaking",
    status: "completed" as const,
    mode: "demonstration" as const,
    message: "DEMO: baseline_v1 ranked candidate m1 at 78%.",
    duration_ms: 55,
    created_at: "2026-03-07T13:08:04.000Z",
  },
  {
    id: "ar5",
    agent: "ownership_verification",
    status: "waiting" as const,
    mode: "demonstration" as const,
    message: "DEMO: Waiting for claimant answers (not executed as live AI).",
    duration_ms: null,
    created_at: "2026-03-07T13:08:05.000Z",
  },
  {
    id: "ar6",
    agent: "recovery_coordinator",
    status: "queued" as const,
    mode: "demonstration" as const,
    message: "DEMO: Handover task not started until verification passes.",
    duration_ms: null,
    created_at: "2026-03-07T13:08:06.000Z",
  },
];

export const demoVerificationSession = {
  id: "v1",
  match_id: "m1",
  status: "pending" as const,
  risk_score: 0.22,
  questions: [
    {
      id: "q1",
      prompt: "What distinctive mark does the bottle have near the cap?",
      // expected_signal never exposed to UI claimants
    },
    {
      id: "q2",
      prompt: "Approximately what brand marking is visible?",
    },
  ],
  risk_indicators: [
    {
      id: "r1",
      type: "normal_claim_velocity",
      severity: "low",
      explanation: "Single active claim in 7 days.",
    },
  ],
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function isRecoveredStatus(status: string) {
  return status === "RECOVERED";
}

function isClosedStatus(status: string) {
  return status === "RECOVERED" || status === "CLOSED" || status === "REJECTED";
}

function monthLabel(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return MONTHS[date.getUTCMonth()] ?? "—";
}

function countLabels(labels: string[]) {
  const map = new Map<string, number>();
  for (const label of labels) map.set(label, (map.get(label) ?? 0) + 1);
  return [...map.entries()].map(([name, value]) => ({ name, value }));
}

/** Figures counted from the seed arrays above — not a separate invented KPI table. */
export const demoAnalytics = {
  total_lost: demoLostReports.length,
  total_found: demoFoundReports.length,
  recovered: demoLostReports.filter((report) => isRecoveredStatus(report.status)).length,
  pending_investigations: demoLostReports.filter((report) => !isClosedStatus(report.status)).length,
  average_recovery_hours: 0,
  recovery_rate:
    demoLostReports.length === 0
      ? 0
      : demoLostReports.filter((report) => isRecoveredStatus(report.status)).length /
        demoLostReports.length,
  labelled: true as const,
  category_distribution: countLabels(
    demoLostReports.map(
      (report) => demoCategories.find((category) => category.id === report.category_id)?.name ?? report.category_slug
    )
  ),
  location_distribution: countLabels(
    demoLostReports.map((report) => report.location_text.split(",")[0] ?? report.location_text)
  ),
  monthly_trends: [
    {
      month: monthLabel(demoLostReports[0]?.created_at ?? "2026-03-01T00:00:00.000Z"),
      lost: demoLostReports.length,
      found: demoFoundReports.length,
      recovered: demoLostReports.filter((report) => isRecoveredStatus(report.status)).length,
    },
  ],
  verification_outcomes: [
    {
      name: demoVerificationSession.status === "pending" ? "Pending" : demoVerificationSession.status,
      value: 1,
    },
  ],
};

export type IntegrationStatus =
  | "live"
  | "demonstration"
  | "pending_integration";
