/**
 * @ki4jlu/design-system — public API.
 *
 * Import components from here; import the tokens once in your app CSS:
 *   @import "tailwindcss";
 *   @import "@ki4jlu/design-system/tokens.css";
 *   @source "../node_modules/@ki4jlu/design-system";
 * (see README for full consumer setup, fonts, and the no-flash theme script)
 */
// `AppShell` itself is internal since 0.93.0: apps get the frame through
// `AppShellLayout`. What stays exported here is part of that template's API.
export {
  AppShellSidePanel,
  type AppShellSidePanelProps,
  type AppShellSidePanelTab,
  type AppShellSidePanelLauncher,
  type AppShellPanel,
  type AppShellPanelResize,
  type AppShellPanelSlot,
  type AppShellPanelState,
} from "./components/app-shell";
export {
  Alert,
  type AlertProps,
  AlertTitle,
  type AlertTitleProps,
  AlertDescription,
  AlertAction,
} from "./components/alert";
export { alertVariants, type AlertLayout, type AlertTone } from "./components/alert-variants";
export { Avatar, type AvatarProps } from "./components/avatar";
export { Badge, type BadgeProps } from "./components/badge";
export { CountBadge, type CountBadgeProps } from "./components/count-badge";
/** A round dot in one colour (a speaker, a category); `SpeakerDot` is its deprecated name. */
// eslint-disable-next-line @typescript-eslint/no-deprecated -- exported until removal
export { ColorSwatch, type ColorSwatchProps, SpeakerDot, type SpeakerDotProps } from "./components/color-swatch";
/** A row of equal short choices that wraps as a grid by its container's width, an action in a column beside it. */
export { ChipGrid, type ChipGridProps } from "./components/chip-grid";
export {
  SpeakerColorPicker,
  type SpeakerColorPickerLabels,
  type SpeakerColorPickerProps,
} from "./components/speaker-color-picker";
export { badgeVariants } from "./components/badge-variants";
export {
  BottomTabBar,
  type BottomTabBarItem,
  type BottomTabBarProps,
} from "./components/bottom-tab-bar";
export {
  bottomTabBarVariants,
  bottomTabBarTabVariants,
  bottomTabBarIconVariants,
} from "./components/bottom-tab-bar-variants";
export { Button, type ButtonProps } from "./components/button";
export { IconAction, type IconActionProps } from "./components/icon-action";
export { InfoHint, type InfoHintProps } from "./components/info-hint";
/** A removal that asks in its own place: the icon turns into ✕ / ✓. */
export { InlineConfirm, type InlineConfirmProps } from "./components/inline-confirm";
export {
  CopyButton,
  type CopyButtonProps,
  type CopyButtonLabels,
} from "./components/copy-button";
export { buttonVariants } from "./components/button-variants";
export {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
} from "./components/button-group";
export { buttonGroupVariants } from "./components/button-group-variants";
export { ScrollingText, type ScrollingTextProps } from "./components/scrolling-text";
export {
  Card,
  type CardProps,
  CardBand,
  CardHairline,
  CardStrip,
  type CardStripProps,
  CardHeader,
  CardMeta,
  CardMetaList,
  CardMetaItem,
  type CardMetaItemProps,
  CardMetaLabel,
  CardMetaValue,
  CardTitle,
  type CardTitleProps,
  CardDescription,
  CardContent,
  CardFooter,
} from "./components/card";
export { cardAccentStyle, cardNeutralAccent, cardStripVariants } from "./components/card-variants";
/** The small capital label over a block („VORSCHAU"). */
export { Eyebrow, type EyebrowProps } from "./components/eyebrow";
/** A card the user picks: a radio in a SelectableCardGroup, a toggle on its own. */
export {
  SelectableCard,
  SelectableCardGroup,
  type SelectableCardProps,
  type SelectableCardGroupProps,
} from "./components/selectable-card";
export { selectableCardClassName } from "./components/selectable-card-variants";
export { ChatBubble, type ChatBubbleProps } from "./components/chat-bubble";
export { chatBubbleVariants } from "./components/chat-bubble-variants";
export { Checkbox, type CheckboxProps, type CheckboxTone } from "./components/checkbox";
export { CodeBlock, type CodeBlockProps } from "./components/code-block";
export { Container, type ContainerProps } from "./components/container";
export { containerVariants } from "./components/container-variants";
export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./components/alert-dialog";
export {
  NoticeDialog,
  NoticeDialogLink,
  type NoticeDialogLinkItem,
  type NoticeDialogLinkProps,
  type NoticeDialogProps,
} from "./components/notice-dialog";
export {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogTrigger,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogEyebrow,
  DialogPager,
  DialogBody,
  DialogFooter,
  DialogToolbar,
  DialogTitle,
  DialogDescription,
  DialogPaletteHints,
  type DialogPaletteHintsProps,
  type DialogContentProps,
  type DialogFooterProps,
  type DialogToolbarProps,
  type DialogPagerProps,
} from "./components/dialog";
export { dialogFooterVariants } from "./components/dialog-variants";
export {
  Item,
  ItemMedia,
  ItemContent,
  ItemActions,
  ItemGroup,
  ItemSeparator,
  ItemTrigger,
  ItemTitle,
  ItemDescription,
  ItemHeader,
  ItemFooter,
  ItemSkeleton,
  type ItemSkeletonProps,
} from "./components/item";
export { itemVariants, itemMediaVariants, itemGroupVariants, itemTriggerLift } from "./components/item-variants";
export {
  Pagination,
  PaginationContent,
  PaginationLink,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
} from "./components/pagination";
export { IconTile, type IconTileProps } from "./components/icon-tile";
export { FileTile, type FileTileProps } from "./components/file-tile";
export { SelectionActionBar, type SelectionActionBarProps } from "./components/selection-action-bar";
export { iconTileVariants } from "./components/icon-tile-variants";
export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuPortal,
  DropdownMenuGroup,
  DropdownMenuRadioGroup,
  DropdownMenuContent,
  DropdownMenuItem,
  type DropdownMenuItemProps,
  DropdownMenuRadioItem,
  type DropdownMenuRadioItemProps,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from "./components/dropdown-menu";
