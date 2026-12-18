# JLU Design System

Shared design tokens, theming and React UI components for JLU projects.
Goal: **one** consistent look and feel, consumed as a dependency
(`@ki4jlu/design-system`) instead of copied into each project.

- **Tokens** (`tokens.css`): two layers — primitives (`--p-*`) → semantic
  tokens (`--color-primary`, `--color-surface-container-*`, status,
  interaction, elevation, typography/spacing/radius tokens), light + dark.
- **Components**: listed on Storybook's
  [Components overview](https://ki4jlu.github.io/Design-System/?path=/docs/components-overview--docs)
  — based on shadcn/ui (Radix + Tailwind 4), styled only through semantic tokens.
- **Theming**: `ThemeProvider` (light / dark / system, `data-theme` on
  `<html>`), `useTheme`, `AppearanceSettings`.
- **Enforcement**: ESLint plugin (`no-hardcoded-colors`, `no-raw-ui-elements`, `no-deprecated`, …).

Documentation & examples: **Storybook** — <https://ki4jlu.github.io/Design-System/>
(the state of `main`), or locally with `npm run storybook`
(component reference with props tables, token cheat sheet, theming guide).
Governance & contribution process: [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md),
usage rules: [docs/COMPONENT_GUIDELINES.md](docs/COMPONENT_GUIDELINES.md).

## Installing in a project

### Recommended: straight from git (no token)

The repo is public, so this way needs **no registry and no token** — not
locally, not in CI, not in the Docker build:

```bash
npm install github:KI4JLU/Design-System#<tag>   # e.g. the latest release tag
```

Always pin to a **tag**, not to `main`. On install the `prepare` script builds
`dist/` (including `tokens.css`); for that npm briefly fetches the
devDependencies but doesn't run their install scripts — so neither Storybook
nor a Playwright browser ends up in the consumer's tree.

The only requirement: `git` must be available in the build environment (in
slim Docker images, install it if needed).

### Alternative: GitHub Packages registry

`npm.pkg.github.com` requires a token — **even for public packages**; that is a
limitation of GitHub Packages' npm registry. Add an `.npmrc` to the project
once:

```ini
@ki4jlu:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

A token with the `read:packages` scope, locally for example:

```bash
gh auth refresh -h github.com -s read:packages
export NODE_AUTH_TOKEN=$(gh auth token)
npm install @ki4jlu/design-system
```

(In GitHub Actions the built-in `GITHUB_TOKEN` is enough.)

## Setup (Tailwind 4 app)

Main CSS file:

```css
@import "tailwindcss";
@import "@ki4jlu/design-system/tokens.css";
@source "../node_modules/@ki4jlu/design-system";
```

App root + `index.html`:

- Mount `<ThemeProvider>` around the app.
- Copy the no-flash script into the `<head>` (see Storybook "Theming").
- The app loads the fonts itself: **Inter, Manrope**. Monospace (`font-mono`) only for code, from the system fonts — no web font.

```tsx
import { ThemeProvider, Button, Card } from "@ki4jlu/design-system";
```

### ESLint enforcement (recommended)

The package ships its lint rules. In the app's `eslint.config.js`:

```js
import designSystem from "@ki4jlu/design-system/eslint-plugin";

export default [
  // … the app's own configs; one of them sets the TypeScript parser (typescript-eslint)
  {
    files: ["src/**/*.{ts,tsx}"],
    plugins: { "design-system": designSystem },
    rules: {
      "design-system/no-hardcoded-colors": "error",
      // Covers `<PageHeader actions>` too; `no-page-header-actions` stays for older configs.
      "design-system/no-deprecated": "error",
      "design-system/no-masked-placeholder": "error",
      // New rules ship as `warn` for one release, then `error`.
      "design-system/dialog-actions-in-footer": "warn",
      "design-system/dialog-header-content": "warn",
      "design-system/no-raw-ui-elements": "warn",
      "design-system/layout-only-classname": "warn",
    },
  },
];
```

### PDF components: the pdf.js worker

`PdfViewer`, `PdfThumbnail`, `FilePreview` and `renderPdfFirstPage` use pdf.js.
`pdfjs-dist` is a **peer dependency**: install it next to the design system, and
hand the design system its worker URL once at app start:

```bash
npm install pdfjs-dist@^6.3.289
```

```ts
// e.g. src/main.tsx
import { setPdfWorkerSrc } from "@ki4jlu/design-system";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

setPdfWorkerSrc(pdfWorkerUrl);
```

Your app's Vite build emits the worker as a same-origin `/assets` file, so a CSP
with `script-src 'self'` allows it — no `blob:` or `data:` needed. The `?url`
import is only a string, so pdf.js itself still loads lazily on the first PDF.
Without this setup PDFs do not render (`PdfViewer` shows its load error,
thumbnails stay blank) and the console names the missing call. With linked
workspaces or duplicate installs, keep a single copy via Vite's
`resolve.dedupe: ["pdfjs-dist"]`.

### Agent interfaces: A2UI

`A2uiView` shows an interface an agent describes with [A2UI](https://a2ui.org).
It has an entry of its own because its runtime is large; load it where a surface
is shown:

```tsx
const A2uiView = lazy(() => import("@ki4jlu/design-system/a2ui").then((m) => ({ default: m.A2uiView })));
```

### Coding agents: the skill and the manifest

The package ships a skill for coding agents that build UI with it, and the
public API as JSON (`@ki4jlu/design-system/manifest.json`: exports, props,
template slots, tokens, deprecations). Both are generated from the source of
the installed version. Make the skill visible to Claude Code once per app:

```bash
mkdir -p .claude/skills
ln -s ../../node_modules/@ki4jlu/design-system/skills/jlu-design-system .claude/skills/jlu-design-system
```

## Development

```bash
npm install
npm run storybook        # workbench + docs (port 6006)
npm test                 # the unit, vendor and story projects (vitest), one after the other
npm test -- <file|-t …>  # one vitest run with just that filter
npm run lint             # including the dogfooded design-system rules
npm run build            # dist/: ESM + d.ts + tokens.css
```

> **Note (npm bug):** `@emnapi/*` is in the devDependencies on purpose.
> Otherwise npm on macOS drops these Linux/WASI-only optional deps from the
> lockfile on every incremental `npm install`, after which `npm ci` fails in CI
> (npm/cli#4828). Don't remove them.

## Release

Bump the version in `package.json` (semver), then push the tag — GitHub Actions publishes to
GitHub Packages and writes the changelog from the merged pull requests' titles and
`**Consumers:**` paragraphs (`docs/DESIGN_SYSTEM.md` §7). Each version's notes are on its
[GitHub Release](https://github.com/KI4JLU/Design-System/releases), which is also where a git-tag
install finds them:

```bash
npm version 0.2.0
git push --follow-tags
```

## Licence

```
Copyright (c) 2026 Justus-Liebig-Universität Gießen
Author: Sten Seegel
SPDX-License-Identifier: MIT
```

Full text: [LICENSE](LICENSE).

Some code comes from other projects and keeps their MIT notices, which must
stay with it when it is redistributed:

- Base UI (`TreeGrid`) — [src/vendor/base-ui/LICENSE](src/vendor/base-ui/LICENSE),
  in the installed package `dist/vendor/base-ui/LICENSE`.
- Registry components (Dice UI Circular Progress, Hirael Meter, ElevenLabs UI Live Waveform) —
  [src/vendor/registry-LICENSES.txt](src/vendor/registry-LICENSES.txt), in the
  installed package `dist/vendor/registry-LICENSES.txt`.

The licence covers the code. It grants no rights to the name "JLU", the
university's logo or its other marks.
