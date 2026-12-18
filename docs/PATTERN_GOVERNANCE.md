# Pattern Governance — design, decide, enforce

Status: **the registry exists** (2026-12-18); the constrained dialog of the pilot (§8) does not.
This page tells agents how design patterns and design rules are proposed, decided and enforced
across every product that consumes `@ki4jlu/design-system`. Where a part is still planned, the
section says so; do not claim it exists until it does.

Ownership and the token/component contribution steps stay in
[DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) (§1, §6). This page adds the layer above them: **rules about
how components are combined** (where actions go, how a dialog header is built, …).

---

## 1. Why

A rule that only lives in prose is not followed. The trigger case: JLURAG's `MembersModal` placed
the primary "Hinzufügen" button next to the dialog header in a hand-built row, although actions
belong in the dialog footer. Nothing stopped it — `DialogHeader`/`DialogFooter` are open `div`s that
accept any children, `DialogFooter` was never used in JLURAG, and the rule existed only as an example
snippet in [COMPONENT_GUIDELINES.md](./COMPONENT_GUIDELINES.md#dialog). Agents follow APIs and lint
errors reliably and long prose much less so; this system is built around that fact.

## 2. Reference models (what we borrow)

There is no single standard; this system combines established parts:

| Concern | Borrowed from | What we take |
|---|---|---|
| Decision process | GOV.UK Design System contribution model | Staged proposals, acceptance criteria: *useful, unique, usable, consistent, versatile* |
| Decision records | Architecture Decision Records (Nygard) | Status / context / decision / consequences, one record per decision |
| Pattern pages | GOV.UK, Carbon, Material, Atlassian | *When to use / When not to use / How it works / Do & Don't / Accessibility* |
| Vocabulary | Atomic Design (Frost) | Tokens → components → **patterns** → templates |
| Team model | EightShapes team models (Curtis) | Centralized, single decider |

Our own addition is the **enforcement ladder** (§5): published models leave enforcement vague.

## 3. Roles

- **Decider:** the design-system owner (see DESIGN_SYSTEM.md §1). Only the owner moves a rule to
  `accepted` or `deprecated`.
- **Agents** may find gaps, draft records, build do/don't stories and propose enforcement. An agent
  never accepts a rule, and never treats a `proposed` rule as binding.

## 4. The rule record

Every rule has an ID (`<AREA>-<NN>`, e.g. `DLG-01`, `CMP-03`) and exactly one record, the file
`rules/<ID>.md`. An ID is never reused. The record is a front matter of `key: value` lines (a value
goes on over lines indented by two spaces), then the rule's details — when to use it, when not,
examples — as Markdown:

```
---
id:              DLG-01
title:           Dialog actions live in the footer
status:          proposed | accepted | deprecated
rule:            one sentence, testable
why:             one or two sentences, hand-written
enforcement:     api | lint | runtime | visual | review-only   (strongest that applies)
lint:            design-system/<rule>                           (when a lint rule carries it)
severity:        error | warn | off   (with lint; default error — its level in the plugin's
                 configs.recommended; off keeps it out, e.g. when another rule reports the same)
enforcementNote: what carries it; for review-only, why nothing stronger fits
decided:         <date>          (accepted or deprecated only)
decidedIn:       <PR or commit>  (accepted or deprecated only)
supersededBy:    <ID>            (deprecated only, optional)
---
```

**Do / Don't** are stories tagged `rule:<ID>` and `do` or `dont` (plus `!dev` and `!autodocs`,
so they stay out of the sidebar and the component's docs), next to the component's other stories.

**Generated from the records (`npm run generate`) — never edit these by hand:**

- `eslint-plugin/recommended.json`, the rules and severities of the lint plugin's
  `configs.recommended`: every accepted record's `lint` at its `severity`.
- `rules/INDEX.md`, the compact index (ID, title, status, enforcement, lint rule, the rule
  sentence) for agents and reviews. Consumer repos reference it from
  their CLAUDE.md (`node_modules/@ki4jlu/design-system/rules/INDEX.md`; the records ship in the
  package), not the full records.
- The Storybook page **Rules**: the same index, then every record in full as its own section
  (anchor `#<id>`), with its do / don't stories rendered side by side, found by their tags in
  Storybook's index.

`src/docs/rules.test.ts` fails when a record is invalid (keys, status, enforcement, a decision on a
proposed rule, a review-only rule without its note), an ID is used twice, the index is stale, a
story tag names no record, or the lint plugin and the records disagree (§5).

## 5. Enforcement ladder

Every accepted rule names the strongest level that can carry it:

1. **api** — a constrained component owns the layout, so the wrong arrangement cannot be written
   (e.g. a dialog taking `eyebrow`, `title`, `description`, `actions` and rendering header and
   footer itself). The primary tool. Open primitives stay available as a documented escape hatch.
2. **lint** — a rule in `@ki4jlu/design-system/eslint-plugin`. Every message of it ends with the
   record's ID (`… [PAG-01]`) and its `meta.docs.url` is the record; the record's `lint` names the
   rule back. One lint rule enforces one record. A new rule's record sets `severity: warn` for its first
   release; then the owner raises it to `error`.
3. **runtime** — a development-only `console.warn` with the rule ID, for cases lint cannot see
   (wrapped components, computed children).
4. **visual** — story/screenshot tests on the canonical do-stories.
5. **review-only** — checked in code review against the index. This is **debt**: a rule may be
   accepted at this level only when the record says why nothing stronger fits, and it stays
   visible in the index as such.

**Today:** every rule of the ESLint plugin cites its record. Constrained patterns exist for some
areas (`SettingsDialog`, `AppShellLayout`, `ChatStage`). `Dialog` itself is fully open; the accepted DLG-01 and
DLG-02 have lint rules (`dialog-actions-in-footer`, `dialog-header-content`) that a consumer
switches on in its own config; JustRAG has not yet.

## 6. Lifecycle

| Stage | What happens | Artifact |
|---|---|---|
| Intake | A defect or need appears in a product. First question: which rule was missing, or not enforced? | DS board card |
| Design | Draft record + do/don't stories; design the constrained API if the primitives cannot express the pattern | `dev/<topic>` branch or card, Storybook preview |
| Decide | Owner sets `accepted` (or rejects with the reason on the card) | PR approval = decision log |
| Enforce | Rule ships with its enforcement in a DS release; the PR's **Consumers:** paragraph names the rule change by ID, and the generated changelog takes it from there | Release |
| Migrate | Each consumer (today JustRAG) gets one card to comply | Product board cards |
| Audit | On demand, in an interactive session: scan a consumer for violations of accepted rules, findings become cards | Card per finding batch |

Per CLAUDE.md, defects in style or layout are fixed **in the design system**, never worked around in
a consumer.

## 7. What agents do with this today

- **Building UI in a consumer:** prefer a constrained pattern where one exists. With open
  primitives, follow the accepted rules (`rules/INDEX.md`) and COMPONENT_GUIDELINES.md's examples.
- **Spotting a pattern defect:** report it as a candidate rule (proposed ID, one-sentence rule,
  where it was seen) on a DS card. Do not invent a local workaround.
- **Writing a rule:** add `rules/<ID>.md` in the §4 format with `status: proposed` and no
  decision, propose the strongest feasible enforcement level, and run `node scripts/rules.mjs`. Do
  not mark anything `accepted`; the owner does, with the date and the PR.
- **Claiming a rule exists:** only for records that are actually in `rules/`. Cite it by its ID.

## 8. Pilot

1. **Done:** the registry (records in `rules/`, the generated index and `Rules` page), with
   `DLG-01` (actions in the footer) and `DLG-02` (header = eyebrow / title / description) as
   records enforced by lint, with do / don't stories; both accepted on 2026-12-18.
2. A constrained dialog pattern that renders header and footer itself. Name and API are still open
   — `// TODO: not yet decided`.
3. Migrate JustRAG. Both lint rules report nothing in it (2026-12-18), but `SourceDetailsModal`
   puts its actions in the toolbar of a `PreviewHeaderBand`, which lint cannot see: open.
4. **Done:** the standing guideline rules moved into records with IDs. Where the docs named no
   date, `decided` is the date the rule entered the guidelines on `main` and `decidedIn` that
   commit or PR; the hover rule (`ACT-02`), still marked proposed there, stayed `proposed`.

Open question: whether a Figma library becomes the design stage, with Storybook as the enforcement
source of truth, or Storybook serves both — `// TODO: not yet decided`.
