# TRACEIQ final submission audit

Checked: 8 December 2026  
Repository: https://github.com/Videsh999/traceiq (public)  
Production checked: https://traceiq-xi.vercel.app  
Baseline commit reviewed: `cb7bfc4` (`main`, 3 commits). This document and the fixes in section 8 are the follow-up change.  
No new project, redesign, or competition submission was made.

## 1. Critical security findings

**Live Supabase membership insert can grant `super_admin`.**  
`20260308000004_storage_and_notifications.sql` allows any authenticated user to insert their own membership with only `user_id = auth.uid()`. The role is not constrained. `is_super_admin()` is global, so one self-assigned staff row bypasses institution checks. The sign-up action allow-lists `student` and `faculty`, but the public anon key can call PostgREST directly and skip that action.

The production app is in demonstration mode, so the Next.js pages do not use this path. The anon key is still in the client bundle (section 3), so the hosted database is reachable if these migrations have been applied.

**Fix in this change:** `supabase/migrations/20260308000006_security_hardening.sql` limits self-serve inserts to `student` or `faculty` and blocks end-user role escalation. It is **not applied** to the hosted database by this commit. Apply it in the Supabase SQL editor, then review `institution_memberships` for any self-assigned staff role.

**Verification answer column was readable.**  
`verification_questions.expected_signal` is documented as internal, but the select policy returns the whole row. Claimants who can read a question could read the stored answer. The bottle demo does not use this table. The new migration revokes table select from `anon` and `authenticated` and grants every column except `expected_signal`.

## 2. High, medium, and low findings

**High — baseline match RPC could write across institutions.**  
`upsert_baseline_match` is `security definer`. It checked membership in the supplied institution, then updated lost and found reports by id only. A member who knew another institution's report ids could change those statuses. The new function requires both reports to belong to that institution and rejects scores outside 0–1. Caller-supplied scores inside the caller's own institution are still trusted. That remaining issue is medium: a member can still record a forged in-institution score. The app computes `baseline_v1` and then calls the RPC; it does not recompute the score inside Postgres.

**Medium — sensitive images were visible to every member.**  
Report RLS hides `is_sensitive` rows from ordinary members. `item_images` and the private `item-images` bucket did not. The new policies follow the report rule: the reporter, staff, and (for storage) the uploading user can read sensitive files; other members only see non-sensitive objects on the `{institution}/{user}/{lost|found}/{reportId}/…` path.

**Medium — production `/app` and `/admin` need no login while `DEMO_MODE=true`.**  
`requireStaff()` pretends the visitor is a coordinator. Both URLs returned HTTP 200 with the seed banner and the line “Demo elevates to coordinator for UX review.” That is labelled demonstration data, not a live staff console. It becomes a real bypass only if `DEMO_MODE` is turned off without the session checks, which the live branch of `requireStaff()` does enforce.

**Medium — no application rate limit.**  
Auth, report actions, the match RPC, and `create_notification` have no app-level limit. A member can notify other members of the same institution repeatedly. Supabase Auth has its own platform limits when that path is used. The demo judge path does not depend on them.

**Low — dev-tool advisories.**  
`npm audit` on the committed lockfile: 2 critical (`vitest`, `tinypool`), 1 high (`vite`), 3 moderate (`esbuild`, `vite-node`, `@vitest/mocker`). All are the Vitest/Vite dev toolchain, not Next.js runtime dependencies. A fix requires Vitest 5. That upgrade was not made here.

**Low — upload content type is the browser's `file.type`.**  
The server action allows jpeg, png, webp, and heic up to 8 MB and five files. The storage bucket repeats that limit. A client can lie about the MIME type; the bucket policy is the second check once migrations are applied.

## 3. Secrets scan, including Git history

Scanned all three commits (`5743669`, `feaed1c`, `cb7bfc4`) for OpenAI-style keys, JWTs, AWS access keys, GitHub tokens, and private-key blocks. **No matches in tracked blobs.** Tracked env files are only `*.env.example` placeholders. `.env`, `.env.local`, and `apps/ai/.env` are gitignored.

Local gitignored files on this machine do contain live credentials: an OpenAI API key, a Supabase **service-role** key (web and AI env files), and a Vercel OIDC token. They are not in Git. Do not commit them. Rotate the OpenAI key and the service-role key if those files have been copied off this machine.

Production JavaScript chunks were scanned. The Supabase **anon** JWT is present (role claim `anon`). No service-role JWT, no `service_role` string, and no OpenAI key. A `sk-` match was Tailwind `mask-*` classes, not a key. `getAiServiceConfig()` used to sit in `config.ts`, which client components import. It was unused and has been removed so a future client import cannot inline `AI_SERVICE_API_KEY`. The server copy remains in `lib/env/server.ts` behind `server-only`.

The Vercel project env list could not be read (project lookup returned not found for the authenticated team). Production behavior is still clear: the banner says Supabase public config is present and live persistence stays off until `DEMO_MODE=false`.

