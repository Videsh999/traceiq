import { AppShell } from "@/components/app/app-shell";
import { signOutAction } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireMembership } from "@/lib/auth/session";

export default async function SettingsPage() {
  const { user, membership, mode } = await requireMembership();

  return (
    <AppShell title="Settings" subtitle="Account and institution membership">
      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>
            {user.email} · {membership.role} @ {membership.institutions?.name}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted">
            Mode: <strong>{mode}</strong>
            {mode === "demonstration"
              ? " — local demo identity. Contact preferences UI ready for live profiles."
              : null}
          </p>
          <p className="rounded-xl border border-border bg-background/60 px-3 py-2 text-xs text-muted">
            Notification preference toggles are UI preview only — they are not persisted until
            live profile settings are connected.
          </p>
          <label className="flex items-center gap-2 text-sm text-muted">
            <input
              type="checkbox"
              defaultChecked
              disabled
              className="rounded border-border"
              aria-describedby="prefs-preview"
            />
            Email notifications (preview)
          </label>
          <label className="flex items-center gap-2 text-sm text-muted">
            <input
              type="checkbox"
              defaultChecked
              disabled
              className="rounded border-border"
              aria-describedby="prefs-preview"
            />
            In-app notifications (preview)
          </label>
          <span id="prefs-preview" className="sr-only">
            Preference controls are disabled until live profiles are available.
          </span>
          {mode === "live" ? (
            <form action={signOutAction}>
              <Button type="submit" variant="outline">
                Sign out
              </Button>
            </form>
          ) : (
            <p className="text-xs text-muted">
              Sign-out applies after Supabase auth is connected.
            </p>
          )}
        </CardContent>
      </Card>
    </AppShell>
  );
}
