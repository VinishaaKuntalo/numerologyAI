# Lumen Arc

AI-native numerology platform: **deterministic math** in TypeScript, **OpenAI** for language, **Next.js 15** UI, **PostgreSQL** + **Prisma 7** persistence, optional **Redis** (cache + **BullMQ**).

## Stack

- Next.js 15 (App Router), React 19, TypeScript, Tailwind v4
- Framer Motion, Radix UI, Recharts, D3, `@react-pdf/renderer`
- Prisma 7 + `@prisma/adapter-pg`, `pg`
- Optional: `REDIS_URL` for chart cache and async PDF jobs

## Setup

```bash
cp .env.example .env
# Set DATABASE_URL, OPENAI_API_KEY; optional REDIS_URL

npm install
npx prisma migrate dev
npm run dev
```

Routes: `/` landing, `/dashboard` destiny view, `/chat` oracle, `/forecast`, `/compatibility`.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/chart` | Full chart JSON; `persist: true` saves profile |
| POST | `/api/chat` | Streaming assistant (needs DB + OpenAI) |
| POST | `/api/forecast` | Timeline + AI copy |
| POST | `/api/compatibility` | Weighted scores |
| POST | `/api/reports` | PDF (`mode: sync` default or `queue` + worker) |

## Worker (queued PDFs)

```bash
npm run worker
```

## Vercel

1. **Rotate your Vercel token** — it was pasted in chat; create a new one under Vercel → Settings → Tokens and revoke the old token.
2. Create a **Postgres** database (e.g. [Neon](https://neon.tech)): use the **pooled** connection string as `DATABASE_URL` in Vercel.
3. In the Vercel project → **Settings → Environment Variables**, add at least:
   - `DATABASE_URL` — PostgreSQL URL (pooled for serverless is best).
   - `OPENAI_API_KEY` — required for Oracle chat and AI insights.
   - Optional: `REDIS_URL`, `OPENAI_CHAT_MODEL`.
4. Deploy:
   ```bash
   cd /path/to/Numerology
   npx vercel link
   npx vercel deploy --prod
   ```
   Or with a token (do not commit it): `VERCEL_TOKEN=... npx vercel deploy --prod --yes`
5. **Apply the schema** to production (once per database, from your machine or CI):
   ```bash
   DATABASE_URL="your-production-postgres-url" npx prisma migrate deploy
   ```

Build on Vercel runs `npm run build` → `prisma generate` + `next build --turbopack`. Migrations are **not** run during the Vercel build so a missing or pooler-only URL cannot break the build.

