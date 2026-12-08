#!/usr/bin/env node
/**
 * TRACEIQ safe environment validation.
 * Reports CONFIGURED / MISSING / INVALID — never prints secret values.
 *
 * Usage (from repo root):
 *   node scripts/validate-env.mjs
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const PLACEHOLDER_MARKERS = ["YOUR_PROJECT", "your_anon", "your_service", "placeholder"];

function parseEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return { exists: false, vars: {} };
  const text = fs.readFileSync(filePath, "utf8");
  const vars = {};
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    vars[key] = value;
  }
  return { exists: true, vars };
}

function isSet(value) {
  return Boolean(value && String(value).trim());
}

function isHttpUrl(value) {
  if (!isSet(value)) return false;
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

function looksPlaceholder(value) {
  if (!isSet(value)) return true;
  return PLACEHOLDER_MARKERS.some((m) => value.includes(m));
}

function status(value, { url = false } = {}) {
  if (!isSet(value)) return "MISSING";
  if (looksPlaceholder(value)) return "INVALID";
  if (url && !isHttpUrl(value)) return "INVALID";
  return "CONFIGURED";
}

function mergeVars(files) {
  const out = {};
  for (const f of files) {
    Object.assign(out, f.vars);
  }
  return out;
}

const webLocal = parseEnvFile(path.join(ROOT, "apps/web/.env.local"));
const webExample = parseEnvFile(path.join(ROOT, "apps/web/.env.example"));
const aiEnv = parseEnvFile(path.join(ROOT, "apps/ai/.env"));
const aiExample = parseEnvFile(path.join(ROOT, "apps/ai/.env.example"));
const rootEnv = parseEnvFile(path.join(ROOT, ".env"));

const web = mergeVars([webExample, webLocal]);
const ai = mergeVars([aiExample, aiEnv]);
const combined = { ...rootEnv.vars, ...ai, ...web };

const anon =
  combined.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  combined.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  "";
const supabaseUrl =
  combined.NEXT_PUBLIC_SUPABASE_URL || combined.SUPABASE_URL || "";

const report = [
  ["SUPABASE_URL", status(supabaseUrl, { url: true })],
  ["SUPABASE_PUBLISHABLE_KEY", status(anon)],
  ["OPENAI_API_KEY", status(ai.OPENAI_API_KEY || combined.OPENAI_API_KEY)],
  [
    "GOOGLE_MAPS_API_KEY",
    status(combined.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY),
  ],
  ["RESEND_API_KEY", status(combined.RESEND_API_KEY)],
  ["REDIS_URL", status(ai.REDIS_URL || combined.REDIS_URL)],
];

const extras = [
  [
    "SUPABASE_SERVICE_ROLE_KEY (web)",
    status(web.SUPABASE_SERVICE_ROLE_KEY),
  ],
  [
    "SUPABASE_SERVICE_ROLE_KEY (ai)",
    status(ai.SUPABASE_SERVICE_ROLE_KEY),
  ],
  ["DEMO_MODE (web)", isSet(web.DEMO_MODE) ? web.DEMO_MODE : "MISSING"],
  ["DEMO_MODE (ai)", isSet(ai.DEMO_MODE) ? ai.DEMO_MODE : "MISSING"],
];

console.log("TRACEIQ environment validation (values never printed)\n");
console.log("Files:");
console.log(
  `  apps/web/.env.local     ${webLocal.exists ? "present" : "MISSING — copy from .env.example"}`
);
console.log(
  `  apps/ai/.env            ${aiEnv.exists ? "present" : "MISSING — copy from .env.example"}`
);
console.log("");

let failures = 0;
for (const [name, st] of report) {
  console.log(`${name}: ${st}`);
  if (st === "INVALID") failures += 1;
}
console.log("\nAdditional:");
for (const [name, st] of extras) {
  console.log(`  ${name}: ${st}`);
}

const conflicts = [];
if (
  isSet(web.NEXT_PUBLIC_SUPABASE_ANON_KEY) &&
  isSet(web.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) &&
  web.NEXT_PUBLIC_SUPABASE_ANON_KEY !== web.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
) {
  conflicts.push(
    "NEXT_PUBLIC_SUPABASE_ANON_KEY and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY differ (ANON_KEY wins in app code)"
  );
}
if (
  isSet(web.SUPABASE_SERVICE_ROLE_KEY) &&
  isSet(anon) &&
  web.SUPABASE_SERVICE_ROLE_KEY === anon
) {
  conflicts.push(
    "Service-role key must not equal the public anon/publishable key"
  );
  failures += 1;
}
if (isSet(process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY) || isSet(web.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY)) {
  conflicts.push("NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY must never be set");
  failures += 1;
}

if (conflicts.length) {
  console.log("\nConflicts / risks:");
  for (const c of conflicts) console.log(`  - ${c}`);
}

const demoWeb = String(web.DEMO_MODE ?? "true") === "true";
const liveReady =
  status(supabaseUrl, { url: true }) === "CONFIGURED" &&
  status(anon) === "CONFIGURED" &&
  status(web.SUPABASE_SERVICE_ROLE_KEY) === "CONFIGURED";

console.log("\nMode guidance:");
if (demoWeb) {
  console.log("  Web DEMO_MODE=true → labelled demonstration workspace is expected.");
} else if (!liveReady) {
  console.log(
    "  Web DEMO_MODE=false but live Supabase credentials incomplete → boot will refuse."
  );
  failures += 1;
} else {
  console.log("  Web live mode credentials look present (status only).");
}

console.log("\nWhere to paste keys: docs/ENVIRONMENT_SETUP.md");
process.exit(failures > 0 ? 1 : 0);
