# TRACEIQ — Phase 2.5 Product Quality & Functionality Audit

**Auditor role:** Independent senior engineering review  
**Environment:** Local demonstration workspace (`getDataMode() === "demonstration"`)  
**Date:** 2026-03-08  
**Scope:** Phase 2 + Phase 2 Extended surfaces only — **Phase 3 not started**  
**Supabase:** Not configured — live auth/persistence/RLS **not** claimed as passed

---

## Executive verdict

TRACEIQ is a **coherent, labelled demonstration product** with working navigation, honest baseline matching, clear Phase 3/4 placeholders, and no fabricated live AI execution. It is **ready for live Supabase wiring as the next integration step**, not yet ready to claim production backend behaviour.

| Gate | Result |
|------|--------|
| Route render (demo) | **Pass** — 32 app routes + expected 404s |
| Interactive controls (demo honesty) | **Mostly pass** after audit fixes |
| User journeys A–K (demo) | **Pass with documented Supabase blockers** |
| Design consistency | **Pass** with minor residual notes |
| Data integrity / demo labelling | **Pass** |
| Security (live) | **Blocked** — requires Supabase + RLS verification |
| Phase 3 readiness | **Conditional go** — UX foundation solid; backend + vision pending |

---

## 1. Route audit

### Totals

| Metric | Count |
|--------|------:|
| **Routes inspected** | **32** |
| HTTP 200 (content) | 29 |
| HTTP 307 (demo onboarding → `/app`) | 1 |
| HTTP 404 (unknown agent id) | 1 |
| Soft not-found UI (`/app/lost/nope`) | 1 (body renders 404; Cache Components often keep shell HTTP 200) |

### Route matrix

| Route | HTTP | Render | Notes |
|-------|-----:|--------|-------|
| `/` | 200 | Pass | Marketing; agent-orbit decorative |
| `/demo` | 200 | Pass | Demo hub |
| `/setup` | 200 | Pass | Env guidance |
| `/architecture` | 200 | Pass | |
| `/auth/sign-in` | 200 | Pass | Submit blocked without Supabase |
| `/auth/sign-up` | 200 | Pass | Same |
| `/auth/forgot-password` | 200 | Pass | Same |
| `/onboarding` | 307 | Pass | Demo redirects to `/app` |
| `/app` | 200 | Pass | Demo seed dashboard |
| `/app/report-lost` | 200 | Pass | |
| `/app/report-found` | 200 | Pass | |
| `/app/lost` | 200 | Pass | Filters + empty state |
| `/app/lost/l1` | 200 | Pass | |
| `/app/lost/nope` | 200* | Pass UI | Shows not-found content (`*` shell status) |
| `/app/found` | 200 | Pass | |
| `/app/found/f1` | 200 | Pass | |
| `/app/found/f2` | 200 | Pass | Sensitive withhold banner |
| `/app/matches` | 200 | Pass | |
| `/app/matches/m1` | 200 | Pass | baseline_v1 evidence |
| `/app/notifications` | 200 | Pass | |
| `/app/verification` | 200 | Pass | |
| `/app/recovery` | 200 | Pass | Display-only path |
| `/app/activity` | 200 | Pass | |
| `/app/map` | 200 | Pass | SVG map + filters |
| `/app/settings` | 200 | Pass | Prefs labelled preview |
| `/intel/visual-search` | 200 | Pass | Phase 3 pending |
| `/intel/agents` | 200 | Pass | DEMO timelines |
| `/intel/agents/vision_detective` | 200 | Pass | Retry disabled |
| `/intel/agents/bogus` | 404 | Pass | |
| `/admin` | 200 | Pass | Demo coordinator elevation labelled |
| `/admin/fraud` | 200 | Pass | Static queue |

### Console / hydration

| Check | Result |
|-------|--------|
| Nested `<a><button>` hydration | **Fixed earlier** — styled `Link`s |
| Locale date hydration | **Fixed** — `formatDateTime` UTC |
| DevTools “Insight” on `connection()` | **Expected** Cache Components note — not a hydration failure |
| CSS load | **Pass** — `layout.css` 200; computed `--primary` / body background present |

### Responsive / loading / empty / error

| Concern | Result |
|---------|--------|
| Mobile nav | **Pass** (parity fix: added My activity) |
| Loading | App shell + route streaming; no blank crashes observed |
| Empty states | Report filters show `EmptyState` when no matches |
| Error handling | Report/auth actions return explicit errors; agent Retry disabled with title |

---

## 2. Functionality audit (controls)

**Controls inspected:** **147** (112 static + 35 seed-expanded instances in a full demo walkthrough)

### Summary

