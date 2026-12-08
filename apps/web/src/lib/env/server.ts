/**
 * Server-only environment readers.
 * Import only from Server Components, Route Handlers, or Server Actions.
 * Never import this module from Client Components.
 */

import "server-only";

import {
  getPublicAppUrl,
  getSupabaseAnonKey,
  getSupabaseUrl,
} from "@/lib/env/public";

function trim(value: string | undefined): string | undefined {
  const v = value?.trim();
  return v ? v : undefined;
}

export function getServiceRoleKey(): string | undefined {
  return trim(process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function getAiServiceConfig() {
  return {
    url: trim(process.env.AI_SERVICE_URL) ?? "http://127.0.0.1:8000",
    apiKey: trim(process.env.AI_SERVICE_API_KEY) ?? "dev-local-key",
  };
}

export function getResendApiKey(): string | undefined {
  return trim(process.env.RESEND_API_KEY);
}

export function getResendFromEmail(): string | undefined {
  return trim(process.env.RESEND_FROM_EMAIL);
}

/** Status-only snapshot — never includes secret values. */
export function readServerEnvStatus() {
  return {
    DEMO_MODE: process.env.DEMO_MODE === "true" ? "true" : process.env.DEMO_MODE ?? "unset",
    NEXT_PUBLIC_APP_URL: getPublicAppUrl(),
    NEXT_PUBLIC_SUPABASE_URL: getSupabaseUrl() ? "CONFIGURED" : "MISSING",
    NEXT_PUBLIC_SUPABASE_ANON_KEY: getSupabaseAnonKey() ? "CONFIGURED" : "MISSING",
    SUPABASE_SERVICE_ROLE_KEY: getServiceRoleKey() ? "CONFIGURED" : "MISSING",
    AI_SERVICE_URL: getAiServiceConfig().url,
    AI_SERVICE_API_KEY: process.env.AI_SERVICE_API_KEY?.trim()
      ? "CONFIGURED"
      : "DEFAULT",
    RESEND_API_KEY: getResendApiKey() ? "CONFIGURED" : "MISSING",
    NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim()
      ? "CONFIGURED"
      : "MISSING",
  } as const;
}
