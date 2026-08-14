# Attune — Emotional Intelligence OS

A privacy-first emotional wellness product foundation. The current build is a **wellness-only private-beta foundation**, not a medical device, therapy service, diagnosis, treatment, or emergency service.

## Foundation architecture

- **Web:** Next.js 15, React 19, TypeScript, App Router
- **Identity:** Supabase Auth, passwordless email magic links
- **Database:** Supabase PostgreSQL with migrations, profile and consent-receipt tables, and Row Level Security
- **Data boundary:** account and consent infrastructure only. Journal, check-in, support-circle, wearable, calendar, employer, clinician, and conversation data are **not sent to or stored on the server**.
- **Deployment target:** Vercel + Supabase

## Local reflection prototype

The previous local-only reflection experience is preserved at `/legacy/index.html` (or `http://localhost:3000/legacy/index.html` in development). It has no backend connection and keeps its prototype data in browser local storage.

## Local development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. The site runs in a safe setup mode without Supabase variables; magic-link authentication activates only after valid environment values are set.

### Configure Supabase

1. Create a Supabase project and copy its Project URL and anon key into `.env.local`.
2. In Supabase Authentication settings, add `http://localhost:3000/auth/callback` and your production callback URL to redirect allow-lists.
3. Run both SQL files in `supabase/migrations/` in filename order through the Supabase SQL Editor (or Supabase CLI).
4. Configure a production SMTP provider before inviting beta users; default email delivery is rate-limited.
5. Set `NEXT_PUBLIC_APP_URL` to the canonical Vercel URL in production.
6. This is a **closed beta**: invite approved test users in Supabase Auth. The app uses `shouldCreateUser: false`, so self-service login does not create accounts.

Never expose a Supabase service-role key in `NEXT_PUBLIC_*` variables or client code.

## Tests and checks

```bash
npm run typecheck
npm run build
```

`GET /api/health` provides a no-store health response and reports whether auth is configured. It never reports secrets or user data.

## Vercel deployment

1. Import this repository into Vercel.
2. Add the three variables in `.env.example` to Preview and Production as appropriate.
3. Set the production redirect URL in Supabase Auth.
4. Deploy. Vercel will run `npm run build`.

## Security, privacy, and clinical boundaries

The included database schema uses RLS so users can access only their own profile and consent records. This alone is **not** sufficient for handling sensitive health data. Before cloud-syncing any journal, check-in, or other wellness content, complete threat modeling, encryption/key-management design, retention/deletion policies, vendor review, accessibility review, legal/privacy review, clinical safety governance, incident response, and independent security testing.

See [QA_AUDIT.md](QA_AUDIT.md) for the prior frontend audit. See [FOUNDATION_REVIEW.md](FOUNDATION_REVIEW.md) for full-stack architecture findings and implementation boundaries.
