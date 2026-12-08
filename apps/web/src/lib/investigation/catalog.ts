import {
  bottleCandidates,
  bottleLost,
  BOTTLE_CASE_CODE,
  BOTTLE_CASE_ID,
  BOTTLE_QUESTIONS,
} from "@/lib/investigation/bottle-case";
import { demoFoundReports, demoLostReports, demoUser } from "@/lib/demo/seed";
import { emptyVerification, freshAgents } from "@/lib/investigation/workflow";
import type { Investigation, ItemRecord } from "@/lib/investigation/types";

function photo(src: string, alt: string, caption: string) {
  return { src, alt, caption };
}

const extraFound: ItemRecord[] = demoFoundReports.map((report) => ({
  id: report.id,
  title: report.title,
  description: report.description,
  categorySlug: report.category_slug,
  categoryLabel: report.category_slug,
  color: report.color ?? "unknown",
  brand: report.brand,
  distinctiveFeatures: report.distinctive_features ?? "",
  locationText: report.location_text,
  at: report.found_at,
  storageLocation: report.storage_location,
  photo:
    report.category_slug === "wallets"
      ? photo("/evidence/wallet.svg", "Illustrated wallet", "Illustrated catalogue sample.")
      : photo("/evidence/candidate-a.svg", "Illustrated bottle from the catalogue", "Illustrated catalogue sample."),
  attributes: [
    { label: "Colour", value: report.color ?? "Unknown" },
    { label: "Brand", value: report.brand ?? "Unknown" },
    { label: "Holding desk", value: report.storage_location },
  ],
}));

export function foundCatalog(): ItemRecord[] {
  return [...bottleCandidates, ...extraFound];
}

export function buildBottleInvestigation(now = "2026-12-08T08:05:00.000Z"): Investigation {
  return {
    id: BOTTLE_CASE_ID,
    caseCode: BOTTLE_CASE_CODE,
    title: "The Missing Blue Water Bottle",
    summary:
      "Maya Iyer lost a blue insulated bottle at the cafeteria. Three found items are waiting. Ranking runs only when you start the investigation.",
    createdAt: now,
    updatedAt: now,
    status: "reported",
    lost: bottleLost,
    candidates: bottleCandidates,
    rankings: null,
    agents: freshAgents(),
    timeline: [],
    verification: emptyVerification(BOTTLE_QUESTIONS.map((question) => ({ ...question }))),
    humanApproval: "not_requested",
    recovery: null,
    reporterName: "Maya Iyer",
  };
}

function catalogPhoto(slug: string) {
  if (slug === "wallets") return photo("/evidence/wallet.svg", "Illustrated wallet", "Illustrated catalogue sample.");
  if (slug === "earphones") return photo("/evidence/earbuds.svg", "Illustrated earbud case", "Illustrated catalogue sample.");
  return photo("/evidence/lost-bottle.svg", "Illustrated bottle", "Illustrated catalogue sample.");
}

export function buildCatalogInvestigations(): Investigation[] {
  return demoLostReports.map((report) => {
    const createdAt = report.created_at;
    return {
      id: `inv_${report.id}`,
      caseCode: null,
      title: report.title,
      summary: "Imported from the labelled demonstration catalogue. Matching has not been executed in this workspace.",
      createdAt,
      updatedAt: createdAt,
      status: "reported",
      lost: {
        id: report.id,
        title: report.title,
        description: report.description,
        categorySlug: report.category_slug,
        categoryLabel: report.category_slug,
        color: report.color ?? "unknown",
        brand: report.brand,
        distinctiveFeatures: report.distinctive_features ?? "",
        locationText: report.location_text,
        at: report.lost_at,
        photo: catalogPhoto(report.category_slug),
        attributes: [
          { label: "Colour", value: report.color ?? "Unknown" },
          { label: "Brand", value: report.brand ?? "Unknown" },
        ],
      },
      candidates: foundCatalog(),
      rankings: null,
      agents: freshAgents(),
      timeline: [],
      verification: emptyVerification([]),
      humanApproval: "not_requested",
      recovery: null,
      reporterName: report.reporter_id === demoUser.id ? "Demo Student" : "Catalogue reporter",
    } satisfies Investigation;
  });
}

export function buildSeedInvestigations(): Investigation[] {
  return [buildBottleInvestigation(), ...buildCatalogInvestigations()];
}

export function buildUserInvestigation(input: {
  title: string;
  description: string;
  color: string;
  brand: string;
  categorySlug: string;
  categoryLabel: string;
  locationText: string;
  at: string;
  distinctiveFeatures: string;
  reporterName: string;
}): Investigation {
  const now = new Date().toISOString();
  const id = `inv_${crypto.randomUUID()}`;
  return {
    id,
    caseCode: null,
    title: input.title.trim(),
    summary: "Opened from the investigation desk. Found candidates are the current demonstration catalogue.",
    createdAt: now,
    updatedAt: now,
    status: "reported",
    lost: {
      id: `lost_${id}`,
      title: input.title.trim(),
      description: input.description.trim(),
      categorySlug: input.categorySlug,
      categoryLabel: input.categoryLabel,
      color: input.color.trim(),
      brand: input.brand.trim() || null,
      distinctiveFeatures: input.distinctiveFeatures.trim(),
      locationText: input.locationText.trim(),
      at: input.at,
      photo: catalogPhoto(input.categorySlug),
      attributes: [
        { label: "Colour", value: input.color.trim() || "Unknown" },
        { label: "Brand", value: input.brand.trim() || "Unknown" },
        { label: "Category", value: input.categoryLabel },
      ],
    },
    candidates: foundCatalog(),
    rankings: null,
    agents: freshAgents(),
    timeline: [],
    verification: emptyVerification([]),
    humanApproval: "not_requested",
    recovery: null,
    reporterName: input.reporterName.trim() || "You",
  };
}
