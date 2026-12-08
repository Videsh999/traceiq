/**
 * Typed contracts for Phase 3 CLIP / vision integration.
 * Production mode must never invent similarity scores.
 */

export type ImageQuality = "acceptable" | "degraded" | "insufficient";

export type VisionAnalysisResult = {
  category: string | null;
  primary_color: string | null;
  material: string | null;
  visible_features: string[];
  image_quality: ImageQuality;
  embedding_status:
    | "generated"
    | "pending"
    | "skipped_insufficient_quality"
    | "awaiting_model_runtime"
    | "unavailable_demo_without_models"
    | "disabled";
  warnings: string[];
  model_name: string | null;
  bounding_box?: { x: number; y: number; w: number; h: number } | null;
};

export type EmbeddingVector = {
  model_name: string;
  dims: number;
  values: number[];
};

export type SimilarityResult = {
  candidate_id: string;
  score: number;
  model_name: string;
  /** Must be false unless a real embedding backend produced the score */
  is_live_inference: boolean;
};

export type VisualSearchQuery = {
  image_ids: string[];
  text_query?: string;
  category_slug?: string;
  location_id?: string;
  date_from?: string;
  date_to?: string;
};

export type VisualSearchResponse = {
  status: "live" | "pending_integration" | "demonstration_ui_only";
  results: SimilarityResult[];
  message: string;
};
