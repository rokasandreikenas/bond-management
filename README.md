# Bond Register

A register of bonds and their coupon schedules: a paginated list with server-side filtering and
sorting, and a form that issues a bond with its coupons in one request.

Live demo: https://web-production-b015f712.up.railway.app (API:
https://api-production-0157db5c.up.railway.app/bonds)

Design decisions and trade-offs are in [DECISIONS.md](DECISIONS.md).

## Stack

- `apps/api`: NestJS, Sequelize, PostgreSQL 18
- `apps/web`: Next.js (App Router), TanStack Query, React Hook Form, shadcn/ui
- `packages/contract`: the zod schemas, rules and types both apps share

pnpm workspaces and Turborepo tie them together.

## Requirements

- Node 26 (`.nvmrc`)
- pnpm 12 (`corepack enable` picks the version from `package.json`)
- Docker, for PostgreSQL

## Run locally

```sh
nvm use
pnpm install
pnpm db:up        # PostgreSQL on localhost:5440
pnpm db:migrate
pnpm db:seed      # Appendix A plus 30 bonds; running it again resets the tables
pnpm dev          # web on http://localhost:3000, API on http://localhost:3001
```

The seed already holds the Appendix A bond, so entering it through the form returns the 409 for
ticker `AXB2030`. Change the ticker to create it again.

The defaults work as they are. To change them, copy `apps/api/.env.example` to `apps/api/.env` and
`apps/web/.env.example` to `apps/web/.env.local`.

## Test

```sh
pnpm test         # contract rules, web utils and the create form
pnpm test:e2e     # API against a real database (creates bonds_test on the same server)
pnpm lint
pnpm typecheck
```

## API

| Method | Path     | Notes                                                                    |
| ------ | -------- | ------------------------------------------------------------------------ |
| `GET`  | `/bonds` | `page`, `size`, `name`, `status=live,matured`, `sort=nominalValue\|issuedAt`, `order` |
| `POST` | `/bonds` | Bond with its `coupons`; `201`, `400`, `409` (ticker) or `422` with `{ path, rule, message }` errors |
