# Phase 1 — Foundation checklist

## Done

- [x] Monorepo layout (`apps/web`, `apps/ai`, `supabase`, `docs`)
- [x] Next.js App Router + TypeScript strict + Tailwind v4
- [x] TRACEIQ design tokens (emerald / charcoal / gold)
- [x] Marketing landing with Agent Orbit
- [x] Auth UI shells (sign-in / sign-up)
- [x] App shell + dashboard / report forms (UI ready; persistence = Phase 2)
- [x] Agent Activity Center shell (idle until real runs)
- [x] Demo Mode landing (labelled; runner = Phase 4/7)
- [x] Architecture page
- [x] Supabase schema migration (entities + status machine)
- [x] RLS policies + helper functions
- [x] Category seed migration
- [x] Supabase browser/server/middleware clients
- [x] FastAPI AI service skeleton + Vision Detective quality gate (no fake scores)
- [x] `.env.example`, README, docker-compose
- [x] `npm run build` passes

## Explicitly not claimed complete

- [ ] Live Supabase project linked
- [ ] Working email auth against real project
- [ ] Report persistence + Storage uploads
- [ ] CLIP / OpenAI embeddings
- [ ] LangGraph orchestration
- [ ] Live agent event streaming

## Exit gate

Phase 1 is complete for foundation scaffolding. Phase 2 begins when Supabase credentials are available (or local Supabase CLI is started).
