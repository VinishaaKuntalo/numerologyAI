---
name: lumen-arc-numerology
description: Build and evolve the Lumen Arc numerology platform (Next.js 15, Prisma, Redis/BullMQ, OpenAI, D3/Recharts).
---

# Lumen Arc — Project Skill

## When to use

- Implementing or debugging **numerology calculations**, AI interpretation, dashboards, API routes, or deployment for this repo.

## Authority & separation

1. **Calculation engine** — `src/lib/numerology/*`: reduction rules, masters `11/22/33`, karmic debts `13/14/16/19`, Pythagorean + Chaldean maps, pinnacles/challenges, personal cycles (UTC reference), compatibility scoring.
2. **AI** — `src/lib/ai/*`: system prompts, streaming chat, structured insight generation. Always pass **structured chart context**; never ask the model to compute core numbers.
3. **Persistence** — `prisma/schema.prisma` + `src/lib/prisma.ts` (adapter-pg).

## UX direction

- **Dark luxury**, cosmic gradients, restrained glass, **Framer Motion** for orchestration (not gratuitous bounce).
- Dashboard: **Destiny wheel**, **relation graph**, **personal year timeline**, **AI insight feed** when keys exist.

## Quick reference

| Path | Purpose |
| --- | --- |
| `src/app/dashboard` | Destiny dashboard UI |
| `src/app/chat` | Oracle chat client |
| `src/app/api/chart` | Chart computation + optional persist |
| `docs/ARCHITECTURE.md` | Full architecture narrative |

## Commands

- `npm run dev` / `npm run build`
- `npm run db:generate` / `npx prisma migrate dev`
- `npm run worker` (Redis + DB)

## Extension hooks

- **Angel numbers**: `findAngelSequences` — extend interpretation mapping in AI layer, not calculation layer.
- **Reports**: queue worker in `scripts/worker.ts` — upload buffer to object storage then set `ReportJob.pdfUrl`.