export {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuCheckboxItem,
  ContextMenuRadioItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuGroup,
  ContextMenuPortal,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuRadioGroup,
} from "./components/context-menu";
export { fieldVariants } from "./components/field-variants";
export { FilterChips, type FilterChipsProps, type FilterChipsOption } from "./components/filter-chips";
export { filterChipVariants } from "./components/filter-chips-variants";
export { FilterMenu, type FilterMenuProps, type FilterMenuOption } from "./components/filter-menu";
export { Grid, type GridProps } from "./components/grid";
export { gridVariants } from "./components/grid-variants";
export {
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
} from "./components/form";
export { Highlight, type HighlightProps } from "./components/highlight";
export { highlightVariants } from "./components/highlight-variants";
export { Input, type InputProps } from "./components/input";
export { Kbd, KbdGroup, KbdHints, type KbdHint, type KbdHintsProps } from "./components/kbd";
export { InlineHint, type InlineHintProps } from "./components/inline-hint";
export { Label } from "./components/label";
export { NotchedInput, type NotchedInputProps } from "./components/notched-input";
export { ListToolbar, type ListToolbarProps } from "./components/list-toolbar";
export { Logo, type LogoProps } from "./components/logo";
export { logoVariants } from "./components/logo-variants";
export { MenuItem, type MenuItemProps } from "./components/menu-item";
export { menuItemVariants } from "./components/menu-item-variants";
export { NavItem, type NavItemProps } from "./components/nav-item";
export { navItemVariants } from "./components/nav-item-variants";
// eslint-disable-next-line @typescript-eslint/no-deprecated -- exported until removal
export { Notice, type NoticeProps, type NoticeTone } from "./components/notice";
export { PageHeader, type PageHeaderProps, type PageHeaderHome } from "./components/page-header";
export { SubViewHeader, type SubViewHeaderBack, type SubViewHeaderProps } from "./components/sub-view-header";
export { PageToolbar, type PageToolbarProps } from "./components/page-toolbar";
/** A figure of a dashboard's stats row: label, large value, an icon tile in a status tone (0.149.0). */
export { StatCard, type StatCardProps, type StatCardTone } from "./components/stat-card";
export {
  Popover,
  PopoverTrigger,
  PopoverAnchor,
  PopoverClose,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverDescription,
  PopoverAction,
  PopoverBody,
  PopoverFooter,
  type PopoverContentProps,
} from "./components/popover";
export { popoverContentVariants } from "./components/popover-variants";
/** An empty state: no entries yet, nothing matches, nothing to show (shadcn/ui `empty`). */
export {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "./components/empty";
/** A bar for a known share of work done, e.g. a file's upload (shadcn/ui `progress`). */
export { ProgressRing, type ProgressRingProps } from "./components/progress-ring";
/** A level on a known scale — a quota, a microphone's input level (Hirael `meter`, `role="meter"`). */
export {
  Meter, MeterHeader, MeterLabel, MeterValue, MeterTrack, MeterIndicator, MeterSegment, MeterLegend,
  type MeterProps, type MeterTone, type MeterSize, type MeterThreshold, type MeterSegmentData,
  type MeterValueProps, type MeterSegmentProps, type MeterLegendProps,
} from "./components/meter";
export {
  SegmentedMeter, SegmentedMeterLegend,
  type SegmentedMeterProps, type SegmentedMeterLegendProps, type SegmentedMeterShare,
} from "./components/segmented-meter";
export { Progress } from "./components/progress";
/** A microphone's live level as bars on a canvas, static or scrolling (ElevenLabs UI `live-waveform`). */
export { LiveWaveform, type LiveWaveformProps } from "./components/live-waveform";
export { emptyMediaVariants } from "./components/empty-variants";
export {
  FloatingToolbar,
  FloatingToolbarSeparator,
  type FloatingToolbarProps,
  type FloatingToolbarAnchor,
} from "./components/floating-toolbar";
export {
  SplitBoard,
  SplitBoardPane,
  SplitBoardBody,
  SplitBoardCorner,
  SplitBoardContent,
  SplitBoardFooter,
  type SplitBoardCornerProps,
} from "./components/split-board";
export { splitBoardInsetClassName, splitBoardContentClassName, splitBoardCornerVariants } from "./components/split-board-variants";
export { PersonList, PersonRow, type PersonRowProps } from "./components/person-list";
export {
  SharingBulkAdd,
  SharingInviteLinks,
  SharingMembers,
  SharingPending,
  SharingRoleSelect,
  type SharingBulkAddLabels,
  type SharingBulkAddProps,
  type SharingBulkChip,
  type SharingBulkSuggestion,
  type SharingInviteLink,
  type SharingInviteLinksLabels,
  type SharingInviteLinksProps,
  type SharingMember,
  type SharingMembersLabels,
  type SharingMembersProps,
  type SharingPendingInvite,
  type SharingPendingLabels,
  type SharingPendingProps,
  type SharingRole,
  type SharingRoleSelectProps,
} from "./components/sharing";
export { ResizeHandle, type ResizeHandleProps } from "./components/resize-handle";
export { resizeHandleVariants } from "./components/resize-handle-variants";
export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  type SelectTriggerProps,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
} from "./components/select";
export {
  SegmentedControl,
  type SegmentedControlOption,
  type SegmentedControlProps,
} from "./components/segmented-control";
// The read side of the collapsed state `SidePanel` publishes, for a consumer's
// own header/footer node. The context object itself stays internal: writing
// it would let an app claim a column is collapsed while its width says
// otherwise.
export { useSidebarCollapsed } from "./components/sidebar-context";
export {
  SidebarUserMenu,
  type SidebarUserMenuProps,
} from "./components/sidebar-user-menu";
export { SidePanel, type SidePanelProps } from "./components/side-panel";
export {
  SIDE_PANEL_RAIL_WIDTH,
  sidePanelVariants,
} from "./components/side-panel-variants";
export {
  MessageScrollerProvider,
  MessageScroller,
  MessageScrollerViewport,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerButton,
  type MessageScrollerButtonProps,
} from "./components/message-scroller";
export {
  useMessageScroller,
  useMessageScrollerScrollable,
  useMessageScrollerVisibility,
} from "@shadcn/react/message-scroller";
export {
  RichTextEditor,
  type RichTextEditorProps,
  type RichTextEditorLabels,
} from "./components/rich-text-editor";
export { Shimmer, type ShimmerProps } from "./components/shimmer";
export {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "./components/collapsible";
export {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "./components/accordion";
export {
  Carousel,
  type CarouselProps,
  CarouselContent,
  type CarouselContentProps,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
  CarouselDots,
  type CarouselDotsProps,
} from "./components/carousel";
export {
  useCarousel,
  useCarouselSlides,
  type CarouselApi,
  type CarouselSlides,
} from "./components/carousel-context";
export {
  Reasoning,
  type ReasoningProps,
  ReasoningTrigger,
  type ReasoningTriggerProps,
  ReasoningContent,
  type ReasoningContentProps,
} from "./components/reasoning";
export { useReasoning } from "./components/reasoning-context";
export {
  ChainOfThought,
  type ChainOfThoughtProps,
  ChainOfThoughtHeader,
  type ChainOfThoughtHeaderProps,
  ChainOfThoughtContent,
  type ChainOfThoughtContentProps,
  ChainOfThoughtStep,
  type ChainOfThoughtStepProps,
  type ChainOfThoughtStepStatus,
  ChainOfThoughtSearchResults,
  type ChainOfThoughtSearchResultsProps,
  ChainOfThoughtSearchResult,
  type ChainOfThoughtSearchResultProps,
  ChainOfThoughtImage,
  type ChainOfThoughtImageProps,
} from "./components/chain-of-thought";
export {
  Task,
  type TaskProps,
  TaskTrigger,
  type TaskTriggerProps,
  TaskContent,
  type TaskContentProps,
  TaskItem,
  type TaskItemProps,
  TaskItemFile,
  type TaskItemFileProps,
} from "./components/task";
export {
  Message,
  type MessageProps,
  MessageContent,
  type MessageContentProps,
  MessageActions,
  type MessageActionsProps,
  MessageAction,
  type MessageActionProps,
  MessageBranch,
  type MessageBranchProps,
  MessageBranchContent,
  type MessageBranchContentProps,
  MessageBranchSelector,
  type MessageBranchSelectorProps,
  MessageBranchPrevious,
  type MessageBranchPreviousProps,
  MessageBranchNext,
  type MessageBranchNextProps,
  MessageBranchPage,
  type MessageBranchPageProps,
  MessageResponse,
  type MessageResponseProps,
  MessageToolbar,
  type MessageToolbarProps,
} from "./components/message";
export {
  Sources,
  type SourcesProps,
  SourcesTrigger,
  type SourcesTriggerProps,
  SourcesContent,
  type SourcesContentProps,
  Source,
  type SourceProps,
} from "./components/sources";
export {
  InlineCitation,
  type InlineCitationProps,
  InlineCitationText,
  type InlineCitationTextProps,
  InlineCitationCard,
  type InlineCitationCardProps,
  InlineCitationCardTrigger,
  type InlineCitationCardTriggerProps,
  InlineCitationCardBody,
  type InlineCitationCardBodyProps,
  InlineCitationSource,
  type InlineCitationSourceProps,
  InlineCitationQuote,
  type InlineCitationQuoteProps,
} from "./components/inline-citation";
export {
  Drawer,
  DrawerPortal,
  DrawerOverlay,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerBody,
  DrawerTitle,
  DrawerDescription,
} from "./components/drawer";
export { BottomSheet, type BottomSheetProps } from "./components/bottom-sheet";
export {
  Skeleton,
  SkeletonCover,
  SkeletonText,
  type SkeletonCoverProps,
  type SkeletonProps,
  type SkeletonTextProps,
} from "./components/skeleton";
export { Spinner, type SpinnerProps } from "./components/spinner";
export { StatusIndicator, type StatusIndicatorProps } from "./components/status-indicator";
/** „Sounding now": a speaker whose arcs come in turn, before the label of what plays. */
export { PlayingIndicator, type PlayingIndicatorProps } from "./components/playing-indicator";
export { Stack, type StackProps } from "./components/stack";
export { stackVariants } from "./components/stack-variants";
export { Separator, LabeledSeparator } from "./components/separator";
export { Switch } from "./components/switch";
export {
  Table,
  type TableProps,
  type TableDensity,
  type TableVariant,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  type TableHeadProps,
  TableRow,
  type TableRowProps,
  TableCell,
  type TableCellProps,
  type TableCellWrap,
  type TableMutedEdge,
  type TableMutedJoin,
  type TableSection,
  TableCaption,
} from "./components/table";
export {
  TreeGrid,
  type TreeGridActions,
  type TreeGridStatusState,
  TreeGridTable,
  type TreeGridTableProps,
  TreeGridHeaderRow,
  TreeGridHeaderCell,
  type TreeGridHeaderCellProps,
  TreeGridCollection,
  TreeGridRow,
  type TreeGridRowProps,
  TreeGridCell,
  type TreeGridCellProps,
  TreeGridIndent,
  TreeGridRowExpansionTrigger,
  type TreeGridRowExpansionTriggerProps,
  TreeGridRowExpansionSpacer,
  TreeGridRowCheckbox,
  TreeGridRowCheckboxSpacer,
  TreeGridHeaderCheckbox,
  type TreeGridHeaderCheckboxProps,
  TreeGridSortButton,
  type TreeGridSortButtonProps,
  TreeGridCellButton,
  type TreeGridCellButtonProps,
  TreeGridStatus,
} from "./components/tree-grid";
export { createTreeGridItems, type CreateTreeGridItemsOptions } from "./components/tree-grid-items";
export {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  type TabsListProps,
  type TabsListVariant,
} from "./components/tabs";
export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
  BreadcrumbBack,
  type BreadcrumbBackProps,
  type BreadcrumbBackLabels,
} from "./components/breadcrumb";
export { Textarea, type TextareaProps } from "./components/textarea";
export { OutputField, type OutputFieldProps } from "./components/output-field";
/** App-wide appearance: contrast, accent colour, colours. */
export {
  AppearanceProvider,
  type AppearanceProviderProps,
} from "./components/appearance-provider";
export {
  useContrast,
  useAccent,
  useColors,
  ACCENT_COLORS,
  type AccentColor,
  type ColorsChoice,
  type ContrastChoice,
  type ResolvedContrast,
  type ContrastContextValue,
  type AccentContextValue,
  type ColorsContextValue,
} from "./components/appearance-context";
export { AccentSwatch, type AccentSwatchProps } from "./components/accent-swatch";
export { ColorField, type ColorFieldLabels, type ColorFieldProps } from "./components/color-field";
export { normalizeHex } from "./lib/hex-color";
/** Side-panel building blocks: row card, selection bar, collapsed rail. */
export {
  SidebarCard,
  SidebarCardList,
  SidebarSelectionBar,
  type SidebarCardProps,
  type SidebarCardListProps,
  type SidebarCardAction,
  type SidebarSelectionTone,
  type SidebarSelectionBarProps,
} from "./components/sidebar-card";
export { sidebarCardVariants, sidebarIconTileVariants, sidebarRowInset, sidebarRowInsetX } from "./components/sidebar-card-variants";
export { SidebarAction, type SidebarActionProps } from "./components/sidebar-action";
/** A named, foldable section of a side panel's list, with its heading controls and in-place rename. */
export {
  SidebarSection,
  SidebarSectionButton,
  SidebarCardGroup,
  SidebarCardPreview,
  type SidebarSectionProps,
  type SidebarSectionButtonProps,
  type SidebarCardGroupProps,
  type SidebarCardPreviewProps,
} from "./components/sidebar-section";
export { sidebarSectionButtonClasses } from "./components/sidebar-section-variants";
export { SidebarFilterMenu, type SidebarFilter, type SidebarFilterMenuProps } from "./components/sidebar-filter-menu";
/** Drag-to-reorder in groups: sort inside a group, outline the other group, commit on drop. */
export {
  Sortable,
  SortableGroup,
  SortableGroupHandle,
  SortableItem,
  SortableItemHandle,
  SortableDropZone,
  SortableOverlay,
  type SortableProps,
  type SortableCommitMeta,
  type SortableGroupProps,
  type SortableGroupHandleProps,
  type SortableItemProps,
  type SortableItemHandleProps,
  type SortableDropZoneProps,
  type SortableOverlayProps,
} from "./components/sortable";
/**
 * A board of columns whose cards move within and between columns, and whose columns reorder, by
 * pointer and keyboard (ReUI `kanban`). Columns are `Card size="sm"`, cards `Item`.
 */
export {
  Kanban,
  KanbanBoard,
  KanbanColumn,
  KanbanColumnHandle,
  KanbanColumnContent,
  KanbanItem,
  KanbanItemHandle,
  KanbanOverlay,
  type KanbanRootProps,
  type KanbanBoardProps,
  type KanbanColumnProps,
  type KanbanColumnHandleProps,
  type KanbanColumnContentProps,
  type KanbanItemProps,
  type KanbanItemHandleProps,
  type KanbanOverlayProps,
  type KanbanMoveEvent,
  type KanbanCommitMeta,
} from "./components/kanban";
/**
 * Steps in order, horizontal or vertical, each active, completed, inactive or loading (ReUI
 * `stepper`): a wizard's steps, or the stages of a pipeline.
 */
export {
  Stepper,
  StepperItem,
  StepperTrigger,
  StepperIndicator,
  StepperSeparator,
  StepperTitle,
  StepperDescription,
  StepperPanel,
  StepperContent,
  StepperNav,
  type StepperProps,
  type StepperItemProps,
  type StepperTriggerProps,
  type StepperContentProps,
} from "./components/stepper";
export {
  useStepper,
  useStepItem,
  type StepState,
  type StepperOrientation,
  type StepIndicators,
} from "./components/stepper-context";
/**
 * Pipeline (DS composition on Stepper and Item): a workflow's stages, as many as it has, each with
 * its label and the cards it holds, stacked; on the dotted canvas.
 */
export {
  Pipeline,
  PipelineStage,
  PipelineCard,
  PipelineLanes,
  PipelineLane,
  type PipelineLanesProps,
  type PipelineLaneProps,
  type PipelineLaneStage,
  type PipelineProps,
  type PipelineStageProps,
  type PipelineCardProps,
} from "./components/pipeline";
/**
 * Pipeline helpers: the tone of a card's time at work (`pipelineTimeTone`, blue → red) and its
 * colour, a step's indicator in that tone (`pipelineStepTone`, for a `StepperIndicator` built by
 * hand, as in an opened card's sidebar), the lane card's surface around a pipeline, and the
 * pipeline's hairline inset in it.
 */
export {
  pipelineTimeTone,
  pipelineTimeSteps,
  pipelineTimeColor,
  pipelineStepTone,
  pipelineLaneSurface,
  pipelineInLane,
  type PipelineTimeTone,
} from "./components/pipeline-variants";
/** Edit a short text in place (imported from the Dice UI registry). */
export {
  Editable,
  EditableArea,
  EditableCancel,
  EditableInput,
  EditableLabel,
  EditablePreview,
  EditableSubmit,
  EditableToolbar,
  EditableTrigger,
  type EditableProps,
} from "./components/editable";
export { ActionMenu, type ActionMenuItem, type ActionMenuProps } from "./components/action-menu";
/** File drop target, and the window-wide "files are being dragged" signal that reveals it. */
export {
  FileDropzone,
  type FileDropzoneProps,
  type FileDropzoneOwnDragProps,
  type FileDropzoneControlledProps,
} from "./components/file-dropzone";
export { useWindowFileDrag } from "./lib/use-window-file-drag";
/** Audio player whose waveform is the seek bar; bars can take a colour per stretch (a speaker's turn). */
export {
  WaveformPlayer,
  type WaveformPlayerHandle,
  type WaveformPlayerLabels,
  type WaveformPlayerProps,
  type WaveformRegion,
  type WaveformTimeline,
  type WaveformTimelinePart,
} from "./components/waveform-player";
/** Several audio files as one: one waveform and one time line over all of them, played through. */
export {
  WaveformPlaylist,
  type WaveformPlaylistFile,
  type WaveformPlaylistProps,
} from "./components/waveform-playlist";
export {
  formatMegabytes,
  formatTime,
  playExclusively,
  resolveTokenColor,
  type DecodedWaveform,
  type WaveformStretch,
} from "./lib/waveform";
export {
  categoryColor,
  categoryTone,
  CATEGORY_COLOR_COUNT,
  CATEGORY_PALETTE,
  COLOR_PRESETS,
  isSpeakerColor,
  SPEAKER_COLORS,
  speakerColorVar,
  type SpeakerColor,
} from "./lib/category-color";
export { legibleColor, onColor } from "./lib/legible-color";
export { SidebarRail, SidebarRailItem, type SidebarRailItemProps } from "./components/sidebar-rail";
export { type SidebarItemStatus } from "./components/sidebar-status-label";
export { SidebarScrollArea, type SidebarScrollAreaProps } from "./components/sidebar-scroll-area";
/** One frame for both side columns: fixed head + the list that scrolls. */
export { SidebarPanel, type SidebarPanelProps } from "./components/sidebar-panel";
/** Keep a scroller's content at full width: the scrollbar goes into the right gutter. */
export { useScrollbarGutter } from "./lib/use-scrollbar-gutter";
/** Fade a scroller's content out at the edges that have more to scroll. */
export { useScrollFade } from "./lib/use-scroll-fade";
/** A panel that replaces a content area, and its titled sections. */
export { PanelSection, type PanelSectionProps } from "./components/panel-section";
export { Markdown, type MarkdownProps, type MarkdownLabels } from "./components/markdown";
export type { MarkdownChange } from "./components/markdown-changes";
export { markdownVariants } from "./components/markdown-variants";
export { MarkdownField, type MarkdownFieldProps } from "./components/markdown-field";
export { SwitchRow, type SwitchRowProps } from "./components/switch-row";
/** The settings window (section nav + search + rows). */
export { SettingsDialog, SettingsRow, type SettingsDialogProps, type SettingsSection, type SettingsRowProps } from "./components/settings-dialog";
export { useSettingsSearch, type SettingsSearch } from "./components/settings-search-context";
/** The appearance rows of a settings section: colour scheme, contrast, accent, Style — wired to their providers. */
export {
  AppearanceSettings,
  type AppearanceSettingsProps,
  type AppearanceSettingsLabels,
} from "./components/appearance-settings";
export {
  Toaster,
  toast,
  type ExternalToast,
  type ToasterProps,
} from "./components/sonner";
export {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from "./components/tooltip";
export { TitleTooltips, type TitleTooltipsProps } from "./components/title-tooltips";
export {
  ThemeProvider,
  useTheme,
  type Theme,
  type ResolvedTheme,
  type ThemeProviderProps,
} from "./theme/ThemeContext";
export {
  AppShellLayout,
  type AppShellLayoutProps,
} from "./templates/app-shell-layout";
export { AuthLayout, type AuthLayoutProps, type AuthLayoutLink } from "./templates/auth-layout";
export { authLayoutVariants } from "./templates/auth-layout-variants";
export { WidgetChatLayout, type WidgetChatLayoutProps } from "./templates/widget-chat-layout";
export {
  DashboardLayout,
  type DashboardLayoutProps,
} from "./templates/dashboard-layout";
export { GridLayout, type GridLayoutGroup, type GridLayoutProps } from "./templates/grid-layout";
export {
  SectionedGridLayout,
  type SectionedGridLayoutProps,
  type SectionedGridSection,
  type SectionedGridSectionBase,
  type SectionedGridSectionBody,
} from "./templates/sectioned-grid-layout";
export { TableLayout, type TableLayoutProps } from "./templates/table-layout";
/** A page that is neither grid nor table: header, toolbar, then the page's own content; `PageSection` for headed runs. */
export {
  PageLayout,
  PageSection,
  type PageLayoutProps,
  type PageSectionProps,
} from "./templates/page-layout";
export { cn } from "./lib/utils";
/**
 * The two shapes the responsive frame (`AppShell`, and `AppShellLayout` on
 * top of it) uses below `md`: which of the three areas a narrow-screen tab
 * shows, and a tab that declares one. They replace the removed
 * `WorkspacePaneId` / `WorkspaceMobileTab` aliases one-to-one.
 */
export { type PaneId, type MobilePaneTab } from "./lib/pane-layout";
/**
 * The level type behind every template's `headingLevel` prop — exported so a
 * consumer wrapping a template can pass the prop through without restating
 * the union.
 */
export { type HeadingLevel } from "./lib/heading-level";
/**
 * Opt-in persistence for a column width (0.36.0): the piece a consumer plugs
 * into `AppShellLayout.leftWidth` + `leftResize.onWidthChange` (or any
 * `AppShellPanel`) so the user's size survives a reload, per
 * device. The components stay controlled — this is not a default inside them.
 */
export {
  usePersistedWidth,
  type PersistedWidthOptions,
} from "./lib/persisted-width";
/**
 * Composer (PromptInput): the chat input frame — textarea, tools row, submit,
 * attachments, action menu, model select. Vendored from Vercel AI Elements
 * (`registry.ai-sdk.dev/prompt-input`) and re-pointed to JLU tokens; speaks
 * the AI SDK vocabulary (`ChatStatus`, `FileUIPart`) so it plugs into
 * `useChat` unchanged. `InputGroup`, `Command`, `HoverCard` are its building
 * blocks and exported alongside.
 */
export * from "./components/prompt-input";
export {
  promptInputFrameVariants,
  promptInputControlShape,
} from "./components/prompt-input-variants";
/** The column of a full-page chat: content, composer, pinned footer; centred while empty. */
export {
  ChatStage,
  ChatStageColumn,
  type ChatStageColumnProps,
  type ChatStageProps,
  type ChatStageWidth,
} from "./components/chat-stage";
/**
 * A list from behind the composer while its text keeps the focus — a
 * slash-command or skill picker: a tray under the composer's frame, a
 * listbox driven from the text field (`usePromptInputMenu`).
 */
export {
  PromptInputMenu,
  PromptInputMenuAnchor,
  PromptInputMenuContent,
  PromptInputMenuGroup,
  PromptInputMenuItem,
  PromptInputMenuItemLabel,
  PromptInputMenuItemDescription,
  PromptInputMenuEmpty,
  type PromptInputMenuProps,
  type PromptInputMenuContentProps,
  type PromptInputMenuGroupProps,
  type PromptInputMenuItemProps,
} from "./components/prompt-input-menu";
export { usePromptInputMenu } from "./components/prompt-input-menu-context";
export { PromptInputTray, PromptInputTrayScroll, type PromptInputTrayProps } from "./components/prompt-input-tray";
/**
 * A panel attached to the top of the composer that asks something before the
 * composer is used again — an agent's question, one at a time, with its
 * options as radio or checkbox rows and key hints.
 */
export {
  PromptInputDrawer,
  PromptInputDrawerHeader,
  PromptInputDrawerTrigger,
  PromptInputDrawerTitle,
  PromptInputDrawerSummary,
  PromptInputDrawerCount,
  PromptInputDrawerDismiss,
  PromptInputDrawerContent,
  PromptInputDrawerText,
  PromptInputChoiceGroup,
  PromptInputChoice,
  PromptInputChoiceLabel,
  PromptInputChoiceDescription,
  PromptInputChoicePreview,
  type PromptInputDrawerProps,
  type PromptInputDrawerTriggerProps,
  type PromptInputDrawerDismissProps,
  type PromptInputChoiceProps,
} from "./components/prompt-input-drawer";
/** Starter prompts beneath the composer of an empty chat. */
export { PromptSuggestions, type PromptSuggestionsProps } from "./components/prompt-suggestions";
export {
  PromptInputAdaptiveTextarea,
  type PromptInputAdaptiveTextareaProps,
} from "./components/prompt-input-adaptive-textarea";
export {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupInput,
  InputGroupTextarea,
} from "./components/input-group";
export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
} from "./components/command";
/**
 * A text field with a filterable, grouped listbox anchored under it (WAI-ARIA
 * APG combobox, list autocomplete) — cmdk for the list and keyboard model,
 * Radix Popover for anchoring and dismissal. Client- or server-filtered.
 * Single-line only; several values in one field are `TokenInput`.
 */
export {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxGroup,
  ComboboxItem,
  ComboboxEmpty,
  ComboboxStatus,
  ComboboxItemLabel,
  ComboboxLoading,
  ComboboxSeparator,
  ComboboxFooter,
  type ComboboxProps,
  type ComboboxItemLabelProps,
  type ComboboxInputProps,
  type ComboboxContentProps,
  type ComboboxListProps,
  type ComboboxLoadingProps,
  type ComboboxItemProps,
  type ComboboxFooterProps,
  type ComboboxFooterLabels,
  type ComboboxFooterHint,
} from "./components/combobox";
/**
 * Several values in one field: removable chips plus a text input that wraps
 * onto new lines, with suggestions joined under it. Built on `Combobox`'s
 * engine — the suggestions are `ComboboxList` / `ComboboxItem` in its
 * `suggestions` slot. Replaces `ComboboxChipsInput` + `ComboboxChip`.
 */
export {
  TokenInput,
  TokenInputChip,
  type TokenInputProps,
  type TokenInputChipProps,
  type TokenInputChipLabels,
  type TokenInputChipTone,
} from "./components/token-input";
export { HoverCard, HoverCardTrigger, HoverCardContent } from "./components/hover-card";
export {
  HoverPreview,
  HoverPreviewGroup,
  type HoverPreviewProps,
  type HoverPreviewGroupProps,
} from "./components/hover-preview";
export { PdfThumbnail, type PdfThumbnailProps } from "./components/pdf-thumbnail";
export { preloadPdfjs, renderPdfFirstPage, setPdfWorkerSrc, type RenderPdfFirstPageOptions } from "./lib/pdf-render";
export { usePdfPreviewImage } from "./lib/use-pdf-preview";
export { FilePreview, type FilePreviewProps } from "./components/file-preview";
export { PdfViewer, type PdfViewerProps, type PdfViewerLabels, type PdfHighlight } from "./components/pdf-viewer";
export { ImageViewer, type ImageViewerProps, type ImageViewerLabels } from "./components/image-viewer";
export {
  PreviewBackLink,
  PreviewDialog,
  PreviewHeader,
  PreviewHeaderBand,
  type PreviewDialogProps,
  type PreviewHeaderProps,
  type PreviewHeaderBandProps,
  type PreviewBack,
  type PreviewBackLinkProps,
  type PreviewLabels,
} from "./components/preview-dialog";
