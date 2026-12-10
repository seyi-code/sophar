# Sophar

**Specialized knowledge assistant platform** — multi-agent orchestration, RAG, generative UI, and vertical product configs.

Ship **Internal Enterprise Knowledge** first, then Legal, Financial, Academic, Healthcare on the same core.

## Verticals (priority)

1. Enterprise — best start
2. Legal — high WTP, citations
3. Financial — code interpreter + charts
4. Academic — literature / citations
5. Healthcare — highest liability (ship last)

## Monetization

Free → Starter ($29) → Team ($99) → Business ($299) → Enterprise (custom)

Meters: deep-mode runs, documents, seats. Audit logs for Business+.

## Quick start

```bash
cp .env.local.example .env.local
npm install
# Run scripts/bootstrap-schema.sql in Neon
npm run dev
```

## Production

Vercel + Neon. Required env: DATABASE_URL, BETTER_AUTH_SECRET, BETTER_AUTH_URL, NEXT_PUBLIC_APP_URL, OPENAI_API_KEY or ANTHROPIC_API_KEY.

After schema changes, run the new ALTER/CREATE statements at the bottom of `scripts/bootstrap-schema.sql`.

## API

- POST /api/chat/stream — SSE multi-agent (meters deep runs)
- POST /api/organizations — workspace + free plan
- GET/POST/DELETE /api/knowledge — RAG (meters ingest)
- GET /api/billing/usage — limits + usage
- GET /api/verticals — vertical catalog
- POST /api/eval — golden set

Repo: https://github.com/seyi-code/sophar
