import { hasUsableSupabasePublicConfig } from "@/lib/env/public";

export function isSupabaseConfigured(): boolean {
  return hasUsableSupabasePublicConfig();
}

export function isDemoMode(): boolean {
  return process.env.DEMO_MODE === "true" || !isSupabaseConfigured();
}

/** Prefer `@/lib/env/server` getAiServiceConfig in server-only modules. */
export function getAiServiceConfig() {
  return {
    url: process.env.AI_SERVICE_URL?.trim() || "http://127.0.0.1:8000",
    apiKey: process.env.AI_SERVICE_API_KEY?.trim() || "dev-local-key",
  };
}

export {
  getSupabaseAnonKey,
  getSupabaseUrl,
} from "@/lib/env/public";
