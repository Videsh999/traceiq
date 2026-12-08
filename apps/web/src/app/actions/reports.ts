"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireMembership } from "@/lib/auth/session";
import { foundReportSchema, lostReportSchema } from "@/lib/validators/reports";
import { runBaselineMatchingForReport } from "@/lib/matching/run-baseline";

export type ReportActionState = {
  error?: string;
  success?: string;
  reportId?: string;
};

const IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
]);

async function uploadImages(params: {
  files: File[];
  institutionId: string;
  userId: string;
  reportType: "lost" | "found";
  reportId: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: any;
}) {
  const { files, institutionId, userId, reportType, reportId, supabase } =
    params;
  const rows: Array<{
    institution_id: string;
    lost_report_id?: string;
    found_report_id?: string;
    storage_path: string;
    is_primary: boolean;
  }> = [];

  for (let i = 0; i < files.length; i += 1) {
    const file = files[i];
    if (!IMAGE_TYPES.has(file.type)) {
      throw new Error(`Unsupported file type: ${file.type || "unknown"}`);
    }
    if (file.size > 8 * 1024 * 1024) {
      throw new Error(`${file.name} exceeds the 8MB limit`);
    }

    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${institutionId}/${userId}/${reportType}/${reportId}/${crypto.randomUUID()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("item-images")
      .upload(path, file, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      throw new Error(`Upload failed: ${uploadError.message}`);
    }

    rows.push({
      institution_id: institutionId,
      ...(reportType === "lost"
        ? { lost_report_id: reportId }
        : { found_report_id: reportId }),
      storage_path: path,
      is_primary: i === 0,
    });
  }

  if (rows.length) {
    const { error } = await supabase.from("item_images").insert(rows);
    if (error) {
      throw new Error(`Failed to save image metadata: ${error.message}`);
    }
  }
}

function collectImages(formData: FormData): File[] {
  const files = formData
    .getAll("images")
    .filter((f): f is File => f instanceof File && f.size > 0);
  return files.slice(0, 5);
}

export async function createLostReportAction(
  _prev: ReportActionState,
  formData: FormData
): Promise<ReportActionState> {
  try {
    const { supabase, user, membership, mode } = await requireMembership();
    if (mode === "demonstration" || !supabase) {
      return {
        error:
          "Demonstration mode: form validated locally, but database inserts require Supabase. Configure apps/web/.env.local to persist reports.",
      };
    }
    const clientRequestId = String(formData.get("client_request_id") ?? "");
    if (!z.string().uuid().safeParse(clientRequestId).success) {
      return { error: "Missing idempotency key. Refresh and try again." };
    }

    const parsed = lostReportSchema.safeParse({
      title: formData.get("title"),
      description: formData.get("description"),
      language_code: formData.get("language_code") || "en",
      location_text: formData.get("location_text") || undefined,
      location_id: formData.get("location_id") || undefined,
      campus_id: formData.get("campus_id") || undefined,
      category_id: formData.get("category_id") || undefined,
      color: formData.get("color") || undefined,
      brand: formData.get("brand") || undefined,
      distinctive_features: formData.get("distinctive_features") || undefined,
      lost_at: formData.get("lost_at")
        ? new Date(String(formData.get("lost_at"))).toISOString()
        : undefined,
      is_sensitive: formData.get("is_sensitive") === "on",
    });

    if (!parsed.success) {
      return { error: parsed.error.issues[0]?.message ?? "Invalid report" };
    }

    const { data: existing } = await supabase
      .from("lost_reports")
      .select("id")
      .eq("reporter_id", user.id)
      .eq("client_request_id", clientRequestId)
      .maybeSingle();

    if (existing?.id) {
      return {
        success: "Report already submitted.",
        reportId: existing.id,
      };
    }

    const { data, error } = await supabase
      .from("lost_reports")
      .insert({
        institution_id: membership.institution_id,
        campus_id: parsed.data.campus_id ?? membership.campus_id,
        reporter_id: user.id,
        category_id: parsed.data.category_id,
        title: parsed.data.title,
        description: parsed.data.description,
        description_original: parsed.data.description,
        language_code: parsed.data.language_code,
        status: "REPORTED_LOST",
        lost_at: parsed.data.lost_at,
        location_id: parsed.data.location_id,
        location_text: parsed.data.location_text,
        color: parsed.data.color,
        brand: parsed.data.brand,
        distinctive_features: parsed.data.distinctive_features,
        is_sensitive: parsed.data.is_sensitive,
        client_request_id: clientRequestId,
      })
      .select("id")
      .single();

    if (error || !data) {
      return { error: error?.message ?? "Failed to create lost report" };
    }

    const images = collectImages(formData);
    if (images.length) {
      await uploadImages({
        files: images,
        institutionId: membership.institution_id,
        userId: user.id,
        reportType: "lost",
        reportId: data.id,
        supabase,
      });
    }

    await runBaselineMatchingForReport({
      supabase,
      institutionId: membership.institution_id,
      lostReportId: data.id,
    });

    revalidatePath("/app");
    revalidatePath("/admin");
    return {
      success: "Lost report saved. Baseline matching has been queued.",
      reportId: data.id,
    };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Unexpected error",
    };
  }
}

