# Suplymate — AI Procurement Platform

Next.js app with **auth**, a **Postgres backend** (Prisma), and an **AI assistant** (OpenAI optional).

## Quick start

You need Node.js 20+ and a Postgres database. SQLite is no longer supported:
`prisma/schema.prisma` uses the `postgresql` provider.

1. **Get a Postgres database.** Either:
   - **Neon (hosted, free):** create a project at https://neon.tech and copy the
     **pooled** connection string (host contains `-pooler`) and the **direct**
     one (same URL without `-pooler`).
   - **Local Postgres with Docker:**

     ```bash
     docker run -d --name suplymate-db -p 5432:5432 \
       -e POSTGRES_USER=suplymate -e POSTGRES_PASSWORD=suplymate -e POSTGRES_DB=suplymate \
       postgres:16
     ```

     Then use `postgresql://suplymate:suplymate@localhost:5432/suplymate` for both
     `DATABASE_URL` and `DIRECT_URL`.

2. **Configure env.** Copy `.env.example` to `.env` and fill in `DATABASE_URL`,
   `DIRECT_URL` and `AUTH_SECRET` (see [Environment](#environment)).

3. **Install, create tables, seed, run:**

   ```bash
   npm install
   npm run db:setup    # prisma db push (create tables) + seed data + demo user
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000).

Create an account at `/signup`, or sign in at `/login`. Local seeding
(`npm run db:setup`) provisions a development account for testing only — do not
use seed credentials in production.

## What's included

### Auth
- Sign up: `/signup`
- Sign in: `/login`
- Forgot password: `/forgot-password` (UI only — no email yet)
- Protected dashboard: `/dashboard`
- NextAuth.js + bcrypt passwords

### Backend (Postgres + Prisma)
- Suppliers, products, materials stored in DB
- API routes:
  - `GET /api/suppliers`
  - `GET /api/products`
  - `GET /api/materials`
  - `POST /api/price-alerts` (requires login)
  - `POST /api/auth/register`
- Price alerts saved per user

### AI Assistant
- `POST /api/ai/chat`
- Uses **OpenAI** when `OPENAI_API_KEY` is set in `.env`
- Falls back to smart demo responses without a key

## Environment

Copy `.env.example` to `.env`. The minimum for local development:

```bash
# Neon: pooled URL (host contains "-pooler"). Local Postgres: your local URL.
DATABASE_URL="postgresql://USER:PASSWORD@HOST-POOLER/DB?sslmode=require"
# Neon: direct URL (no "-pooler"), used by Prisma for schema changes.
# Local Postgres: same value as DATABASE_URL.
DIRECT_URL="postgresql://USER:PASSWORD@HOST/DB?sslmode=require"
AUTH_SECRET="generate-with-openssl-rand-base64-32"
AUTH_TRUST_HOST="true"
NEXTAUTH_URL="http://localhost:3000"
OPENAI_API_KEY=""   # optional — enables real AI
```

`.env.example` documents every other optional variable (Stripe, Resend, pricing
APIs, imports and more).

Notes:

- The Prisma CLI (`npm run db:push`, `db:setup`, `db:seed`) reads `.env`, not
  `.env.local`. If you also keep a `.env.local`, put the same Postgres URLs in both.
- If an old `.env` still has `DATABASE_URL="file:./dev.db"`, replace it, or
  `db:push` will fail.

Generate secret:

```bash
openssl rand -base64 32
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run test` | Run tests (Vitest) |
| `npm run db:setup` | Push schema + seed |
| `npm run db:push` | Push schema only (create/update tables) |
| `npm run db:seed` | Re-seed data |

## Pages

| Route | Purpose |
|-------|---------|
| `/` | Homepage |
| `/suppliers` | Find suppliers (from DB) |
| `/products` | Search products (from DB) |
| `/products/[id]` | Compare offers |
| `/price-charts` | Material prices + alerts |
| `/ai-assistant` | AI chat |
| `/pricing` | Plans |
| `/dashboard` | User hub (auth required) |
| `/login` `/signup` | Auth |

## Deploy (Vercel + Neon)

Production runs on Vercel with Neon Postgres, and every push to `main`
auto-deploys. See [DEPLOY.md](DEPLOY.md) for the full steps (database, env
vars, domain). In short:

1. Set `DATABASE_URL` to Neon's **pooled** URL and `DIRECT_URL` to the
   **direct** URL. Without the pooled URL, login and registration fail on Vercel.
2. Set `AUTH_SECRET`, `AUTH_TRUST_HOST=true` and `NEXTAUTH_URL`.
3. Production builds sync the schema automatically (`scripts/db-sync.mjs` runs
   an additive `prisma db push`). Seed a fresh database once with `npm run db:seed`.

## Architecture

```
Suppliers  → Who can I buy from?     (DB + API)
Products   → What can I compare?     (DB + API)
Price Charts → When should I buy?    (DB + alerts)
AI Assistant → Smartest decision?    (OpenAI or demo)
```
