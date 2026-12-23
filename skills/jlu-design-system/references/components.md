<!-- Generated from the source by `node scripts/manifest.mjs`. Do not edit. -->

# Components

Every component of `@ki4jlu/design-system`, by its group in Storybook, with one sentence on what it is for.
The props of each are in the group's file. Page layouts are in [templates.md](./templates.md).

## AI

Props: [components/ai.md](./components/ai.md)

- `A2uiView` — Shows an interface an agent describes with A2UI (https://a2ui.org), built from design-system components.
- `ChainOfThought` — The steps a model took on the way to its answer — a search, its results, a conclusion — folded under one line. Parts: `ChainOfThoughtContent`, `ChainOfThoughtHeader`, `ChainOfThoughtImage`, `ChainOfThoughtSearchResult`, `ChainOfThoughtSearchResults`, `ChainOfThoughtStep`.
- `ChatBubble` — Conversation bubble with the messenger-style asymmetric corner.
- `ChatStage` — The column of a full-page chat: messages (or an empty state), composer and footer. Parts: `ChatStageColumn`.
- `InlineCitationCard` — A numbered source chip inside an answer's text; a card with the source opens from it. Parts: `InlineCitation`, `InlineCitationCardBody`, `InlineCitationCardTrigger`, `InlineCitationQuote`, `InlineCitationSource`, `InlineCitationText`.
- `Message` — One turn of a conversation: the user's message or the assistant's answer, with its actions under it. Parts: `MessageAction`, `MessageActions`, `MessageBranch`, `MessageBranchContent`, `MessageBranchNext`, `MessageBranchPage`, `MessageBranchPrevious`, `MessageBranchSelector`, `MessageContent`, `MessageResponse`, `MessageToolbar`.
- `MessageScroller` — The scrolling list of a chat's messages, which follows a streaming answer. Parts: `MessageScrollerButton`, `MessageScrollerContent`, `MessageScrollerItem`, `MessageScrollerProvider`, `MessageScrollerViewport`.
- `PromptInput` — The chat composer's form: it owns the draft, the attachments and the submit. Parts: `PromptInputActionAddAttachments`, `PromptInputActionMenu`, `PromptInputActionMenuContent`, `PromptInputActionMenuItem`, `PromptInputActionMenuTrigger`, `PromptInputBody`, `PromptInputButton`, `PromptInputChip`, `PromptInputCommand`, `PromptInputCommandEmpty`, `PromptInputCommandGroup`, `PromptInputCommandInput`, `PromptInputCommandItem`, `PromptInputCommandList`, `PromptInputCommandSeparator`, `PromptInputFooter`, `PromptInputHeader`, `PromptInputHoverCard`, `PromptInputHoverCardContent`, `PromptInputHoverCardTrigger`, `PromptInputProvider`, `PromptInputSelect`, `PromptInputSelectContent`, `PromptInputSelectItem`, `PromptInputSelectTrigger`, `PromptInputSelectValue`, `PromptInputSpeechButton`, `PromptInputSubmit`, `PromptInputTab`, `PromptInputTabBody`, `PromptInputTabItem`, `PromptInputTabLabel`, `PromptInputTabsList`, `PromptInputTextarea`, `PromptInputTools`.
- `PromptInputAdaptiveTextarea` — The composer's textarea in two layouts, switched by its own content.
- `PromptInputAttachment` — A file attached to the message being written: a chip in the composer with a preview on hover, a remove button, and the state of its upload. Parts: `PromptInputAttachments`.
- `PromptInputDrawer` — The tray; `open` is whether its body shows (folded: only the header row). Parts: `PromptInputChoice`, `PromptInputChoiceDescription`, `PromptInputChoiceGroup`, `PromptInputChoiceLabel`, `PromptInputChoicePreview`, `PromptInputDrawerContent`, `PromptInputDrawerCount`, `PromptInputDrawerDismiss`, `PromptInputDrawerHeader`, `PromptInputDrawerSummary`, `PromptInputDrawerText`, `PromptInputDrawerTitle`, `PromptInputDrawerTrigger`.
- `PromptInputMenu` — A list from behind the composer while its text keeps the focus — a slash-command or skill picker: a tray under the composer's frame, a listbox driven from the text field (`usePromptInputMenu`). Parts: `PromptInputMenuAnchor`, `PromptInputMenuContent`, `PromptInputMenuEmpty`, `PromptInputMenuGroup`, `PromptInputMenuItem`, `PromptInputMenuItemDescription`, `PromptInputMenuItemLabel`.
- `PromptSuggestions` — Starter prompts beneath the composer (PromptInput) of an empty chat: a header (icon, headline, previous/next, optional close) over every suggestion in a single row (scrolling sideways, faded at the edges), each handing its text to `onSelect`.
- `Reasoning` — What a model thought before it answered, folded under a line that says how long it took. Parts: `ReasoningContent`, `ReasoningTrigger`.
- `Sources` — The sources an answer was built from, folded under a line with their count. Parts: `Source`, `SourcesContent`, `SourcesTrigger`.
- `Task` — A piece of work an agent is doing: its title over the steps done so far, which fold away. Parts: `TaskContent`, `TaskItem`, `TaskItemFile`, `TaskTrigger`.

## Actions

Props: [components/actions.md](./components/actions.md)

- `ActionMenu` — The ⋮ overflow menu of a card or list row: a ghost icon trigger and a dropdown of labelled actions.
- `Button` — The system's button — a `<button>` with the variants from `buttonVariants`, and via `asChild` also a link.
- `ButtonGroup` — Joins buttons into one bar: inner corners squared, inner borders shared. Parts: `ButtonGroupSeparator`, `ButtonGroupText`.
- `ContextMenu` — A menu of actions for the thing under the pointer: it opens on right-click (and the context-menu key) on desktop and on a long-press (~700 ms) on touch — the mobile entry point to a message's actions. Parts: `ContextMenuCheckboxItem`, `ContextMenuContent`, `ContextMenuGroup`, `ContextMenuItem`, `ContextMenuLabel`, `ContextMenuPortal`, `ContextMenuRadioGroup`, `ContextMenuRadioItem`, `ContextMenuSeparator`, `ContextMenuShortcut`, `ContextMenuSub`, `ContextMenuSubContent`, `ContextMenuSubTrigger`, `ContextMenuTrigger`.
- `CopyButton` — Copies a text to the clipboard.
- `DropdownMenu` — A menu of actions that opens from a button: the user menu, a row's „more" menu, a sort menu. Parts: `DropdownMenuContent`, `DropdownMenuGroup`, `DropdownMenuItem`, `DropdownMenuLabel`, `DropdownMenuPortal`, `DropdownMenuRadioGroup`, `DropdownMenuRadioItem`, `DropdownMenuSeparator`, `DropdownMenuSub`, `DropdownMenuSubContent`, `DropdownMenuSubTrigger`, `DropdownMenuTrigger`.
- `InlineConfirm` — A small action that asks once, in its own place: the icon button turns into a pair — ✕ to cancel, ✓ to confirm — framed together, where it stood.
- `MenuItem` — Row inside a dropdown/popover menu or listbox.

## Content

Props: [components/content.md](./components/content.md)

- `Markdown` — A markdown text shown formatted and read-only.

## Data Display

Props: [components/data-display.md](./components/data-display.md)

- `Accordion` — Items that fold under their trigger: `type="single"` keeps one open, `type="multiple"` several. Parts: `AccordionContent`, `AccordionItem`, `AccordionTrigger`.
- `Avatar` — A person as a circle with their initials.
- `Card` — A surface that holds one item: a topic in a grid, a step in a guide, a row in a list. Parts: `CardBand`, `CardContent`, `CardDescription`, `CardFooter`, `CardHairline`, `CardHeader`, `CardMeta`, `CardMetaItem`, `CardMetaLabel`, `CardMetaList`, `CardMetaValue`, `CardStrip`, `CardTitle`.
- `Carousel` — Slides side by side, one or a few in view, moved by swiping or with the previous and next buttons. Parts: `CarouselContent`, `CarouselDots`, `CarouselItem`, `CarouselNext`, `CarouselPrevious`.
- `CodeBlock` — Code/terminal viewer: a header row — the language on the left, the actions on the right (an app's own `actions`, copy, and with `collapsible` a fold toggle) — a hairline, then the code.
- `Collapsible` — One block that folds under its trigger, without a look of its own. Parts: `CollapsibleContent`, `CollapsibleTrigger`.
- `ColorSwatch` — A round dot in one colour (a speaker, a category); `SpeakerDot` is its deprecated name. Parts: `SpeakerDot`.
- `Eyebrow` — The small capital label over a block: 12px, semibold, wide tracking, upper case.
- `FileTile` — A file as a portrait tile in a grid (the „Raster" of a file browser): a 5:6 preview, then the name and one meta line.
- `IconTile` — A square field around one icon, tinted in a tone: a role's icon, the media of an `Item` (`<ItemMedia><IconTile tone="warning"><Star /></IconTile></ItemMedia>`), a card's emblem on its hairline.
- `Item` — One entry of a list or a menu as a row: media at the start (an icon, an avatar), a title and a description, actions at the end. Parts: `ItemActions`, `ItemContent`, `ItemDescription`, `ItemFooter`, `ItemGroup`, `ItemHeader`, `ItemMedia`, `ItemSeparator`, `ItemSkeleton`, `ItemTitle`, `ItemTrigger`.
- `Kanban` — A board of columns whose cards move within and between columns, and whose columns reorder, by pointer and keyboard (ReUI `kanban`). Parts: `KanbanBoard`, `KanbanColumn`, `KanbanColumnContent`, `KanbanColumnHandle`, `KanbanItem`, `KanbanItemHandle`, `KanbanOverlay`.
- `Kbd` — Keyboard key hint ("⌘ K", "Esc"). Parts: `KbdGroup`, `KbdHints`.
- `Logo` — Platform wordmark: prefix ("JLU") + product name in a brand badge — „JLU [RAG]", „JLU [API]".
- `PersonList` — A framed list of people: members of a team or a topic, the users of an app. Parts: `PersonRow`.
- `Pipeline` — The pipeline: a row of `PipelineStage`s, one column each, as many as the workflow has. Parts: `PipelineCard`, `PipelineLane`, `PipelineLanes`, `PipelineStage`.
- `ScrollingText` — One line of text that never wraps: cut with an ellipsis at rest, and shown in full by scrolling to its end while the pointer rests on it — or anywhere on the `Card` it is in — or while it holds the keyboard focus.
- `Separator` — A thin rule between two blocks, or between two controls in a row. Parts: `LabeledSeparator`.
- `SharingMembers` — Everyone holding a role: the owner as a badge, everyone else with a role picker and an actions menu. Parts: `SharingBulkAdd`, `SharingInviteLinks`, `SharingPending`, `SharingRoleSelect`.
- `Sortable` — Drag-to-reorder in groups: sort inside a group, outline the other group, commit on drop. Parts: `SortableDropZone`, `SortableGroup`, `SortableGroupHandle`, `SortableItem`, `SortableItemHandle`, `SortableOverlay`.
- `StatCard` — A figure of a dashboard's stats row (`DashboardLayout stats`, 0.149.0): a label over a large value, an optional line under it, an icon tile at the end in a status tone.

## Feedback

Props: [components/feedback.md](./components/feedback.md)

- `Alert` — Inline, persistent status message in the page flow — a failed load, a form that did not save, a notice about the service. Parts: `AlertAction`, `AlertDescription`, `AlertTitle`.
- `Badge` — A short label for a state or a property: „Öffentlich", „Beta", „Fehler", a count.
- `Empty` — What a list, a page or a panel shows when it has nothing to show: an icon, a title, a line that says why, and the action that fills it. Parts: `EmptyContent`, `EmptyDescription`, `EmptyHeader`, `EmptyMedia`, `EmptyTitle`.
- `InlineHint` — A quiet line of extra information under a control or an area: an info icon and muted text, no box.
- `Meter` — A level on a known scale — a quota, a microphone's input level (Hirael `meter`, `role="meter"`). Parts: `MeterHeader`, `MeterIndicator`, `MeterLabel`, `MeterLegend`, `MeterSegment`, `MeterTrack`, `MeterValue`.
- `NoticeDialog` — A notice the user has to answer before going on — an AI-use notice, changed terms. Parts: `NoticeDialogLink`.
- `PlayingIndicator` — Marks what is sounding now: a speaker icon whose two sound arcs come in turn — none, the small one, both — in steps, 0.9 s a round, as ki-chat marks the sample being played.
- `Progress` — A bar for a known share of work done, e.g. a file's upload.
- `ProgressRing` — Shows a known percentage in the space of a composer action.
- `SegmentedMeter` — Shows how several categories share a fixed capacity. Parts: `SegmentedMeterLegend`.
- `Shimmer` — Shimmering status text for the moments an AI is working ("Denke nach …", "Suche tiefer …").
- `Skeleton` — A placeholder in the measures of content that is still loading (shadcn/ui `skeleton`). Parts: `SkeletonCover`, `SkeletonText`.
- `Spinner` — Shows that something is loading.
- `StatusIndicator` — The state of a row or an entry as a coloured dot — green done, amber waiting, red failed — or, while it is being worked on (`busy`), a spinner in the same place.

## Files

Props: [components/files.md](./components/files.md)

- `AttachmentChip` — A file chip: the type glyph or image thumbnail, the file name and a preview (`FilePreview` in a `HoverPreview`: it opens when the pointer rests on the chip, not while it passes over).
- `FileDropzone` — File drop target, and the window-wide "files are being dragged" signal that reveals it.
- `FilePreview` — Fixed-size (160×192) preview of a file: the picture, the first PDF page (`PdfThumbnail`), the first lines of a text file (`text`), a custom body (`children`), or a file glyph — with a filetype badge bottom-left.
- `ImageViewer` — An image on the design system's surfaces: the toolbar zooms, fits, copies and goes full screen.
- `LiveWaveform` — A microphone's live level as bars on a canvas, static or scrolling (ElevenLabs UI `live-waveform`).
- `PdfThumbnail` — The first page of a PDF as a thumbnail, rendered with pdf.js into a `<canvas>` and fitted into a box like an `<img>` — the preview of a PDF source or attachment (JustRAG: `FilePreview`, the hover preview of a source).
- `PdfViewer` — A PDF on the design system's surfaces, rendered with pdf.js page by page — not the browser's own viewer, which ignores the app's theme.
- `PreviewDialog` — The frame of a document preview: one dialog, one header band, the viewer below it. Parts: `PreviewBackLink`, `PreviewHeader`, `PreviewHeaderBand`.
- `WaveformPlayer` — A waveform that is its own seek bar: play/pause, the waveform (pointer and keyboard), the time, bars in a stretch's colour where `stretches` are given (e.g. one colour per speaker), and a highlighted region.
- `WaveformPlaylist` — Several audio files as one: one waveform and one time line over all of them, in their order (ki-chat's transcript of several recordings).

## Forms

Props: [components/forms.md](./components/forms.md)

- `Checkbox` — A checkbox, with a third state for a group that is only partly checked.
- `ColorField` — A colour as a pill: a round swatch and the hex value.
- `Combobox` — A text field with a filterable, grouped listbox anchored under it: the WAI-ARIA APG combobox pattern ("list autocomplete"). Parts: `ComboboxContent`, `ComboboxEmpty`, `ComboboxFooter`, `ComboboxGroup`, `ComboboxInput`, `ComboboxItem`, `ComboboxItemLabel`, `ComboboxList`, `ComboboxLoading`, `ComboboxSeparator`, `ComboboxStatus`.
- `Editable` — Edit a short text in place (imported from the Dice UI registry). Parts: `EditableArea`, `EditableCancel`, `EditableInput`, `EditableLabel`, `EditablePreview`, `EditableSubmit`, `EditableToolbar`, `EditableTrigger`.
- `FormItem` — One field of a form: its label, the control, a description and the error message, tied together for assistive technology (`htmlFor`, `aria-invalid`, `aria-describedby`). Parts: `FormControl`, `FormDescription`, `FormLabel`, `FormMessage`.
- `Input` — The single-line text field.
- `InputGroup` — `size="sm"`: a small field in a dense editor (ki-chat's „Start: 02:20"), 28px high on the field surface without the card shadow, the control radius; its label (`InputGroupAddon`) small and semibold, the value small, bold and centred in the room the label leaves. Parts: `InputGroupAddon`, `InputGroupButton`, `InputGroupInput`, `InputGroupText`, `InputGroupTextarea`.
- `Label` — Shared form label.
- `MarkdownField` — A field you write markdown in and see formatted while you do: no frame, no toolbar, no count.
- `NotchedInput` — A one-line field whose label sits in a gap of its top border, in small capitals („STIMME 1“) — for a row of named values where a label above each field would double the row's height (the voices of a transcript).
- `OutputField` — A read-only field for a computed result (a translation, a generated summary): an `<output>` framed like the `Textarea` it answers.
- `PanelSection` — One titled block of a settings window: title row (+ `aside`), a muted hint, then the content.
- `RichTextEditor` — A document editor with a toolbar that reads and writes markdown.
- `SegmentedControl` — Single-select segment row (e.g. the Tag/Woche/Monat chart-range switch, or an icon-only card/list view toggle).
- `Select` — Accessible single-select built on Radix — replaces the hand-built dropdown internals (custom listboxes without Escape/arrow keys/typeahead). Parts: `SelectContent`, `SelectGroup`, `SelectItem`, `SelectLabel`, `SelectSeparator`, `SelectTrigger`, `SelectValue`.
- `SelectableCard` — A card the user picks. Parts: `SelectableCardGroup`.
- `SpeakerColorPicker` — A speaker's colour, picked on the speaker's own dot: the `ColorSwatch` is a button ("Farbe ändern" as its tooltip) that grows and darkens under the pointer and opens a grid of the ten speaker colours (`SPEAKER_COLORS`, 5×2) under it.
- `Switch` — An on/off switch for one setting.
- `SwitchRow` — An on/off setting in a side panel: icon and label on the start side, the switch on the end.
- `Textarea` — The multi-line text field.
- `TokenInput` — Several values in one field: the values as removable chips, followed by a text input, wrapping onto new lines as it fills, with a list of suggestions joined under it. Parts: `TokenInputChip`.

## Layout

Props: [components/layout.md](./components/layout.md)

- `SplitBoard` — Two panes side by side, as a source and its result: stacked below 42rem of the board's own width (a container query, so it follows a narrowed column and not only the window) and in two equal columns from there. Parts: `SplitBoardBody`, `SplitBoardContent`, `SplitBoardCorner`, `SplitBoardFooter`, `SplitBoardPane`.

## Lists & Filters

Props: [components/lists-filters.md](./components/lists-filters.md)

- `Command` — A list filtered by what is typed above it, moved through with the arrow keys and chosen with Enter (shadcn/ui `command`, cmdk). Parts: `CommandDialog`, `CommandEmpty`, `CommandGroup`, `CommandInput`, `CommandItem`, `CommandList`, `CommandSeparator`, `CommandShortcut`.
- `FilterChips` — Single-select filter strip: a row of pill chips above a list, exactly one of them active, with an optional trailing action chip for adding a new one.
- `FilterMenu` — Labeled dropdown button for a single filter/sort dimension above a list — shows the active option in its own label once it differs from the default (e.g. "Filter (Aktiv)").
- `ListToolbar` — Responsive row above a list/card grid: a primary control (typically a search `Input`) that grows to fill the width, and filter/sort controls (typically one or more `FilterMenu`s) that wrap to their own row on mobile.
- `Table` — The part set for real HTML tables: `Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead`, `TableCell`, `TableCaption` — the shadcn part set, normalised onto JLU tokens. Parts: `TableBody`, `TableCaption`, `TableCell`, `TableFooter`, `TableHead`, `TableHeader`, `TableRow`.
- `TreeGrid` — A table whose rows nest and open: a folder to its files, a file to the rows under it. Parts: `TreeGridCell`, `TreeGridCellButton`, `TreeGridCollection`, `TreeGridHeaderCell`, `TreeGridHeaderCheckbox`, `TreeGridHeaderRow`, `TreeGridIndent`, `TreeGridRow`, `TreeGridRowCheckbox`, `TreeGridRowCheckboxSpacer`, `TreeGridRowExpansionSpacer`, `TreeGridRowExpansionTrigger`, `TreeGridSortButton`, `TreeGridStatus`, `TreeGridTable`.

## Navigation

Props: [components/navigation.md](./components/navigation.md)

- `BottomTabBar` — The mobile area switch: a `<nav>` landmark fixed to the bottom edge with N icon+label tabs, the current one marked `aria-current="page"`.
- `Breadcrumb` — The path to the current page or view. Parts: `BreadcrumbBack`, `BreadcrumbEllipsis`, `BreadcrumbItem`, `BreadcrumbLink`, `BreadcrumbList`, `BreadcrumbPage`, `BreadcrumbSeparator`.
- `NavItem` — Sidebar/menu navigation row: icon + label (+ optional trailing element, e.g. a chevron with `ml-auto`).
- `Pagination` — The page switch under a long list or table: previous, next and the page numbers between them. Parts: `PaginationContent`, `PaginationEllipsis`, `PaginationItem`, `PaginationLink`, `PaginationNext`, `PaginationPrevious`.
- `SidebarAction` — A side panel's primary action row ("Neuer Chat"): a flat, full-width 38px row — not a filled button — whose label is left-aligned and whose icon sits on the same vertical axis as the SidebarCards' icons below it (same 10px inset, sidebarRowInsetX).
- `SidebarCard` — The row of a side panel — a chat in a history list, a source in a sources list. Parts: `SidebarCardList`, `SidebarSelectionBar`.
- `SidebarFilterMenu` — The filter menu of a side panel's list, beside its section heading: each row names a setting and its current value and opens the values; choosing one keeps the menu open, so several can be set in one go.
- `SidebarPanel` — The body of a side column — the SAME frame on the left and the right, so a change to one is a change to both: a fixed head (`head`, then optional `nav` rows, then the list's `title`) and, below it, the column's list, which alone scrolls (`SidebarScrollArea`: scrollbar kept in the right gutter, content fading at scrollable edges).
- `SidebarRailItem` — One rail entry: a flat 36px icon button on the row radius — a quiet fill on hover and focus, the primary tint while active, like the expanded rows. Parts: `SidebarRail`.
- `SidebarScrollArea` — The scrolling part of a side panel (a chat list, a source list) under a fixed head: `min-h-0 flex-1 overflow-y-auto`, with the scrollbar kept in the right gutter (`useScrollbarGutter`) so cards are exactly as wide as the controls above them, and content fading out at an edge with more to scroll instead of a hard crop (`useScrollFade`).
- `SidebarSection` — A named, foldable section of a side panel's list ("Angepinnt", a section of the user's own, "Verlauf"): the heading — typeset like `SidebarPanel`'s title — folds the rows below it; controls beside it stay out of sight until the heading is hovered. Parts: `SidebarCardGroup`, `SidebarCardPreview`, `SidebarSectionButton`.
- `SidebarUserMenu` — The user menu in the sidebar footer: an initials avatar, the name above the role, a chevron — the whole row is the trigger of a `DropdownMenu`.
- `Stepper` — Steps in order, horizontal or vertical, each active, completed, inactive or loading (ReUI `stepper`): a wizard's steps, or the stages of a pipeline. Parts: `StepperContent`, `StepperDescription`, `StepperIndicator`, `StepperItem`, `StepperNav`, `StepperPanel`, `StepperSeparator`, `StepperTitle`, `StepperTrigger`.
- `Tabs` — A strip of tabs and the panel of the chosen one. Parts: `TabsContent`, `TabsList`, `TabsTrigger`.

## Overlays

Props: [components/overlays.md](./components/overlays.md)

- `AlertDialog` — A modal that interrupts and needs an answer — shadcn/ui `alert-dialog` (Radix AlertDialog, `role="alertdialog"`). Parts: `AlertDialogAction`, `AlertDialogCancel`, `AlertDialogContent`, `AlertDialogDescription`, `AlertDialogFooter`, `AlertDialogHeader`, `AlertDialogMedia`, `AlertDialogOverlay`, `AlertDialogPortal`, `AlertDialogTitle`, `AlertDialogTrigger`.
- `BottomSheet` — A sheet from the bottom edge that is as tall as its content, and no taller than half the screen — the height a phone's own half-height sheets have.
- `Dialog` — Accessible modal dialog built on Radix. Parts: `DialogBody`, `DialogClose`, `DialogContent`, `DialogDescription`, `DialogEyebrow`, `DialogFooter`, `DialogHeader`, `DialogOverlay`, `DialogPager`, `DialogPaletteHints`, `DialogPortal`, `DialogTitle`, `DialogToolbar`, `DialogTrigger`.
- `Drawer` — A panel that slides in from a screen edge and is dismissed by swiping it back. Parts: `DrawerBody`, `DrawerClose`, `DrawerContent`, `DrawerDescription`, `DrawerFooter`, `DrawerHeader`, `DrawerOverlay`, `DrawerPortal`, `DrawerTitle`, `DrawerTrigger`.
- `FloatingToolbar` — A small toolbar floating over something on the page (a clicked sentence, a selected word). Parts: `FloatingToolbarSeparator`.
- `HoverCard` — A card that opens while the pointer rests on its trigger — for a short explanation the reader may want and may skip. Parts: `HoverCardContent`, `HoverCardTrigger`.
- `HoverPreview` — A preview card for one trigger: it opens when the pointer rests on the trigger (or keyboard focus stays on it), never while the pointer is only passing over. Parts: `HoverPreviewGroup`.
- `InfoHint` — An info icon beside a title or a label, with an explanation that would be too loud as a box of its own.
- `Popover` — A small panel anchored to its trigger, for what is not a list of actions: a filter panel, a picker, a short form. Parts: `PopoverAction`, `PopoverAnchor`, `PopoverBody`, `PopoverClose`, `PopoverContent`, `PopoverDescription`, `PopoverFooter`, `PopoverHeader`, `PopoverTitle`, `PopoverTrigger`.
- `SettingsDialog` — The settings window: a left column with search and one row per section, the chosen section on the right under its title, and the close button in the top-right corner like every Dialog. Parts: `SettingsRow`.
- `TitleTooltips` — Catch-all for native `title` tooltips: mount once near the app root and every element carrying a `title` attribute shows the design system's tooltip instead of the browser's — including titles added later, in third-party markup or inside portals.
- `Tooltip` — A short hint for a control that already has its accessible name. Parts: `TooltipContent`, `TooltipProvider`, `TooltipTrigger`.

## Primitives

Props: [components/primitives.md](./components/primitives.md)

- `Container` — The centered page column: page margins from the spacing tokens (`px-gutter` on mobile, `px-margin-page` from `md` up) and one named page width.
- `Grid` — A responsive grid of equal columns.
- `PageHeader` — The top of a page: its title and an optional description.
- `PageToolbar` — The row under a page's `PageHeader`: what narrows the page at the start (`filters` — a `FilterChips` strip), the page's toggles and actions at the end (`actions` — „Alle / Ungelesen", „Karten / Liste", „Alle als gelesen markieren", a settings icon, the primary action „Neues Thema").
- `ResizeHandle` — The accessible drag handle between two areas.
- `SidePanel` — The frame of a collapsible workspace panel: width, collapsed state and border edge for a side pane beside the main area (history on the left, sources on the right, …).
- `Stack` — One-dimensional layout primitive: stacks children vertically (default) or in a row, with gaps from the spacing tokens (`stack-sm/md/lg`, `gutter`).
- `SubViewHeader` — The head of a sub-view — a form or detail view that replaces a list inside a settings section or a page: `BreadcrumbBack` to the parent level, then the view's title and an optional description.

## Other

Props: [components/other.md](./components/other.md)

- `AccentSwatch` — A round dot in an accent colour (the accent's light-theme primary) — for pickers.
- `AppShellSidePanel` —
- `AppearanceProvider` — Holds the app-wide appearance preferences — contrast (`useContrast`), accent colour (`useAccent`) and colours (`useColors`) — remembers each per browser and mirrors them to `<html data-contrast data-accent data-colors>`, where the tokens and components pick them up.
- `AppearanceSettings` — The appearance rows of a settings window — colour scheme, contrast, accent colour and colours — each wired to the provider that owns that preference: `useTheme` (ThemeProvider), `useContrast` / `useAccent` / `useColors` (AppearanceProvider).
- `ChipGrid` — A row of equal short choices that wraps as a grid (ki-chat's samples of a voice, „Beispiel 1“ … „Beispiel 7“): every chip as wide as the others, row under row, a short last row left short rather than stretched.
- `CountBadge` — A count over the corner of an icon — the unread number on a bell, a mail icon, a tab.
- `Highlight` — Inline text mark that stays in the line flow: a search hit, a marked passage, or an insertion/deletion in a „show changes" diff.
- `IconAction` — An icon-only button with its name as a tooltip.
- `Notice` — **Deprecated**, Use `Alert`: `<Notice tone icon>text</Notice>` is `<Alert tone icon={icon ?? null}><AlertDescription>text</AlertDescription></Alert>`.
- `PageSection` — One run of a page's content under a small heading — the same heading as a `GridLayout` group („Favoriten"): muted, semibold, body-small.
- `PromptInputTray` —
- `PromptInputTrayScroll` — The tray's scrolling body: scrolls past `min(20rem, 40dvh)` and fades its last lines while more is below.
- `SelectionActionBar` — The bar that floats at the bottom of a list or grid while items are selected: how many are selected, the batch actions, and a way to clear the selection.
- `ThemeProvider` —
- `Toaster` — Toasts — the shadcn `sonner` component (`npx shadcn add sonner`), normalised to the design system.
