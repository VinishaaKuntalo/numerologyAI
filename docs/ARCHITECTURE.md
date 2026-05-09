# Lumen Arc — System Architecture

## Intent

Lumen Arc is a **production-grade numerology platform**: mathematically precise charting, retrieval-augmented AI, cinematic UX, and infra primitives for scale (PostgreSQL, Redis, job queues).

## Layered design

1. **Calculation engine** (`src/lib/numerology/`) — deterministic, auditable numerology for Pythagorean and Chaldean systems. No LLM involvement in integers.
2. **Interpretation / AI orchestration** (`src/lib/ai/`) — prompt contracts, tone guardrails, structured “chart → context block” for RAG-style grounding.
3. **Persistence & cache** — Prisma + PostgreSQL for profiles, chats, report jobs; Redis for optional chart caching and BullMQ.
4. **API surface** (`src/app/api/**`) — JSON + streaming text for chat; PDF sync or queued generation.
5. **Visualization engine** — Recharts (temporal), D3 (relational graph), SVG + Framer (destiny wheel, motion language).
6. **UI rendering** — Next.js App Router, Tailwind v4, Radix primitives, local “shadcn-style” components.

## Data flow (conceptual)

```mermaid
flowchart LR
  subgraph client [Browser]
    UI[Dashboard / Chat]
  end
  subgraph next [Next.js]
    API[Route Handlers]
    CE[Calculation Engine]
    AI[AI Orchestrator]
  end
  subgraph data [Data]
    PG[(PostgreSQL)]
    RD[(Redis)]
    Q[BullMQ]
  end
  UI --> API
  API --> CE
  API --> AI
  CE --> RD
  API --> PG
  API --> Q
  Q --> PG
```

## Key endpoints

| Route | Role |
| --- | --- |
| `POST /api/chart` | Full chart JSON; optional `persist` writes `NumerologyProfile`. |
| `POST /api/chat` | Streams assistant text; stores `ChatSession` / `ChatMessage`. |
| `POST /api/forecast` | Personal year slices + optional AI weekly/daily copy. |
| `POST /api/compatibility` | Weighted compatibility by bond type. |
| `POST /api/reports` | Sync PDF stream or `mode: queue` + worker. |

## Environment

See `.env.example`. **Prisma 7** uses `@prisma/adapter-pg` with `pg.Pool`; `DATABASE_URL` must be valid for DB-backed routes.

## Scaling notes

- Horizontal scaling: stateless Next instances; Redis for BullMQ; migrate PDF storage to object storage (S3/R2) with signed URLs on `ReportJob.pdfUrl`.
- Thread memory: periodically roll up `ChatMessage` rows into `ChatSession.summaryCtx` via background job.
- Embeddings: optional `pgvector` for knowledge base RAG separate from user chart JSON.
