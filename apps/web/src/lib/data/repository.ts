import { getDataMode } from "@/lib/data/mode";
import {
  demoAnalytics,
  demoCategories,
  demoFoundReports,
  demoLocations,
  demoLostReports,
  demoMatchEvidence,
  demoMatches,
  demoNotifications,
  demoAgentRuns,
  demoVerificationSession,
  demoInstitution,
  demoUser,
} from "@/lib/demo/seed";

export async function getDashboardSnapshot() {
  const mode = getDataMode();
  if (mode === "demonstration") {
    return {
      mode,
      institution: demoInstitution,
      lostCount: demoLostReports.filter((r) => r.reporter_id === demoUser.id).length,
      foundCount: demoFoundReports.filter((r) => r.reporter_id === demoUser.id).length,
      matchCount: demoMatches.length,
      unreadNotifications: demoNotifications.filter((n) => !n.is_read).length,
      recentLost: demoLostReports,
      recentFound: demoFoundReports.filter((r) => r.reporter_id === demoUser.id),
      matches: demoMatches,
    };
  }

  // Live path is handled by existing server pages via Supabase clients.
  return { mode } as const;
}

export function getDemoCatalog() {
  return {
    categories: demoCategories,
    locations: demoLocations,
    lost: demoLostReports,
    found: demoFoundReports,
    matches: demoMatches,
    evidence: demoMatchEvidence,
    notifications: demoNotifications,
    agents: demoAgentRuns,
    verification: demoVerificationSession,
    analytics: demoAnalytics,
    institution: demoInstitution,
  };
}
