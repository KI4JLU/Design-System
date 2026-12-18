<!-- Generated from the source by `node scripts/manifest.mjs`. Do not edit. -->

# Primitives

Props declared in the design system; see [the index](../components.md).

## Container

The centered page column: page margins from the spacing tokens (`px-gutter` on mobile, `px-margin-page` from `md` up) and one named page width.

`import { Container } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/primitives-container--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `asChild` | `boolean` | `false` | Render the single child (a `<main>`, a `<section>`) as the column, instead of nesting a `div`. |
| `size` | `"content" \| "page" \| "reading"` |  |  |

Also takes the props of: `react`.

## Grid

A responsive grid of equal columns.

`import { Grid } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/primitives-grid--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `asChild` | `boolean` | `false` |  |
| `cols` | `1 \| "aside" \| "auto" \| 4 \| 3 \| 2 \| "pair" \| "tiles" \| "aside-start"` |  |  |
| `gap` | `"sm" \| "lg" \| "md" \| "gutter"` |  |  |

Also takes the props of: `react`.

## PageHeader

The top of a page: its title and an optional description.

`import { PageHeader } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/primitives-pageheader--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `title` (required) | `React.ReactNode` |  | Page title. |
| `description` | `React.ReactNode` |  | Muted line under the title. |
| `home` | `PageHeaderHome` |  | A page outside the app shell (no sidebar, no logo of its own): the app's logo as a link home, above the title. |
| `actions` | `React.ReactNode` |  | **Deprecated** since 0.107.0, removed in 0.145.0. Put a page's actions into the `PageToolbar` under the header: filters at the start, actions at the end. |
| `headingLevel` | `HeadingLevel`: `1`, `4`, `3`, `2`, `6`, `5` | `1` | Level of the title in the document outline, `1`–`6`. |

Also takes the props of: `react`.

## PageToolbar

The row under a page's `PageHeader`: what narrows the page at the start (`filters` — a `FilterChips` strip), the page's toggles and actions at the end (`actions` — „Alle / Ungelesen", „Karten / Liste", „Alle als gelesen markieren", a settings icon, the primary action „Neues Thema").

`import { PageToolbar } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/primitives-pagetoolbar--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `filters` | `React.ReactNode` |  | Start side: what narrows the page, usually one `FilterChips` strip. |
| `search` | `React.ReactNode` |  | Between the two: a name search (`InputGroup`). |
| `actions` | `React.ReactNode` |  | End side, in reading order: toggles first, the primary action last. |

Also takes the props of: `react`.

## ResizeHandle

The accessible drag handle between two areas.

`import { ResizeHandle } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/primitives-resizehandle--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `side` (required) | `"left" \| "right"`: `"right"`, `"left"` |  | Which side the pane being resized sits on — flips the arrow-key direction. |
| `value` (required) | `number` |  | Current pane width in px (`aria-valuenow`). |
| `min` (required) | `number` |  | Smallest allowed width in px (`aria-valuemin`, Home). |
| `max` (required) | `number` |  | Largest allowed width in px (`aria-valuemax`, End). |
| `step` | `number` | `10` | Arrow-key increment in px. |
| `label` (required) | `string` |  | Accessible name, e.g. „Verlaufsleiste breiter oder schmaler ziehen". |
| `controls` | `string` |  | Id of the pane this handle resizes (`aria-controls`) — the element whose width `aria-valuenow` reports. |
| `onValueChange` (required) | `(value: number) => void` |  | Receives every clamped width — from keys and from the pointer drag. |
| `onResizeStart` | `() => void` |  | Pointer drag started (e.g. to suspend an expensive re-layout). |
| `onResizeEnd` | `() => void` |  | Pointer drag ended or was cancelled. |

Also takes the props of: `react`.

## SidePanel

The frame of a collapsible workspace panel: width, collapsed state and border edge for a side pane beside the main area (history on the left, sources on the right, …).

`import { SidePanel } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/primitives-sidepanel--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `side` (required) | `"left" \| "right"`: `"right"`, `"left"` |  | Which edge the pane sits on — drives the border edge and the chevron direction. |
| `isOpen` (required) | `boolean` |  | Expanded (true) or collapsed to the rail (false). |
| `width` (required) | `number` |  | Expanded width in px. |
| `onExpand` (required) | `() => void` |  |  |
| `onCollapse` (required) | `() => void` |  |  |
| `expandLabel` (required) | `string` |  | Accessible name of the expand button (shown while collapsed). |
| `collapseLabel` (required) | `string` |  | Accessible name of the collapse button (shown while expanded). |
| `header` | `React.ReactNode` |  | Brand/title node rendered in the toggle row while expanded (a pane title, a logo, a small action pair). |
| `headerActions` | `React.ReactNode` |  | Compact controls of the column itself (a notification bell), beside the toggle: in the header row between `header` and the toggle while expanded, and in the collapsed rail directly under the expand button — the same place on every view, in both states. |
| `collapsedPreview` | `React.ReactNode` |  | Optional icon strip shown in the collapsed rail below the expand button. |
| `footer` | `React.ReactNode` |  | Pinned below the scrolling body (a user menu). |
| `titlebarInset` | `boolean` | `false` | This pane is the top-left corner of a window whose title bar the host hides (`<html data-titlebar>`, see Storybook „Native shell"), so its header row is the window's title bar: the row starts after the window controls (`--titlebar-inset-start`), so the brand stands right beside them and the toggle at the pane's far edge, as on the web. |
| `railToggleContainer` | `HTMLElement \| null` |  | Where the collapsed rail's expand toggle renders instead of in the rail. |
| `children` (required) | `React.ReactNode` |  |  |

Also takes the props of: `react`.

## Stack

One-dimensional layout primitive: stacks children vertically (default) or in a row, with gaps from the spacing tokens (`stack-sm/md/lg`, `gutter`).

`import { Stack } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/primitives-stack--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `asChild` | `boolean` | `false` |  |
| `align` | `"center" \| "start" \| "end" \| "stretch" \| "baseline"` |  |  |
| `direction` | `"row" \| "column"` |  |  |
| `gap` | `"sm" \| "lg" \| "none" \| "md" \| "gutter"` |  |  |
| `justify` | `"center" \| "start" \| "end" \| "between"` |  |  |
| `wrap` | `boolean` |  |  |

Also takes the props of: `react`.

## SubViewHeader

The head of a sub-view — a form or detail view that replaces a list inside a settings section or a page: `BreadcrumbBack` to the parent level, then the view's title and an optional description.

`import { SubViewHeader } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/primitives-subviewheader--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `title` (required) | `React.ReactNode` |  | The sub-view's title. |
| `description` | `React.ReactNode` |  | Muted line under the title: what the view is for, what happens on save. |
| `back` (required) | `SubViewHeaderBack` |  | The way back to the parent level: its trail and either `onClick` or `href`. |
| `headingLevel` | `HeadingLevel`: `1`, `4`, `3`, `2`, `6`, `5` | `3` | Level of the title in the document outline. |

Also takes the props of: `react`.
