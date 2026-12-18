<!-- Generated from the source by `node scripts/manifest.mjs`. Do not edit. -->

# Templates

A template is a page layout with slots and no product content. Start every page from one: pick it by
what its sentence says the page is, fill its slots, and put components only into slots.
A slot of kind `node` takes content; `structured` takes data that holds content.

## AppShellLayout

The complete app chrome: a collapsible, branded left column (logo, navigation, pinned footer), a three-region chrome bar above the page content, and optionally a second column on the right.

`import { AppShellLayout } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/templates-appshelllayout--docs)

### Slots

| Slot | Kind | Required | What goes in |
|---|---|---|---|
| `children` | node | no | The page: a content template (`GridLayout`, `TableLayout`, …) or a chat. |
| `logo` | node | yes | Brand block — shown in the left column's header row and in the narrow-screen bar. |
| `nav` | node | yes | Navigation content, typically a list of <NavItem>s. |
| `sidebarHeaderActions` | node | no | Compact controls of the left column itself — a notification bell: in its header row between the logo and the collapse toggle, in the collapsed rail directly under the expand button, in the narrow drawer beside its close button. |
| `sidebarFooter` | node | no | Pinned bottom of the left column (user menu). |
| `sidebarNarrowAction` | node | no | The navigation's primary action below `lg` („Neuer Chat"): a button in the drawer's bottom row, beside `sidebarFooter`. |
| `pageLabel` | node | no | Current location (e.g. "Dashboard") — shown H1-sized and bold on the left of the chrome bar. |
| `headerActions` | node | no | Chrome controls at the right end of the bar: a button that opens the settings dialog, a menu, several of them, or nothing. |
| `rightPanel` | structured | no | An optional second column on the right (details, sources, help), passed whole — `AppShell`'s own `AppShellPanel`, not re-spelled as six props. |
| `notice` | node | no | A message for everyone (typically an `Alert` with `layout="banner"`): the frame's first row, full width over the columns; under the title bar of a native shell its last row. |
| `titlebarControls` | node | no | Window-level controls (history back/forward) for the title bar of a native shell; nothing renders on the web. |
| `status` | node | no | A floating status message (reduced operation, a waiting update), fixed to the viewport above everything: at the top centre or — `statusPosition` — in the top- or bottom-right corner. |

### Other props

| Prop | Type | Default | What it is |
|---|---|---|---|
| `mobileTabs` (required) | `AppShellProps["mobileTabs"]` |  | The areas a narrow screen switches between, each naming its pane: the navigation, the page, the right panel. |
| `activeMobileTab` (required) | `AppShellProps["activeMobileTab"]` |  | The area open on a narrow screen: the id of one of `mobileTabs`. |
| `onMobileTabChange` (required) | `AppShellProps["onMobileTabChange"]` |  | A drawer or the sheet was opened or closed on a narrow screen; carries the area to show. |
| `navLabel` | `string` | `"Hauptnavigation"` | Accessible name of the navigation landmark, and of the column around it. |
| `search` | `React.ReactNode` |  | **Deprecated** since 0.93.0, removed in 0.150.0. Put search into the left column, as a row that opens a search palette; the bar has no search. |
| `leftOpen` (required) | `boolean` |  | The left column is expanded (`true`) or collapsed to the rail (`false`). |
| `onLeftOpenChange` (required) | `(isOpen: boolean) => void` |  | The toggle was pressed; carries the REQUESTED state, never the old one. |
| `collapseLabel` | `string` | `"Navigation einklappen"` | Accessible name of the toggle while expanded. |
| `expandLabel` | `string` | `"Navigation ausklappen"` | Accessible name of the toggle while collapsed. |
| `leftWidth` | `number` |  | Expanded width of the left column in px (0.36.0). |
| `leftResize` | `AppShellPanel["resize"]` |  | Makes the left column drag-resizable (0.36.0) — the same all-or-nothing contract `AppShellPanel.resize` carries, forwarded verbatim rather than re-spelled, so the two cannot drift. |
| `showRight` | `boolean` |  | Forwarded to `AppShell` verbatim (0.37.0): `false` keeps `rightPanel` out of the desktop arrangement without touching its `isOpen`, and is ignored below `lg`. |
| `bar` | `boolean` | `true` | `false`: this view has no chrome bar — not on a wide screen, not on a narrow one. |
| `noticeLabel` | `AppShellProps["noticeLabel"]` |  | Accessible name of the region around `notice`. |
| `statusPosition` | `AppShellProps["statusPosition"]`: `"top"`, `"top-end"`, `"bottom-end"` |  | Where `status` floats. |
| `mobileTabBarLabel` | `string` |  | **Deprecated** since 0.83.0, removed in 0.150.0. Leave it out: the narrow arrangement has no tab bar. |

Also takes the props of: `react`.

## AuthLayout

Login/auth pages: a centered card on the page surface — the logo above it, title/description in the card header, the sign-in content as `children`, and muted links below.

`import { AuthLayout } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/templates-authlayout--docs)

