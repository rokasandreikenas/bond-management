# Decisions

## Tooling

- **Monorepo (pnpm workspaces + Turborepo).** The API and the web app share one package,
  `packages/contract`, so types and validation rules are defined once. Turbo builds it before the apps.
- **Node 26**, the current Active LTS.
- **TypeScript 6.0, not 7.** The Nest 12 CLI compiles through the TypeScript compiler API, which
  TS 7 doesn't expose yet (`nest build` fails on 7.1). 6.0 is the bridge release to 7, so upgrading
  later should be a version bump.
- **oxlint instead of ESLint.** Nest 12's template ships with it, and on the web side the
  `eslint-config-next` plugins don't support ESLint 10 yet. One fast linter for the whole repo.
  The cost: not every ESLint rule or plugin has an oxlint equivalent.
- **Arrow functions everywhere**, except Nest controller and service methods, since decorators
  need class methods. Enforced by lint (`func-style`, `prefer-arrow-callback`,
  `react/function-component-definition`), so style doesn't come up in review.

## Money, rates and quantities

- **Decimal strings on the wire**: `"100.00"`, `"3.75"`, `"10000"`. Never a JS `number`, so a value
  never passes through a float between the form and the database. Checks like `> 0` and `≤ 100`
  compare BigInt-scaled integers.
- Plain decimals only: no exponent, no thousands separators, no leading zeros. Amounts allow at
  most the currency's minor unit (2 for EUR, USD and GBP) and 18 integer digits. The rate allows
  up to 4 decimals.
- The cost: the client can't do arithmetic on these without a decimal library. Nothing needs it
  right now, since the schedule generator leaves amounts empty.

## Validation

- One zod schema in `packages/contract`, used by the form for UX and by the API for enforcement.
  Each error has a path (`coupons.3.payAt`) and a rule name, as in Appendix B.
- Cross-field rules still run when another field has the wrong type (zod's `when`), so the user
  sees every problem in one round trip.
- Rule 11 is reported on `matureAt`, as in Appendix B, not on the coupon rows.
- One rule beyond the spec: payment dates must increase with `no` (`couponsPayAtAscending`).
  Coupon 2 paying before coupon 1 is almost certainly a typo.
- `countryCode` is checked as two uppercase letters (rule 3), not against the ISO list.
- At most 1200 coupons per bond (100 years of monthly payments), to keep request size bounded.
- Ticker uniqueness can't be checked here. The database enforces it and the API returns 409.
