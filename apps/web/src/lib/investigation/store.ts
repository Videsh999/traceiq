"use client";

import { useSyncExternalStore } from "react";
import { buildSeedInvestigations, buildUserInvestigation } from "@/lib/investigation/catalog";
import type { DemoDatabase, DemoNotification, Investigation } from "@/lib/investigation/types";

export const DEMO_DB_KEY = "traceiq.investigation.demo.v1";
const DEMO_DB_EVENT = "traceiq-demo-db";

let cacheRaw: string | null | undefined;
let cacheDb: DemoDatabase | null = null;

function emptyDb(): DemoDatabase {
  return { version: 1, investigations: buildSeedInvestigations(), notifications: [] };
}

function parseDb(raw: string | null): DemoDatabase | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as DemoDatabase;
    if (parsed.version !== 1 || !Array.isArray(parsed.investigations)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function readRaw(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(DEMO_DB_KEY);
}

function writeDb(db: DemoDatabase) {
  const raw = JSON.stringify(db);
  window.localStorage.setItem(DEMO_DB_KEY, raw);
  cacheRaw = raw;
  cacheDb = db;
  window.dispatchEvent(new Event(DEMO_DB_EVENT));
}

export function ensureDemoDatabase(): DemoDatabase {
  const raw = readRaw();
  if (raw && raw === cacheRaw && cacheDb) return cacheDb;
  const existing = parseDb(raw);
  if (existing) {
    cacheRaw = raw;
    cacheDb = existing;
    return existing;
  }
  const seeded = emptyDb();
  writeDb(seeded);
  return seeded;
}

export function resetDemoDatabase(): DemoDatabase {
  const seeded = emptyDb();
  writeDb(seeded);
  return seeded;
}

export function saveInvestigation(
  next: Investigation,
  notification?: Omit<DemoNotification, "id" | "createdAt" | "read">
) {
  const db = ensureDemoDatabase();
  const investigations = db.investigations.some((item) => item.id === next.id)
    ? db.investigations.map((item) => (item.id === next.id ? next : item))
    : [next, ...db.investigations];
  const notifications = notification
    ? [
        {
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
          read: false,
          ...notification,
        },
        ...db.notifications,
      ].slice(0, 40)
    : db.notifications;
  const saved = { version: 1 as const, investigations, notifications };
  writeDb(saved);
  return saved;
}

export function createDemoInvestigation(
  input: Parameters<typeof buildUserInvestigation>[0]
): Investigation {
  const investigation = buildUserInvestigation(input);
  saveInvestigation(investigation, {
    title: "Investigation opened",
    body: investigation.title,
    href: `/investigate/${investigation.id}`,
    investigationId: investigation.id,
  });
  return investigation;
}

export function markNotificationsRead() {
  const db = ensureDemoDatabase();
  writeDb({
    ...db,
    notifications: db.notifications.map((item) => ({ ...item, read: true })),
  });
}

function subscribe(onStoreChange: () => void) {
  window.addEventListener(DEMO_DB_EVENT, onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener(DEMO_DB_EVENT, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

function getSnapshot(): DemoDatabase | null {
  const raw = readRaw();
  if (raw === cacheRaw) return cacheDb;
  cacheRaw = raw;
  cacheDb = parseDb(raw);
  return cacheDb;
}

function getServerSnapshot(): DemoDatabase | null {
  return null;
}

export function useDemoDatabase() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
