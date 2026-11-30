# Vendored: Base UI Tree / TreeGrid

Copied from [mui/base-ui#6212](https://github.com/mui/base-ui/pull/6212) ("[tree] Add Tree and TreeGrid components"),
commit `12c3610c51c9bd6b175106d240becfb055479915`, `packages/react/src/{tree,tree-grid}` with their tests, plus the
private helpers they use. MIT, see `LICENSE`. Docs are not copied.

**Why:** the TreeGrid is unreleased. The Dateien list (KI4JLU/Atlas#219) needs it now, plus fixes we make ourselves.

**Rules**
- Upstream files stay as copied. Changes go in separate commits, each marked with a `// JLU:` comment at the change.
- Imports of Base UI internals point at the released package (`@base-ui/react/internals/*`). Those are exported but
  not semver-covered, so `@base-ui/react` is pinned to `~1.9`. Check this folder on every Base UI update.
- Private helpers that 1.9 doesn't export are copied under the same relative paths (`internals/`, `utils/`).
- **Tests:** Base UI's own tests run as the vitest project `vendor` (`npm test` runs it; `npx vitest run --project
  vendor` alone). Their helpers are in `src/vendor/test` (subset of Base UI's `packages/react/test`, setup adapted to
  Vitest 4), typechecked by `tsconfig.vendor-tests.json`. They need `@mui/internal-test-utils`, pinned to the canary
  Base UI uses. Two tests are skipped (`// JLU:`): 1.9 exports neither the FieldItem nor the CheckboxGroup context,
  so the row checkbox can't reset them. The Field.Root reset is kept (`internals/defaultFieldRootContext.ts`).
- **License:** `npm run build` copies `LICENSE` to `dist/vendor/base-ui/LICENSE`, so the published package carries the
  MIT notice for the bundled code.
- **Exit:** once Base UI releases `TreeGrid`, import `@base-ui/react/tree-grid`, delete this folder, and send our
  fixes upstream.
