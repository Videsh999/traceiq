# TRACEIQ — Supabase setup (required for Phase 2)

## 1. Create the project

1. Open [https://supabase.com/dashboard](https://supabase.com/dashboard) and sign in.
2. Create a project named **`traceiq-production`** (or `traceiq-dev`).
3. Wait until the database is ready.
4. Enable the **pgvector** extension: Database → Extensions → search `vector` → Enable.

## 2. Local secrets (do this yourself)

Full catalogue: [ENVIRONMENT_SETUP.md](./ENVIRONMENT_SETUP.md).

```bash
cp apps/web/.env.example apps/web/.env.local
# Edit apps/web/.env.local — never commit this file
```

Minimum for live mode:

```bash
NEXT_PUBLIC_APP_URL=http://127.0.0.1:3000
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
# Canonical key name used by this repo (paste dashboard anon/publishable value here):
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_publishable_or_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
DEMO_MODE=false
AI_SERVICE_URL=http://127.0.0.1:8000
AI_SERVICE_API_KEY=dev-local-key
```

**Security**
- Never paste the service-role key into chat.
- Never prefix it with `NEXT_PUBLIC_`.
- Auth callback URL: add `http://127.0.0.1:3000/auth/callback` under Authentication → URL Configuration.
- Validate safely: `node scripts/validate-env.mjs`

## 3. Apply migrations

In the Supabase SQL Editor, run the files in order:

1. `supabase/migrations/20260308000001_init_traceiq.sql`
2. `supabase/migrations/20260308000002_rls_policies.sql`
3. `supabase/migrations/20260308000003_seed_categories.sql`
4. `supabase/migrations/20260308000004_storage_and_notifications.sql`
5. `supabase/migrations/20260308000005_phase2_write_policies.sql`

Or with Supabase CLI (once logged in):

```bash
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase db push
```

## 4. Verify

```bash
cd apps/web
npm run typecheck
npm run test
npm run build
npm run dev
```

Then:
1. Sign up → verify email → join **TRACEIQ Demo University**
2. Submit a lost report with photo
3. Sign up a second user → submit a compatible found report
4. Confirm baseline match + notification appear (labelled **not AI**)
