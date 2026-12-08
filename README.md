# TRACEIQ

**PS 01 — The Lost & Found Detective**

TRACEIQ is a lost-and-found investigation desk. A person reports an item, the system ranks found candidates with an explainable baseline, a private ownership check blocks guesswork, and a human still has to approve handover before anything is released.

Similarity is evidence. It is not ownership.

## Problem

Campus lost-and-found fails when a photo “looks similar” is treated as proof, when private marks are shown to everyone, or when a match score quietly releases an item. PS 01 needs a detective workflow: what was lost, when and where, what it looks like, what is distinctive, which found items are plausible, and who may collect it.

## Solution

TRACEIQ keeps that workflow in one investigation:

1. Capture a lost report (what, when, where, looks, distinctive marks).
2. Compare it with found candidates.
3. Rank those candidates and show why.
4. Ask private ownership questions the page does not reveal.
5. Require a person to approve or deny handover.
6. Schedule recovery, confirm collection, and close the case.
7. Keep the timeline as the history of what actually ran.

The seeded case is **The Missing Blue Water Bottle** (`/investigate/inv_bottle_blue`). Three found items are waiting. Ranking runs only when you start the investigation. The leading candidate is computed, not hardcoded.

## What is real in this build

| Layer | Status |
| --- | --- |
| Demonstration workspace | Labelled. Cases live in this browser (`localStorage`). `DEMO_MODE=true` is the default. |
| `baseline_v1` matching | Deterministic. Category, colour, brand, description tokens, place, and time. Same inputs, same score. |
| Case assistant | Deterministic prompts. Asks only for missing what / when / where / looks / distinctive facts, then recommends the next human step. Not a language model. |
| Ownership grader | Server-side for the bottle case. The answer key is not sent to the browser. A pass does not release the item. |
| Vision Detective | Honest demonstration. It records the supplied photo, colour, and category. **No CLIP embedding is computed.** |
| Semantic Detective | Lexical token overlap only. **Not an embedding model.** |
| LangGraph / live agent runtime | **Not in this build.** Agent panels are explicit workflow steps with inputs and outputs. |
| Supabase | Schema, RLS, and report actions exist for a later live institution deployment. The judge path does not need a database. |

## Architecture

```
apps/web          Next.js App Router — investigation desk, matching, verification, recovery
apps/ai           FastAPI skeleton — image quality check; refuses to invent visual scores
supabase/         Postgres schema, RLS, baseline match RPC
docs/             Setup notes and the PS 01 compliance report
```

Primary judge path:

- `/` — product introduction
- `/investigate` — case list, new lost report, case assistant
- `/investigate/inv_bottle_blue` — bottle case: rank, explain, verify, recover
- `/demo` — labelled demonstration entry

Institution pages under `/app` use the labelled seed workspace while `DEMO_MODE=true` (the production default), including a demonstration staff view. They require a real session only when `DEMO_MODE=false` and Supabase is configured.

## Tech

- Next.js 16, React 19, TypeScript, Tailwind CSS
- Zod validation on reports and the ownership challenge
- Vitest for matching, assistant, verification, and recovery
- Supabase (`@supabase/ssr`) for the optional live path
- FastAPI, Pydantic, Pillow for the optional AI service

## Matching logic

`apps/web/src/lib/matching/baseline.ts` (`baseline_v1`) scores each found item:

| Component | Weight | Rule |
| --- | --- | --- |
| Category | 0.25 | Match, contradiction, or missing (0.5, not a fake match) |
| Description | 0.25 | Token Jaccard overlap. Not an embedding. |
| Colour | 0.20 | Normalised aliases (`navy` / `dark blue`). Contradiction is a low score, not zero evidence. |
| Brand | 0.10 | Exact normalised match, else contradiction or missing |
| Location | 0.10 | Token overlap of place text |
| Time | 0.10 | Hours between lost and found |

Overall order follows that weighted score only. An attribute blend is shown beside it and does not choose the winner. Duplicate candidate ids are kept once. Tied scores break by id.

Ranking never sets `humanApproval` and never creates a recovery task.

## Agent responsibilities

