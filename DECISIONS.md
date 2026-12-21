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