### Slots

| Slot | Kind | Required | What goes in |
|---|---|---|---|
| `children` | node | no | The sign-in content: one single sign-on button, or the fields of a local account. |
| `logo` | node | no | Brand block centered above the card. |
| `title` | node | yes | Card heading (e.g. „Anmelden"). |
| `description` | node | no | Muted line under the title. |
| `footer` | node | no | Muted centered area below the card (links: „Passwort vergessen?" …). |
| `links` | structured | no | The page's fixed links at the very bottom (Impressum, Datenschutz, …): small muted links spaced apart, wrapping onto further lines on a narrow screen rather than running out of it. |

### Other props

| Prop | Type | Default | What it is |
|---|---|---|---|
| `width` | `VariantProps<typeof authLayoutVariants>["width"]`: `"default"`, `"prose"` |  | Width of the column: `default` (448px) for a form, `prose` (672px) for long text. |
| `headingLevel` | `HeadingLevel`: `1`, `4`, `3`, `2`, `6`, `5` |  | Level of `title` in the document outline, `1`–`6`. |
| `linksLabel` | `string` | `"Rechtliches"` | Accessible name of the links' `nav`. |

Also takes the props of: `react`.

## DashboardLayout

Overview pages: an optional toolbar row (search/filter) first, then the `PageHeader` (title, description, actions), an optional KPI row in a responsive grid, and free content below.

`import { DashboardLayout } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/templates-dashboardlayout--docs)

### Slots

| Slot | Kind | Required | What goes in |
|---|---|---|---|
| `children` | node | no | The page's free content; use `Grid` for cards. |
| `title` | node | yes | Page title. |
| `description` | node | no | Muted line under the title. |
| `actions` | node | no | Right-aligned header actions (e.g. time-range SegmentedControl). |
| `toolbar` | node | no | Search/filter row above the title (e.g. a `ListToolbar`). |
| `stats` | node | no | KPI tiles — laid out in a responsive grid (4 columns on desktop). |

### Other props

| Prop | Type | Default | What it is |
|---|---|---|---|
| `headingLevel` | `HeadingLevel`: `1`, `4`, `3`, `2`, `6`, `5` |  | Level of `title` in the document outline, `1`–`6`. |

Also takes the props of: `react`.

## GridLayout

A page that is one grid of cards, or one list of rows — the overview of a user's items („Mein Wissen", „Geteiltes Wissen", „Werkzeuge").

`import { GridLayout } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/templates-gridlayout--docs)

### Slots

| Slot | Kind | Required | What goes in |
|---|---|---|---|
| `title` | node | no | The page title (`PageHeader`). |
| `description` | node | no | Muted line under the title. |
| `filters` | node | no | The row between the header and the grid, start side: what narrows the list — typically `FilterChips`. |
| `toolbarActions` | node | no | The same row, end side: what acts on the page — the view switch (`SegmentedControl`) and the primary action („Neues Thema"). |
| `listHeader` | node | no | `list` only: the rows' column labels, over the first group. |
| `items` | node | no | The cells of a page without groups. |
| `groups` | structured | no | The cells in groups, in order. |
| `emptyState` | node | no | Shown instead of the grid when there is no cell at all. |

### Other props

| Prop | Type | Default | What it is |
|---|---|---|---|
| `label` (required) | `string` |  | Accessible name of the template's `region` landmark. |
| `headingLevel` | `HeadingLevel`: `1`, `4`, `3`, `2`, `6`, `5` | `1` | Where the page title sits in the document outline, default `1`. |
| `view` | `"cards" \| "list"`: `"list"`, `"cards"` | `"cards"` | `cards` (default): as many columns as fit the content width (`Grid cols="auto"`, cells at least 17.5rem), so the count follows the width — also when the shell's column collapses. |
| `uniformRows` | `boolean` | `false` | `cards` only: every row as tall as the tallest one, so one card with more content does not make its row stand out. |
| `renderGroup` | `(grid: React.ReactElement, group: Pick<GridLayoutGroup, "id">) => React.ReactNode` |  | Wraps a group's grid — e.g. in a `SortableGroup asChild` to make its cells sortable. |

Also takes the props of: `react`.

## PageLayout

A page that is neither a grid nor a table — a feed, a list of sections, a form: the page column (`Container`, the page margins above and below), `PageHeader`, `PageToolbar`, then `children` one under the other at the page rhythm (`stack-lg`).

`import { PageLayout } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/templates-pagelayout--docs)

### Slots

| Slot | Kind | Required | What goes in |
|---|---|---|---|
| `children` | node | no | The page's content, one block under the other; `PageSection` for runs under a heading. |
| `title` | node | no | The page title (`PageHeader`). |
| `description` | node | no | Muted line under the title. |
| `filters` | node | no | `PageToolbar`'s start side: what narrows the page (`FilterChips`). |
| `toolbarActions` | node | no | `PageToolbar`'s end side: toggles first, the primary action last. |

### Other props

| Prop | Type | Default | What it is |
|---|---|---|---|
| `label` (required) | `string` |  | Accessible name of the template's `region` landmark. |
| `headingLevel` | `HeadingLevel`: `1`, `4`, `3`, `2`, `6`, `5` | `1` | Where the page title sits in the document outline, default `1`. |
| `size` | `ContainerProps["size"]`: `"content"`, `"page"`, `"reading"` |  | The page column's width (`Container` size), default `page`. |

Also takes the props of: `react`.

## SectionedGridLayout

A page whose content is a stack of collapsible sections, each holding a card grid — the overview/browse page category (grouped collections a user enters from here).

`import { SectionedGridLayout } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/templates-sectionedgridlayout--docs)

### Slots

| Slot | Kind | Required | What goes in |
|---|---|---|---|
| `sections` | structured | yes | The sections, in the order they should appear. |
| `title` | node | no | Optional page title. |
| `description` | node | no | Muted line under the title. |
| `actions` | node | no | Right-aligned header actions next to the title. |

### Other props

| Prop | Type | Default | What it is |
|---|---|---|---|
| `label` (required) | `string` |  | Accessible name of the template's `region` landmark. |
| `headingLevel` | `HeadingLevel`: `1`, `4`, `3`, `2`, `6`, `5` | `1` | The level the page title occupies in the document outline, `1`–`6`, default `1`. |
| `cols` | `GridProps["cols"]`: `1`, `"aside"`, `"auto"`, `4`, `3`, `2`, `"pair"`, `"tiles"`, `"aside-start"` | `3` | Desktop column count of every section grid (`Grid cols`, default 3); the responsive collapse is `Grid`'s. |

Also takes the props of: `react`.

## TableLayout

Table/admin pages: a `PageHeader` with actions, a `Card` with an optional toolbar (search/filter), the table as `children` in a horizontally scrollable zone, and an optional footer (pagination).

`import { TableLayout } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/templates-tablelayout--docs)

### Slots

| Slot | Kind | Required | What goes in |
|---|---|---|---|
| `children` | node | no | The table. |
| `title` | node | yes | Page title. |
| `description` | node | no | Muted line under the title. |
| `actions` | node | no | Right-aligned header actions (e.g. „Neu anlegen"). |
| `toolbar` | node | no | Filter/search row above the table, inside the card. |
| `footer` | node | no | Row below the table (pagination, result count). |

### Other props

| Prop | Type | Default | What it is |
|---|---|---|---|
| `headingLevel` | `HeadingLevel`: `1`, `4`, `3`, `2`, `6`, `5` |  | Level of `title` in the document outline, `1`–`6`. |

Also takes the props of: `react`.

## WidgetChatLayout

The chat widget scaffold: a card-framed column with an optional header (avatar, name, status), a scrollable message area and a composer pinned at the bottom.

`import { WidgetChatLayout } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/templates-widgetchatlayout--docs)

### Slots

| Slot | Kind | Required | What goes in |
|---|---|---|---|
| `children` | node | no | The conversation: `ChatBubble`s, one under the other. |
| `header` | node | no | Widget header (Avatar, name, online status). |
| `composer` | node | no | Input row pinned below the messages (Textarea + send Button). |

Also takes the props of: `react`.