| Status | Approx. count | Meaning |
|--------|--------------:|---------|
| Working (demo) | ~95 | Behaves as labelled |
| Honestly blocked | ~25 | Auth/persist/Phase 3–4 — clear messaging |
| Fixed this audit | 8 | See § Fixed issues |
| Remaining gaps | ~10 | Live-only branches / polish |

### Representative control results

| Feature | Expected | Actual (demo) | Result | Correction |
|---------|----------|---------------|--------|------------|
| App sidebar (16) | Navigate | All routes open | **Pass** | — |
| Mobile menu | Same destinations | Was missing Activity | **Pass** after fix | Added link |
| Lost/found report submit | Persist | Explicit Supabase error | **Pass** | Pending text softened |
| Report filters | Search/filter | “Showing 1 of 3” for `navy` | **Pass** | — |
| Match evidence | Explainable scores | baseline_* + “not AI embeddings” | **Pass** | — |
| Verification submit | Evaluate | Demo message; no private answers leaked | **Pass** | — |
| Agent Retry | Disabled until Phase 4 | `disabled` + title | **Pass** | — |
| Visual search draft | Local only | “Save search draft”; date bound | **Pass** after fix | Renamed + bound date |
| Settings prefs | Persist or disclose | Disabled + “preview only” | **Pass** after fix | — |
| Campus map filters | Filter pins | Building select works | **Pass** | — |
| Auth forms | Sign in | Blocked without env | **Blocked** | Needs Supabase |
| Join institution roles | No self-serve admin | Student/faculty only | **Pass** after fix | Server + UI |
| Admin KPIs | Labelled seed | “Labelled demonstration analytics seed” | **Pass** | Not live metrics |
| Recovery steps | Path preview | Display-only (no fake complete) | **Pass** | Live workflow later |
| Fraud queue | Review actions | Display-only seed | **N/A** | Wire when live |

Full matrix methodology: code inspection of `src/components/**` + `src/app/**` plus browser interaction on primary controls.

---

## 3. User journey audit

| ID | Journey | Result | Notes |
|----|---------|--------|-------|
| **A** | Navigate application | **Pass** | Sidebar, demo hub, marketing ↔ app |
| **B** | Create lost-item report | **Pass (demo)** | Form validates; insert blocked with clear error — **Supabase required to persist** |
| **C** | Create found-item report | **Pass (demo)** | Same pattern; sensitive redaction ready in live action |
| **D** | Search / filter reports | **Pass** | Client filters on `/app/lost` |
| **E** | Open potential match | **Pass** | `/app/matches` → `m1` |
| **F** | Inspect match evidence | **Pass** | Component scores + baseline evidence; visual pending |
| **G** | Verification workflow | **Pass (demo)** | Questions; submit demo-only; expected signals not rendered |
| **H** | Recovery tracking | **Pass (UX)** | Path labelled demo; **no live status transitions** |
| **I** | Agent activity | **Pass** | Command center + detail; DEMO timelines; Retry disabled |
| **J** | Campus map | **Pass** | SVG demo; filters; not live GPS |
| **K** | Institutional admin | **Pass (demo)** | Charts + seed KPIs; staff elevation **labelled** |

Anything requiring real Auth, Storage, Realtime, or RLS: **document as Blocked — live Supabase testing required**.

---

## 4. Design audit

| Area | Assessment |
|------|------------|
| Spacing / hierarchy | Consistent AppShell + Card/PageHeader patterns |
| Colour | Emerald/charcoal primary; demo/warning badges clear |
| Typography | Manrope marketing / Geist app shell — acceptable split |
| Component consistency | Mostly shared UI kit; residual mix of Link-as-button styles |
| Contrast | Primary text on light mesh background readable in computed styles |
| Mobile | Drawer nav present; map SVG usable |
| Professional dashboard | Admin + agents read as product, not CRUD toy |

**Fixed:** settings preview labelling, visual search control naming, marketing “live agent stream” overclaim, mobile nav parity.

**Residual:** map markers are clickable SVG groups without keyboard peers (a11y follow-up); admin recent lists are not deep-linked.

---

## 5. Data integrity

| Check | Result |
|-------|--------|
| Demo vs production mixing | **Pass** — `mode.ts` / repository gate |
| Fabricated AI scores | **Pass** — match scores are `baseline_v1`; visual marked Pending |
| False live agent execution | **Pass** — DEMO prefixes; “Not a live LangGraph execution” |
| Misleading recovery success | **Pass** — recovery shows path, not completed fake recovery |
| Private evidence exposure | **Pass** — found `f2` withholds distinctive; verification UI states answers never shown; seed `expected_signal` not rendered |
| Clear demo labels | **Pass** — DemoBanner, Demo workspace badge, analytics seed labels |

