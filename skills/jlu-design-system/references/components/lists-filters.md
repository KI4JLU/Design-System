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

## TreeGrid

A table whose rows nest and open: a folder to its files, a file to the rows under it.

`import { TreeGrid } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-lists-filters-tree-grid--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `multiple` | `Multiple \| undefined` |  | Whether multiple items can be selected, and how selecting an item affects the current selection. |
| `expandedItems` | `readonly TreeItemId[] \| undefined` |  | The expanded items. |
| `defaultExpandedItems` | `readonly TreeItemId[] \| undefined` |  | The items that are initially expanded. |
| `onExpandedItemsChange` | `\| ((expandedItems: TreeItemId[], eventDetails: TreeRootExpansionChangeEventDetails) => void) \| undefined` |  | Event handler called when items are expanded or collapsed. |
| `onItemExpansionToggle` | `\| (( value: TreeRootItemExpansionToggleValue, eventDetails: TreeRootItemExpansionToggleEventDetails, ) => void) \| undefined` |  | Event handler called when an item is expanded or collapsed. |
| `selectedItems` | `TreeSelectedItemsType<Multiple> \| null \| undefined` |  | The selected items. |
| `defaultSelectedItems` | `TreeSelectedItemsType<Multiple> \| null \| undefined` |  | The items that are initially selected. |
| `onSelectedItemsChange` | `\| (( selectedItems: \| TreeSelectedItemsChangeValue<Multiple> \| (Multiple extends true \| 'opt-in' ? never : null), eventDetails: TreeRootSelectionChangeEventDetails, ) => void) \| undefined` |  | Event handler called when the selected items change. |
| `onItemSelectionToggle` | `\| (( value: TreeRootItemSelectionToggleValue, eventDetails: TreeRootItemSelectionToggleEventDetails, ) => void) \| undefined` |  | Event handler called when an item is selected or deselected. |
| `onItemHighlighted` | `\| ((itemId: TreeItemId \| undefined, eventDetails: TreeRootHighlightEventDetails) => void) \| undefined` |  | Event handler called when an item is highlighted (it receives focus, or one of its controls does) or unhighlighted. |
| `onItemsChange` | `((items: TItem[], eventDetails: TreeRootItemsChangeEventDetails<TItem>) => void) \| undefined` |  | Event handler called when the items change. |
| `children` | `React.ReactNode` |  | The children of the component. |
| `actionsRef` | `React.RefObject<TreeRootActions<TItem> \| null> \| undefined` |  | A ref to imperative actions on the tree. |
| `items` | `TreeRootItems<TItem> \| undefined` |  | The controlled item data. |
| `defaultItems` | `TreeRootItems<TItem> \| undefined` |  | The item data used for an uncontrolled component on its initial render. |
| `disabled` | `boolean \| undefined` |  | Whether the component should ignore user interaction. |
| `transactionThrottle` | `number \| undefined` |  | The minimum time between two commits of `actionsRef.applyTransaction()`, in milliseconds. |
| `expandOnClick` | `boolean \| undefined` |  | Whether clicking anywhere on an item row toggles expansion. |
| `disableEmptySelection` | `boolean \| undefined` |  | Whether the user is prevented from deselecting the last selected item. |
| `checkboxSelectionPropagation` | `TreeCheckboxSelectionPropagation \| undefined` |  | Controls how checking an item, with its checkbox or with `setItemSelection()`, propagates through the hierarchy. |
| `itemFocusableWhenDisabled` | `boolean \| undefined` |  | Whether disabled items should be focusable. |

### TreeGridCell

`import { TreeGridCell } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `align` | `"start" \| "end"` | `"start"` | Text alignment; numbers read best right-aligned. |
| `muted` | `boolean` | `false` | Secondary data (dates, sizes) in the quieter text colour with tabular figures. |

Also takes the props of: `@base-ui/react`, `react`.

### TreeGridCellButton

A button inside a cell; the keyboard reaches it in cell mode.

`import { TreeGridCellButton } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `disabled` | `boolean \| undefined \| boolean \| undefined` |  | Whether the button should ignore user interaction. |
| `controlKeys` | `TreeGridCellControlKeys \| undefined \| TreeGridCellControlKeys \| undefined` |  | Which keys the button handles itself instead of the tree. |
| `focusableWhenDisabled` | `boolean \| undefined \| boolean \| undefined` |  | Whether the button remains focusable when disabled. |
| `asChild` | `false \| true` |  |  |
| `children` | `React.ReactNode \| React.ReactElement` |  |  |
| `variant` | `"ghost" \| "primary" \| "icon" \| "chip" \| "ghost" \| "primary" \| "icon" \| "chip"`: `"icon"`, `"primary"`, `"ghost"`, `"chip"` | `"ghost"` | `ghost`: a quiet text action. |
| `reveal` | `"always" \| "hover" \| "always" \| "hover"` | `"always"` | `hover`: hidden until the row is hovered or holds focus, e.g. a row's „…" menu. |

Also takes the props of: `@base-ui/react`, `react`.

### TreeGridCollection

`import { TreeGridCollection } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `children` (required) | `(item: any) => React.ReactNode` |  | The render function for the row of each item. |

