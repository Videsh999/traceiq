"use client";

import { useActionState } from "react";
import { joinInstitutionAction, type AuthActionState } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";

const initial: AuthActionState = {};

export function JoinInstitutionForm({
  institutions,
}: {
  institutions: Array<{ id: string; name: string; slug: string }>;
}) {
  const [state, action, pending] = useActionState(joinInstitutionAction, initial);

  return (
    <form action={action} className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="institution_id" className="text-sm font-medium">
          Institution
        </label>
        <select
          id="institution_id"
          name="institution_id"
          required
          className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm"
        >
          <option value="">Select institution</option>
          {institutions.map((inst) => (
            <option key={inst.id} value={inst.id}>
              {inst.name}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-1.5">
        <label htmlFor="role" className="text-sm font-medium">
          Role
        </label>
        <select
          id="role"
          name="role"
          defaultValue="student"
          className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm"
        >
          <option value="student">Student</option>
          <option value="faculty">Faculty</option>
        </select>
        <p className="text-xs text-muted">
          Staff roles (security, coordinator, admin) are assigned by institution
          administrators — not self-selected.
        </p>
      </div>
      {state.error ? (
        <p className="rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
          {state.error}
        </p>
      ) : null}
      <Button type="submit" className="w-full" disabled={pending || institutions.length === 0}>
        {pending ? "Joining…" : "Continue to dashboard"}
      </Button>
      {institutions.length === 0 ? (
        <p className="text-sm text-muted">
          No institutions found. Apply database migrations (seed includes TRACEIQ Demo University).
        </p>
      ) : null}
    </form>
  );
}
