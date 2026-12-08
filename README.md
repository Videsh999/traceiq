# TRACEIQ

**Every Clue. Every Match. Every Recovery.**

Autonomous multi-agent Lost & Found Intelligence Platform.

## Principles

1. Real AI only — no fabricated confidence, fake agent runs, or hardcoded production stats.
2. Similarity ≠ ownership — candidate scores never auto-approve release.
3. Institution isolation via Supabase RLS.
4. Graceful degradation when API keys / models are missing.
5. Demo Mode is clearly labelled and uses seeded records only.

## Monorepo

| Path | Role |
|------|------|
| `apps/web` | Next.js App Router product |
| `apps/ai` | FastAPI agents + embeddings |
| `supabase/migrations` | Schema, RLS, categories |
| `docs/` | Architecture & plans |

## Quick start

Environment guide: [docs/ENVIRONMENT_SETUP.md](docs/ENVIRONMENT_SETUP.md)

### 1. Environment files

```bash
cp apps/web/.env.example apps/web/.env.local
cp apps/ai/.env.example apps/ai/.env
chmod 600 apps/web/.env.local apps/ai/.env
# Keep DEMO_MODE=true until Supabase keys are ready
node scripts/validate-env.mjs
```

### 2. Web

```bash
cd apps/web
npm install
npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000) or `/demo`.

### 3. AI service

```bash
cd apps/ai
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Health: `GET http://127.0.0.1:8000/health`

### 4. Database

Apply migrations in `supabase/migrations/` via Supabase CLI or SQL editor (pgvector required). See [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md).

## Phase status

- [x] Phase 0 — Architecture & audit (greenfield)
- [x] Phase 1 — Foundation (design system, shell, schema, RLS, AI service skeleton)
- [~] Phase 2 — Core product + six UX modules **buildable in demonstration mode**; live Supabase still required for persistence (see `docs/PHASE2_EXTENDED_REPORT.md`, `docs/SUPABASE_SETUP.md`)
- [ ] Phase 3 — Vision / embeddings / explainable matching (**do not start until explicitly instructed**)
- [ ] Phase 4 — LangGraph + Agent Activity Center live stream
- [ ] Phase 5 — Campus map, Fraud Shield, multilingual, Digital Item ID
- [ ] Phase 6 — Evaluation harness & security hardening
- [ ] Phase 7 — Competition Demo Mode end-to-end

## Docs

- [Architecture](docs/ARCHITECTURE.md)
- [Database](docs/DATABASE.md)
- [Environment setup](docs/ENVIRONMENT_SETUP.md)
- [Environment templates](apps/web/.env.example) · [AI template](apps/ai/.env.example)

## Security note

Never commit `.env` / `.env.local` files or expose `SUPABASE_SERVICE_ROLE_KEY` to the browser.
Verification answers and digital item profiles stay private by design.
