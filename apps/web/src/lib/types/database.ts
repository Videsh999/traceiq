import type { WorkflowStatus } from "@/lib/constants";

export type UserRole =
  | "student"
  | "faculty"
  | "security"
  | "coordinator"
  | "admin"
  | "super_admin";

export interface Institution {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  is_active: boolean;
}

export interface LostReport {
  id: string;
  institution_id: string;
  reporter_id: string;
  title: string;
  description: string;
  status: WorkflowStatus;
  location_text: string | null;
  lost_at: string | null;
  is_sensitive: boolean;
  is_demo: boolean;
  created_at: string;
}

export interface FoundReport {
  id: string;
  institution_id: string;
  reporter_id: string;
  title: string;
  description: string;
  status: WorkflowStatus;
  location_text: string | null;
  found_at: string | null;
  is_sensitive: boolean;
  is_demo: boolean;
  created_at: string;
}

export interface CandidateMatch {
  id: string;
  lost_report_id: string;
  found_report_id: string;
  overall_score: number;
  visual_score: number | null;
  semantic_score: number | null;
  attribute_score: number | null;
  location_score: number | null;
  time_score: number | null;
  explanation: string | null;
  status: WorkflowStatus;
}

export interface AgentEvent {
  id: string;
  run_id: string;
  agent: string;
  event_type: string;
  message: string;
  payload: Record<string, unknown>;
  created_at: string;
}