Bottle ownership answers are not in the client page. They are in public server source (`secrets.ts`, `server-only`). Anyone who can read the repository can read that grader. The page does not print them. This audit does not repeat them.

## 4. Features that actually work

- **Browser investigation desk** at `/investigate/inv_bottle_blue`. Reset, then Run investigation. Ranking is `baseline_v1`: Candidate A 88.3%, Candidate C 55.0%, Candidate B 43.9%, with supporting and contradictory evidence. The UI says the score is not AI and does not release the item.
- **Vision step is an honest skip.** Copy states that no CLIP embedding is computed.
- **Semantic step is token overlap**, labelled as not an embedding.
- **Ownership challenge** opens only after a candidate is selected. Wrong answers returned “Neither private answer matched the withheld evidence. The item stays held.” Recovery stayed queued. A pass still requires a person; that pass path is covered by unit tests, not by a successful browser submission in this audit.
- **Case assistant** is deterministic and says it is not a language model.
- **Report actions** validate with Zod and, in demonstration mode, refuse to insert. Idempotency keys exist for the live path.
- **FastAPI** `/health` reports `clip_ready: false` and refuses to invent visual scores. CLIP, OpenAI, and LangGraph packages are commented out in `requirements.txt`.

## 5. Features that are simulated or incomplete

- Investigations persist in **this browser's `localStorage`**, not Supabase. Reset demo clears them.
- `/app` dashboards, matches, verification, recovery tracker, fraud, and the campus map are **labelled seed screens** while `DEMO_MODE=true`. The recovery tracker is a static checklist (“This demo shows the path only”).
- Agent panels are workflow steps. They are not live agent runs.
- CLIP, embeddings, LangGraph, and OpenAI inference are not connected.
- Live report insert, storage upload, baseline RPC, and institution auth run only when `DEMO_MODE=false` and Supabase is configured. That path was not executed against the hosted database.
- Google Maps is an adapter. The key is optional and unused for a live map.
- Email (Resend) is unwired.

## 6. Tests executed and results

| Check | Result |
| --- | --- |
| `cd apps/web && npm test` | **30 passed, 7 files** (baseline, rank, assistant, workflow, ownership grader, report validators, env validation). |
| `npm audit` on the committed lockfile | 2 critical, 1 high, 3 moderate, all in the Vitest/Vite dev tree. No production dependency advisory in that set. |
| Production HTTP | `/`, `/demo`, `/investigate`, `/architecture`, `/app`, `/admin`, `/auth/sign-in`, `/setup`, `/app/report-lost`, `/app/recovery`, `/app/matches`, `/app/verification`, `/intel/agents`, `/intel/visual-search` all **HTTP 200**. No service-role marker in the HTML. |
| Browser, production bottle case | Reset demo cleared ranks. Run investigation produced 88.3% / 55.0% / 43.9%. Opening the challenge and submitting wrong answers failed closed and left recovery queued. |
| `npm run build` | Not re-run in this audit. |
| Hosted database exploit attempt | Not performed. |

## 7. Repository size and branches

| Measurement | Value |
| --- | --- |
| Remote branches | **1** (`main` only) |
| Visibility | **Public** (`private: false`) |
| Commits on `main` before this audit change | 3 (`5743669`, `feaed1c`, `cb7bfc4`) |
| Tracked files at `cb7bfc4` | 164 files, **1,215,897 bytes (1.16 MB)** |
| GitHub API `size` | `0` (this field lags; the tree is not empty) |
| Limit | 10 MB. The tree is under it. No history rewrite. |

## 8. Files changed by this audit

- `docs/FINAL_SUBMISSION_AUDIT.md` — this report
- `supabase/migrations/20260308000006_security_hardening.sql` — membership role floor, hidden `expected_signal`, institution-bound baseline RPC, sensitive image read/insert rules. **Apply on the hosted project; this commit does not run it.**
- `apps/web/src/lib/config.ts` — removed the unused server-key reader from a module imported by client components
- `apps/web/src/app/page.tsx` — homepage button “EXPLORE LIVE DEMO” changed to “OPEN THE DEMO CASE” (production still showed the old label at check time)
- `README.md` — `/app` is described as the labelled seed workspace while `DEMO_MODE=true`, not as a credential-gated live console

No features were removed. Parallel PS 01 README and dependency edits already on `main` were left in place.

## 9. Safe and accurate to leave under evaluation?

**Yes, for the labelled demonstration judge path.** Ranking, the failed ownership check, human-approval copy, and the CLIP/LangGraph disclaimers match the code and the production UI. The README no longer calls the product an autonomous live agent platform.

**Do not treat the connected Supabase project as a finished multi-tenant deployment** until migration `20260308000006` is applied and memberships are reviewed. Until then, a signed-in user with the public anon key can still attempt the role and cross-institution issues in section 1 and 2. The production site itself stays in demonstration mode and says so.
