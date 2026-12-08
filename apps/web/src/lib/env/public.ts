/**
 * Browser-safe / public environment readers.
 * Only NEXT_PUBLIC_* values belong here.
 */

const PLACEHOLDER_URL_MARKERS = ["YOUR_PROJECT", "example.supabase", "placeholder"];

function trim(value: string | undefined): string | undefined {
  const v = value?.trim();
  return v ? v : undefined;
}

export function isHttpUrl(value: string | undefined): boolean {
  if (!value) return false;
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

export function isPlaceholderSupabaseUrl(value: string | undefined): boolean {
  if (!value) return true;
  return PLACEHOLDER_URL_MARKERS.some((m) => value.includes(m));
}

/** Canonical Supabase anon / publishable key used by @supabase/ssr. */
export function getSupabaseAnonKey(): string | undefined {
  return (
    trim(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) ||
    trim(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)
  );
}

export function getSupabaseUrl(): string | undefined {
  return trim(process.env.NEXT_PUBLIC_SUPABASE_URL);
}

export function getPublicAppUrl(): string {
  return trim(process.env.NEXT_PUBLIC_APP_URL) ?? "http://127.0.0.1:3000";
}

export function getGoogleMapsBrowserKey(): string | undefined {
  return trim(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY);
}

export function hasUsableSupabasePublicConfig(): boolean {
  const url = getSupabaseUrl();
  const key = getSupabaseAnonKey();
  return Boolean(url && key && isHttpUrl(url) && !isPlaceholderSupabaseUrl(url));
}

export function readPublicEnvSnapshot() {
  return {
    NEXT_PUBLIC_APP_URL: getPublicAppUrl(),
    NEXT_PUBLIC_SUPABASE_URL: getSupabaseUrl() ? "CONFIGURED" : "MISSING",
    NEXT_PUBLIC_SUPABASE_ANON_KEY: getSupabaseAnonKey() ? "CONFIGURED" : "MISSING",
    NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: getGoogleMapsBrowserKey()
      ? "CONFIGURED"
      : "MISSING",
  } as const;
}
