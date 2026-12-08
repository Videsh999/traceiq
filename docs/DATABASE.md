# TRACEIQ — Database Schema

Production-minded relational design for multi-institution lost & found intelligence.

## Entity map

```
institutions ─┬─ campuses ── campus_locations
              ├─ institution_memberships ── user_profiles
              ├─ lost_reports / found_reports
              │     ├─ item_images
              │     ├─ item_attributes
              │     └─ item_embeddings (vector)
              ├─ candidate_matches ── match_evidence
              ├─ verification_sessions ── questions / answers
              ├─ recovery_tasks
              ├─ agent_runs ── agent_events
              ├─ fraud_indicators
              ├─ digital_item_profiles (private)
              ├─ notifications
              └─ audit_logs
```

## Status transitions (backend-enforced)

```
REPORTED_LOST / REPORTED_FOUND
        → INVESTIGATING
        → POTENTIAL_MATCH
        → VERIFICATION_PENDING | VERIFICATION_REQUIRED
        → HUMAN_REVIEW (optional)
        → APPROVED_FOR_HANDOVER
        → READY_FOR_COLLECTION
        → RECOVERED | CLOSED | REJECTED
```

## Security

- UUID primary keys everywhere
- Institution-level RLS on all tenant data
- Private storage buckets + signed URLs for images
- Verification answers never readable by claimants
- Digital item profiles: owner-only + verification agent (server role)

## Migrations

See `supabase/migrations/` — applied in order.
