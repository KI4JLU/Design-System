<!-- Generated from the source by `node scripts/manifest.mjs`. Do not edit. -->

# Lists & Filters

Props declared in the design system; see [the index](../components.md).

## Command

A list filtered by what is typed above it, moved through with the arrow keys and chosen with Enter (shadcn/ui `command`, cmdk).

`import { Command } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-lists-filters-command--docs)

Also takes the props of: `cmdk`, `react`.

### CommandDialog

`import { CommandDialog } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-dialog`.

### CommandEmpty

`import { CommandEmpty } from "@ki4jlu/design-system";`

Also takes the props of: `cmdk`, `react`.

### CommandGroup

`import { CommandGroup } from "@ki4jlu/design-system";`

Also takes the props of: `cmdk`, `react`.

### CommandInput

`import { CommandInput } from "@ki4jlu/design-system";`

Also takes the props of: `cmdk`, `react`.

### CommandItem

`import { CommandItem } from "@ki4jlu/design-system";`

Also takes the props of: `cmdk`, `react`.

### CommandList

`import { CommandList } from "@ki4jlu/design-system";`

Also takes the props of: `cmdk`, `react`.

### CommandSeparator

`import { CommandSeparator } from "@ki4jlu/design-system";`

Also takes the props of: `cmdk`, `react`.

### CommandShortcut

`import { CommandShortcut } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

## FilterChips

Single-select filter strip: a row of pill chips above a list, exactly one of them active, with an optional trailing action chip for adding a new one.

`import { FilterChips } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-lists-filters-filterchips--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `options` (required) | `FilterChipsOption[]` |  |  |
| `value` (required) | `string` |  | The active option's `value`. |
| `onValueChange` (required) | `(value: string) => void` |  |  |
| `onAdd` | `() => void` |  | Shows the trailing „+" chip and is called when it is pressed. |
| `addLabel` | `string` |  | Accessible name of the „+" chip. |

Also takes the props of: `react`.

## FilterMenu

Labeled dropdown button for a single filter/sort dimension above a list — shows the active option in its own label once it differs from the default (e.g. "Filter (Aktiv)").

`import { FilterMenu } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-lists-filters-filtermenu--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `icon` | `LucideIcon` |  | Before the label. |
| `label` (required) | `string` |  |  |
| `options` (required) | `FilterMenuOption[]` |  |  |
| `value` (required) | `string` |  |  |
| `defaultValue` (required) | `string` |  |  |
| `onChange` (required) | `(value: string) => void` |  |  |
| `showValue` | `boolean` | `false` | Always show the chosen option, as „Sortieren: Name ▾" — for a sort order, which always has a value worth reading. |

## ListToolbar

Responsive row above a list/card grid: a primary control (typically a search `Input`) that grows to fill the width, and filter/sort controls (typically one or more `FilterMenu`s) that wrap to their own row on mobile.

`import { ListToolbar } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-lists-filters-listtoolbar--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `search` | `React.ReactNode` |  | Primary control — grows to fill available width, sits left on desktop. |
| `filters` | `React.ReactNode` |  | Filter/sort controls — right-aligned row on desktop, stacked full-width on mobile. |

Also takes the props of: `react`.

## Table

The part set for real HTML tables: `Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead`, `TableCell`, `TableCaption`.

`import { Table } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-lists-filters-table--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `variant` | `TableVariant`: `"grid"`, `"cards"` | `"cards"` | `cards` (default): a list, every body row its own card. |
| `containerClassName` | `string` |  | Classes for the scroll container around the table (layout only, e.g. `max-h-72` for a vertically scrolling table). |
| `density` | `TableDensity`: `"default"`, `"compact"` | `"default"` | Text size and cell padding of the whole table. |

Also takes the props of: `react`.

### TableBody

The part set for real HTML tables: `Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead`, `TableCell`, `TableCaption`.

`import { TableBody } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### TableCaption

Table caption.

`import { TableCaption } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### TableCell

The part set for real HTML tables: `Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead`, `TableCell`, `TableCaption`.

`import { TableCell } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `divider` | `boolean` | `false` | Vertical rule on the cell's leading edge — the boundary between two column groups. |
| `muted` | `boolean` | `false` | A column that is shown but not editable here (e.g. a role that always has every right): tinted band, quieter text. |
| `wrap` | `TableCellWrap`: `"words"`, `"anywhere"` | `"anywhere"` |  |
| `mutedEdge` | `TableMutedEdge`: `"top"`, `"bottom"` |  | Rounds this end of the muted band. |
| `mutedJoin` | `TableMutedJoin`: `"start"`, `"end"`, `"middle"` |  | Joins adjacent muted columns into ONE band: set it on every cell of each joined column (`start` on the first, `end` on the last, `middle` between). |

Also takes the props of: `react`.

### TableFooter

The part set for real HTML tables: `Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead`, `TableCell`, `TableCaption`.

`import { TableFooter } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### TableHead

Column header.

`import { TableHead } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `count` | `React.ReactNode` |  | With `section`: a count after the label (e.g. the rows in the group), in regular-weight `on-surface-variant` text and not uppercased. |
| `section` | `TableSection`: `false`, `true`, `"band"` | `false` | A row-group heading: the label row that starts a group of rows (e.g. „Quellen in der Sidebar" in a rights matrix). |
| `group` | `boolean` | `false` | A column-group heading (spans its columns via `colSpan`, `scope="colgroup"`): centred, emphasised, with a primary underline under its label that separates it from the column headings below. |
| `divider` | `boolean` | `false` | Vertical rule on the cell's leading edge — the boundary between two column groups. |
| `muted` | `boolean` | `false` | A column that is shown but not editable here (e.g. a role that always has every right): tinted band, quieter text. |
| `wrap` | `TableCellWrap`: `"words"`, `"anywhere"` | `"anywhere"` |  |
| `mutedEdge` | `TableMutedEdge`: `"top"`, `"bottom"` |  | Rounds this end of the muted band. |
| `mutedJoin` | `TableMutedJoin`: `"start"`, `"end"`, `"middle"` |  | Joins adjacent muted columns into ONE band: set it on every cell of each joined column (`start` on the first, `end` on the last, `middle` between). |

Also takes the props of: `react`.

### TableHeader

The part set for real HTML tables: `Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead`, `TableCell`, `TableCaption`.

`import { TableHeader } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### TableRow

The part set for real HTML tables: `Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead`, `TableCell`, `TableCaption`.

`import { TableRow } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `accent` | `"error" \| "warning"`: `"warning"`, `"error"` |  | In a `cards` table: colours the card's 3px start rule — `error` (something failed), `warning` (needs a look). |

Also takes the props of: `react`.
