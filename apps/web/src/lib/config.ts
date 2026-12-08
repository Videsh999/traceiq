import { hasUsableSupabasePublicConfig } from "@/lib/env/public";

export function isSupabaseConfigured(): boolean {
  return hasUsableSupabasePublicConfig();
}

export function isDemoMode(): boolean {
  return process.env.DEMO_MODE === "true" || !isSupabaseConfigured();
}

// This module is imported by Client Components. Do not read server secrets here.
// AI and service-role keys live in `@/lib/env/server` (`import "server-only"`).
