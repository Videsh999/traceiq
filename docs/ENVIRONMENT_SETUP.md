# TRACEIQ — Environment setup

Secure, developer-friendly configuration for the monorepo.  
**Never paste API keys into chat. Never commit `.env` / `.env.local`.**

Related: [Supabase project setup](./SUPABASE_SETUP.md) · templates in `apps/web/.env.example` and `apps/ai/.env.example`

---

## File layout

```
TRACEIQ/
├── .env.example                 # Root overview (no secrets)
├── apps/web/.env.example        # Web template (commit)
├── apps/web/.env.local          # Web secrets (gitignored, chmod 600)
├── apps/ai/.env.example         # AI template (commit)
├── apps/ai/.env                 # AI secrets (gitignored, chmod 600)
└── docs/ENVIRONMENT_SETUP.md    # This guide
```

| File | Commit? | Owner |
|------|---------|-------|
| `*.env.example` | Yes | Templates |
| `apps/web/.env.local` | **No** | Next.js / Vercel |
| `apps/ai/.env` | **No** | FastAPI / Docker / AI host |
| Root `.env` | **No** | Optional Docker Compose only |

There is **no `packages/`** workspace yet — env ownership is web vs AI only.

---

## Quick start (local demo — no keys required)

```bash
# From TRACEIQ root
cp apps/web/.env.example apps/web/.env.local   # skip if file already exists
cp apps/ai/.env.example  apps/ai/.env          # skip if file already exists
chmod 600 apps/web/.env.local apps/ai/.env

# Keep DEMO_MODE=true in both files for labelled demonstration

# Web
cd apps/web && npm install && npm run dev

# AI (separate terminal)
cd apps/ai
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Verify:

```bash
node scripts/validate-env.mjs
curl -s http://127.0.0.1:8000/health
# Open http://127.0.0.1:3000/demo
```

---

## Variable catalogue

### Web (`apps/web/.env.local`)

| Variable | Purpose | Required | Public? | Obtain from | Features |
|----------|---------|----------|---------|-------------|----------|
| `NEXT_PUBLIC_APP_URL` | App origin (auth callbacks) | Recommended; prod **yes** | Public | You set it | Auth redirects |
| `DEMO_MODE` | Force demonstration workspace | Recommended | Server | Local / Vercel | Demo seed when `true` |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Live **yes** | Public | Supabase → Settings → API | Auth, DB, Storage, Realtime |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | **Canonical** browser key | Live **yes** | Public | Same → `anon` / publishable | All Supabase clients |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Alias only if ANON empty | Optional | Public | Same key, newer label | Fallback for ANON |
| `SUPABASE_SERVICE_ROLE_KEY` | Privileged server client | Live admin **yes** | **Secret** | Same → `service_role` | Admin ops only |
| `AI_SERVICE_URL` | FastAPI base URL | Optional | Server | Local default | Vision / agents bridge |
| `AI_SERVICE_API_KEY` | Shared AI auth header | Optional | **Secret** | You generate | Must match AI service |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Maps JS browser key | Optional | Public | Google Cloud → Credentials | Map provider detection |
| `RESEND_API_KEY` | Transactional email | Optional | **Secret** | resend.com | **Not wired yet** |
| `RESEND_FROM_EMAIL` | From address | Optional | Server | Your domain | **Not wired yet** |

**Compatibility note:** This codebase reads **`NEXT_PUBLIC_SUPABASE_ANON_KEY`**. Supabase dashboards may call the same value a “publishable” key — paste it into `NEXT_PUBLIC_SUPABASE_ANON_KEY`. The publishable alias is supported as a fallback only.

### AI (`apps/ai/.env`)

| Variable | Purpose | Required | Public? | Obtain from | Features |
|----------|---------|----------|---------|-------------|----------|
| `AI_ENVIRONMENT` | `development` / `staging` / `production` | Optional | Server | You set | Ops labelling |
| `API_HOST` / `API_PORT` | Bind address | Optional | Server | Local | uvicorn |
| `AI_SERVICE_API_KEY` | Request auth | Recommended | **Secret** | Shared with web | `/agents/*` routes |
| `DEMO_MODE` | Allow boot without OpenAI | Recommended | Server | Local | Labelled degradation |
| `OPENAI_API_KEY` | OpenAI API | Live AI **yes** | **Secret** | platform.openai.com | Phase 3+ inference |
| `OPENAI_MODEL` | Chat/completions model | Optional | Server | OpenAI docs | Defaults `gpt-4o-mini` |
| `OPENAI_TIMEOUT_SECONDS` | HTTP timeout | Optional | Server | You set | Resilience |
| `OPENAI_MAX_RETRIES` | Retry budget | Optional | Server | You set | Resilience |
| `CLIP_MODEL` | Vision backbone name | Optional | Server | Model card | Phase 3 |
| `EMBEDDING_MODEL` | Text embedding model | Optional | Server | Model card | Phase 3 |
| `VECTOR_DIMENSIONS` | Expected vector size | Optional | Server | Model card | Must match DB |
| `SUPABASE_URL` | Backend project URL | Optional | Server | Same project as web | Server-side AI writes |
| `SUPABASE_SERVICE_ROLE_KEY` | Backend service role | With URL | **Secret** | Supabase API | Never to browser |
| `LANGSMITH_TRACING` | Trace LangGraph | Optional | Server | LangSmith | Phase 4 |
| `LANGSMITH_API_KEY` | LangSmith auth | If tracing | **Secret** | smith.langchain.com | Phase 4 |
| `LANGSMITH_PROJECT` | Trace project name | Optional | Server | You set | Phase 4 |
| `REDIS_URL` | Queue / cache | Optional | Server | Docker Redis | Workers |

---

## Where to paste each key

| Key | Paste into |
|-----|------------|
| Supabase URL | `apps/web/.env.local` → `NEXT_PUBLIC_SUPABASE_URL` **and** (optional) `apps/ai/.env` → `SUPABASE_URL` |
| Supabase anon / publishable | `apps/web/.env.local` → **`NEXT_PUBLIC_SUPABASE_ANON_KEY`** |
| Supabase service role | `apps/web/.env.local` → `SUPABASE_SERVICE_ROLE_KEY` **and** `apps/ai/.env` → `SUPABASE_SERVICE_ROLE_KEY` |
| OpenAI | `apps/ai/.env` → `OPENAI_API_KEY` only |
| Google Maps (browser) | `apps/web/.env.local` → `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` |
| Resend | `apps/web/.env.local` → `RESEND_API_KEY` (unused until integrated) |
| Shared AI API key | Same value in web `AI_SERVICE_API_KEY` and AI `AI_SERVICE_API_KEY` |

After editing: **restart** `npm run dev` and `uvicorn` so processes reload env.

---

## Modes

| Mode | When | Behaviour |
|------|------|-----------|
| **Demonstration** | `DEMO_MODE=true` **or** Supabase public config missing/invalid | Seed data, DemoBanner, report inserts blocked with clear errors |
| **Live** | Supabase public URL+key valid **and** `DEMO_MODE` not `true` | Real Auth/DB; missing service role fails admin paths |

**Live refuse-to-start:** If `DEMO_MODE=false` without valid Supabase public credentials, Next.js instrumentation throws a safe error (no secrets printed).  
**AI live refuse:** If `DEMO_MODE=false` without `OPENAI_API_KEY`, FastAPI settings validation raises on import.

---

## Security rules

1. `.env`, `.env.local`, `apps/ai/.env` are gitignored.
2. Never put `SUPABASE_SERVICE_ROLE_KEY` (or any secret) in `NEXT_PUBLIC_*`.
3. Browser Maps keys are public — restrict by HTTP referrer in Google Cloud.
4. Do not log env objects; use `CONFIGURED` / `MISSING` status helpers.
5. Rotate any key that was ever committed or pasted into chat.
6. Local secret files should be `chmod 600`.

### Google Maps restrictions (recommended)

- Application restriction: HTTP referrers → `http://127.0.0.1:3000/*`, `http://localhost:3000/*`, production domain.
- API restriction: Maps JavaScript API (add Places / Geocoding only if code uses them).
- Never reuse a browser key as a server secret.

### OpenAI

- Keep keys only in `apps/ai/.env` / AI host secrets.
- Model names are configuration — do not hardcode keys in source.
- Missing key in demo mode → health `openai_configured=false`; no fabricated scores.

---

## Automated validation

```bash
# From TRACEIQ root — never prints secret values
node scripts/validate-env.mjs

# Web unit tests for validators
cd apps/web && npm test -- src/lib/env

# AI import / settings load
cd apps/ai && python -c "from app.config import settings; print(settings.status_report())"
```

Expected status lines:

```
SUPABASE_URL: CONFIGURED / MISSING / INVALID
SUPABASE_PUBLISHABLE_KEY: CONFIGURED / MISSING / INVALID
OPENAI_API_KEY: CONFIGURED / MISSING
GOOGLE_MAPS_API_KEY: CONFIGURED / MISSING
RESEND_API_KEY: CONFIGURED / MISSING
REDIS_URL: CONFIGURED / MISSING
```

Web boot also runs `assertEnvironmentOnBoot()` via `src/instrumentation.ts`.

AI safe report: `GET /env/status` with header `x-api-key: <AI_SERVICE_API_KEY>`.

---

## Vercel (frontend)

1. Project → Settings → Environment Variables.
2. Add web variables separately for **Preview** and **Production**.
3. Set `NEXT_PUBLIC_APP_URL` to the deployment URL.
4. Set `DEMO_MODE=false` only when Supabase is ready.
5. Add `SUPABASE_SERVICE_ROLE_KEY` as a **server** secret (not `NEXT_PUBLIC_`).
6. Redeploy after changes — Next.js inlines `NEXT_PUBLIC_*` at build time.

Never put OpenAI or AI service-role-only secrets into the Vercel frontend project unless that same deployment also runs the AI process (it should not).

---

## Python AI hosting

- Configure secrets on the AI host / container only (`apps/ai/.env` or platform secret store).
- Docker Compose: `env_file: apps/ai/.env` (see `docker-compose.yml`).
- Do not bake secrets into images; inject at runtime.
- Ensure `AI_SERVICE_API_KEY` matches the web server env.

---

## GitHub / git hygiene

- Confirm `git status` never lists `.env.local` or `apps/ai/.env`.
- Use secret scanning / push protection if available.
- If a secret leaks: rotate in the provider dashboard, purge history if needed, update all environments.

---

## How to verify configuration

| Check | Command / action |
|-------|------------------|
| Templates exist | `ls apps/web/.env.example apps/ai/.env.example` |
| Secrets ignored | `git check-ignore -v apps/web/.env.local apps/ai/.env` |
| Safe status | `node scripts/validate-env.mjs` |
| Web demo | `cd apps/web && npm run dev` → `/demo` shows Demo banner |
| Web gates | `npm run typecheck && npm run lint && npm test && npm run build` |
| AI health | `curl -s http://127.0.0.1:8000/health` |
| No secrets in bundle | Search production `.next` for service-role substrings you pasted (should be absent from client chunks) |

---

## Required vs optional API keys

**Required for live product persistence**

- Supabase URL  
- Supabase anon/publishable → `NEXT_PUBLIC_SUPABASE_ANON_KEY`  
- Supabase service role (server)

**Required for live AI inference (when `DEMO_MODE=false` on AI)**

- OpenAI API key  

**Optional**

- Google Maps browser key  
- Resend  
- Redis  
- LangSmith  
- CLIP / embedding model overrides (Phase 3)
