# LedgerBridge AI

Estimate the **dead capital** and **analyst hours** tied up in manual ledger reconciliation across your deal pipeline.

## What it does

Finance leaders enter basic pipeline parameters. LedgerBridge computes:

| Output | Formula |
|---|---|
| Analyst hours / deal | `avg_ledger_pages × complexity_multiplier` |
| Annual hours lost | `analyst_hours_per_deal × deals_per_year` |
| Annual dead capital | `capital_per_deal_usd × (weeks_of_delay / 52) × deals_per_year` |

**Complexity multipliers:** Low = 0.5 hrs/page · Medium = 1.0 · High = 1.75

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router, Server Actions) |
| Auth | Supabase Auth (email + password) |
| Database | Supabase Postgres + RLS |
| Styling | Tailwind CSS |
| Analytics | PostHog (page views + `estimate_created` event) |
| Deploy | Vercel |

## Local setup

### Prerequisites

- Node.js 20+
- A [Supabase](https://supabase.com) project with the migration applied (see below)
- A [PostHog](https://posthog.com) project (optional — app works without it)

### 1. Clone and install

```bash
git clone <repo-url>
cd ledgerbridge-mvp
npm install
```

### 2. Environment variables

Copy the example and fill in your values:

```bash
cp .env.example .env.local
```

| Variable | Where to find it |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase dashboard → Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase dashboard → Settings → API → anon / public key |
| `NEXT_PUBLIC_POSTHOG_KEY` | PostHog → Project Settings → API key (optional) |
| `NEXT_PUBLIC_POSTHOG_HOST` | Your PostHog ingestion host (default: `https://us.i.posthog.com`) |

### 3. Apply the database migration

In your Supabase project, open the **SQL Editor** and run the contents of:

```
supabase/migrations/001_create_reconciliation_estimates.sql
```

This creates the `reconciliation_estimates` table, RLS policies (users see only their own rows), an `updated_at` trigger, and a covering index.

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You'll be redirected to the sign-in page.

## Auth flow

- `/` → redirects to `/dashboard`
- Unauthenticated users → redirected to `/auth/login` by the proxy
- Authenticated users visiting `/auth/*` → redirected to `/dashboard`
- Sign out → returns to `/auth/login`

## Project structure

```
src/
  app/
    _components/PostHogProvider.tsx   # Client-side PostHog wrapper
    actions/
      auth.ts                         # signUp / signIn / signOut Server Actions
      estimates.ts                    # CRUD Server Actions (create/update/delete)
    auth/
      login/page.tsx                  # Login form
      signup/page.tsx                 # Sign-up form
    dashboard/
      _components/EstimateForm.tsx    # Shared create/edit form (Client Component)
      [id]/edit/page.tsx              # Edit estimate page
      layout.tsx                      # Dashboard shell (header + auth guard)
      new/page.tsx                    # New estimate page
      page.tsx                        # Estimate list
  lib/
    estimates.ts                      # Dead-capital + hours formula
    posthog.ts                        # Server-side PostHog capture helper
    supabase/
      client.ts                       # Browser Supabase client
      database.types.ts               # Hand-written DB types
      server.ts                       # Server Supabase client (SSR)
  proxy.ts                            # Session refresh + auth redirects
supabase/
  migrations/
    001_create_reconciliation_estimates.sql
```

## Deploying to Vercel

1. Push the repository to GitHub
2. Import the project in [Vercel](https://vercel.com/new)
3. Add the four environment variables from `.env.example` in Vercel's project settings
4. Deploy — Vercel auto-detects Next.js and sets the build command

> **Note:** `proxy.ts` is Next.js 16's replacement for `middleware.ts`. Vercel fully supports it.
