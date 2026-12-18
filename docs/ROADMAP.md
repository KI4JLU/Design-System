# Roadmap — one source, everything generated

Status: **in progress**; phases 2 and 3 are built, parts of 1 and 4 too
(2026-12-16). This page says where the design system is going and in which order. Each phase lists what counts as done. Do not
describe a phase as existing until it does.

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
| Component: description, props, variants | JSDoc and types in the component file | the inventory table in `DESIGN_SYSTEM.md` §4, parts of the MDX pages |
| Template slots | the template's props typed `ReactNode` or marked `@slot` | none left |
| Examples and usage | stories | code snippets in MDX |
| Since-version, deprecated, replacement, removal | `@deprecated` notes in source | changelog prose, the inventory table |
| Changelog | pull requests (source still to decide, see below) | the changelog in `DESIGN_SYSTEM.md` §7 |
| Rules and patterns | one record per rule, in the format of [PATTERN_GOVERNANCE.md](./PATTERN_GOVERNANCE.md) §4 | prose spread over three docs |
| Install and setup | one file | `README.md` and `src/docs/Introduction.mdx`, which contradict each other today |

## What gets generated

One manifest (JSON), built from the sources above, feeds every output. The manifest is independent
of any tool: Storybook, a later docs site or an MCP server are renderers of the same data.

- **For people, in Storybook:** component pages from one skeleton, a components overview, the
  tokens page with swatches, template anatomy and slot tables, the changelog, the rule index, a
  page of deprecated APIs.
- **For agents:** an `AGENTS.md` routing table, flat token and component references, and the
  reference files of a consumer skill. All of it ships inside the npm package, so an agent working
  in a consumer can read it from `node_modules`.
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

- **The manifest is Storybook's own** (found 2026-12-14): `features.componentsManifest` in
  `.storybook/main.ts` makes Storybook 10.6 write `manifests/components.json` — per component its
  JSDoc description, props, stories with their code and the attached MDX page — next to
  `index.json`, in dev and in the build. No generator of ours. `src/docs/catalog.ts` reads both.
- Still to build: the manifest for what Storybook does not know (tokens, rule records, lifecycle
  tags), and a CI check that fails when a generated file that is committed is out of date. Pages
  that read Storybook's data at render time need no such check: there is no file to go stale.
- Still to do: ship the manifest inside the npm package for agents.

Done when: the check runs in CI and fails on a deliberately stale file.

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

Done when: all eight templates have an anatomy, a slots table and a neutral example, and no story
under `Templates/` carries product content.

### 4. Component pages

- One page skeleton: description, usage, examples, when to use, props, accessibility.
- A JSDoc sentence that says what the component is for, **on the component itself** or on the
  stories file's `meta`. Storybook does not read the comment on a `…Props` interface or at the top
  of a file, where many of ours sat. All 134 cards on `Components overview` have a sentence
  (2026-12-15), and `npm run build-storybook` (CI) fails when one has none
  (`scripts/check-catalog.mjs`). Still open: 24 of them take it from their MDX guide's opening.
  It moves into JSDoc when the guides are reduced (next point), not before, so it is never
  written twice.
- The 19 MDX pages are reduced to their guidance; everything derivable comes from the manifest.
- A generated components overview page — **built** (`Components overview`), with `Introduction`
  and `Installation` (the README's sections, rendered from the file).

Done when: every component has a page with the same skeleton and no page repeats a fact that is in
the source.

### 5. Delete the duplicates

- The inventory table in `DESIGN_SYSTEM.md` §4, the hand-written changelog in §7 and the second
  install guide are replaced by their generated versions.
- A CI check for retired terms, such as old consumer names.

Done when: each fact in the table under "Sources of truth" exists once.

### 6. Rules as records

- The pattern registry from [PATTERN_GOVERNANCE.md](./PATTERN_GOVERNANCE.md): one record per rule,
  a generated index, rule IDs in lint messages.
- Do and don't as tagged stories, collected onto the rule's page.
- The existing guideline rules move into records.

Done when: the pilot rules of PATTERN_GOVERNANCE.md §8 are records with enforcement, and the index
is generated.

### 7. Lifecycle

Moved ahead of phase 4 (owner decision, 2026-12-18): the deprecation scans are the main pain.

**Built** (2026-12-18), but consumers still have to switch the rule on.

- Every `@deprecated` note reads `<since> — <what to use instead>. Removed in <version>.` The owner
  sets the removal version by hand for each deprecation (decided 2026-12-18).
- `eslint-plugin/deprecations.json` is generated from the notes (`scripts/deprecations.mjs`) and
  checked by a test, which also fails once the package reaches a removal version while the API
  is still there.
- The lint rule `design-system/no-deprecated` reports a deprecated export or prop in a consumer,
  with the replacement and the removal version.
- The page `Deprecated APIs` is generated from the same file.
- Not built: a scan of what a consumer no longer uses. That JustRAG does not use a component is
  no reason to remove it; other consumers may need it.

Done when: a deprecation scan is a CI result, not a manual task — once JustRAG updates and turns on
`design-system/no-deprecated`.

### 8. Agent layer

- A consumer skill for building product UI with the design system: which template, which
  component, which token.
- `AGENTS.md` with a task-to-skill routing table; maintainer skills for importing a shadcn
  component and for adding a template.
- A small set of evals for the consumer skill.

Done when: the skill's reference files are generated from the manifest and the evals run.

## Also on the list

- **Visual regression** and the **accessibility check** (`a11y.test` is `todo` in
  `.storybook/preview.tsx`) are switched on as real failures, or stay out. No gate that cannot fail.
- A pre-commit hook for lint and typecheck.

## Open decisions

- **Changelog source:** pull-request titles only, or one release-note line per pull request.
  `// TODO: not yet decided`
- **Repo-wide rename** of "JustRAG" / "JLU RAG" to "JLU Atlas": not ordered. Proposed to happen
  with the product's major release.
- **Figma:** still open in PATTERN_GOVERNANCE.md. Code Connect and token sync only matter if Figma
  becomes the design stage.

## Out of scope

- A shadcn registry or copy-in distribution. The package stays, so that defects are fixed in the
  design system and not edited locally in a consumer.
- A custom documentation site.
- Chart themes, a CDN stylesheet and a playground, unless a product needs them.
