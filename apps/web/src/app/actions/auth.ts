"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/config";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  full_name: z.string().trim().min(2).max(120).optional(),
});

export type AuthActionState = {
  error?: string;
  success?: string;
};

function ensureConfigured(): AuthActionState | null {
  if (!isSupabaseConfigured()) {
    return {
      error:
        "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to apps/web/.env.local (see docs/ENVIRONMENT_SETUP.md).",
    };
  }
  return null;
}

export async function signUpAction(
  _prev: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const blocked = ensureConfigured();
  if (blocked) return blocked;

  const parsed = credentialsSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    full_name: formData.get("full_name") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = await createClient();
  const origin =
    process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://127.0.0.1:3000";

  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.full_name },
      emailRedirectTo: `${origin}/auth/callback`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  return {
    success:
      "Account created. Check your email to verify, then complete institution onboarding.",
  };
}

export async function signInAction(
  _prev: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const blocked = ensureConfigured();
  if (blocked) return blocked;

  const parsed = credentialsSchema
    .pick({ email: true, password: true })
    .safeParse({
      email: formData.get("email"),
      password: formData.get("password"),
    });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    return { error: error.message };
  }

  redirect("/app");
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function resetPasswordAction(
  _prev: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const blocked = ensureConfigured();
  if (blocked) return blocked;

  const email = String(formData.get("email") ?? "");
  const parsed = z.string().email().safeParse(email);
  if (!parsed.success) {
    return { error: "Enter a valid email address." };
  }

  const supabase = await createClient();
  const origin =
    process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://127.0.0.1:3000";

  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data, {
    redirectTo: `${origin}/auth/update-password`,
  });

  if (error) {
    return { error: error.message };
  }

  return { success: "Password reset email sent if the account exists." };
}

export async function joinInstitutionAction(
  _prev: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const blocked = ensureConfigured();
  if (blocked) return blocked;

  const institutionId = String(formData.get("institution_id") ?? "");
  const role = String(formData.get("role") ?? "student");

  if (!z.string().uuid().safeParse(institutionId).success) {
    return { error: "Select a valid institution." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in." };
  }

  // Self-serve onboarding: never allow privileged staff roles from the client.
  const allowedRoles = ["student", "faculty"] as const;
  const safeRole = allowedRoles.includes(role as (typeof allowedRoles)[number])
    ? role
    : "student";

  const { error } = await supabase.from("institution_memberships").insert({
    institution_id: institutionId,
    user_id: user.id,
    role: safeRole,
  });

  if (error) {
    return { error: error.message };
  }

  redirect("/app");
}
