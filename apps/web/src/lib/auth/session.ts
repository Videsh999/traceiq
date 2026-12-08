import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/config";
import { isDemonstrationMode } from "@/lib/data/mode";
import { demoInstitution, demoUser } from "@/lib/demo/seed";
import type { UserRole } from "@/lib/types/database";

export type Membership = {
  id: string;
  institution_id: string;
  role: UserRole;
  campus_id: string | null;
  institutions: { id: string; name: string; slug: string } | null;
};

export type SessionContext = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: any | null;
  user: { id: string; email?: string | null };
  membership: Membership;
  mode: "live" | "demonstration";
};

const demoMembership: Membership = {
  id: "demo-membership",
  institution_id: demoInstitution.id,
  role: "student",
  campus_id: "22222222-2222-2222-2222-222222222222",
  institutions: demoInstitution,
};

export async function requireUser() {
  await connection();

  if (isDemonstrationMode()) {
    return {
      supabase: null,
      user: { id: demoUser.id, email: demoUser.email },
      mode: "demonstration" as const,
    };
  }

  if (!isSupabaseConfigured()) {
    redirect("/setup");
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      redirect("/auth/sign-in");
    }

    return { supabase, user, mode: "live" as const };
  } catch {
    redirect("/setup");
  }
}

export async function getMembershipForUser(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: any,
  userId: string
) {
  const { data, error } = await supabase
    .from("institution_memberships")
    .select(
      "id, institution_id, role, campus_id, institutions ( id, name, slug )"
    )
    .eq("user_id", userId)
    .eq("is_active", true)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load membership: ${error.message}`);
  }

  return data as Membership | null;
}

export async function requireMembership(): Promise<SessionContext> {
  const ctx = await requireUser();

  if (ctx.mode === "demonstration") {
    return {
      supabase: null,
      user: ctx.user,
      membership: demoMembership,
      mode: "demonstration",
    };
  }

  const membership = await getMembershipForUser(ctx.supabase, ctx.user.id);
  if (!membership) {
    redirect("/onboarding");
  }

  return {
    supabase: ctx.supabase,
    user: ctx.user,
    membership,
    mode: "live",
  };
}

export async function requireStaff(): Promise<SessionContext> {
  const ctx = await requireMembership();

  if (ctx.mode === "demonstration") {
    return {
      ...ctx,
      membership: { ...ctx.membership, role: "coordinator" },
    };
  }

  const allowed: UserRole[] = [
    "admin",
    "coordinator",
    "security",
    "super_admin",
  ];
  if (!allowed.includes(ctx.membership.role)) {
    redirect("/app");
  }
  return ctx;
}
