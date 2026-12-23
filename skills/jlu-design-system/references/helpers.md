<!-- Generated from the source by `node scripts/manifest.mjs`. Do not edit. -->

# Hooks, functions and constants

Exports that are not components. Types are in the manifest.

## Hooks

- `useAccent` (`@ki4jlu/design-system`) — Outside an AppearanceProvider: the standard accent, read-only.
- `useCarousel` (`@ki4jlu/design-system`) — The carousel around the caller: its Embla API, scrolling and whether it can.
- `useCarouselSlides` (`@ki4jlu/design-system`) — The slides of the carousel around the caller and which of them are in view, kept current as it scrolls and resizes.
- `useColors` (`@ki4jlu/design-system`) — Outside an AppearanceProvider: the design's colours, read-only.
- `useContrast` (`@ki4jlu/design-system`) — Outside an AppearanceProvider: follow the system, read-only.
- `useMessageScroller` (`@ki4jlu/design-system`)
- `useMessageScrollerScrollable` (`@ki4jlu/design-system`)
- `useMessageScrollerVisibility` (`@ki4jlu/design-system`)
- `useOptionalPromptInputAttachments` (`@ki4jlu/design-system`) — Attachments context when inside a PromptInput/Provider, else null.
- `usePdfPreviewImage` (`@ki4jlu/design-system`) — Pre-renders a PDF's first page to a bitmap as soon as `url` is known — not when a preview opens — so the hover card shows a plain <img> that is already in memory, in sync with the card.
- `usePersistedWidth` (`@ki4jlu/design-system`) — A pane width that survives a reload, per device.
- `usePromptInputAttachments` (`@ki4jlu/design-system`)
- `usePromptInputController` (`@ki4jlu/design-system`)
- `usePromptInputMenu` (`@ki4jlu/design-system`) — For the composer's text field, inside `PromptInputMenu`: the list attributes (`aria-controls`, `aria-activedescendant`) and `onKeyDown`, which returns true when the menu took the key (then the field must not act on it, e.g. not send on ↵).
- `useProviderAttachments` (`@ki4jlu/design-system`)
- `useReasoning` (`@ki4jlu/design-system`)
- `useScrollFade` (`@ki4jlu/design-system`) — Fades a scroll container's content out at an edge instead of cropping it hard — only where there is more to scroll to: at the very top there is no top fade, at the end no bottom fade.
- `useScrollbarGutter` (`@ki4jlu/design-system`) — Keeps a scroll container's content at full width when a classic scrollbar appears: the scrollbar is moved into the right gutter instead of being taken out of the content box.
- `useSettingsSearch` (`@ki4jlu/design-system`) — The SettingsDialog's search, for a section's content.
- `useSidebarCollapsed` (`@ki4jlu/design-system`)
- `useStepItem` (`@ki4jlu/design-system`)
- `useStepper` (`@ki4jlu/design-system`)
- `useTheme` (`@ki4jlu/design-system`) — Access the theme context.
- `useWindowFileDrag` (`@ki4jlu/design-system`) — True while files from the OS are dragged anywhere over the window — so a drop target elsewhere (a side panel's dropzone) can appear before the pointer reaches it.

## Functions

- `alertVariants` (`@ki4jlu/design-system`)
- `authLayoutVariants` (`@ki4jlu/design-system`) — AuthLayout — the width of the centered column (logo + card + footer).
- `badgeVariants` (`@ki4jlu/design-system`)
- `bottomTabBarIconVariants` (`@ki4jlu/design-system`) — The icon pill behind a tab's icon.
- `bottomTabBarTabVariants` (`@ki4jlu/design-system`) — A single tab.
- `bottomTabBarVariants` (`@ki4jlu/design-system`) — BottomTabBar variants (cva).
- `buttonGroupVariants` (`@ki4jlu/design-system`)
- `buttonVariants` (`@ki4jlu/design-system`) — Button style variants (cva).
- `cardAccentStyle` (`@ki4jlu/design-system`) — The card's `style` with its accent colour as `--card-accent`, the custom property `CardBand`, `CardHairline`, `accent` and `tint` read — through `legibleColor`, so a colour that would vanish on the card (white on light, black on dark) is inverted.
- `cardStripVariants` (`@ki4jlu/design-system`) — `CardStrip`: a row across the whole card, flush with its edges, a hairline on one side.
- `categoryColor` (`@ki4jlu/design-system`) — A stable palette colour for a category: the same key always maps to the same `var(--color-category-N)`, so a category keeps its colour when others are added or removed (an index into the list would shift).
- `categoryTone` (`@ki4jlu/design-system`) — A category's own colour (any CSS colour, e.g. an admin-picked hex) as the palette's tokens draw theirs: as is in light mode, dimmed toward the card surface in dark mode (`--category-strength`, tokens.css), and inverted first when it would vanish on the surface (`legibleColor`).
- `chatBubbleVariants` (`@ki4jlu/design-system`) — ChatBubble style variants (cva).
- `cn` (`@ki4jlu/design-system`) — Merge Tailwind class names conditionally, resolving conflicts so the last utility wins (e.g. cn("p-2", condition && "p-4") -> "p-4").
- `containerVariants` (`@ki4jlu/design-system`) — Container — horizontally centered page column.
- `createTreeGridItems` (`@ki4jlu/design-system`) — Builds a `TreeGrid` item collection with accessors: ids, labels, children, and which items can be selected (`isSelectionDisabled`, e.g. for sub-rows that only show status).
- `dialogFooterVariants` (`@ki4jlu/design-system`) — DialogFooter layouts (cva).
- `emptyMediaVariants` (`@ki4jlu/design-system`)
- `fieldVariants` (`@ki4jlu/design-system`) — Field style variants (cva), shared by Input and Textarea so both fields speak the same vocabulary.
- `filterChipVariants` (`@ki4jlu/design-system`) — Chip style variants (cva), in their own module so `filter-chips.tsx` exports only components (react-refresh's "only export components" rule — the same reason every other `*-variants.ts` here exists).
- `formatMegabytes` (`@ki4jlu/design-system`) — A file size in megabytes with one decimal (`12.3 MB`); empty for anything not a size.
- `formatTime` (`@ki4jlu/design-system`) — `mm:ss`, or `hh:mm:ss` from an hour on; anything not a time shows `00:00`.
- `gridVariants` (`@ki4jlu/design-system`) — Grid — responsive column grid.
- `highlightVariants` (`@ki4jlu/design-system`) — Inline text highlight (cva).
- `iconTileVariants` (`@ki4jlu/design-system`) — IconTile style variants (cva).
- `isSpeakerColor` (`@ki4jlu/design-system`) — Whether a stored value (from a server, say) is one of `SPEAKER_COLORS`.
- `itemGroupVariants` (`@ki4jlu/design-system`)
- `itemMediaVariants` (`@ki4jlu/design-system`)
- `itemVariants` (`@ki4jlu/design-system`)
- `legibleColor` (`@ki4jlu/design-system`) — A free colour (an admin-picked role or category colour, any CSS colour) as the surface can show it: one too close to the card surface is inverted — its OKLCH lightness mirrored, hue and chroma kept — so white turns black on a light card and black turns white on a dark one.
- `logoVariants` (`@ki4jlu/design-system`) — Logo — the platform wordmark.
- `markdownVariants` (`@ki4jlu/design-system`) — Typography of a rendered markdown document (cva).
- `menuItemVariants` (`@ki4jlu/design-system`) — MenuItem style variants (cva).
- `navItemVariants` (`@ki4jlu/design-system`) — NavItem style variants (cva).
- `normalizeHex` (`@ki4jlu/design-system`) — `#RRGGBB` in upper case, or null when `raw` is not a six-digit hex colour.
- `onColor` (`@ki4jlu/design-system`) — Black or white for a glyph on `color` as a background — the icon on a tile in a role's colour, the check on a colour swatch.
- `pipelineStepTone` (`@ki4jlu/design-system`) — A step's indicator in the tone of the time its stage took or has run.
- `pipelineTimeTone` (`@ki4jlu/design-system`)
- `playExclusively` (`@ki4jlu/design-system`) — One sound at a time across the page: call it when `element` starts playing, and whatever else plays (another player, a sample) pauses.
- `popoverContentVariants` (`@ki4jlu/design-system`)
- `preloadPdfjs` (`@ki4jlu/design-system`) — Kick off the pdf.js import (and worker fetch) ahead of first use.
- `promptInputFrameVariants` (`@ki4jlu/design-system`) — The composer's (`PromptInput`) frame — the ONE place the frame radius and the radius of everything inside it are decided.
- `renderPdfFirstPage` (`@ki4jlu/design-system`) — Renders page 1 of a PDF, fitted into `width`×`height` CSS px, to a data URL.
- `resizeHandleVariants` (`@ki4jlu/design-system`) — ResizeHandle style variants (cva) — the standard splitter shape since 0.38.0: zero width in layout, a wide hit zone overlaid on the pane border.
- `resolveTokenColor` (`@ki4jlu/design-system`) — The value of the token a colour names (`var(--color-chart-1)`) as `element` sees it, so the theme in force applies; any other colour is returned unchanged.
- `setPdfWorkerSrc` (`@ki4jlu/design-system`) — Sets the pdf.js worker URL, once at app start: `setPdfWorkerSrc(workerUrl)` with `import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url"`.
- `sidePanelVariants` (`@ki4jlu/design-system`) — SidePanel frame variants (cva).
- `sidebarCardVariants` (`@ki4jlu/design-system`) — One row of a side panel (SidebarCard): a flat 36px row — no border, no shadow — on the row radius, a quiet fill on hover.
- `sidebarIconTileVariants` (`@ki4jlu/design-system`) — The leading slot of a card: a quiet 16px glyph in the secondary text colour, or — with `iconText` — a grey type badge (`PDF`, `DOCX`) of 30 × 20.
- `sidebarSectionButtonClasses` (`@ki4jlu/design-system`) — Classes of a control beside a section heading (`SidebarSectionButton`, and the ⋯ trigger of a section's `actions`): a quiet 32px glyph on the row radius, the rows' hover fill, and that same fill while its menu is open — no tinted box.
- `speakerColorVar` (`@ki4jlu/design-system`) — A speaker colour's token: `"category-3"` → `var(--color-category-3)`, `"brand"` → `var(--color-speaker-brand)`.
- `splitBoardCornerVariants` (`@ki4jlu/design-system`) — Where a `SplitBoardCorner` sits in its body (cva).
- `stackVariants` (`@ki4jlu/design-system`) — Stack — one-dimensional flex layout.
- `toast` (`@ki4jlu/design-system`) — Sonner's `toast`, with the creation time in every typed toast's title row.

## Constants

- `ACCENT_COLORS` (`@ki4jlu/design-system`)
- `CATEGORY_COLOR_COUNT` (`@ki4jlu/design-system`) — Number of hues in the category palette (`--color-category-1..N`).
- `CATEGORY_PALETTE` (`@ki4jlu/design-system`) — The palette's light-theme hues, slot 1 first — the values of `--p-category-N` in tokens.css (keep the two in step; a test compares them).
- `COLOR_PRESETS` (`@ki4jlu/design-system`) — The system's colours a free colour is picked from (`ColorField`): the brand blue (`--p-blue-700`, primary) and the category palette's hues, as `#RRGGBB`.
- `SIDE_PANEL_RAIL_WIDTH` (`@ki4jlu/design-system`) — Width of the collapsed rail, in px.
- `SPEAKER_COLORS` (`@ki4jlu/design-system`) — The colours a speaker can wear (`SpeakerColorPicker`), as keys: the nine category hues, then the JLU brand blue (`--color-speaker-brand`, apart from the accent the user picks, so a key keeps its hue for everyone).
- `cardNeutralAccent` (`@ki4jlu/design-system`) — The neutral accent — a list row without a category: the outline colour at 35 %, a quiet grey in both themes.
- `itemTriggerLift` (`@ki4jlu/design-system`) — In an Item with an `ItemTrigger` (stretched over the row), `ItemMedia` and `ItemActions` let a click through to the row (an `IconTile`, a time) except on their controls, which sit above it.
- `pipelineInLane` (`@ki4jlu/design-system`) — A pipeline in a lane: flush with the lane card under its header, 2px in from the card's edge, so the lane shows round the canvas as a hairline only; its corners follow the card's (its radius less the 2px).
- `pipelineLaneSurface` (`@ki4jlu/design-system`) — The lane around a pipeline (the `Card` with the workflow's header and controls): `surface-lane` (tokens.css) — the card's white in light, a step darker in dark, still above the dotted canvas.
- `pipelineTimeColor` (`@ki4jlu/design-system`) — The time's colour, per tone, as `--pipeline-time`: the arc's head and the time badge's colour (`Badge color`, whose text mix keeps 4.5:1).
- `pipelineTimeSteps` (`@ki4jlu/design-system`)
- `promptInputControlShape` (`@ki4jlu/design-system`) — Radius of a control inside the composer: a circle.
- `selectableCardClassName` (`@ki4jlu/design-system`) — The pick target of `SelectableCard`: the `Card` surface as a button.
- `sidebarRowInset` (`@ki4jlu/design-system`) — The row geometry of every side-panel row — cards, the primary action above them and the user-menu trigger below them — so their leading icons line up on one axis: a 10px side inset, then the icon slot (`sidebarIconTileVariants`).
- `sidebarRowInsetX` (`@ki4jlu/design-system`) — The horizontal half of sidebarRowInset — for rows that set their own height (SidebarAction, the cards) but must put their icon on the same axis.
- `splitBoardContentClassName` (`@ki4jlu/design-system`) — The read-only content area (`SplitBoardContent`): the board field's insets and height, filling the pane, scrolling inside it, long words broken.
- `splitBoardInsetClassName` (`@ki4jlu/design-system`) — The text inset of a board's field: generous at the start, and the end side kept clear of the `SplitBoardCorner` button.