| Agent | Responsibility |
| --- | --- |
| Case assistant | Follow-ups for missing facts only. Recommends the next action. Does not release anything. |
| Vision Detective | Records the photograph reference. Skips embeddings and says so. |
| Semantic Detective | Tokenises the description for the ranker. |
| Location Intelligence | Compares place text and the time gap. |
| Matchmaking | Publishes the `baseline_v1` ranking and the explanation. |
| Ownership Verification | Private questions. Server grades the bottle case. Partial or mismatched claims go to a person. |
| Recovery Coordinator | Runs only after a human approval: schedule → ready → handed over → recovered. Skipped states are rejected. |

## Security and privacy

- `.env`, `.env.local`, service-role keys, OpenAI keys, and `VERCEL_OIDC_TOKEN` are gitignored. Templates in `*.env.example` are empty.
- Service role is server-only. Boot validation rejects `NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY`.
- Bottle ownership answers stay in `apps/web/src/lib/investigation/secrets.ts` (`server-only`). The client receives a grade and a message, not the key.
- Public distinctive features are separate from private challenge questions.
- Report payloads are Zod-validated. Oversized or unreadable ownership submissions fail closed and release nothing.
- Recovery cannot be scheduled before approval, and handover cannot skip a step.
- Live reports are scoped by institution membership and Supabase RLS when that path is configured.

## Install and run (judges)

No API keys are required for the demonstration.

```bash
git clone https://github.com/Videsh999/traceiq.git
cd traceiq
cp apps/web/.env.example apps/web/.env.local
# Leave DEMO_MODE=true
cd apps/web
npm install
npm test
npm run dev
```

Open [http://127.0.0.1:3000/investigate](http://127.0.0.1:3000/investigate), then **Missing Blue Water Bottle**.

1. Run investigation. Wait until three candidates show percentages and supporting / contradictory evidence.
2. Select Candidate A and open the ownership challenge.
3. Answer from memory. The expected text is not on the page. A pass still asks for human approval.
4. Approve handover, create the recovery task, then mark ready → handover → recovered.
5. Use **Reset demo** to restore the seed.

New report: **New report** on the investigation desk. The assistant asks only for fields you have not filled.

Optional AI service (not required to judge matching):

```bash
cd apps/ai
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

`GET /health` reports `clip_ready: false`.

## Environment

Copy templates only. Do not commit the copies.

| File | Purpose |
| --- | --- |
| `apps/web/.env.example` | Web template. `DEMO_MODE=true` runs the labelled desk. |
| `apps/ai/.env.example` | AI service template. Leave `OPENAI_API_KEY` empty. |
| `.env.example` | Root overview for optional Docker Compose. |

Live institution mode (`DEMO_MODE=false`) needs `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and a server-only `SUPABASE_SERVICE_ROLE_KEY`. See [docs/ENVIRONMENT_SETUP.md](docs/ENVIRONMENT_SETUP.md) and [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md).

Check without printing secrets:

```bash
node scripts/validate-env.mjs
```

## Test

```bash
cd apps/web
npm test
```

Covers baseline scoring, contradictions, missing attributes, duplicate candidates, the assistant, ownership grading, unauthorized challenge payloads, and recovery transitions.

## Assumptions

- Judges can run Node.js 20+ and npm. Python is only for the optional AI service.
- The bottle case and catalogue are fictional demonstration records.
- “Looks” is satisfied by a real colour or a brand. “Unknown” does not count.
- Private bottle answers are a fixed withheld key for the demo grader, not a general vision model.
- One browser profile is the demo database. Reset demo clears it.

## Limitations

- No CLIP, no embeddings, no LangGraph runtime.
- Demo investigations do not sync to Supabase.
- The ownership key exists only for the bottle demonstration case. Other cases go to human review.
- Campus map, fraud automation, and multilingual production flows are not the judge path.
- Visual search states that live similarity is unavailable.

## Future

- Phase 3: real CLIP / multimodal attributes, still explained, still not ownership.
- Phase 4: a live agent runtime (LangGraph or equivalent) streaming the same steps.
- Live Supabase persistence with institution RLS once `DEMO_MODE=false` and keys are configured outside the repo.

## Compliance

See [docs/PS01_COMPLIANCE_REPORT.md](docs/PS01_COMPLIANCE_REPORT.md).