### TreeGridHeaderCell

`import { TreeGridHeaderCell } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `align` | `"start" \| "end"` | `"start"` | Text alignment; numbers read best right-aligned. |
| `sort` | `"ascending" \| "descending"` |  | The direction this column is sorted in. |

Also takes the props of: `@base-ui/react`, `react`.

### TreeGridHeaderCheckbox

Selects or clears every row, in the header cell above the row checkboxes.

`import { TreeGridHeaderCheckbox } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `checked` (required) | `boolean \| "indeterminate"`: `false`, `true`, `"indeterminate"` |  | All selectable rows selected (`true`), some (`"indeterminate"`), or none (`false`). |
| `onCheckedChange` (required) | `(checked: boolean) => void` |  | `true`: select every selectable row; `false`: clear the selection. |
| `aria-label` (required) | `string` |  | Required: the checkbox has no visible label („Alle auswählen"). |

Also takes the props of: `react`.

### TreeGridHeaderRow

`import { TreeGridHeaderRow } from "@ki4jlu/design-system";`

Also takes the props of: `@base-ui/react`, `react`.

### TreeGridIndent

The hierarchy inside a cell: indents by the row's level and lines up leaves with expandable siblings.

`import { TreeGridIndent } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### TreeGridRow

`import { TreeGridRow } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `selectOnClick` | `boolean` | `true` | Whether a plain mouse click or tap on the row selects it (default `true`, Base UI's behaviour). |
| `itemId` (required) | `TreeItemId` |  | The id of the item. |

Also takes the props of: `@base-ui/react`, `react`.

### TreeGridRowCheckbox

Selects the row.

`import { TreeGridRowCheckbox } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `id` | `string \| undefined` |  | The id of the hidden input element. |
| `inputRef` | `React.Ref<HTMLInputElement> \| undefined` |  | A ref to access the hidden `<input>` element. |

Also takes the props of: `@base-ui/react`, `react`.

### TreeGridRowCheckboxSpacer

Keeps the checkbox column when a row has no checkbox (e.g. a sub-row that can't be selected).

`import { TreeGridRowCheckboxSpacer } from "@ki4jlu/design-system";`

### TreeGridRowExpansionSpacer

Keeps the expansion column in a row whose trigger sits elsewhere (e.g. a bare trigger in another cell).

`import { TreeGridRowExpansionSpacer } from "@ki4jlu/design-system";`

### TreeGridRowExpansionTrigger

Expands and collapses the row.

`import { TreeGridRowExpansionTrigger } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `labels` | `{ expand: string; collapse: string }` |  | Accessible names for both states, e.g. `{ expand: "Ordnung.pdf aufklappen", collapse: "Ordnung.pdf zuklappen" }`. |
| `bare` | `boolean` | `false` | Renders the trigger without the chevron slot and the built-in styling, so it can take another shape in any cell (e.g. a chip that fans out detail rows). |
| `variant` | `"chevron" \| "chip"`: `"chip"`, `"chevron"` | `"chevron"` | `chip`: a bare trigger shaped as the grid's cell chip (pill, trailing chevron that turns while open); `children` are its content. |
| `disabled` | `boolean \| undefined` |  | Whether the component should ignore user interaction. |

Also takes the props of: `@base-ui/react`, `react`.

### TreeGridSortButton

A sortable column's label.

`import { TreeGridSortButton } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `direction` (required) | `"ascending" \| "descending" \| false`: `false`, `"ascending"`, `"descending"` |  | The column's current direction, or `false` while another column sorts. |

Also takes the props of: `react`.

### TreeGridStatus

Announces selection changes politely (screen readers don't announce them reliably in a tree).

`import { TreeGridStatus } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `children` | `React.ReactNode \| ((state: TreeStatusState) => React.ReactNode) \| undefined` |  | The status content, or a function that receives the state and returns it. |

Also takes the props of: `@base-ui/react`, `react`.

### TreeGridTable

`import { TreeGridTable } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `columns` (required) | `string` |  | CSS grid template shared by the header row and every row, e.g. `"minmax(0,1fr) 10rem 6rem"`. |
| `style` | `React.CSSProperties` |  |  |
| `children` | `React.ReactNode \| ((item: any) => React.ReactNode)` |  | The render function for the row of each item, or the header row and the collection of rows. |

Also takes the props of: `@base-ui/react`, `react`.
