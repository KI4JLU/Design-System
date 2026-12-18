# Design System — Governance & Foundation

This document is the contract for how tokens and shared components are added,
reviewed, and versioned. The design system is one package
(`@ki4jlu/design-system`), so JLU projects consume it as a dependency instead
of maintaining copies. The current version is the latest
[release](https://github.com/KI4JLU/Design-System/releases); the changelog is
generated (§7).

**Consumer.** [JustRAG](https://github.com/KI4JLU/JustRAG) — the web app and
its desktop host — is the primary and only active consumer. Its needs decide
what the design system adds and keeps: a layout or component no JustRAG view
uses is removed, not maintained. Apps that older changelog entries or PR texts
name as consumers are **not** consumers: consumer impact, audits and reviews
weigh JustRAG only. Their names are retired terms
([`src/docs/retired-terms.json`](../src/docs/retired-terms.json), with the
reason); a test fails when one reappears.

---

## 1. Ownership

| Role | Owner | Responsibility |
|------|-------|----------------|
| Design system owner | **@KI4JLU** (Sten Seegel) | Final say on tokens, component API, and variants. Reviews every PR in this repo. |
| Contributors | Whole frontend team | May propose tokens/components via the process below. |

The review gate is wired via [`.github/CODEOWNERS`](../.github/CODEOWNERS):
every path in this repo auto-requests the owner's review.

---

## 2. Token Architecture (two layers)

Tokens live in [`src/tokens.css`](../src/tokens.css) and are split into two
layers so themes change without touching component code.

### Layer 1 — Primitive tokens (`--p-*`)
Raw values with **no meaning** (e.g. `--p-blue-600`, `--p-gray-100`). Defined in
the plain `:root` block, deliberately **outside** `@theme` so Tailwind does
*not* generate `--p-*` utilities. **Never reference a primitive in a
component.**

### Layer 2 — Semantic tokens (`--color-*`, `--radius-*`, `--spacing-*`, `--shadow-*`, …)
Describe **intent** and reference primitives via `var(--p-*)`. Defined in the
`@theme` block, which is what generates the Tailwind utilities (`bg-primary`,
`text-on-surface`, `bg-success`, `shadow-card`, …). **Application code uses
only these.**

```
Component  ─uses→  Semantic (--color-primary)  ─references→  Primitive (--p-blue-600)
```

### What exists today
[TOKENS.md](./TOKENS.md) lists every token and what it is for. It is generated:
the sentence stands above the token in `src/tokens.css`, whose header describes
the comment conventions. After a change run `node scripts/tokens-doc.mjs`; a
test fails when a token has no sentence or the file is out of date.

What the list does not say:

- **Elevation** values live in the `--elevation-*` ramp (plain `:root`, not
  `@theme`) so the dark block can raise their opacity: Tailwind inlines `@theme`
  shadow values rather than referencing them, so a `--shadow-*` override would
  be silently ignored. Adding a step means adding it to the `shadow` classGroup
  in `src/lib/utils.ts` too.
- **Scrim:** translucent `bg-black/<n>` is lint-blocked; use `bg-scrim/50`.
- **Widths** are written `max-w-(--token)` / `w-(--token)`, **not**
  `max-w-container-max` / `w-sidebar`: tailwind-merge does not recognise a custom
  theme key as a conflict, so the theme-key form would let a call site's own
  width lose to CSS source order. Full measurement in `container-variants.ts`.
- **Control radii:** change `radius-action` or `radius-field` and every control
  follows. Never hardcode a radius on a control at a call site.

Every semantic color token (light **and** dark) references a primitive via
`var(--p-*)` — no literal hex in the `@theme` block or the dark block.

Guardrail for reviewers: `grep -nE '^\s*--(color|shadow)-[a-z-]+:\s*#' src/tokens.css`
must return nothing (a semantic token with a literal hex fails review).

### Color exceptions in consuming apps
Consumer code is token-only. Deliberate exceptions (e.g. an editor-styled code
block, SVG chart colors without a token vocabulary yet, or a user-configured
runtime accent color) need an explicit justification in review **in the
consuming repo** — new exceptions get the same scrutiny there.

---

## 3. Theming

- The active theme lives on `<html data-theme="light|dark">`. The dark block in
  `tokens.css` (`[data-theme="dark"]`) overrides the *semantic* tokens only.
- [`ThemeProvider`](../src/theme/ThemeContext.tsx) resolves the user's choice —
  **light / dark / system** — persists it to `localStorage` (key via
  `storageKey`, default "theme"), and tracks the OS setting while on "system".
  Consumers add the no-flash inline script to their `index.html` **before
  first paint** (see Storybook „Theming"; keep it in sync with the provider —
  without it the page flashes the light theme before React mounts). Users
  switch it in the settings window: the
  [`AppearanceSettings`](../src/components/appearance-settings.tsx) section
  inside a `SettingsDialog`, together with contrast, accent and Style
  (`AppearanceProvider`). There is no standalone theme switch component any
  more: `ThemeToggle` was removed in KI-846.
- **Controlled mode**: a consumer that already owns theme state passes
  `theme` + `onThemeChange` — the provider then reads/writes no
  `localStorage` and keeps no internal choice; `setTheme` only calls
  `onThemeChange`. It still resolves "system" and stays the single writer of
  `<html data-theme>`. Uncontrolled (no `theme` prop) is unchanged. The two
  migration paths for apps with their own theme context (keep ownership vs.
  hand it to the provider) live in Storybook „Theming".
- **Native hosts**: `onThemeApplied(theme, resolvedTheme)` reports every
  applied theme, the stored choice at mount included, so an Electron host can
  keep its window material on the same scheme (Storybook „Native shell").
- No `@media (prefers-color-scheme)` in our CSS — "system" is resolved in JS,
  so there is a single dark block (no duplication).
- Every theme must define values for: default, **hover, active, focus,
  disabled**, borders, elevated surfaces, and shadows. Background + text alone
  is not sufficient — missing states are the most common source of visual bugs.
- Both themes require a **visual QA pass** before merge, not just code review.

---

## 4. Component Rules

- Application code uses the **shared components from
  `@ki4jlu/design-system`**. No raw `<button>` / form controls without a
  documented justification in the PR.
- **No hardcoded colors.** Every color goes through a semantic token.
- **A delete or remove action is always red** — a destructive `Button`
  variant, never a neutral `ghost`/`outline` with a trash icon:
  `ghost-destructive` in dialog footers, toolbars and rows,
  `destructive-outline` for a secondary danger next to other actions,
  `destructive` for the confirm step. In menus, `DropdownMenuItem
  variant="destructive"` / `ActionMenu`'s `destructive: true`. All three
  button variants are red at rest, not only on hover. The remove `×` on
  `PromptInputAttachment` and `TokenInputChip` is red too. Pattern and examples:
  [COMPONENT_GUIDELINES.md → „Delete and remove actions"](./COMPONENT_GUIDELINES.md#delete-and-remove-actions),
  stories `Components/Actions/Button → Delete Actions` and
  `Components/Overlays/SettingsDialog → Delete In Footer`.
- Compose classes with `cn()` (exported by the package).
- **Every raw element with a non-zero user-agent margin carries an explicit
  margin utility** (`m-0` unless the design says otherwise): headings, `<p>`,
  `<pre>`, and the `<ol>` Radix renders for the toast viewport. Without it a
  consuming app's `@layer base { margin: revert }` — the counterweight any app
  keeping its own prose styling next to Tailwind Preflight has — wins the
  cascade and the user-agent margin lands *inside* the component (measured:
  16.08 px on `PageHeader`'s heading in production). A utility sits in the
  `utilities` layer, so it changes nothing where Preflight is intact and it
  beats a **layered** consumer reset — the `@layer base` shape a Preflight app
  has. Being layered is the condition, not the `base` name: an **unlayered**
  declaration outranks every layered one of equal importance whatever its
  specificity, so a reset written outside any `@layer` defeats `m-0` (measured
  in Chromium: unlayered `p { margin: revert }` leaves 14 px on a `text-sm`
  `<p>`, exactly as if the utility were absent). Pinned — for the layered case,
  the only one a consumer is known to have — by the
  `Foundations/UA-Margin-Reset` story;
  rationale in [COMPONENT_GUIDELINES.md → „Page headings: who owns
  them"](./COMPONENT_GUIDELINES.md#page-headings-who-owns-them).
- New component **variants require review** by the design system owner before
  merge.
- New components follow shadcn/ui patterns (Radix primitives + cva + tokens),
  and `npx shadcn@latest add <component>` is the preferred way to start one.
  **Premade components first (standing rule):** where a shadcn registry already
  has the component (shadcn/ui, AI Elements, …), it is imported as published
  and only normalised, never rewritten. The rule and the allowed changes are in
  [COMPONENT_GUIDELINES.md → „Premade components first"](./COMPONENT_GUIDELINES.md#premade-components-first--a-standing-rule).
  A generated file is **not** mergeable as emitted: it ships shadcn's own token
  vocabulary, the unified `radix-ui` import, an inline `cva` map, and it writes
  a token block into `src/tokens.css`. The canonical, ordered normalisation
  steps — including the full **shadcn → JLU token mapping table** and the
  guardrail greps for the reverted `tokens.css` injection — live in
  [COMPONENT_GUIDELINES.md → „Generating a component with the shadcn CLI"](./COMPONENT_GUIDELINES.md#generating-a-component-with-the-shadcn-cli).
  One copy, deliberately: a mapping restated in two files is a mapping that
  goes stale in one of them.
- Internal imports may use the `@/*` alias (`@/lib/utils`, `@/components/x`),
  which is what the generator emits; existing files use relative paths and
  both resolve. `vite-plugin-dts` rewrites the alias to a relative path in the
  published `.d.ts`, so it never reaches consumers — verified, do not
  "simplify" this away.
- `cva` variant maps live in a sibling `*-variants.ts` file (see
  [`button-variants.ts`](../src/components/button-variants.ts)), not in the
  component file, to satisfy react-refresh's "only export components" rule.

### What exists

Every component, layout primitive and template is listed, with what it is for and its props, on
Storybook's generated
[Components overview](https://ki4jlu.github.io/Design-System/?path=/docs/components-overview--docs),
read from the source's JSDoc and types; hooks and functions are on `Foundations/Utilities and
hooks`. What is deprecated, since when, what replaces it and when
it goes: [Deprecated APIs](https://ki4jlu.github.io/Design-System/?path=/docs/deprecated-apis--docs),
generated from the `@deprecated` notes. When a component appeared or changed: the changelog (§7).

### Layout primitives (`src/components/`, Storybook `Primitives/`)
Layout values come **only** from tokens (spacing `stack-*`/`gutter`/
`margin-page`, the page widths `--max-width-container-max`/`-content`/
`-reading`, radius, colors) — no raw pixel values.

### Page templates (`src/templates/`)
One template per page category of the migration order — real importable
components (`AppShellLayout`, `AuthLayout`, `DashboardLayout`,
`WidgetChatLayout`, `TableLayout`, `SectionedGridLayout`, `GridLayout`,
`PageLayout`). Rules:

- **Two kinds of template, and the difference is not size.** Most templates are
  page *content* and hang into `AppShellLayout` as `children`
  (`DashboardLayout`, `TableLayout`, `WidgetChatLayout`,
  `SectionedGridLayout`, `GridLayout`, `PageLayout`) — their own landmark is a `<section aria-label>` inside
  the shell's one `<main>`. `AppShellLayout` is the other kind: it **brings the
  chrome** of its screen, so it is never nested in another frame: nested, the
  screen would show two sets of chrome columns and two `<main>`s. A screen
  with two side columns (JustRAG's topic view) is `AppShellLayout` with a
  `rightPanel`, not a template of its own (the former `WorkspaceLayout` and
  its mapping: [CHANGELOG-ARCHIVE.md](./CHANGELOG-ARCHIVE.md), KI-846). `AuthLayout` stands outside the shell
  altogether: sign-in pages carry no app chrome. The deciding question for a
  new template is „does it bring the chrome, or fill a slot", and its MDX has
  to answer it. **This is the one full statement of the rule**; template
  MDX pages and `COMPONENT_GUIDELINES.md` point here instead of restating it.
- **Layout lives here, and only what JustRAG uses.** JustRAG builds every view
  from these templates and `ChatStage` and keeps no layout of its own: no
  geometry in its stylesheets, no selector on a DS `data-slot`, no DS layout
  variable (`--chat-*`, `--app-shell-*`) — its CI enforces that
  (`web/src/test/layoutGuard.test.ts`). A layout JustRAG needs is built here,
  with a story that shows JustRAG's real composition; a layout JustRAG no
  longer uses is removed. `WidgetChatLayout` is kept for JustRAG's planned
  embeddable chat widget.
- Templates are **layout composition only**: slots (`ReactNode` props) for
  injected content, no business logic, no data fetching. `SectionedGridLayout`
  is the overview/browse page category — a stack of collapsible sections, each
  holding a `Grid` of cards, with an optional `PageHeader` above. It is page
  *content* (hung into `AppShellLayout` as `children`, like `DashboardLayout`),
  and it takes its sections **as given**: grouping, sorting and „is this
  section empty" stay in the app, which is why the section body is a
  three-way union (`items` + optional `createCell` · `emptyState` · free-form
  `body`) instead of a derivation over `items`.
- **Collapsible sections are ARIA disclosures, not an `Accordion`.** The
  headings of `Accordion` are always `<h3>`, and those of `SectionedGridLayout`
  follow its `headingLevel`:
  `isOpen`/`onOpenChange` per section are controlled by the app (as with
  `SidePanel` and `AppShellLayout`'s columns, and deliberately without a
  `defaultOpen`),
  the trigger sits inside the `<h2>` (APG's accordion markup) and carries
  `aria-expanded` + `aria-controls`. The referenced panel element is **always**
  in the DOM — an `aria-controls` that resolves only while open is a dangling
  reference — while its children are unmounted on collapse (the source
  implementation's data re-read hangs off that mount, the opposite trade-off to
  `SidePanel`'s). The panel is deliberately no `region`: APG warns against
  landmark proliferation, so the template contributes exactly one landmark,
  its own `<section aria-label>`.
- Responsive behavior lives **inside** the template (sidebar collapse, grid
  breaks, mobile action stacking) — consuming apps write no breakpoint ladders.
  Which *mechanism* the template uses is its own choice: CSS wherever CSS can
  do it, and a **single** JS media query where the arrangement genuinely
  differs rather than merely narrowing. `AppShell` is the one case so
  far — below `md` the page stays on screen with the columns as drawers over
  it, a column ignores its collapse state and loses its collapse control, and
  none of that is expressible as a class on the same markup. There is one
  `matchMedia` boundary in this package, not two: `DESKTOP_QUERY` in
  `src/lib/pane-layout.ts`, Tailwind's own `--breakpoint-md` (`48rem`); a second, differing
  breakpoint anywhere in a template is a review FAIL. The consumer still writes
  no ladder — it passes the current pane as a controlled prop.
- **A dimension a template constrains on an *inner* element needs a prop.** A
  consumer's `className` merges into the template's **root**, so any `max-w-*`,
  height or gap that sits deeper is unreachable from every call site — and it
  fails *silently*, as a layout that simply looks wrong. `AuthLayout` had
  exactly this (`max-w-md` on the inner column) and legal pages adopting it
  dropped from 720px to 448px unnoticed; it is now the `width` prop
  (`auth-layout-variants.ts`). Prefer the named prop over a
  `stackClassName`-style passthrough: a second class surface re-opens what
  `layout-only-classname` exists to close, and that rule cannot see arbitrary
  values on composition components, so the passthrough would be unpoliced. The
  check for a new template: does `className` reach every dimension the template
  fixes? Where it doesn't, name the choices as variants. Templates whose width
  comes from `Container` (`TableLayout`, `DashboardLayout`) are
  fine — `className` merges onto the same element that carries the `max-w-*`.
- **Who renders the page heading is one rule for all templates, and the level
  is the call site's.** A template renders its `title` as a real heading
  element; `headingLevel` (`1`–`6`, type `HeadingLevel`) says where in the
  outline it sits, defaulting per template to exactly what it rendered before
  the prop existed. A template with a second heading role *derives* it
  (`SectionedGridLayout`'s sections are `headingLevel + 1`) and never hardcodes
  a second level; a template with no `title` prop contributes no heading, and
  its text slots (`AppShellLayout.pageLabel`) are chrome, not the page heading
  — and since 0.29.0 that slot may be left out entirely (the bar then renders
  no element for it), which changes who *shows* the title, never who owns it.
  A new template answers this in its MDX. The rule, the reasoning and the
  frozen per-template defaults live in one place —
  [COMPONENT_GUIDELINES.md → „Page headings: who owns
  them"](./COMPONENT_GUIDELINES.md#page-headings-who-owns-them) — because the
  four-way split it replaced was the cost of never writing it down.
- **A template does not decide which controls belong in its chrome — it opens
  the position.** A control a template mounts by itself can be neither moved,
  suppressed, localized nor addressed by the app, and the app has no way to
  add a second one beside it. `AppShellLayout` hardcoded a `<ThemeToggle />`
  in its page-label bar and hit all four at once (KI-784): one consumer wanted
  the toggle in its user menu, another wanted a search field in that bar, a
  third needed an `id` on it, and its four label props were unreachable from a
  bilingual app. The fix is a `ReactNode` slot (`headerActions`) and **no**
  fallback content — a "render the toggle when the slot is empty" default
  would have kept exactly the case the slot exists to solve (the app that
  wants the position *empty*) impossible. The slot inherits the position's
  rules, heading ownership included: chrome stays chrome.
- **A chrome position keeps its geometry when it is empty.** Making a slot
  optional is additive; making the *box* around it disappear is not. Consumers
  measure a chrome bar's height once and position their own overlays against
  it (JustRAG derives `top: 68px` from `AppShellLayout`'s 56px page-label bar),
  so a bar that collapsed once every slot in it was omitted would move their
  UI without any call site changing a line — a breaking change arriving
  through an *unchanged* call site, which is the kind that is found in
  production. Rendering nothing for the missing content and keeping the
  position is the default (0.29.0, `pageLabel`); removing the position is a
  separate, explicitly migrated decision.
- **A control that belongs to a *component* the template composes is
  forwarded, not re-slotted.** The previous rule is about a position the
  *template* would otherwise fill with an opinion of its own. Where the
  component already owns the control — `SidePanel`'s collapse toggle, which
  has to survive collapsing and carries `aria-expanded` + `aria-controls` on a
  body id minted inside it — a template-level slot would re-open exactly
  the question the component closed, one level higher, and could not reach the
  id at all. `AppShellLayout` therefore forwards the column's state and labels
  instead of slotting a control (0.28.0, KI-793; since 0.30.0 the column is a
  `SidePanel` and the props are `leftOpen` / `onLeftOpenChange` /
  `collapseLabel` / `expandLabel`), and it `Pick`s the four narrow-screen tab
  props straight from `AppShellProps`: same names, same descriptions, nothing
  to drift. The test for which rule applies is „who owns the control", not „is
  it in my subtree".
  **Since 0.31.0 the navigation moves into the collapsed rail** — the same `nav`
  node, mounted once, as `content` while `leftOpen` and as `collapsedPreview`
  otherwise, so minimising shrinks the column to icons instead of emptying it.
  Below `md` the column, now a drawer, still ignores the collapse state entirely.
  **Since 0.36.0 the same rule covers the column's width**: `leftWidth` and
  `leftResize` are forwarded flat, in the spelling of the column's other props,
  and `leftResize` is typed as `AppShellPanel["resize"]` rather than re-spelled,
  so the template's surface cannot drift from the component's. Until then the
  nav column was `AppShell`'s 256 default and nothing else — a consumer could
  hand the *right* column a whole `AppShellPanel` (`rightPanel`, width and
  resize included) but had no way at all to widen the left one, which is what
  forced JustRAG's KB screen to shrink its right column to match (KI-94). Both
  props are optional and default to the component's behaviour, which is the
  condition the next sentence states.
  Forwarding is only additive as long as the props stay optional and keep the
  component's defaults — a forwarded prop with a new default at template level
  is a behaviour change in disguise.
- **A template that composes a component with labelled controls forwards those
  labels too.** The defaults are German; an app that cannot reach them ships
  German strings it never chose. Where the consumer can construct the
  component itself, deleting the mount is the better fix (0.26.0's
  `ThemeToggle`) — where the template owns the instance, forwarding is the
  only route (0.28.0's `collapseLabel`/`expandLabel`).
- Apps **import** templates; they never rebuild a page skeleton. If a template
  doesn't fit, extend it here (owner review), don't fork it in the app.
- Each template has a story under `Templates/` (content composed from existing
  component stories via portable stories) and an MDX page documenting slots,
  responsive behavior, and do's/don'ts.

### Tooling & enforcement
- **Lint gate** — the shipped ESLint plugin
  ([`eslint-plugin/index.js`](../eslint-plugin/index.js), exported as
  `@ki4jlu/design-system/eslint-plugin`):
  - `design-system/no-hardcoded-colors` (**error**) — blocks raw Tailwind
    palette utilities (`bg-blue-500`, `dark:text-green-400`) and hex classes
    (`bg-[#1e1e2e]`). Genuine exceptions need an `// eslint-disable-next-line`
    **with a reason**.
  - `design-system/no-raw-ui-elements` (**warn**) — surfaces raw
    `<button>`/`<input>` that should be `Button`/`Input`. Warn, not error,
    because some low-level controls (dropdown internals, range/color inputs,
    textareas) legitimately stay raw.
  - `design-system/layout-only-classname` (**warn**) — flags skin classes
    (positive paddings, font sizes/families, line-height, wrap/truncate) in
    `className` on design-system controls. Encodes guideline rules 4 and 5:
    looks belong in variants; controls are never shrunk to fit. `p-0` and
    padding on `variant="inline"` fields are allowed.
  - `design-system/no-page-header-actions` (**error**, 0.121.0) — no
    `actions` on `PageHeader`: the page's controls go into a `PageToolbar`
    under the header.
  - `design-system/no-masked-placeholder` (**error**, 0.120.0) — a
    `placeholder` is never a row of mask characters (`••••••••`, `********`):
    it reads as a filled-in password. A secret field has no placeholder; the
    label or help text says what belongs in it.
- **Component workbench & docs** — Storybook (`npm run storybook`): autodocs
  props tables, a11y addon, MDX pages (Introduction / Tokens / Theming), theme
  toolbar switching light/dark/system live via the real ThemeProvider.
  CI publishes the build of `main` to GitHub Pages —
  <https://ki4jlu.github.io/Design-System/> (public) — once `verify` is green.
- **Review gate** — [`.github/CODEOWNERS`](../.github/CODEOWNERS).
- **Visual regression** — **not automated yet.** The only check on rendering is
  manual both-theme QA (§3), performed by the reviewer before a PR is approved.
  Chromatic was wired up but never activated (no project token), which meant a
  green check that had never rendered a pixel; it was removed rather than left
  as a false gate.

  The planned replacement is self-hosted and needs no third-party service: the
  Storybook stories already run in real Chromium via
  [`@storybook/addon-vitest`](https://storybook.js.org/docs/writing-tests/integrations/vitest-addon)
  and `@vitest/browser-playwright`, and CI already installs that browser — so
  Vitest 4's `toMatchScreenshot()` can diff against baseline PNGs committed to
  the repo. Baselines must be generated in CI (or a container matching it), not
  on a developer machine: font rendering differs between macOS and Ubuntu and
  would make every local baseline fail in CI.

  When it lands, template stories must keep being snapshotted in the mode
  matrix that Chromatic covered — **light/dark × 1280 px/390 px** — so layout
  regressions are caught at the **composition** level, not only per component.
  390 px is below `md`, where the shell keeps the page on screen: the left
  column is a drawer, the right card a bottom sheet.

---

## 5. Accessibility (requirement, not follow-up)

Minimum bar for every shared component:
- WCAG-compliant contrast (both themes)
- Full keyboard navigation
- Visible focus indicator (use `focus-ring` token). Exception, by decision (0.63.0): text fields match `:focus-visible` on every click, so at contrast `normal` their cue is the caret alone; `medium` adds a `primary/10` halo (`--field-focus-halo`), `more` the forced outline
- Accessible dialog behaviour: focus trap, escape to close, correct ARIA roles
- Proper form labels + validation messaging (`aria-invalid` / `aria-describedby`)

---

## 6. Contribution Process

**Adding/changing a token**
1. Add the primitive (if a new raw value) to the `:root` block.
2. Add/point the semantic token in `@theme` at that primitive.
3. Provide the dark-mode value in the `[data-theme="dark"]` block.
4. Say what consumers have to do in the PR's `**Consumers:**` paragraph (§7). PR requires owner approval.

**Adding a component / variant**
1. Prefer `npx shadcn@latest add <component>` (wired via `components.json`;
   writes flat into `src/components/`), then work through the **post-generation
   checklist** in
   [COMPONENT_GUIDELINES.md](./COMPONENT_GUIDELINES.md#post-generation-checklist)
   — it is the canonical, ordered list (token mapping, reverting the
   `tokens.css` injection, the Radix import swap, the `*-variants.ts` split,
   story/MDX/test, both-theme QA) and covers steps 2–4 below for generated
   components.
2. Meet the accessibility bar (§5). Add a test where behaviour is non-trivial.
3. Add a `*.stories.tsx` next to the component (Storybook is the documentation).
4. New variants need explicit owner review.

**Adding a template (`src/templates/`)**
1. Compose **only** layout primitives + existing shared components; layout
   values only via tokens. Single responsibility: slots in, skeleton out — no
   business logic.
2. Responsive behavior (breakpoints, collapse) belongs inside the template.
3. Add two stories under `Templates/` (owner decision, 2026-12-13):
   - **`Anatomy`**: `TemplateAnatomy`, a named placeholder in every slot, with
     `showsEverySlot` as its check. The slots are read from the template's props:
     a prop of type `React.ReactNode`, or one whose comment carries `@slot`
     (content inside a structure, such as `sections`). Declare `children` with a
     comment too.
   - **`Example`**: one neutral app in English, branded „JLU App", with the
     content in the story's `args` so the toolbar's „Slots" toggle can mark it.

   Plus an MDX page: `SlotsTable` and `OptionsTable` for the props (generated
   from their comments, never typed), and by hand only when to use it,
   responsive behavior and do's/don'ts.

   **A product's real screens are no template stories.** They live in
   `src/examples/<product>/` under `Examples/<product>/`, in the product's own
   language. JustRAG's are under `Examples/JLU Atlas/`, the name it takes with
   its next major release.
4. **No template is used in an app before its PR is reviewed** (CODEOWNERS
   requests the owner). Check it by hand in **both themes and at both widths**
   (desktop and below `md`, where the columns become drawers) — until the snapshot
   suite in §4 exists, that manual pass is the only thing standing between a
   layout regression and a release. Both-theme visual QA (§3) applies.

**Deprecating an API** (an export, or a prop of an exported component)
1. Write the note as `@deprecated <since> — <what to use instead>. Removed in <version>.`
   The owner sets the removal version, by hand, for each deprecation.
2. Run `node scripts/deprecations.mjs`: it writes `eslint-plugin/deprecations.json`,
   which the lint rule `design-system/no-deprecated` and the Storybook page
   „Deprecated APIs" read. A test fails when the file is stale, when a note
   does not follow the form, and once the package version reaches a removal
   version while the API is still there.
3. Whether a consumer still uses the API decides nothing: JustRAG is not the
   only possible user of a component.

**Retiring a term** (an app that is no consumer any more, an old name)
- Add it to [`src/docs/retired-terms.json`](../src/docs/retired-terms.json) with a
  pattern and the reason. A test, and a check on every pull request, fail where it
  still appears; only the changelog archive keeps it.

**Adding a pattern or design rule** (how components are combined)
- Follow [PATTERN_GOVERNANCE.md](./PATTERN_GOVERNANCE.md): a record in `rules/` with status
  `proposed`, the owner's decision, the enforcement level; then `node scripts/rules.mjs`.

**Docs language** (developer decision, 2026-09-30; widened 2026-11-24)
- **All developer-facing prose is English**: MDX pages, `docs/`, the README,
  and story or source JSDoc and comments.
- **Product text stays German**: demo content in component stories and in
  `Examples/` (titles, menu items, sample data), component default labels
  („Schließen"), and the tests that assert them. They show what the product
  says, not how the system works. Stories under `Templates/` are the exception:
  their neutral example is English, since it belongs to no product.
- The [changelog archive](./CHANGELOG-ARCHIVE.md) stays as written: it is
  history, whatever its language.

---

## 7. Versioning & Changelog

Semantic versioning. A release is a `v*` tag on `main`; the release workflow
also publishes it to GitHub Packages. Consumers pin the tag
(`github:KI4JLU/Design-System#<tag>`, as JustRAG does) — see the README.

### Changelog

The changelog is generated, never written: `scripts/changelog.mjs` (`npm run changelog`) builds
`CHANGELOG.md` from the merged pull requests, one section per release tag, one line per pull
request. The publish workflow runs it, ships the file in the package and puts the release's
section on its [GitHub Release](https://github.com/KI4JLU/Design-System/releases). It is not
committed, so there is no copy to go stale.

So a pull request carries its own entry:

- **The title is the line.** It follows the commit format; a release PR ends in its version
  (`feat(popover): InfoHint, size md; 0.135.0`).
- **A `**Consumers:**` paragraph** in the body, when a consumer has to do or know something:
  a migration, a new lint rule to switch on, a changed default. It is copied under the title as
  it stands, up to the next blank line. Leave it out when there is nothing to say. The pull
  request template has the slot.

Entries up to 0.137.0 were written by hand; they are in
[CHANGELOG-ARCHIVE.md](./CHANGELOG-ARCHIVE.md) and are not edited.

### Distribution — open follow-up: publish to npmjs.com

Consumers currently install from git (README). That works everywhere without a
token, but costs a build on install and requires `git` in the build image.
Publishing to the public npm registry would be strictly better for every
consumer. Not done yet because it needs an account action nobody has taken:

1. Create the `@ki4jlu` organisation/scope on npmjs.com.
2. Add an automation access token as the `NPM_TOKEN` repository secret.
3. Switch `publishConfig.registry` in `package.json` to
   `https://registry.npmjs.org`, and point `registry-url` +
   `NODE_AUTH_TOKEN` in `.github/workflows/publish.yml` at it.

Until then the git path carries us; keep the README's git section first.

---

## Roadmap

| Phase | Scope |
|-------|-------|
| **0–4** *(done, before the extraction)* | Token layering, core components, full app migration, theming, governance + enforcement tooling. |
| **5 — Extraction** *(done: v0.1.0, this repo)* | Tokens + component lib + eslint plugin extracted to `@ki4jlu/design-system`, published via GitHub Packages, documented with Storybook. |
| 6 — Growth *(ongoing)* | Components and layouts as JustRAG needs them; the design system keeps only what JustRAG uses. Open: automated visual regression (§4) and publishing to npmjs.com (§7). Style Dictionary only if non-Tailwind targets appear. |
