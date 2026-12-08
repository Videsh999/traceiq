import Link from "next/link";
import { SignUpForm } from "@/components/auth/auth-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { isSupabaseConfigured } from "@/lib/config";
import { isDemonstrationMode } from "@/lib/data/mode";

export default function SignUpPage() {
  const configured = isSupabaseConfigured();
  const demo = isDemonstrationMode();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create account</CardTitle>
        <CardDescription>
          Real Supabase authentication with email verification.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {demo ? (
          <p className="mb-4 rounded-xl border border-primary/20 bg-primary/5 px-3 py-2 text-sm text-foreground">
            Demonstration mode is active. Prefer{" "}
            <Link href="/demo" className="font-medium text-primary hover:underline">
              Demo Mode
            </Link>{" "}
            for the submission walkthrough.
          </p>
        ) : null}
        {!configured ? (
          <p className="mb-4 rounded-xl border border-warning/30 bg-warning/10 px-3 py-2 text-sm text-warning">
            Supabase public env vars are not configured. Use{" "}
            <Link href="/demo" className="font-medium underline">
              Demo Mode
            </Link>{" "}
            instead.
          </p>
        ) : null}
        <SignUpForm />
        <p className="mt-4 text-center text-sm text-muted">
          Already registered?{" "}
          <Link href="/auth/sign-in" className="font-medium text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
