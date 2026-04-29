# Tendril

Derived-data and orchestration layer between Mezo's on-chain contracts and the Tendril front-end. The repo is a pnpm + Turbo monorepo with a Next.js app and a NestJS API.

## Layout

```
apps/
  web/   Next.js 15 app — landing page, dashboard, stake, bribes, claims, analytics
  api/   NestJS 11 backend — REST API at /v1, Prisma + Postgres, SIWE auth
docker-compose.yml   Postgres 16 (host :5433) + Redis 7 for local dev
```

## Stack

| Concern        | Choice                                                        |
| -------------- | ------------------------------------------------------------- |
| Monorepo       | pnpm 10 workspaces, Turbo                                     |
| Language       | TypeScript 5.7 (strict, `exactOptionalPropertyTypes`)         |
| Web            | Next.js 15, React 19, Tailwind 3                              |
| API            | NestJS 11, Express adapter, class-validator                   |
| ORM            | Prisma 5 → Postgres 16                                        |
| Auth           | SIWE (viem `verifyMessage`) + JWT (15m access, 24h refresh)   |
| Cache / queue  | Redis 7 (BullMQ to be wired)                                  |
| Chain          | viem (calldata + signature verification)                      |

## Prerequisites

- Node.js 20 LTS
- pnpm 10 (`corepack enable && corepack prepare pnpm@10 --activate`)
- Docker Desktop

## Quickstart

```bash
# install workspace dependencies
pnpm install

# bring up postgres + redis
docker compose up -d

# generate prisma client, apply migrations, seed
cd apps/api
pnpm db:generate
pnpm db:migrate
pnpm db:seed

# from the repo root, run web + api in parallel
cd ../..
pnpm dev
```

After this:

- Web app  → http://localhost:3000
- API      → http://localhost:3001/v1
- Postgres → localhost:5433 (user/db: `tendril` / `tendril`)
- Redis    → localhost:6379

## API

The API implements the v1 spec (see [`referenc_files/Tendril_Backend_API_v1.md`](referenc_files/Tendril_Backend_API_v1.md) if checked in, or the source of truth in `Tendril_Backend_API_v1.md`). All routes are prefixed with `/v1` and return the canonical error envelope on failure:

```json
{
  "error": {
    "code": "BRIBE_AMOUNT_TOO_LOW",
    "message": "Minimum bribe amount is 1",
    "requestId": "...",
    "timestamp": "2026-04-29T12:34:56.000Z"
  }
}
```

### Modules

| Module        | Highlights                                                                                |
| ------------- | ----------------------------------------------------------------------------------------- |
| `health`      | `GET /health`, `GET /health/ready` (Postgres ping)                                        |
| `auth`        | SIWE flow: `nonce` → `verify` → JWT + refresh cookie; `JwtAuthGuard` for protected routes |
| `vaults`      | List, detail with epoch history, latest forward-looking projection                        |
| `gauges`      | List with `sortBy` / `withBribesOnly` / cursor pagination, detail + history               |
| `bribes`      | List with filters, `quote` (ROI calculator), `prepare-tx`, `by-wallet`                    |
| `epochs`      | `current`, list, detail, `verify` (recomputes solver hash)                                |
| `claims`      | Merkle proofs by wallet, multi-claim `prepare-tx`                                         |
| `positions`   | Per-wallet positions and per-position projections                                         |
| `preferences` | Get exclusions, `simulate-impact`, `prepare-tx`                                           |
| `analytics`   | Overview KPIs, TVL history, vote allocation, bribe depth, CSV export                      |
| `solver`      | Deterministic LP solver run (idempotent), input bundles                                   |
| `webhooks`    | `POST /webhooks/goldsky` with HMAC-SHA256 verification                                    |

### Auth

Most read endpoints are public. Wallet-scoped endpoints require a JWT issued by SIWE:

```bash
# 1. fetch a nonce
curl "http://localhost:3001/v1/auth/nonce?address=0x..."

# 2. sign the SIWE message client-side, then verify
curl -X POST http://localhost:3001/v1/auth/verify \
  -H 'content-type: application/json' \
  -d '{"address":"0x...","message":"...","signature":"0x..."}'

# 3. use the access token
curl -H "Authorization: Bearer <accessToken>" \
  http://localhost:3001/v1/positions/by-wallet/0x...
```

### Database

The schema lives in [`apps/api/prisma/schema.prisma`](apps/api/prisma/schema.prisma). The seed loads epoch 42 with 12 epochs of history, 2 vaults, 6 gauges, ~36 bribes, sample positions, and claimable merkle leaves so every endpoint returns realistic data out of the box.

| Script                     | Purpose                                              |
| -------------------------- | ---------------------------------------------------- |
| `pnpm db:generate`         | Generate the Prisma client                           |
| `pnpm db:migrate`          | Create + apply a migration in dev mode               |
| `pnpm db:migrate:deploy`   | Apply migrations without prompts (CI/prod)           |
| `pnpm db:seed`             | Load the fixture dataset                             |
| `pnpm db:reset`            | Drop, re-create, migrate, seed (destructive)         |
| `pnpm db:studio`           | Open Prisma Studio at http://localhost:5555         |

## Environment

`apps/api/.env.example` documents every variable. For local dev the only required one is `DATABASE_URL`; the rest fall back to placeholders that keep the API runnable without external infra. Replace `JWT_SECRET`, the chain addresses, `GOLDSKY_WEBHOOK_SECRET`, and `WEB3_STORAGE_TOKEN` before any non-local deploy.

## Scripts

From the repo root (run via Turbo):

| Command           | What it does                            |
| ----------------- | --------------------------------------- |
| `pnpm dev`        | Run web + api in watch mode             |
| `pnpm build`      | Build all apps                          |
| `pnpm typecheck`  | `tsc --noEmit` across the workspace     |
| `pnpm lint`       | ESLint across the workspace             |
| `pnpm test`       | Run all package tests                   |

## What's stubbed

The API persists everything to Postgres and answers every endpoint, but a few integrations return deterministic placeholders pending the underlying infra:

- `prepare-tx` calldata is encoded as a placeholder; swap in viem `encodeFunctionData` against the real ABI once contracts deploy.
- IPFS CIDs in solver output are placeholder strings — wire `web3.storage` when keys are provisioned.
- `health/ready` reports `rpc` and `indexer` as `ok` without probing them yet.

## Repo conventions

- Routes: kebab-case under `/v1/...`
- JSON keys: camelCase
- Database columns: snake_case (mapped via Prisma `@map` / `@@map`)
- BTC amounts: 8-decimal strings; MUSD/wei amounts: 18-decimal strings; APRs: decimal floats; timestamps: ISO 8601 UTC
