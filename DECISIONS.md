# Decisions

## Tooling

- **Monorepo** (pnpm + Turborepo): the API and the web app share `packages/contract`, so types
  and validation rules live in one place.
- **TypeScript 6, not 7**: the Nest 12 CLI doesn't support TS 7 yet.
- **oxlint**: Nest 12 ships with it, and `eslint-config-next` doesn't support ESLint 10 yet.
  Not every ESLint rule has an equivalent.
- Arrow functions everywhere except Nest class methods, enforced by lint.
- **CI** (GitHub Actions) runs format, lint, typecheck, unit and e2e tests (real Postgres) and the
  build on every PR. `main` only takes PRs with a green run, and Railway deploys after CI passes.

## Money

- Amounts, the rate and supply travel as **decimal strings** (`"100.00"`), never JS numbers, so
  nothing passes through a float. Comparisons use BigInt.
- Amounts allow the currency's minor unit (2 decimals), the rate up to 4.
- The cost: no built-in arithmetic, so the few calculations are done by hand with BigInt.

## Validation

- One zod schema in `packages/contract`, used by the form (UX) and the API (enforcement). Errors
  carry a `path` and a `rule`, as in Appendix B.
- One extra rule: coupon payment dates must increase with `no`.
- `countryCode` is checked for format only, not against the ISO list.
- At most 1200 coupons per bond.

## Database

- Migrations and the seed run with `sequelize-cli`, written in TypeScript with `queryInterface`.
  The config is `.sequelizerc.cjs`, because the CLI can't load `.sequelizerc` in an ESM package
  on Node 26 ([sequelize/cli#1570](https://github.com/sequelize/cli/issues/1570)).
- Field rules are repeated as CHECK constraints. Rules 10 and 11 span two tables, so they're
  enforced in the app, inside the create transaction.
- `NUMERIC` for money and the rate, `BIGINT` for supply. The pg driver returns them as strings.
- **Status isn't stored**: a bond is `matured` once `mature_at <= now()`, so it never goes stale.
- `uuidv7()` ids, and a `pg_trgm` index for the name search.
- Postgres runs on port 5440, so it doesn't clash with a local one.
- The seed (Appendix A plus 30 bonds) inserts rows directly, so it can include matured bonds.
  Running it again resets the tables.

## API

- **REST, not tRPC**: the spec defines REST status codes, and tRPC would bypass Nest's pipes and
  filters. Bodies and queries are validated with the contract's zod schemas.
- **400 vs 422**: 400 when the body isn't valid JSON, 422 when it breaks a rule. Every error body
  is `{ message, errors }`.
- **409 comes from the database**: the unique constraint on `ticker` decides; checking first would race.
- **One transaction** creates the bond and its coupons. An e2e test makes the coupon insert fail
  and checks that no bond is left.
- The name filter escapes `\`, `%` and `_`, so they match literally.
- Offset pagination with a count. Fine at this size; keyset pagination would be next.

## Web

- **The URL is the state** for the list (filters, sort, page), via nuqs: links are shareable and
  the back button works.
- **Fetched in the browser** from the separate API with TanStack Query; the previous page stays on
  screen while the next one loads.
- **Decimals are formatted as strings** (digit grouping only, never `Number()`), so the digits shown
  are the digits stored. Dates show the UTC day.
- Loading, empty and error states are explicit; errors show the API's message and a retry.
- shadcn/ui (Radix) themed with the Paper tokens; one icon set, react-icons (Lucide).
- **The form validates with the API's own schema** (React Hook Form + `zodResolver(createBondSchema)`).
  Inputs hold strings and `YYYY-MM-DD` dates and are mapped to the API shape first, so client and
  server errors share paths: a 422 `coupons.3.payAt` or a 409 `ticker` lands on that input.
- **Coupon № is read-only**: rows are numbered by position and renumber when one is removed.
- **The summary card is a preview only.** Total nominal and annual interest are exact; the
  per-coupon figure is rounded to the minor unit and marked `≈`. Amounts are never filled in for the
  user.

## Testing

- **Contract** (unit): every validation rule and the schedule generator. The rules live there, so
  that's where they're pinned down.
- **API** (e2e, real Postgres): the transaction rolls back when a coupon fails, 409 on a duplicate
  ticker, Appendix B as a 422, and the list's filters, sorting and pagination.
- **Web** (Vitest + Testing Library): what the schema can't cover, i.e. schedule generation,
  renumbering, and server errors landing on the right inputs. Plus the pure helpers.
- Left out: browser e2e (Playwright) and visual tests. The form test and a manual pass over the
  deploy covered the same ground at this size.

## Left out

- Bond detail page, editing and deleting: not in the task. A detail page with the coupon schedule
  would be the first thing to add.
- Auth.
- Monitoring, rate limiting and a health check endpoint.
- i18n: the UI is English only, and dates show as `YYYY-MM-DD` in the list.
- Production hosting: the demo runs on Railway; at Axiology it would go to Azure.

## Weak spots

- **Sorting by nominal value ignores currency**: €100 and $100 sort as equal.
- Offset pagination can skip or repeat rows when bonds are added while paging.
- The date inputs are the browser's own, so they show the user's locale format.
- Country is a list built from `Intl.DisplayNames`; the API only checks the format.
