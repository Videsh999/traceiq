import { afterEach, describe, expect, it } from "vitest";
import {
  hasUsableSupabasePublicConfig,
  isHttpUrl,
  isPlaceholderSupabaseUrl,
} from "@/lib/env/public";
import { validateEnvironmentOnBoot } from "@/lib/env/validate";

const KEYS = [
  "DEMO_MODE",
  "NEXT_PUBLIC_APP_URL",
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY",
  "AI_SERVICE_URL",
  "AI_SERVICE_API_KEY",
  "NEXT_PUBLIC_GOOGLE_MAPS_API_KEY",
  "RESEND_API_KEY",
] as const;

const snapshot: Record<string, string | undefined> = {};

function remember() {
  for (const k of KEYS) snapshot[k] = process.env[k];
}

function restore() {
  for (const k of KEYS) {
    const v = snapshot[k];
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
}

function clearAll() {
  for (const k of KEYS) delete process.env[k];
}

afterEach(() => {
  restore();
});

describe("env url helpers", () => {
  it("accepts http(s) urls", () => {
    expect(isHttpUrl("http://127.0.0.1:3000")).toBe(true);
    expect(isHttpUrl("https://abc.supabase.co")).toBe(true);
    expect(isHttpUrl("not-a-url")).toBe(false);
  });

  it("detects placeholders", () => {
    expect(isPlaceholderSupabaseUrl("https://YOUR_PROJECT.supabase.co")).toBe(
      true
    );
    expect(isPlaceholderSupabaseUrl("https://abcd.supabase.co")).toBe(false);
  });
});

describe("validateEnvironmentOnBoot", () => {
  it("allows demonstration mode without supabase", () => {
    remember();
    clearAll();
    process.env.DEMO_MODE = "true";
    process.env.NEXT_PUBLIC_APP_URL = "http://127.0.0.1:3000";

    const result = validateEnvironmentOnBoot();
    expect(result.ok).toBe(true);
    expect(result.mode).toBe("demonstration");
    expect(hasUsableSupabasePublicConfig()).toBe(false);
  });

  it("refuses DEMO_MODE=false without supabase", () => {
    remember();
    clearAll();
    process.env.DEMO_MODE = "false";
    process.env.NEXT_PUBLIC_APP_URL = "http://127.0.0.1:3000";

    const result = validateEnvironmentOnBoot();
    expect(result.ok).toBe(false);
    expect(result.errors.some((e) => e.includes("DEMO_MODE=false"))).toBe(
      true
    );
  });

  it("accepts live mode with valid public + service keys", () => {
    remember();
    clearAll();
    process.env.DEMO_MODE = "false";
    process.env.NEXT_PUBLIC_APP_URL = "http://127.0.0.1:3000";
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://abcdxyz.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-test-key";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "service-test-key";

    const result = validateEnvironmentOnBoot();
    expect(result.ok).toBe(true);
    expect(result.mode).toBe("live");
  });

  it("rejects NEXT_PUBLIC_ service role typo", () => {
    remember();
    clearAll();
    process.env.DEMO_MODE = "true";
    process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY = "leak";

    const result = validateEnvironmentOnBoot();
    expect(result.ok).toBe(false);
    expect(
      result.errors.some((e) =>
        e.includes("NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY")
      )
    ).toBe(true);
  });

  it("uses publishable alias when anon is empty", () => {
    remember();
    clearAll();
    process.env.DEMO_MODE = "false";
    process.env.NEXT_PUBLIC_APP_URL = "http://127.0.0.1:3000";
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://abcdxyz.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "publishable-key";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "service-test-key";

    expect(hasUsableSupabasePublicConfig()).toBe(true);
    const result = validateEnvironmentOnBoot();
    expect(result.ok).toBe(true);
  });
});
