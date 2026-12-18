<!-- Generated from the source by `node scripts/manifest.mjs`. Do not edit. -->

# Other

Props declared in the design system; see [the index](../components.md).

## AccentSwatch

A round dot in an accent colour (the accent's light-theme primary) — for pickers.

`import { AccentSwatch } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `accent` (required) | `AccentColor`: `"standard"`, `"teal"`, `"violet"`, `"green"`, `"rose"`, `"amber"` |  |  |

Also takes the props of: `react`.

## AppearanceProvider

Holds the app-wide appearance preferences — contrast (`useContrast`), accent colour (`useAccent`) and colours (`useColors`) — remembers each per browser and mirrors them to `<html data-contrast data-accent data-colors>`, where the tokens and components pick them up.

`import { AppearanceProvider } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `children` (required) | `React.ReactNode` |  |  |
| `defaultContrast` | `ContrastChoice`: `"system"`, `"normal"`, `"medium"`, `"more"` | `"system"` | Default `system`. |
| `defaultAccent` | `AccentColor`: `"standard"`, `"teal"`, `"violet"`, `"green"`, `"rose"`, `"amber"` | `"standard"` | Default `standard`. |
| `defaultColors` | `ColorsChoice`: `"system"`, `"reduced"` | `"system"` | Default `system`. |
| `storageKey` | `string` | `"ui-shape"` | Prefix of the localStorage keys: `<key>-contrast`, `<key>-accent` and `<key>-colors`. |

## AppearanceSettings

The appearance rows of a settings window — colour scheme, contrast, accent colour and colours — each wired to the provider that owns that preference: `useTheme` (ThemeProvider), `useContrast` / `useAccent` / `useColors` (AppearanceProvider).

`import { AppearanceSettings } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `labels` | `Omit<Partial<AppearanceSettingsLabels>, "accents"> & { accents?: Partial<Record<AccentColor, string>>; }` |  | Overrides for the visible strings. |

## AppShellSidePanel

`import { AppShellSidePanel } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `label` (required) | `string` |  | Accessible name of the column's `complementary` landmark. |
| `isOpen` (required) | `boolean` |  | Shown (`true`) or hidden (`false`). |
| `onOpenChange` (required) | `(isOpen: boolean) => void` |  | The toggle was used, or the last tab was closed; carries the REQUESTED state. |
| `expandLabel` (required) | `string` |  | Accessible name of the toggle while the panel is hidden. |
| `collapseLabel` (required) | `string` |  | Accessible name of the toggle while the panel is shown. |
| `tabs` (required) | `AppShellSidePanelTab[]` |  | The open tabs, in strip order. |
| `activeTabId` (required) | `string \| null` |  | The shown tab; `null` (or an unknown id) shows `empty`. |
| `onTabChange` (required) | `(id: string) => void` |  | Another tab was chosen. |
| `onTabClose` (required) | `(id: string) => void` |  | A tab's close button was used. |
| `tabListLabel` (required) | `string` |  | Accessible name of the tab strip, e.g. „Geöffnete Inhalte". |
| `width` (required) | `number` |  | Width in px. |
| `resize` | `AppShellPanelResize` |  | Given, a separator on the panel's content-facing edge drags its width. |
| `launchers` | `AppShellSidePanelLauncher[]` |  | What the panel can open. |
| `onLaunch` | `(id: string) => void` |  | One was chosen. |
| `addLabel` | `string` |  | Accessible name of the `+` button, e.g. „Inhalt öffnen". |
| `maximizeLabel` | `string` |  | Accessible names of the button that lets the panel cover the main area and brings it back beside it. |
| `restoreLabel` | `string` |  |  |
| `isMaximized` | `boolean` |  | Covers the main area. |
| `onMaximizedChange` | `(isMaximized: boolean) => void` |  |  |
| `toggleKeyShortcuts` | `string` |  | `aria-keyshortcuts` of the toggle and of the maximise button („Meta+Alt+B"). |
| `maximizeKeyShortcuts` | `string` |  |  |
| `launcherTitle` | `string` |  | Heading of the list in the empty panel. |
| `empty` | `React.ReactNode` |  | Shown in place of a tab's content while no tab is open, instead of the launcher list — or as the whole empty state when there are no `launchers`. |
| `children` | `React.ReactNode` |  | The active tab's content. |

## ChipGrid

A row of equal short choices that wraps as a grid (ki-chat's samples of a voice, „Beispiel 1“ … „Beispiel 7“): every chip as wide as the others, row under row, a short last row left short rather than stretched.

`import { ChipGrid } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `children` | `React.ReactNode` |  | The chips, each a cell of the grid (a `Button variant="chip"`, or a cell that holds one and its actions). |
| `action` | `React.ReactNode` |  | One control after the grid, in a column of its own beside its first row (the plus that adds a chip). |

Also takes the props of: `react`.

## CountBadge

A count over the corner of an icon — the unread number on a bell, a mail icon, a tab.

`import { CountBadge } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `count` (required) | `number` |  | The number to show; 0 or less shows nothing (or the dot, see `dot`). |
| `max` | `number` | `99` | Above this the badge reads "{max}+". |
| `dot` | `boolean` | `false` | With nothing to count, show a dot instead of nothing. |
| `tone` | `"error" \| "primary"` | `"error"` | Badge colour. |
| `children` | `React.ReactNode` |  | The icon the badge sits on. |

Also takes the props of: `react`.

## Highlight

Inline text mark that stays in the line flow: a search hit, a marked passage, or an insertion/deletion in a „show changes" diff.

`import { Highlight } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-highlight--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `label` | `string` |  | Visually hidden prefix. |
| `asChild` | `boolean` | `false` | Render the single child element instead of `mark`/`ins`/`del`. |
| `active` | `boolean` |  |  |
| `kind` | `"mark" \| "insert" \| "delete"` |  |  |

Also takes the props of: `react`.

## IconAction

An icon-only button with its name as a tooltip.

`import { IconAction } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `label` (required) | `string` |  | The action's name: the button's accessible name and, unless `tooltip` says otherwise, its tooltip. |
| `tooltip` | `React.ReactNode` |  | The tooltip when it should say something other than `label` (a confirmation, a shortcut). |
| `tooltipOpen` | `boolean` |  | Controls the tooltip (`CopyButton` keeps it open while it confirms). |
| `onTooltipOpenChange` | `(open: boolean) => void` |  |  |
| `children` (required) | `React.ReactNode` |  | The icon. |
| `size` | `"icon" \| "sm" \| "default" \| "lg" \| "field" \| "control" \| "icon-sm"` | `"icon"` |  |
| `variant` | `"default" \| "secondary" \| "outline" \| "ghost" \| "ghost-primary" \| "destructive" \| "destructive-outline" \| "success-outline" \| "primary-outline" \| "ghost-destructive" \| "dashed" \| "chip" \| "bare" \| "link"` | `"ghost"` |  |

Also takes the props of: `react`.

## Notice

**Deprecated** since 0.62.0, removed in 0.140.0. Use `Alert`: `<Notice tone icon>text</Notice>` is `<Alert tone icon={icon ?? null}><AlertDescription>text</AlertDescription></Alert>`.

A thin wrapper over `Alert`.

`import { Notice } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `tone` | `NoticeTone`: `"neutral"`, `"info"`, `"warning"` | `"neutral"` | Default `"neutral"`. |
| `layout` | `AlertLayout`: `"box"`, `"banner"`, `"pill"`, `"toast"`, `"row"`, `"strip"` |  | `box` (default): a rounded block in the page. |
| `icon` | `React.ReactNode` |  | Replaces the tone's icon; `null` renders none. |
| `onDismiss` | `() => void` |  | Renders a close button that calls this. |
| `dismissLabel` | `string` |  | Accessible name of the close button. |

Also takes the props of: `react`.

## PageSection

One run of a page's content under a small heading — the same heading as a `GridLayout` group („Favoriten"): muted, semibold, body-small.

`import { PageSection } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `heading` (required) | `React.ReactNode` |  | The section's small heading („Heute"). |
| `headingLevel` | `HeadingLevel`: `1`, `4`, `3`, `2`, `6`, `5` |  | Its level; default the one under the page title. |

Also takes the props of: `react`.

## SelectionActionBar

The bar that floats at the bottom of a list or grid while items are selected: how many are selected, the batch actions, and a way to clear the selection.

`import { SelectionActionBar } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `aria-label` (required) | `string` |  | Names the group, e.g. „Ausgewählte Dateien". |
| `count` (required) | `number` |  | Number of selected items. |
| `countLabel` (required) | `React.ReactNode` |  | The count text, e.g. „3 ausgewählt". |
| `emptyLabel` | `string` | `""` | What the status announces when the selection is emptied, e.g. „Keine Auswahl". |
| `onClear` | `() => void` |  | Clears the selection; shows the trailing ✕ button. |
| `clearLabel` | `string` | `"Clear selection"` | Accessible name of the clear button. |
| `returnFocusRef` | `React.RefObject<HTMLElement \| null>` |  | Where focus goes when the bar disappears while it holds focus. |

Also takes the props of: `react`.

## Sortable

Drag-to-reorder in groups: sort inside a group, outline the other group, commit on drop.

`import { Sortable } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `value` (required) | `Record<string, T[]>` |  | The groups in their order, each with its items in their order. |
| `getItemValue` | `(item: T) => string` |  | An item's id: unique across all groups. |
| `onValueCommit` (required) | `(value: Record<string, T[]>, meta: SortableCommitMeta<T>) => void` |  | A drop changed something: the new `value`, and what happened. |
| `strategy` | `"grid" \| "vertical"` | `"grid"` | `grid` (cards, default) or `vertical` (rows). |
| `disabled` | `boolean` | `false` | No dragging. |
| `lockedGroups` | `readonly string[]` | `NONE` | Groups whose items keep their order (a list sorted by date): items can be carried out of and into them, but are not sorted inside by hand. |
| `sortableGroups` | `readonly string[]` | `NONE` | Groups that are themselves sorted among the groups, by their `SortableGroupHandle`. |
| `placement` | `"start" \| "end"` | `"end"` | Where an item lands in a group when dropped on its free area, not on an item. |
| `outside` | `{ boundsRef: React.RefObject<HTMLElement \| null>; group: string }` |  | An item let go beside `boundsRef` (left or right of it) goes to `group`: dragging a row out of a sidebar returns it to the plain list. |
| `onDragStart` | `() => void` |  | A drag began / ended (dropped or cancelled) — for the consumer's own drag state. |
| `onDragEnd` | `() => void` |  |  |
| `announcements` | `Announcements` |  |  |
| `screenReaderInstructions` | `ScreenReaderInstructions` |  |  |
| `children` (required) | `React.ReactNode` |  |  |

## SortableDropZone

A drop target for a group that has no items yet, shown only while an item is dragged — so an empty group can still be dropped into.

`import { SortableDropZone } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `group` (required) | `string` |  | The group a drop here lands in. |
| `children` (required) | `React.ReactNode` |  |  |

Also takes the props of: `react`.

## SortableGroup

`import { SortableGroup } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `value` (required) | `string` |  | The group's key in `value`. |
| `items` (required) | `string[]` |  | The items' ids, in the order they are rendered. |
| `asChild` | `boolean` |  | Render onto the child element (a `Grid`, a `SidebarSection`) instead of a `<div>`. |
| `unstyled` | `boolean` |  | The group brings its own look for `data-drop-target` / `data-dragging`: the default dashed outline is left off. |

Also takes the props of: `react`.

## SortableGroupHandle

The part of a sortable group it is dragged by (its heading), with mouse or touch.

`import { SortableGroupHandle } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `asChild` | `boolean` | `false` |  |

Also takes the props of: `react`.

## SortableItem

One item: the whole element is the mouse and touch handle.

`import { SortableItem } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `value` (required) | `string` |  | The item's id (`getItemValue`): unique across all groups, and not starting with `group:`. |
| `asChild` | `boolean` |  | Render onto the child element (a `SidebarCard`) instead of a wrapping `<div>`. |

Also takes the props of: `react`.

## SortableItemHandle

The grip of a sortable item: its keyboard handle.

`import { SortableItemHandle } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `asChild` | `boolean` |  |  |
| `size` | `"icon" \| "sm" \| "default" \| "lg" \| "field" \| "control" \| "icon-sm"` | `"icon"` |  |
| `variant` | `"default" \| "secondary" \| "outline" \| "ghost" \| "ghost-primary" \| "destructive" \| "destructive-outline" \| "success-outline" \| "primary-outline" \| "ghost-destructive" \| "dashed" \| "chip" \| "bare" \| "link"` | `"ghost"` |  |
| `label` (required) | `string` |  | Accessible name ("Verschieben: Biochemie"). |
| `vertical` | `boolean` | `false` | A vertical grip (beside a list row) instead of the horizontal one (over a card). |

Also takes the props of: `react`.

## SortableOverlay

The carried item, in a layer of its own on `<body>`: lifted — a little larger, with a shadow — and flown to its place on drop (dropped in place with reduced motion).

`import { SortableOverlay } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `children` (required) | `(params: { value: string }) => React.ReactNode` |  | The carried item, by its id. |
| `lift` | `"card" \| "row"`: `"row"`, `"card"` | `"card"` | How much the carried copy is lifted: a card more than a full-width row. |
| `className` | `string` |  |  |

## ThemeProvider

`import { ThemeProvider } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `children` (required) | `React.ReactNode` |  |  |
| `theme` | `Theme`: `"system"`, `"dark"`, `"light"` |  | Controlled mode: the current theme, owned by the consumer. |
| `onThemeChange` | `(theme: Theme) => void` |  | Called with the requested theme whenever `setTheme` is invoked (e.g. by `AppearanceSettings`) — in controlled mode this is the only effect of `setTheme`; in uncontrolled mode it fires in addition to the internal update. |
| `onThemeApplied` | `(theme: Theme, resolvedTheme: ResolvedTheme) => void` |  | Called every time the provider applies a theme to `<html data-theme>`: on mount, when the choice changes and, on "system", when the OS switches. |
| `storageKey` | `string` | `THEME_STORAGE_KEY` | Uncontrolled mode only: the localStorage key for persisting the choice. |

## Toaster

Toasts — the shadcn `sonner` component (`npx shadcn add sonner`), normalised to the design system.

`import { Toaster } from "@ki4jlu/design-system";`

Also takes the props of: `sonner`.

## TreeGrid

`import { TreeGrid } from "@ki4jlu/design-system";`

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

## TreeGridCell

`import { TreeGridCell } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `align` | `"start" \| "end"` | `"start"` | Text alignment; numbers read best right-aligned. |
| `muted` | `boolean` | `false` | Secondary data (dates, sizes) in the quieter text colour with tabular figures. |

Also takes the props of: `@base-ui/react`, `react`.

## TreeGridCellButton

A button inside a cell; the keyboard reaches it in cell mode.

`import { TreeGridCellButton } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `disabled` | `boolean \| undefined` |  | Whether the button should ignore user interaction. |
| `controlKeys` | `TreeGridCellControlKeys \| undefined` |  | Which keys the button handles itself instead of the tree. |
| `focusableWhenDisabled` | `boolean \| undefined` |  | Whether the button remains focusable when disabled. |
| `asChild` | `false` |  |  |
| `children` | `React.ReactNode` |  |  |
| `variant` | `"ghost" \| "primary" \| "icon" \| "chip"`: `"icon"`, `"primary"`, `"ghost"`, `"chip"` | `"ghost"` | `ghost`: a quiet text action. |
| `reveal` | `"always" \| "hover"` | `"always"` | `hover`: hidden until the row is hovered or holds focus, e.g. a row's „…" menu. |
| `render` | `never` |  |  |

Also takes the props of: `@base-ui/react`, `react`.

## TreeGridCollection

`import { TreeGridCollection } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `children` (required) | `(item: any) => React.ReactNode` |  | The render function for the row of each item. |

## TreeGridHeaderCell

`import { TreeGridHeaderCell } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `align` | `"start" \| "end"` | `"start"` | Text alignment; numbers read best right-aligned. |
| `sort` | `"ascending" \| "descending"` |  | The direction this column is sorted in. |

Also takes the props of: `@base-ui/react`, `react`.

## TreeGridHeaderCheckbox

Selects or clears every row, in the header cell above the row checkboxes.

`import { TreeGridHeaderCheckbox } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `checked` (required) | `boolean \| "indeterminate"`: `false`, `true`, `"indeterminate"` |  | All selectable rows selected (`true`), some (`"indeterminate"`), or none (`false`). |
| `onCheckedChange` (required) | `(checked: boolean) => void` |  | `true`: select every selectable row; `false`: clear the selection. |
| `aria-label` (required) | `string` |  | Required: the checkbox has no visible label („Alle auswählen"). |

Also takes the props of: `react`.

## TreeGridHeaderRow

`import { TreeGridHeaderRow } from "@ki4jlu/design-system";`

Also takes the props of: `@base-ui/react`, `react`.

## TreeGridIndent

The hierarchy inside a cell: indents by the row's level and lines up leaves with expandable siblings.

`import { TreeGridIndent } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

## TreeGridRow

`import { TreeGridRow } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `selectOnClick` | `boolean` | `true` | Whether a plain mouse click or tap on the row selects it (default `true`, Base UI's behaviour). |
| `itemId` (required) | `TreeItemId` |  | The id of the item. |

Also takes the props of: `@base-ui/react`, `react`.

## TreeGridRowCheckbox

Selects the row.

`import { TreeGridRowCheckbox } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `id` | `string \| undefined` |  | The id of the hidden input element. |
| `inputRef` | `React.Ref<HTMLInputElement> \| undefined` |  | A ref to access the hidden `<input>` element. |

Also takes the props of: `@base-ui/react`, `react`.

## TreeGridRowCheckboxSpacer

Keeps the checkbox column when a row has no checkbox (e.g. a sub-row that can't be selected).

`import { TreeGridRowCheckboxSpacer } from "@ki4jlu/design-system";`

## TreeGridRowExpansionSpacer

Keeps the expansion column in a row whose trigger sits elsewhere (e.g. a bare trigger in another cell).

`import { TreeGridRowExpansionSpacer } from "@ki4jlu/design-system";`

## TreeGridRowExpansionTrigger

Expands and collapses the row.

`import { TreeGridRowExpansionTrigger } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `labels` | `{ expand: string; collapse: string }` |  | Accessible names for both states, e.g. `{ expand: "Ordnung.pdf aufklappen", collapse: "Ordnung.pdf zuklappen" }`. |
| `bare` | `boolean` | `false` | Renders the trigger without the chevron slot and the built-in styling, so it can take another shape in any cell (e.g. a chip that fans out detail rows). |
| `variant` | `"chevron" \| "chip"`: `"chip"`, `"chevron"` | `"chevron"` | `chip`: a bare trigger shaped as the grid's cell chip (pill, trailing chevron that turns while open); `children` are its content. |
| `disabled` | `boolean \| undefined` |  | Whether the component should ignore user interaction. |

Also takes the props of: `@base-ui/react`, `react`.

## TreeGridSortButton

A sortable column's label.

`import { TreeGridSortButton } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `direction` (required) | `"ascending" \| "descending" \| false`: `false`, `"ascending"`, `"descending"` |  | The column's current direction, or `false` while another column sorts. |

Also takes the props of: `react`.

## TreeGridStatus

Announces selection changes politely (screen readers don't announce them reliably in a tree).

`import { TreeGridStatus } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `children` | `React.ReactNode \| ((state: TreeStatusState) => React.ReactNode) \| undefined` |  | The status content, or a function that receives the state and returns it. |

Also takes the props of: `@base-ui/react`, `react`.

## TreeGridTable

`import { TreeGridTable } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `columns` (required) | `string` |  | CSS grid template shared by the header row and every row, e.g. `"minmax(0,1fr) 10rem 6rem"`. |
| `style` | `React.CSSProperties` |  |  |
| `children` | `React.ReactNode \| ((item: any) => React.ReactNode)` |  | The render function for the row of each item, or the header row and the collection of rows. |

Also takes the props of: `@base-ui/react`, `react`.
