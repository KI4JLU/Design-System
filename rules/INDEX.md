# Design rules — index

<!-- Generated from the records in this folder by `node scripts/rules.mjs`. Do not edit. -->

One record per rule: `<ID>.md` in this folder. Only `accepted` rules are binding; a `proposed`
rule waits for the owner's decision (docs/PATTERN_GOVERNANCE.md). Lint messages cite the ID in
brackets, e.g. `[PAG-01]`. The plugin's `configs.recommended` turns every accepted rule's lint
rule on as `error`, or with the severity in parentheses; `off` stays out of it.

| ID | Title | Status | Enforcement | Lint rule | Rule |
|---|---|---|---|---|---|
| [ACT-01](./ACT-01.md) | Delete and remove actions use a destructive variant | accepted 2026-10-21 | review-only | — | Every action that deletes or removes something uses a destructive variant (`ghost-destructive`, `destructive-outline` or `destructive`), never a neutral `ghost` or `outline` with a trash icon. |
| [ACT-02](./ACT-02.md) | Growing on hover — only a colour dot | proposed | review-only | — | A control changes its fill on hover, never its size; the one exception is a round colour dot that is itself the control (`SpeakerColorPicker`). |
| [API-01](./API-01.md) | No deprecated APIs | accepted 2026-12-18 | lint | `design-system/no-deprecated` | A consumer does not use a deprecated export or prop of the design system; it moves to the replacement the deprecation names before the removal version. |
| [CMP-01](./CMP-01.md) | Use shared components | accepted 2026-07-15 | lint | `design-system/no-raw-ui-elements` (warn) | UI is built from the components of `@ki4jlu/design-system` instead of raw `<button>` / `<input>` or ad-hoc card `<div>`s. |
| [CMP-02](./CMP-02.md) | className on shared components is layout-only | accepted 2026-07-16 | lint | `design-system/layout-only-classname` (warn) | `className` on a design-system component sets layout only (width, margins, grid placement, `ml-auto`), never its look (colours, padding, typography). |
| [CMP-03](./CMP-03.md) | Controls are never shrunk to fit | accepted 2026-07-16 | review-only | — | A button's label fits at its stock size — no `leading-tight`, `break-words`, `truncate` or crushed paddings to squeeze it in. |
| [CMP-04](./CMP-04.md) | Premade components first | accepted 2026-10-22 | review-only | — | If a shadcn registry (shadcn/ui, AI Elements, ReUI, or another free registry) has the component, the design system imports it with `npx shadcn@latest add` and changes only what the post-generation checklist allows; it is built from scratch only when no registry has one. |
| [CMP-05](./CMP-05.md) | Hand-built components follow the registry contract | accepted 2026-11-19 | review-only | — | A component no registry has is built on the API a registry component of its kind has: compound parts, `value` / `onValueChange`, `asChild`, `data-slot` and state as data attributes. |
| [CMP-06](./CMP-06.md) | A component never leans on the consumer's reset | accepted 2026-09-09 | visual | — | Every element the library renders that has a non-zero user-agent margin carries an explicit margin utility (`m-0`). |
| [CMP-07](./CMP-07.md) | Design system first | accepted 2026-12-20 | lint | `design-system/no-geometry-on-ds-parts` (warn) | A consumer builds UI only from design-system parts; before writing UI it looks for the part, and a missing component, look or layout is built in the design system first — never hand-built or positioned and sized from outside in the app. |
| [DLG-01](./DLG-01.md) | Dialog actions live in the footer | accepted 2026-12-18 | lint | `design-system/dialog-actions-in-footer` (warn) | Every action of a dialog — a button, an icon action, a menu of actions — sits in its `DialogFooter`, never in the `DialogHeader` or its `DialogEyebrow`. |
| [DLG-02](./DLG-02.md) | A dialog header holds eyebrow, title and description only | accepted 2026-12-18 | lint | `design-system/dialog-header-content` (warn) | A `DialogHeader` contains only a `DialogEyebrow` or `BreadcrumbBack` above, the `DialogTitle` and an optional `DialogDescription` — no other elements. |
| [DLG-03](./DLG-03.md) | Every dialog has a DialogTitle | accepted 2026-07-15 | runtime | — | Every `DialogContent` contains a `DialogTitle`, and a modal is always the design system's `Dialog`, never a hand-rolled one. |
| [FBK-01](./FBK-01.md) | A file refused on upload is a toast | accepted 2026-12-10 | review-only | — | A file the user chose or dropped that is not taken gets one `toast.error` per choice, never an `Alert` above the drop area. |
| [FRM-01](./FRM-01.md) | No placeholder of mask characters | accepted 2026-12-08 | lint | `design-system/no-masked-placeholder` | A field's placeholder is never a row of mask characters (`••••••••`, `********`); a secret field has no placeholder. |
| [LAY-01](./LAY-01.md) | Pages are assembled from the templates | accepted 2026-07-16 | review-only | — | A page uses the template of its category (Storybook `Templates/`) and never rebuilds a page skeleton in the app. |
| [LAY-02](./LAY-02.md) | The page width is a Container size | accepted 2026-09-10 | review-only | — | A page's width is a `Container` `size` (`page`, `content`, `reading`), never a `max-w-*` class at the call site. |
| [NAV-01](./NAV-01.md) | Back navigation is BreadcrumbBack | accepted 2026-10-13 | review-only | — | A view that has a parent level — a dialog's second view, a sub-page — goes back with `BreadcrumbBack` above its title, never a bare ← icon button. |
| [PAG-01](./PAG-01.md) | Page header and toolbar | accepted 2026-12-01 | lint | `design-system/no-page-header-actions` (off) | `PageHeader` holds the page's title and description only; the page's filters, search and actions go into one `PageToolbar` row directly under it. |
| [PAG-02](./PAG-02.md) | Page headings: the template renders, the call site sets the level | accepted 2026-09-09 | api | — | A template renders the `title` it is given as a real heading element, and the call site owns that heading's level through one prop, `headingLevel`. |
| [TOK-01](./TOK-01.md) | No hardcoded colours | accepted 2026-07-15 | lint | `design-system/no-hardcoded-colors` | Every colour goes through a semantic token (`bg-primary`, `text-on-surface`, `border-outline-variant`, `bg-success`, …), never a palette class (`bg-blue-500`), a hex value or a translucent black (`bg-black/50` is `bg-scrim/50`). |
| [TOK-02](./TOK-02.md) | No manual dark colour variants | accepted 2026-07-15 | review-only | — | No `dark:` colour variants; tokens switch with the theme. `dark:` is only for the rare non-colour tweak. |
