import { createClient } from "@supabase/supabase-js";
import { getSupabaseUrl } from "@/lib/env/public";

/**
 * Service-role client for trusted server operations only.
 * Never import this into Client Components.
 */
export function createAdminClient() {
  const url = getSupabaseUrl();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !key) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is required for admin operations. Add it to apps/web/.env.local (never NEXT_PUBLIC_)."
    );
  }

  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
