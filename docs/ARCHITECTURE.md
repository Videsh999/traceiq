# TRACEIQ — Architecture & Development Plan

**Tagline:** Every Clue. Every Match. Every Recovery.  
**Category:** Autonomous Multi-Agent Lost & Found Intelligence Platform  
**Status:** Phase 0 complete — greenfield foundation

---

## A. Current Project Assessment

| Item | Finding |
|------|---------|
| Repository state | **Empty** — `/Users/nareshbonam/Desktop/TRACEIQ` had zero source files |
| Existing code | None to preserve |
| Dependencies | None yet |
| Risk | Full greenfield; must resist “beautiful UI, hollow AI” |

**Verdict:** Start from a production-minded monorepo. No migration of legacy code required.

---

## B. Proposed Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     CLIENTS (Next.js 15)                         │
│  Public Site │ Auth │ Student App │ Intelligence │ Admin │ Demo │
└────────────────────────────┬────────────────────────────────────┘
                             │ HTTPS / Realtime
┌────────────────────────────▼────────────────────────────────────┐
│                    SUPABASE PLATFORM                             │
│  Auth │ PostgreSQL + pgvector │ Storage │ Realtime │ RLS         │
└──────────────┬─────────────────────────────┬────────────────────┘
               │                             │
┌──────────────▼──────────────┐ ┌────────────▼────────────────────┐
│   Next.js API / Server      │ │   FastAPI AI Service            │
│   Actions · RBAC · Jobs     │ │   Agents · CLIP · Embeddings    │
│   Validation · Notifications│ │   LangGraph Orchestrator        │
└─────────────────────────────┘ └─────────────────────────────────┘
```

### Design principles

1. **Real intelligence only** — no fabricated confidence scores or fake agent runs.
2. **Evidence over vibes** — every match exposes component scores + evidence.
3. **Separation of concerns** — Next.js owns product UX; FastAPI owns CV/agents.
4. **Institution isolation** — RLS on every tenant-scoped table.
5. **Graceful degradation** — if OpenAI/CLIP unavailable, show labelled Demo Mode / clear errors — never silent fake results.
6. **Similarity ≠ ownership** — candidate scores never auto-approve release.

---

## C. Folder Structure

```
TRACEIQ/
├── apps/
│   ├── web/                 # Next.js 15 App Router (TypeScript strict)
│   │   ├── app/             # routes: (marketing), (auth), (app), (admin), (intel)
│   │   ├── components/      # ui, layout, agents, maps, reports
│   │   ├── lib/             # supabase, auth, validators, api clients
│   │   └── styles/
│   └── ai/                  # FastAPI + LangGraph
│       ├── agents/          # vision, semantic, location, match, verify, recovery
│       ├── orchestrator/    # LangGraph graphs
│       ├── embeddings/      # CLIP + sentence-transformers
│       ├── evaluation/      # Precision@K harness
│       └── main.py
├── supabase/
│   ├── migrations/          # SQL schema + RLS + pgvector
│   └── seed/                # labelled Demo Mode data only
├── docs/                    # architecture, API, demo script, evaluation
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## D. Database Schema (summary)

**Core identity:** `institutions`, `campuses`, `campus_locations`, `user_profiles`, `institution_memberships`

**Reports:** `lost_reports`, `found_reports`, `item_categories`, `item_images`, `item_attributes`, `item_embeddings` (pgvector)

**Matching:** `candidate_matches`, `match_evidence`

**Verification & recovery:** `verification_sessions`, `verification_questions`, `verification_answers`, `recovery_tasks`, `notifications`

**Agents & audit:** `agent_runs`, `agent_events`, `fraud_indicators`, `audit_logs`

**Innovation:** `digital_item_profiles` (private, never publicly searchable)

All tables: UUID PKs, `created_at`/`updated_at`, soft-delete where needed, institution FKs, RLS.

**Status machine (enforced server-side):**  
`REPORTED_LOST | REPORTED_FOUND | INVESTIGATING | POTENTIAL_MATCH | VERIFICATION_PENDING | VERIFICATION_REQUIRED | HUMAN_REVIEW | APPROVED_FOR_HANDOVER | READY_FOR_COLLECTION | RECOVERED | CLOSED | REJECTED`

