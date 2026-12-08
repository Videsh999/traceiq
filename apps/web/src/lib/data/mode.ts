import { isSupabaseConfigured } from "@/lib/config";

export type DataMode = "live" | "demonstration";

export function getDataMode(): DataMode {
  if (isSupabaseConfigured() && process.env.DEMO_MODE !== "true") {
    return "live";
  }
  return "demonstration";
}

export function isDemonstrationMode(): boolean {
  return getDataMode() === "demonstration";
}
