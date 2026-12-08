import { z } from "zod";

export const reportLanguageSchema = z.enum(["en", "te"]);

export const lostReportSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(4000),
  language_code: reportLanguageSchema.default("en"),
  location_text: z.string().trim().min(2).max(200).optional(),
  location_id: z.string().uuid().optional(),
  campus_id: z.string().uuid().optional(),
  category_id: z.string().uuid().optional(),
  color: z.string().trim().max(60).optional(),
  brand: z.string().trim().max(80).optional(),
  distinctive_features: z.string().trim().max(1000).optional(),
  lost_at: z.string().datetime().optional(),
  is_sensitive: z.boolean().default(false),
});

export const foundReportSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(4000),
  language_code: reportLanguageSchema.default("en"),
  location_text: z.string().trim().min(2).max(200).optional(),
  location_id: z.string().uuid().optional(),
  campus_id: z.string().uuid().optional(),
  category_id: z.string().uuid().optional(),
  color: z.string().trim().max(60).optional(),
  brand: z.string().trim().max(80).optional(),
  distinctive_features: z.string().trim().max(1000).optional(),
  found_at: z.string().datetime().optional(),
  storage_location: z.string().trim().max(200).optional(),
  is_sensitive: z.boolean().default(false),
});

export type LostReportInput = z.infer<typeof lostReportSchema>;
export type FoundReportInput = z.infer<typeof foundReportSchema>;