Admin totals (48/41/…) are **explicit demonstration analytics seed**, not asserted as live campus telemetry.

---

## 6. Security audit

### Verified in code / demo

| Topic | Finding |
|-------|---------|
| Service role | Server-only `SUPABASE_SERVICE_ROLE_KEY`; never `NEXT_PUBLIC_` |
| Client env | Only `NEXT_PUBLIC_*` in browser clients |
| Demo auth | Auto demo user; no password bypass of live Auth |
| Staff gate | `requireStaff()`; demo elevates to coordinator **with UI badge** |
| Self-serve roles | **Fixed** — student/faculty only on join |
| Middleware | Session refresh when configured; page-level `require*` |

### Requires live Supabase testing (blockers)

1. Auth session cookies + redirect boundaries  
2. RLS on lost/found/matches/notifications/storage  
3. Private storage object access  
4. Real staff role enforcement (no demo elevation)  
5. Live detail pages for lost/found (today demo-catalog only)  
6. Live activity / map / verification / agent-run branches  
7. API/action validation under authenticated users  
8. Unauthorized cross-institution access attempts  

---

## 7. Fixed issues (this audit)

1. Mobile nav missing **My activity**  
2. Settings notification checkboxes looked functional → **disabled + preview copy**  
3. Visual search date unbound → **controlled state**  
4. “Run search configuration” implied live search → **Save search draft**  
5. Found list in demo ignored `reporter_id` → **filter by user**; seed found rows owned by demo user  
6. Marketing pillar claimed “real agent events stream” → **Phase 4 wording**  
7. Report submit pending “Saving to database…” → **Submitting…**  
8. Join institution allowed self-serve admin/coordinator/security → **student/faculty only** (UI + server)  
9. Added branded `not-found.tsx`

---

## 8. Remaining blockers

| Blocker | Impact |
|---------|--------|
| No Supabase project env | No live auth, inserts, storage, realtime |
| Detail/activity/map/intel pages demo-catalog heavy | Live mode must query Postgres before claiming production |
| Phase 3 vision | No CLIP embeddings / visual scores |
| Phase 4 orchestrator | Agent Retry stays disabled |
| Recovery / fraud actions | Display-only until workflow APIs |
| Cache Components HTTP status on `notFound()` | Soft 404 may report 200 on shell — document for monitors |

---

## 9. Screenshots

Captured during audit (automation viewport may stack sidebar; CSS verified via computed styles):

- [`docs/audit-screenshots/01-lost-reports.png`](./audit-screenshots/01-lost-reports.png) — lost list + demo banner  
- [`docs/audit-screenshots/02-visual-search.png`](./audit-screenshots/02-visual-search.png) — vision workspace / agent detail path  

CSS confirmation (runtime): stylesheet link present; `body` background `rgb(247, 248, 245)`; primary `#063b2d`.

---

## 10. Quality gates (re-run)

Commands executed from `apps/web` after audit fixes:

| Command | Result |
|---------|--------|
| `npm run typecheck` | **Pass** (`tsc --noEmit`) |
| `npm run lint` | **Pass** (`eslint .`) |
| `npm test` | **Pass** — 5/5 tests (baseline + validators) |
| `npm run build` | **Pass** — Next.js 16.5.1, **32** routes generated |

Build note: middleware → proxy deprecation warning only; not a failure.

---

## 11. Phase 3 readiness assessment

**Conditional GO for Phase 3 (vision) — do not confuse with production readiness.**

| Prerequisite | Status |
|--------------|--------|
| Stable labelled UX for search/match/agents | Met |
| Typed vision contracts | Present (`lib/vision/types.ts`) |
| No fake visual scores in UI | Met |
| Live Supabase for report↔image pipeline | **Not met** — strongly recommended before claiming end-to-end vision |
| Competition-grade foundation | **Met for demo/review**; live trust depends on Supabase + RLS |

**Recommendation:** Connect Supabase (Phase 2 live) in parallel or immediately before Phase 3 embedding work so visual search has real objects to score. Do **not** begin Phase 3 until explicitly instructed (per product directive this audit obeyed).

---

## 12. Counts (deliverable summary)

| Item | Value |
|------|------:|
| Total routes inspected | **32** |
| Total controls inspected | **147** |
| Working features (demo) | Core nav, lists, filters, match evidence, verification demo, agents demo, map, admin seed, labelled analytics |
| Broken / non-functional without disclosure (pre-fix) | Settings toggles, unbound date, misleading search button, mobile nav gap, self-serve staff roles |
| Fixed issues | **9** |
| Remaining blockers | Supabase live stack + Phase 3/4 backends + live data branches |
