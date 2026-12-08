/**
 * Environment validation for TRACEIQ web.
 * Never logs or returns secret values — only CONFIGURED / MISSING / INVALID.
 *
 * Import assertEnvironmentOnBoot only from server entrypoints (instrumentation).
 */

import {
  getPublicAppUrl,
  getSupabaseAnonKey,
  getSupabaseUrl,
  hasUsableSupabasePublicConfig,
  isHttpUrl,
  isPlaceholderSupabaseUrl,
} from "@/lib/env/public";

export type EnvStatus = "CONFIGURED" | "MISSING" | "INVALID" | "DEFAULT" | "CONFLICT";

export type EnvCheckResult = {
  name: string;
  status: EnvStatus;
  scope: "public" | "server";
  requiredForLive: boolean;
  message?: string;
};

export { hasUsableSupabasePublicConfig, isHttpUrl, isPlaceholderSupabaseUrl };

export function wantsLiveMode(): boolean {
  return process.env.DEMO_MODE !== "true";
}

function statusForOptionalSecret(value: string | undefined): EnvStatus {
  return value?.trim() ? "CONFIGURED" : "MISSING";
}

/** Build a full status report without exposing secret material. */
export function collectEnvChecks(): EnvCheckResult[] {
  const url = getSupabaseUrl();
  const anon = getSupabaseAnonKey();
  const anonDirect = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  const publishable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const appUrl = getPublicAppUrl();
  const aiUrl = process.env.AI_SERVICE_URL?.trim();
  const maps = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim();
  const resend = process.env.RESEND_API_KEY?.trim();

  const checks: EnvCheckResult[] = [];

  checks.push({
    name: "NEXT_PUBLIC_APP_URL",
    scope: "public",
    requiredForLive: true,
    status: isHttpUrl(appUrl) ? "CONFIGURED" : "INVALID",
    message: isHttpUrl(appUrl) ? undefined : "Must be an absolute http(s) URL",
  });

  let supabaseUrlStatus: EnvStatus = "MISSING";
  if (url) {
    supabaseUrlStatus =
      isHttpUrl(url) && !isPlaceholderSupabaseUrl(url) ? "CONFIGURED" : "INVALID";
  }
  checks.push({
    name: "SUPABASE_URL",
    scope: "public",
    requiredForLive: true,
    status: supabaseUrlStatus,
    message:
      supabaseUrlStatus === "INVALID"
        ? "Replace YOUR_PROJECT placeholder with a real Supabase project URL"
        : undefined,
  });

  checks.push({
    name: "SUPABASE_PUBLISHABLE_KEY",
    scope: "public",
    requiredForLive: true,
    status: anon ? "CONFIGURED" : "MISSING",
    message: anon
      ? anonDirect
        ? "Resolved from NEXT_PUBLIC_SUPABASE_ANON_KEY (canonical)"
        : "Resolved from NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY alias"
      : "Set NEXT_PUBLIC_SUPABASE_ANON_KEY (preferred) or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  });

  if (anonDirect && publishable && anonDirect !== publishable) {
    checks.push({
      name: "SUPABASE_KEY_ALIAS",
      scope: "public",
      requiredForLive: false,
      status: "CONFLICT",
      message:
        "NEXT_PUBLIC_SUPABASE_ANON_KEY and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY differ — ANON_KEY wins",
    });
  }

  checks.push({
    name: "SUPABASE_SERVICE_ROLE_KEY",
    scope: "server",
    requiredForLive: true,
    status: statusForOptionalSecret(service),
    message: service
      ? undefined
      : "Required for admin / privileged server operations in live mode",
  });

  if (service && (anonDirect === service || publishable === service)) {
    checks.push({
      name: "SUPABASE_KEY_LEAK_RISK",
      scope: "server",
      requiredForLive: true,
      status: "INVALID",
      message:
        "Service-role key must never equal the public anon/publishable key",
    });
  }

  checks.push({
    name: "AI_SERVICE_URL",
    scope: "server",
    requiredForLive: false,
    status: !aiUrl ? "DEFAULT" : isHttpUrl(aiUrl) ? "CONFIGURED" : "INVALID",
  });

  checks.push({
    name: "AI_SERVICE_API_KEY",
    scope: "server",
    requiredForLive: false,
    status: process.env.AI_SERVICE_API_KEY?.trim() ? "CONFIGURED" : "DEFAULT",
  });

  checks.push({
    name: "GOOGLE_MAPS_API_KEY",
    scope: "public",
    requiredForLive: false,
    status: maps ? "CONFIGURED" : "MISSING",
  });

  checks.push({
    name: "RESEND_API_KEY",
    scope: "server",
    requiredForLive: false,
    status: resend ? "CONFIGURED" : "MISSING",
  });

  return checks;
}

export type BootValidation = {
  mode: "demonstration" | "live";
  ok: boolean;
  errors: string[];
  warnings: string[];
  checks: EnvCheckResult[];
};

/**
 * Validate environment at process boot.
 * Demonstration mode always allows start when public URLs (if set) are well-formed.
 * Live mode refuses to start when required Supabase credentials are missing/invalid.
 */
export function validateEnvironmentOnBoot(): BootValidation {
  const checks = collectEnvChecks();
  const errors: string[] = [];
  const warnings: string[] = [];
  const mode: "demonstration" | "live" =
    process.env.DEMO_MODE === "true" || !hasUsableSupabasePublicConfig()
      ? "demonstration"
      : "live";

  for (const check of checks) {
    if (check.status === "INVALID" || check.status === "CONFLICT") {
      const line = `${check.name}: ${check.status}${check.message ? ` — ${check.message}` : ""}`;
      if (check.requiredForLive && mode === "live") {
        errors.push(line);
      } else {
        warnings.push(line);
      }
    }
  }

  if (mode === "live") {
    for (const check of checks) {
      if (check.requiredForLive && check.status === "MISSING") {
        errors.push(
          `${check.name}: MISSING — required when DEMO_MODE is not true / live Supabase is expected`
        );
      }
    }
  } else {
    warnings.push(
      "Running in labelled demonstration mode. Configure Supabase and set DEMO_MODE=false for live persistence."
    );
  }

  if (process.env.DEMO_MODE === "false" && !hasUsableSupabasePublicConfig()) {
    errors.push(
      "DEMO_MODE=false but Supabase public URL/key are missing or invalid. Set credentials or set DEMO_MODE=true."
    );
  }

  if (process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY) {
    errors.push(
      "NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY is set — remove it. Service role must stay server-only."
    );
  }

  return { mode, ok: errors.length === 0, errors, warnings, checks };
}

/** Throw on fatal live-mode misconfiguration. Safe to call from instrumentation. */
export function assertEnvironmentOnBoot(): BootValidation {
  const result = validateEnvironmentOnBoot();

  for (const w of result.warnings) {
    console.warn(`[traceiq:env] ${w}`);
  }

  if (!result.ok) {
    const summary = result.errors.join("\n  - ");
    throw new Error(
      `TRACEIQ environment validation failed (no secret values shown):\n  - ${summary}\nSee docs/ENVIRONMENT_SETUP.md`
    );
  }

  console.info(`[traceiq:env] boot ok · mode=${result.mode}`);
  return result;
}
