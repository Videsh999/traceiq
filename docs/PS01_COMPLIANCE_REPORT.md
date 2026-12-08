# PS 01 compliance report

TRACEIQ — The Lost & Found Detective  
Repository: https://github.com/Videsh999/traceiq  
Checked: 8 December 2026  
No competition submission attempt was made. Nothing was auto-submitted.

## Mandatory checks

| Check | Result | Evidence |
| --- | --- | --- |
| At most two submission attempts, and none used here | Pass | This work only updated the public repository. No portal, form, or submission API was called. |
| GitHub repository under 10 MB | Pass | Fresh clone of `feaed1c`: `.git` is **616 KB**, packed objects **480.76 KiB** (`git count-objects -vH`). Local loose objects before gc were 1.7 MB. GitHub API `size` was still `0` at check time (that field lags). All figures are far under 10 MB. |
| Public | Pass | `GET https://api.github.com/repos/Videsh999/traceiq` returned `private: false`, `visibility: public`. `gh` is not logged in on this machine, so the public API was used. |
| Exactly one branch | Pass | Remote heads: `main` only (`git ls-remote --heads origin` and the branches API). No other remote branch existed, so none were deleted. |
| Complete project code | Pass | `apps/web` investigation desk, `baseline_v1`, ownership grader, recovery workflow, `apps/ai` service skeleton, and `supabase/migrations` are in the tree. |
| README explains vertical, approach, logic, operation, assumptions | Pass | Root `README.md` rewritten for PS 01. `apps/web/README.md` points at it. |

## Size

| Measurement | Value |
| --- | --- |
| Clone `.git` directory | 616 KB |
| Clone pack (`size-pack`) | 480.76 KiB |
| Objects in the pack | 240 |
| Local `.git` before garbage collection | 1.7 MB (loose objects; not the GitHub copy) |
| Limit | 10 MB |
| History rewrite | Not required. Secrets and `node_modules` were not in history. `.next` is gitignored. |

## Branches

```
main
```

Default branch: `main`. Count: **1**.

## Clone verification

Clean clone: `git clone --depth 1 https://github.com/Videsh999/traceiq.git` at commit `feaed1c` (`Prepare TRACEIQ for the PS 01 judge path.`).

Steps, matching the README:

```bash
cp apps/web/.env.example apps/web/.env.local   # DEMO_MODE=true, empty secrets
cd apps/web
npm install
npm test
npm run build
```

| Step | Result |
| --- | --- |
| `npm install` | Completed (493 packages). Existing eslint peer warnings from `eslint-config-next` only. |
| `npm test` | **30 tests, 7 files, all passed.** |
| `npm run build` | **Succeeded** with the example env (`DEMO_MODE=true`). Next.js 16 compiled and generated the app routes, including `/investigate`. |
| Credential scan of the clone | No `sk-proj-`, `sk-ant-`, or `eyJhbGci` blobs in tracked files. Only `*.env.example` templates are present. |
| Browser spot-check (local dev server, not the clone) | `/investigate` shows the case assistant. Empty reports ask what, when, where, looks, and distinctive once. The bottle case asks nothing further and recommends running the investigation. Running it ranked Candidate A at 88.3%, then Candidate C, then Candidate B, and left ownership closed until a person selects a candidate. |

This report file is a later commit on `main`. It does not change the tested application.

## What was cut

- Unused web dependencies: `@hookform/resolvers`, `@tanstack/react-query`, `date-fns`, `next-themes`, `react-hook-form`, `uuid`, `@types/uuid`, `@testing-library/jest-dom`, `@testing-library/react`, `@vitejs/plugin-react`, `jsdom`. None were imported.
- Unused AI requirements: `numpy`, `httpx`. Pillow remains because the vision route opens images.
- Gitignore now also covers virtualenvs, `.deps`, build output, caches, and large media archives.

## What was preserved

- The investigation desk, the Missing Blue Water Bottle case, baseline ranking, explainability, private ownership grading, human approval, and recovery transitions.
- `DEMO_MODE` and the labels that separate demonstration vision, deterministic lexical scoring, and future CLIP / LangGraph.
- Supabase schema, RLS notes, and the FastAPI skeleton.
- Illustrated SVG evidence. Audit screenshots under `docs/audit-screenshots/` stayed (about 390 KB combined) because the repository is already far under the limit.

## Security notes

- `apps/web/.env.local` and `apps/ai/.env` exist only on the developer machine and are gitignored. They were not part of the commit.
- Boot validation still rejects a public service-role variable.
- Ranking does not set approval or create a recovery task. Illegal recovery jumps and unreadable ownership payloads fail closed.

## How judges run it

See the root README. Short form: clone, copy `apps/web/.env.example` to `apps/web/.env.local`, keep `DEMO_MODE=true`, then `cd apps/web && npm install && npm test && npm run dev`, and open http://127.0.0.1:3000/investigate.
