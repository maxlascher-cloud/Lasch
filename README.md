# Lasch Hospitality — Event Portal

Internal event management portal for Lasch Hospitality, operating in New York City, New Jersey, Miami, and The Hamptons.

**Stack:** Next.js 14 (App Router) · Supabase (Postgres + Auth) · Stripe · Tailwind CSS · Vercel

---

## Setup

### 1. Clone and install

```bash
git clone <repo-url>
cd Lasch
npm install
```

### 2. Configure environment variables

Copy the example file and fill in your values:

```bash
cp .env.local.example .env.local
```

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server-only, never exposed) |
| `STRIPE_SECRET_KEY` | Stripe secret key (`sk_live_...` or `sk_test_...`) |
| `NEXT_PUBLIC_BASE_URL` | Production URL, e.g. `https://portal.laschhospitality.com` |

### 3. Create your Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. In the SQL editor, run the migration:

```bash
# Using Supabase CLI (recommended)
npx supabase db push

# Or paste the contents of supabase/migrations/001_initial_schema.sql
# into the Supabase SQL editor and run it
```

3. In **Authentication → Settings**, configure email/password auth
4. Create your user: **Authentication → Users → Add user**

### 4. Run development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Sign in with the user you created in Supabase.

---

## Deploy to Vercel

1. Push to GitHub
2. Import the repo at [vercel.com/new](https://vercel.com/new)
3. Add all environment variables in the Vercel project settings
4. Deploy — `vercel.json` is already configured

**Important:** Set `NEXT_PUBLIC_BASE_URL` to your production domain so proposal links generate correctly.

---

## Architecture

```
app/
├── page.tsx                    # Dashboard (protected)
├── login/page.tsx              # Login page (public)
├── events/
│   ├── page.tsx                # Events list
│   ├── EventsListClient.tsx    # Client: search + filter
│   ├── new/page.tsx            # Create event form
│   └── [id]/
│       ├── page.tsx            # Event detail
│       ├── EventDetailClient.tsx  # Client: inline actions
│       └── edit/
│           ├── page.tsx        # Edit event
│           └── EditEventForm.tsx
├── proposal/[proposalId]/
│   └── page.tsx                # Public client-facing proposal
└── api/stripe/create-payment-link/
    └── route.ts                # POST: create Stripe Payment Link

components/
├── AppShell.tsx                # Layout wrapper with sidebar
├── Sidebar.tsx                 # Nav + sign out
├── EventForm.tsx               # Shared create/edit form
└── StatusBadge.tsx             # Status pill

lib/
├── actions.ts                  # Server actions (CRUD)
└── supabase/
    ├── server.ts               # Server-side Supabase client
    └── client.ts               # Browser-side Supabase client

types/index.ts                  # All TypeScript types + constants
middleware.ts                   # Auth guard (redirects to /login)
supabase/migrations/
└── 001_initial_schema.sql      # Full database schema + RLS policies
```

## Features

- **Dashboard** — stat cards, upcoming events, needs-attention feed
- **Events list** — filterable by status, searchable by title/client/venue
- **Event detail** — inline status change, task/equipment checklists, generate proposal
- **Proposal page** — public branded page with deposit CTA, auto-marks viewed
- **Stripe integration** — auto-generates payment links when deposit amount is set
- **Auth** — Supabase email/password, middleware protects all internal routes

## Notes

- The `/proposal/[id]` route is always public (no auth required)
- Stripe payment links are auto-created when an event has a `deposit_amount` and no existing link
- Use `sk_test_...` key during development; switch to live key for production
- Equipment and tasks are fully replaced on edit (delete + re-insert for simplicity)
