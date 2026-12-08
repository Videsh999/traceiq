import type { Investigation } from "@/lib/investigation/types";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export type InvestigationAnalytics = {
  total_lost: number;
  total_found: number;
  recovered: number;
  pending_investigations: number;
  average_recovery_hours: number;
  recovery_rate: number;
  ranked_matches: number;
  notifications: number;
  category_distribution: Array<{ name: string; value: number }>;
  location_distribution: Array<{ name: string; value: number }>;
  monthly_trends: Array<{ month: string; lost: number; found: number; recovered: number }>;
  verification_outcomes: Array<{ name: string; value: number }>;
};

function countBy(labels: string[]) {
  const map = new Map<string, number>();
  for (const label of labels) {
    if (!label) continue;
    map.set(label, (map.get(label) ?? 0) + 1);
  }
  return [...map.entries()].map(([name, value]) => ({ name, value }));
}

export function deriveInvestigationAnalytics(
  investigations: Investigation[],
  notificationCount = 0
): InvestigationAnalytics {
  const recovered = investigations.filter((item) => item.status === "recovered");
  const pending = investigations.filter((item) => item.status !== "recovered");
  const hours = recovered
    .map((item) => {
      const end = Date.parse(item.recovery?.recoveredAt ?? item.updatedAt);
      const start = Date.parse(item.createdAt);
      if (Number.isNaN(end) || Number.isNaN(start)) return null;
      return (end - start) / (1000 * 60 * 60);
    })
    .filter((value): value is number => value != null && value >= 0);

  const foundIds = new Set(investigations.flatMap((item) => item.candidates.map((candidate) => candidate.id)));
  const monthMap = new Map<string, { lost: number; found: number; recovered: number }>();

  for (const item of investigations) {
    const date = new Date(item.createdAt);
    const month = Number.isNaN(date.getTime()) ? "—" : (MONTHS[date.getUTCMonth()] ?? "—");
    const bucket = monthMap.get(month) ?? { lost: 0, found: 0, recovered: 0 };
    bucket.lost += 1;
    bucket.found += item.candidates.length;
    if (item.status === "recovered") bucket.recovered += 1;
    monthMap.set(month, bucket);
  }

  const verificationCounts = new Map<string, number>();
  for (const item of investigations) {
    const label =
      item.verification.status === "idle"
        ? "Not started"
        : item.verification.status === "pending"
          ? "Pending"
          : item.verification.status === "passed"
            ? "Passed"
            : item.verification.status === "failed"
              ? "Failed"
              : "Human review";
    verificationCounts.set(label, (verificationCounts.get(label) ?? 0) + 1);
  }

  return {
    total_lost: investigations.length,
    total_found: foundIds.size,
    recovered: recovered.length,
    pending_investigations: pending.length,
    average_recovery_hours: hours.length
      ? Number((hours.reduce((sum, value) => sum + value, 0) / hours.length).toFixed(1))
      : 0,
    recovery_rate: investigations.length ? recovered.length / investigations.length : 0,
    ranked_matches: investigations.filter((item) => (item.rankings?.length ?? 0) > 0).length,
    notifications: notificationCount,
    category_distribution: countBy(investigations.map((item) => item.lost.categoryLabel)),
    location_distribution: countBy(
      investigations.map((item) => item.lost.locationText.split(",")[0] ?? item.lost.locationText)
    ),
    monthly_trends: [...monthMap.entries()].map(([month, value]) => ({ month, ...value })),
    verification_outcomes: [...verificationCounts.entries()].map(([name, value]) => ({ name, value })),
  };
}
