# Attune closed-beta production setup

This runbook deliberately keeps wellness content local-only. It configures account identity and consent-ready infrastructure, not remote mental-health records.

## Status after repository setup

- App variables can be set locally in `.env.local` (not committed).
- The Supabase migration is included at `supabase/migrations/20260804_foundation.sql`.
- The application does **not** allow self-service account creation: approved users must be invited in Supabase Auth.
- A direct database connection from the build sandbox was not possible because its network has no route to the provider database endpoint. Apply the migration from Supabase SQL Editor or a network with database access.

## 1. Apply database migration

Preferred: Supabase Dashboard → **SQL Editor** → New query → run both migration files in `supabase/migrations/` in filename order.

Alternative from a trusted local machine:

```bash
SUPABASE_DB_URL='postgresql://…?sslmode=require' npm run db:migrate
```

Never put `SUPABASE_DB_URL` in a committed file, Vercel environment variable, browser code, or `NEXT_PUBLIC_*` variable.

Verify that `profiles` and `consent_receipts` have RLS enabled and seven policies exist (three profile, two consent policies; exact count may vary if policies are managed differently).

## 2. Configure Supabase Auth

Dashboard → Authentication:

1. Enable Email provider and disable public signups if the dashboard offers that setting.
2. Set Site URL to the eventual Vercel production URL.
3. Add these Redirect URLs:
   - `http://localhost:3000/auth/callback`
   - `https://YOUR-VERCEL-DOMAIN/auth/callback`
4. Invite only approved beta users from Authentication → Users. Do not enable public sign-up for this phase.
5. Configure custom SMTP before sending real beta invitations.

## 3. Configure Resend SMTP

1. Verify an owned sending domain in Resend and publish its DNS records.
2. Create an SMTP credential in Resend; use a dedicated production key and sender such as `Attune <hello@your-domain>`.
3. Supabase Dashboard → Authentication → SMTP: enable custom SMTP and enter the Resend host, port, username, password, sender email, and sender name.
4. Send a test invitation to an approved internal address. Confirm the link lands at `/auth/callback` and redirects to `/dashboard`.
5. Add sender-domain monitoring, a support inbox, bounce handling, and a documented process for account-access requests.

## 4. Create Vercel deployment

Connect `jstrick9/emotional_intelligence` in Vercel. Vercel should use `npm run build`.

Set these environment variables in Vercel—Preview and Production separately:

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase publishable/anon key |
| `NEXT_PUBLIC_APP_URL` | Exact Vercel production URL, including `https://` |

After the first production deploy, update `NEXT_PUBLIC_APP_URL` to that canonical URL and add it in Supabase Redirect URLs. If a custom domain is later attached, repeat this step and make it the Site URL.

## 5. Closed-beta launch gate

Before inviting anyone outside the internal team, assign owners and approve: privacy notice, terms, support process, safety/escalation policy, retention/deletion policy, accessibility audit, security review, incident response, and beta feedback process. Do not represent the product as therapy, diagnosis, crisis support, or clinically validated.

## Credential handling

Any database password or access token pasted into a chat should be rotated immediately in its provider dashboard. Keep production credentials only in the provider secret manager / Vercel encrypted environment settings.
