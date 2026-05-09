# Agent instructions — Lumen Arc (Numerology)

Use this file when automating work inside this repository.

## Product truth

- **Numbers are computed in `src/lib/numerology` only.** Never let an LLM invent life path, destiny, or cycle integers.
- **AI interprets** pre-computed `NumerologyChart` and structured context from `chartToRetrievalContext` (see `src/lib/ai/prompts/templates.ts`).
- Dates from clients use **`YYYY-MM-DD` parsed as UTC calendar days** via `parseBirthDate` (`src/lib/dates.ts`).

## Engineering constraints

- **Prisma 7 + adapter**: `src/lib/prisma.ts` wires `PrismaPg` + `pg.Pool`. Do not instantiate `PrismaClient` without the adapter.
- **Redis / BullMQ**: optional. `getRedis()` / `getReportQueue()` return `null` when `REDIS_URL` unset; chart API still works; caching and queued reports gracefully degrade.
- **Streaming chat**: `POST /api/chat` returns raw text stream with headers `X-Session-Id`. Client must append streamed assistant text to transcript.

## Conventions

- Prefer **small, focused diffs**; match existing Tailwind luxury aesthetic (`globals.css` tokens).
- New numerology variants belong in the **calculation layer** with tests (add `src/lib/numerology/__tests__` when introducing logic changes).
- PDF changes: `src/lib/reports/pdf-document.tsx` + `POST /api/reports`.

## Deploy (Vercel)

- Production build: `prisma generate` + `next build --turbopack` (see `package.json`). **Do not** rely on `prisma migrate deploy` during the Vercel build unless you add it intentionally and guarantee `DATABASE_URL` + a migration-capable URL.
- After deploy, run `DATABASE_URL=... npx prisma migrate deploy` once against the production database (see `README.md`).

## Commands

- `npm run dev` — Next dev (Turbopack).
- `npm run build` — Production build.
- `npx prisma migrate dev` — apply schema in dev (after editing `prisma/schema.prisma`).
- `npm run worker` — BullMQ consumer for queued reports (needs Redis + DB).

## Safety

- Do not commit secrets. Copy from `.env.example` only.
- AI copy must follow `ORACLE_SYSTEM_PROMPT`: no medical/legal/financial prescriptions; no fear-based claims.
