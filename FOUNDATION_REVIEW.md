# Full-stack Foundation Review & Delivery Record

**Implemented:** 2026-08-04 | **Scope:** passwordless private-beta foundation; sensitive wellness content remains local-only.

## Architecture review

| Area | Risk / gap identified | Delivered now | Required before production expansion |
|---|---|---|---|
| Identity | Static MVP had no identity boundary. | Magic-link auth routes and Supabase SSR client boundary; self-service account creation is disabled for closed beta. Login is disabled without valid environment configuration. | SMTP, rate limits, redirect allow-list review, abuse controls, account recovery/support policy. |
| Database | No persistent ownership or consent model. | PostgreSQL migration for profiles and immutable-style consent receipts; RLS is enabled and restrictive. | Backup/restore, migration CI, retention schedule, audited deletion workflow, database access review. |
| Sensitive content | Browser local storage is not appropriate for cross-device protected health data. | Explicitly excluded from server schema and APIs. | Approved data classification, threat model, encryption/key management, user consent, clinical/legal review, pen test. |
| API | No operational health contract. | `/api/health` with no-store response and no sensitive output. | Structured logging/redaction, metrics, rate limiting, alerting, authenticated API contracts. |
| Session | Need server-safe cookie handling. | Supabase SSR server/client split and callback exchange route. | Middleware-based session refresh and integration tests against a real project. |
| Deployment | No deploy process. | Vercel-ready Next app, env example, CI build/typecheck. | Separate preview/prod projects, secret manager, custom domain, CSP tuned after asset inventory. |
| UX & safety | Identity UI could overpromise data protection. | Clear setup state, local-only data notice, wellness-only/care boundaries, 988 escalation copy. | Clinical content governance, localization, resource verification, accessibility audit. |

## API/data contract

### Active

- `GET /api/health` → `{ status, service, authConfigured, wellnessDataSync }` with `Cache-Control: no-store`.
- Supabase Auth magic link → `/auth/callback?next=/dashboard`.

### Database

- `profiles`: user-owned display metadata only.
- `consent_receipts`: user-owned record of a boolean consent decision and policy version.

### Explicitly absent

No endpoint or table exists for journal text, mood/check-in data, support contacts, companion chats, wearable signals, calendars, clinicians, employers, or risk scores.

## Verification completed

- TypeScript typecheck
- Production build
- Static source review for server/client secret boundaries
- Migration review for primary keys, foreign keys, RLS, ownership policies, and auth-user creation trigger

## Launch gate

Do not invite users to store sensitive wellness information remotely until the “Required before production expansion” controls are designed, reviewed, tested, and operationally owned.
