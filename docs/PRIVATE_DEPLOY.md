# Sophar private / enterprise deployment

## Reference architecture

| Component | Recommendation |
|-----------|----------------|
| App | Next.js on Vercel Enterprise, or self-host (Node 20+, Docker) |
| DB | Neon private networking, AWS RDS Postgres + pgvector, or Cloud SQL |
| Secrets | Vercel env / AWS SSM / Doppler |
| Auth | Better Auth + SSO (SAML/OIDC) for Enterprise |
| LLM | Customer OpenAI/Anthropic keys or private gateway |

## Minimum env

```
DATABASE_URL=
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=https://sophar.customer.example
NEXT_PUBLIC_APP_URL=https://sophar.customer.example
OPENAI_API_KEY=
```

## SSO

Set `SSO_PROVIDER`, `SSO_ENTRY_POINT`, `SSO_ISSUER`, `SSO_CERT` (and OIDC client id/secret if needed).
Map IdP groups in `lib/auth/sso.ts`. SCIM is sales-led via `/api/scim/v2` (custom per customer).

## Hardening

- Private DB networking
- Audit log retention
- Disable `web_search` for air-gapped orgs
- Healthcare/Legal: counsel review of prompts
- Postgres PITR backups

See `lib/auth/sso.ts` and plan limits in `lib/billing/plans.ts`.
