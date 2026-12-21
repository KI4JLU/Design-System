# Roadmap — one source, everything generated

Status: **built** (2026-12-18): all eight phases. Open: the decisions listed below.

This page says where the design system is going and in which order. Each phase lists what counts
as done. Do not describe a phase as existing until it does.

## Ground rule

**Every fact has exactly one source. Everything else is generated from it, and CI fails when a
generated file is out of date.** Hand-written documentation is kept to the minimum that cannot be
derived.

Why: the repo has needed two manual deprecation scans so far, because the same fact was written
down in several places and the copies went stale. That must not be needed a third time.

The pattern already exists once: [`scripts/icon-usage.mjs`](../scripts/icon-usage.mjs) generates
the data behind `Foundations/Icons`, and `src/docs/icon-usage.test.ts` fails when a component's
icons and the generated file drift apart. This roadmap extends that pattern to everything else.

## Where we stand

The plan follows a comparison with the QuantumBlack Design System
([repo](https://github.com/mckinsey/quantumblack-design-system),
[site](https://designsystem.quantumblack.com/)) on 2026-12-12.

- **Ahead:** component depth, releases and changelog, token enforcement (the ESLint plugin), tests
  (stories run in Chromium).
- **Behind:** documentation structure for humans, a machine-readable surface, and a layer for
  agents that build with the system.

Their docs site is generated from data, so every component page has the same skeleton. Ours is
Storybook with 19 hand-written MDX pages for 125 component story files (0.129.0); the rest is
autodocs. Our
written pages carry more guidance than theirs; the gap is uniformity and lookup, not depth.

We keep Storybook and the npm package. Parity comes from generating the pages, not from a custom
site or a shadcn registry.

## Sources of truth

| Fact | Single source | Copies to remove |
|---|---|---|
| Tokens: names, values, purpose | `src/tokens.css`, with a purpose comment per token | none left |
| Component: description, props, variants | JSDoc and types in the component file | none left |
| Template slots | the template's props typed `ReactNode` or marked `@slot` | none left |
| Examples and usage | stories | none left |
| Since-version, deprecated, replacement, removal | `@deprecated` notes in source | none left |
| Changelog | merged pull requests: title and `**Consumers:**` paragraph | none left (the old one is `docs/CHANGELOG-ARCHIVE.md`, history) |
| Rules and patterns | one record per rule in `rules/`, format of [PATTERN_GOVERNANCE.md](./PATTERN_GOVERNANCE.md) §4 | none left |
| Install and setup | `README.md` | none left: `Introduction` and `Installation` render its sections |

## What gets generated

One manifest (JSON), built from the sources above, feeds every output. The manifest is independent
of any tool: Storybook, a later docs site or an MCP server are renderers of the same data.

- **For people, in Storybook:** component pages from one skeleton, a components overview, the
  tokens page with swatches, template anatomy and slot tables, the changelog, the rule index, a
  page of deprecated APIs.
- **For agents:** an `AGENTS.md` routing table in this repo, and flat token and component
  references in a consumer skill. The skill, the rules and the manifest ship inside the npm
  package, so an agent working in a consumer can read them from `node_modules`; `AGENTS.md` does
  not.
- **For enforcement:** ESLint rules that cite rule IDs, and a rule that flags use of `@deprecated`
  APIs in a consumer.

## What stays hand-written

Only what cannot be derived:

- **Why** a decision was made.
- **When not** to use a component or pattern.

Each is one or two sentences and lives next to what it describes: in JSDoc or in a rule record,
never in a separate overview file.

"How to use it", "where it is used", "do" and "don't" are not prose. They are stories and a usage
scan: a do/don't story is code, so it stops compiling or fails its test when the API changes.

## Vocabulary

| Term | Meaning |
|---|---|
| **Template** | A page layout with slots and no product content, e.g. `PageLayout`. Lives in `src/templates/`. |
| **Anatomy** | A view of a template with every slot drawn as a labelled placeholder. |
| **Pattern** | A rule about how components are combined, smaller than a page. |
| **Example screen** | A template filled with a product's real content. |

## Phases

### 1. Manifest and drift gate

**Built** (2026-12-18).

- Storybook writes its own manifest (`features.componentsManifest`); the pages read it at render
  time, so there is no file to go stale.
- For agents, `manifest/design-system.json` is generated from the source (both entry points: every
  export, component props, template slots, tokens, deprecations) and ships in the package as
  `@ki4jlu/design-system/manifest.json`.
- Every committed generated file has a test that fails when it is stale: `docs/TOKENS.md`,
  `eslint-plugin/deprecations.json`, `manifest/`, the consumer skill's references, `rules/INDEX.md`.
  `npm run build` fails when a declaration path in `package.json` is missing.

### 2. Tokens

**Built** (2026-12-16).

- Every semantic token in `src/tokens.css` has a sentence on what it is for, or takes it from the
  token it belongs to (`on-primary` from `primary`).
- The `Tokens` page reads the stylesheet as it loads: light and dark samples, the utility, the
  contrast of text on its colour, and samples for type, spacing, widths, radius and elevation.
- [TOKENS.md](./TOKENS.md) is generated from the same source and replaces the cheat sheet in
  `COMPONENT_GUIDELINES.md` and the token list in `DESIGN_SYSTEM.md` §2. It is the first committed
  generated file with a check: `src/docs/tokens.test.ts`.

Done when: adding a token to `tokens.css` makes it appear on the page with no other edit.

### 3. Templates and example screens

Decided 2026-12-13. It replaces the rule "template stories are generic but show JustRAG's features
by default".

| Layer | Content | Branding | Storybook section |
|---|---|---|---|
| Template | generated anatomy, generated slots table, one neutral example in English | "JLU" and "JLU App" | `Templates/` |
| Example screens | the product's real screens, German content, product features | "JLU Atlas" | `Examples/JLU Atlas/` |

- The existing JustRAG stories and their interaction tests move to `Examples/JLU Atlas/`. They are
  moved, not rewritten. "JLU Atlas" is the name JustRAG takes with its next major release.
**Built** (2026-12-16).

- **Slots are read from the template's props**, not from `data-slot`: that attribute names the parts
  of a component (`page-toolbar-actions`), and most templates have few of them. A prop of type
  `React.ReactNode` is a slot; a prop that holds content inside a structure says `@slot` in its
  comment.
- Every template has an `Anatomy` story (a named placeholder per slot), a slots table and a props
  table generated from the comments, and a neutral `Example`. A slot missing from the anatomy fails
  its test.
- "Slots" in the toolbar outlines and names the same slots over the content of a template's story.
- `Templates/Native shell` shows the neutral app in a desktop window.
- JustRAG's screens are in `src/examples/jlu-atlas/`.

Done when: every template has an anatomy, a slots table and a neutral example, and no story
under `Templates/` carries product content.

### 4. Component pages

**Built** (2026-12-18).

- One page skeleton for every component (`src/docs/component-page.tsx`): description, primary
  example, props (the parts' too, through `subcomponents`), guidance where a guide exists, then
  the other examples.
- The MDX guides keep only guidance (2,010 lines removed, 8 guides deleted). The sentence that says
  what a component or template is for is JSDoc; `npm run build-storybook` fails without it.
- Stories forced to the dark theme are checks, not examples: they stay off the docs pages.

### 5. Delete the duplicates

**Built** (2026-12-18).

- `CHANGELOG.md` is generated from merged pull requests when a release is published (owner
  decision 2026-12-18: title plus the body's `**Consumers:**` paragraph) and goes on the GitHub
  Release. The hand-written changelog is `docs/CHANGELOG-ARCHIVE.md`.
- The inventory tables in `DESIGN_SYSTEM.md` §4 are gone; their links lead to the generated pages.
- A CI check fails on retired terms (`src/docs/retired-terms.json`).

### 6. Rules as records

**Built** (2026-12-18).

- The records in `rules/`, a generated `rules/INDEX.md` (shipped in the package) and a `Rules`
  page with each rule's do and don't stories. Every lint message names its rule's ID.
- The pilot rules DLG-01 and DLG-02 are enforced by lint and were accepted on 2026-12-18. The decision dates of most accepted rules are the date the rule first appeared in the
  guidelines; the owner checks them.

### 7. Lifecycle

Moved ahead of phase 4 (owner decision, 2026-12-18): the deprecation scans are the main pain.

**Built** (2026-12-18). JustRAG has the rule on since its PR #387.

- Every `@deprecated` note reads `<since> — <what to use instead>. Removed in <version>.` The
  removal version is computed, not chosen: the first 10th minor at least five minors after
  `since`, written into the note by `npm run generate` (owner decision, 2026-12-21; it replaced
  setting it by hand, decided 2026-12-18).
- `eslint-plugin/deprecations.json` is generated from the notes (`scripts/deprecations.mjs`) and
  checked by a test, which also fails once the package reaches a removal version while the API
  is still there.
- The lint rule `design-system/no-deprecated` reports a deprecated export or prop in a consumer,
  with the replacement and the removal version.
- The page `Deprecated APIs` is generated from the same file.
- Not built: a scan of what a consumer no longer uses. That JustRAG does not use a component is
  no reason to remove it; other consumers may need it.

Done when: a deprecation scan is a CI result, not a manual task.

### 8. Agent layer

**Built** (2026-12-18).

- The consumer skill `skills/jlu-design-system/` ships in the package; its references are generated
  from the manifest, its rules come from `rules/INDEX.md`.
- `AGENTS.md` routes tasks to skills; maintainer skills `import-shadcn-component` and
  `add-template`.
- Eval cases (`npm run eval:skill`, Claude CLI, not part of `npm test`): all passed on 2026-12-18.

## Also on the list

- **Pre-commit hook** for lint and typecheck: built (`.githooks/pre-commit`).
- **Accessibility check:** stays `todo` (no gate that cannot fail). Switched on it fails 59 of 602
  stories; most are `color-contrast` on 13px `text-outline` headings at 4.37–4.49:1, which needs a
  token decision from the owner. The rest come from upstream cmdk and Radix markup.
- **Visual regression:** stays out.

## Open decisions

- **`text-outline` contrast** at small sizes (see "Also on the list"): a token decision, then the
  accessibility check can become a real failure.
- **Repo-wide rename** of "JustRAG" / "JLU RAG" to "JLU Atlas": not ordered. Proposed to happen
  with the product's major release.
- **Figma:** still open in PATTERN_GOVERNANCE.md. Code Connect and token sync only matter if Figma
  becomes the design stage.

## Out of scope

- A shadcn registry or copy-in distribution. The package stays, so that defects are fixed in the
  design system and not edited locally in a consumer.
- A custom documentation site.
- Chart themes, a CDN stylesheet and a playground, unless a product needs them.