---

## E. Agent Architecture

| Agent | Role | Real outputs |
|-------|------|--------------|
| **01 Vision Detective** | Object/attrs/quality + CLIP embeddings | Structured JSON + vector |
| **02 Semantic Detective** | NL → attributes; EN + Telugu | Structured attrs + text embedding |
| **03 Location Intelligence** | Time/place compatibility | Scores + rationale |
| **04 Matchmaking** | Weighted fusion of evidence | Ranked candidates + evidence |
| **05 Ownership Verification** | Private Q&A; never leak answers | Session status + risk flags |
| **06 Recovery Coordinator** | Tasks, notifications, handover | Recovery task + timeline |

**Orchestrator (LangGraph):** validate report → fan-out agents → fuse evidence → rank → verify (if needed) → human gate → recover → audit trail.

**Agent Activity Center:** streams `agent_events` from DB/Realtime — actual runs only.

**Default weights (configurable):** Visual 30% · Semantic 25% · Attributes 20% · Location 15% · Time 10%

---

## F. Development Roadmap

| Phase | Focus | Exit criteria |
|-------|--------|----------------|
| **0** | Audit + architecture | This document |
| **1** | Foundation | Next.js, design system, Auth, migrations, RLS, shell |
| **2** | Core product | Lost/found reports, uploads, dashboards, search, notifications |
| **3** | AI intelligence | Vision, embeddings, semantic match, explainable scores |
| **4** | Agentic system | LangGraph, all 6 agents, live activity center |
| **5** | Innovation | Campus Memory Map, Fraud Shield, multilingual, Digital Item ID |
| **6** | Quality | Tests, security, eval harness with real metrics |
| **7** | Competition | Demo Mode, pitch docs, repeatable judge scenario |

---

## G. Critical Dependencies

| Layer | Stack |
|-------|--------|
| Frontend | Next.js 15, TS strict, Tailwind, shadcn/ui, Motion, Recharts, RHF, Zod, TanStack Query |
| Data | Supabase (Postgres + pgvector + Auth + Storage + Realtime) |
| AI service | Python 3.12, FastAPI, Pydantic, LangGraph, OpenAI multimodal, OpenCLIP / CLIP, Sentence-Transformers |
| Infra | Docker, Redis (jobs/cache), Vercel (web), env-based config |

Optional services degrade gracefully with explicit UI states.

---

## H. Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| Fake-looking AI | Gate every score on real embeddings; Demo Mode clearly labelled |
| Missing API keys | `.env.example` + Demo Mode; never invent live responses |
| Scope explosion | Ship phases in order; core recovery loop before Feature A–G |
| RLS gaps | Migrations include policies; no client-only security |
| Fraud / privacy | Verification answers never public; sensitive IDs have safe report flow |
| Weak demo | Scripted end-to-end bottle scenario with real agent events |
| UI looks generic | Emerald/charcoal/gold system; Agent Activity Center as hero surface |

---

## Standout priorities (competition)

1. **Visual intelligence that works** — same object across angles/lighting via CLIP + evidence UI  
2. **Live multi-agent collaboration** — real `agent_events`, not decorative loaders  
3. **Campus-wide intelligence** — historical zone heat, recovery ops for institutions  

---

## Phase 2 extended surface (demo-capable)

| Module | Primary routes |
|--------|----------------|
| UX system | `/app`, `/app/lost`, `/app/found`, `/app/activity`, `/app/verification`, `/app/recovery` |
| Intelligence | `/intel/visual-search`, `/app/matches` |
| Agents | `/intel/agents`, `/intel/agents/[agentId]` |
| Campus | `/app/map` |
| Trust & safety | `/admin/fraud`, `/app/verification` |
| Admin | `/admin` |

Data mode: `lib/data/mode.ts` — `live` when Supabase configured, otherwise labelled `demonstration` via `lib/demo/seed.ts`.

*Next: connect Supabase for live Phase 2 verification. Do not start Phase 3 until instructed.*