export async function createFoundReportAction(
  _prev: ReportActionState,
  formData: FormData
): Promise<ReportActionState> {
  try {
    const { supabase, user, membership, mode } = await requireMembership();
    if (mode === "demonstration" || !supabase) {
      return {
        error:
          "Demonstration mode: form validated locally, but database inserts require Supabase. Configure apps/web/.env.local to persist reports.",
      };
    }
    const clientRequestId = String(formData.get("client_request_id") ?? "");
    if (!z.string().uuid().safeParse(clientRequestId).success) {
      return { error: "Missing idempotency key. Refresh and try again." };
    }

    const parsed = foundReportSchema.safeParse({
      title: formData.get("title"),
      description: formData.get("description"),
      language_code: formData.get("language_code") || "en",
      location_text: formData.get("location_text") || undefined,
      location_id: formData.get("location_id") || undefined,
      campus_id: formData.get("campus_id") || undefined,
      category_id: formData.get("category_id") || undefined,
      color: formData.get("color") || undefined,
      brand: formData.get("brand") || undefined,
      distinctive_features: formData.get("distinctive_features") || undefined,
      found_at: formData.get("found_at")
        ? new Date(String(formData.get("found_at"))).toISOString()
        : undefined,
      storage_location: formData.get("storage_location") || undefined,
      is_sensitive: formData.get("is_sensitive") === "on",
    });

    if (!parsed.success) {
      return { error: parsed.error.issues[0]?.message ?? "Invalid report" };
    }

    const { data: existing } = await supabase
      .from("found_reports")
      .select("id")
      .eq("reporter_id", user.id)
      .eq("client_request_id", clientRequestId)
      .maybeSingle();

    if (existing?.id) {
      return {
        success: "Report already submitted.",
        reportId: existing.id,
      };
    }

    // Never store confidential details in public-facing description for sensitive items
    const publicDescription = parsed.data.is_sensitive
      ? `${parsed.data.description.slice(0, 120)}… [sensitive details withheld from public listing]`
      : parsed.data.description;

    const { data, error } = await supabase
      .from("found_reports")
      .insert({
        institution_id: membership.institution_id,
        campus_id: parsed.data.campus_id ?? membership.campus_id,
        reporter_id: user.id,
        category_id: parsed.data.category_id,
        title: parsed.data.title,
        description: publicDescription,
        description_original: parsed.data.description,
        language_code: parsed.data.language_code,
        status: "REPORTED_FOUND",
        found_at: parsed.data.found_at,
        location_id: parsed.data.location_id,
        location_text: parsed.data.location_text,
        color: parsed.data.color,
        brand: parsed.data.brand,
        distinctive_features: parsed.data.is_sensitive
          ? null
          : parsed.data.distinctive_features,
        storage_location: parsed.data.storage_location,
        is_sensitive: parsed.data.is_sensitive,
        client_request_id: clientRequestId,
        metadata: parsed.data.is_sensitive
          ? {
              private_distinctive_features:
                parsed.data.distinctive_features ?? null,
            }
          : {},
      })
      .select("id")
      .single();

    if (error || !data) {
      return { error: error?.message ?? "Failed to create found report" };
    }

    const images = collectImages(formData);
    if (images.length) {
      await uploadImages({
        files: images,
        institutionId: membership.institution_id,
        userId: user.id,
        reportType: "found",
        reportId: data.id,
        supabase,
      });
    }

    await runBaselineMatchingForReport({
      supabase,
      institutionId: membership.institution_id,
      foundReportId: data.id,
    });

    revalidatePath("/app");
    revalidatePath("/admin");
    return {
      success: "Found report saved. Baseline matching has been queued.",
      reportId: data.id,
    };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Unexpected error",
    };
  }
}
