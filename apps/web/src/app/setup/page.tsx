import Link from "next/link";
import { SiteHeader } from "@/components/marketing/site-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { isSupabaseConfigured } from "@/lib/config";

export default function SetupPage() {
  const ready = isSupabaseConfigured();

  return (
    <div className="mesh-bg min-h-full">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <Badge variant={ready ? "success" : "warning"} className="mb-4">
          {ready ? "Supabase env detected" : "Supabase not configured"}
        </Badge>
        <h1 className="font-[family-name:var(--font-manrope)] text-3xl font-semibold tracking-tight">
          Connect Supabase to unlock Phase 2
        </h1>
        <p className="mt-3 text-muted">
          TRACEIQ will not fake authentication or database rows. Follow the setup guide, then restart the
          dev server.
        </p>
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Required local file</CardTitle>
            <CardDescription>
              Create <code className="text-xs">apps/web/.env.local</code> — never commit secrets.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted">
            <ol className="list-decimal space-y-2 pl-5">
              <li>Create project <strong>traceiq-production</strong> in the Supabase dashboard.</li>
              <li>Enable the <code>vector</code> extension.</li>
              <li>
                Add URL + anon key to <code>.env.local</code>. Put the service-role key there too (server
                only) — do not paste it into chat.
              </li>
              <li>Run SQL migrations in order (see docs/SUPABASE_SETUP.md).</li>
              <li>Add Auth redirect URL: <code>http://127.0.0.1:3000/auth/callback</code>.</li>
            </ol>
            <p>
              Full instructions: repository file{" "}
              <code className="text-xs">docs/SUPABASE_SETUP.md</code>. Meanwhile explore{" "}
              <Link href="/demo" className="text-primary underline">
                Demo Mode
              </Link>
              .
            </p>
            {ready ? (
              <p className="rounded-xl border border-success/30 bg-success/10 px-3 py-2 text-success">
                Env looks present. If pages still fail, confirm migrations were applied, then open{" "}
                <Link href="/auth/sign-up" className="underline">
                  Sign up
                </Link>
                .
              </p>
            ) : null}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
