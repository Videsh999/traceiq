import Link from "next/link";
import { SignInForm } from "@/components/auth/auth-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { isSupabaseConfigured } from "@/lib/config";
import { isDemonstrationMode } from "@/lib/data/mode";

export default function SignInPage() {
  const configured = isSupabaseConfigured();
  const demo = isDemonstrationMode();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sign in</CardTitle>
        <CardDescription>
          Access your reports, matches, and recovery tracker via Supabase Auth.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {demo ? (
          <p className="mb-4 rounded-xl border border-primary/20 bg-primary/5 px-3 py-2 text-sm text-foreground">
            Demonstration mode is active. For the competition walkthrough open{" "}
            <Link href="/demo" className="font-medium text-primary hover:underline">
              Demo Mode
            </Link>{" "}
            — no sign-in required.
          </p>
        ) : null}
        {!configured ? (
          <p className="mb-4 rounded-xl border border-warning/30 bg-warning/10 px-3 py-2 text-sm text-warning">
            Supabase public env vars are not configured on this deployment. Use{" "}
            <Link href="/demo" className="font-medium underline">
              Demo Mode
            </Link>{" "}
            instead, or set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
          </p>
        ) : null}
        <SignInForm />
        <p className="mt-4 text-center text-sm text-muted">
          No account?{" "}
          <Link href="/auth/sign-up" className="font-medium text-primary hover:underline">
            Create one
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
