/**
 * Next.js instrumentation — runs once per server process.
 * Validates environment without printing secret values.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { assertEnvironmentOnBoot } = await import("@/lib/env/validate");
    assertEnvironmentOnBoot();
  }
}
