/**
 * Public env surface — safe for shared imports.
 * For boot assertion use `@/lib/env/validate` from server entrypoints only.
 * For secrets use `@/lib/env/server` (server-only).
 */
export {
  getGoogleMapsBrowserKey,
  getPublicAppUrl,
  getSupabaseAnonKey,
  getSupabaseUrl,
  hasUsableSupabasePublicConfig,
  isHttpUrl,
  isPlaceholderSupabaseUrl,
  readPublicEnvSnapshot,
} from "@/lib/env/public";
