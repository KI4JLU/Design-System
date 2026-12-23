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
| `size` | `"icon" \| "sm" \| "default" \| "lg" \| "field" \| "control" \| "toolbar" \| "icon-sm"` | `"icon"` |  |
| `variant` | `VariantProps<typeof buttonVariants>["variant"]`: `"default"`, `"secondary"`, `"outline"`, `"tonal"`, `"ghost"`, `"ghost-primary"`, `"destructive"`, `"destructive-outline"`, `"success-outline"`, `"primary-outline"`, `"ghost-destructive"`, `"destructive-tonal"`, `"dashed"`, `"chip"`, `"bare"`, `"link"` | `"ghost"` | The look, and with it the weight: one `default` per area, and a delete is always red. |

Also takes the props of: `react`.

## Notice

**Deprecated** since 0.62.0, removed in 0.150.0. Use `Alert`: `<Notice tone icon>text</Notice>` is `<Alert tone icon={icon ?? null}><AlertDescription>text</AlertDescription></Alert>`.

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

## PromptInputTray

`import { PromptInputTray } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `floating` | `boolean` | `false` | Positioned over what is above the composer (the menu), instead of taking its room in the flow (the drawer). |
| `asChild` | `boolean` | `false` | Render the child (a Radix root) as the tray. |

Also takes the props of: `react`.

## PromptInputTrayScroll

The tray's scrolling body: scrolls past `min(20rem, 40dvh)` and fades its last lines while more is below.

`import { PromptInputTrayScroll } from "@ki4jlu/design-system";`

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
