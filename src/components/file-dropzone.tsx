import * as React from "react";
import { UploadCloud } from "lucide-react";
import { cn } from "../lib/utils";

interface FileDropzoneBaseProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onDrop" | "title"> {
  /**
   * A drag type from inside the app (e.g. `application/x-jlu-library-file`)
   * the zone also accepts; its data goes to `onData` instead of `onFiles`.
   */
  dataType?: string;
  /** The dropped `dataType` payload (`dataTransfer.getData(dataType)`). */
  onData?: (data: string) => void;
  /** Main line while something hovers over the zone („Loslassen, um …"). Default: `title`. */
  overTitle?: React.ReactNode;
  /** Main line ("Dateien hier ablegen"). */
  title: React.ReactNode;
  /** Second line (accepted types). */
  hint?: React.ReactNode;
  /** Default: an upload cloud. */
  icon?: React.ReactNode;
  /**
   * Makes the zone a button that opens a file picker (click, Enter, Space) —
   * the keyboard path for a dropzone that stays on screen.
   */
  onBrowse?: () => void;
  /**
   * `surface` (default): the card surface, so an empty panel's dropzone
   * stands out. `translucent`: a see-through fill that lets a coloured
   * background (a page glow) show through, tinted with the accent colour on
   * hover and while files hover over it.
   */
  variant?: "surface" | "translucent";
  /**
   * `stacked` (default): icon over title over hint, for a panel's drop area.
   * `inline`: icon and title in one row (no hint), for a slim zone that
   * stands in for a toolbar row while a drag runs. Its own height stays below
   * a toolbar's (32px), so put it in the row's place (the same grid cell) and
   * let the row set the height.
   */
  layout?: "stacked" | "inline";
  /**
   * How roomy a `stacked` zone is. `default`: a panel's dropzone (24px inset). `lg`: the main thing
   * on a page (40px inset, a 48px icon, an 18px title). `compact`: a zone that stays beside what it
   * filled, in one wrapping row without the icon. The `inline` layout sets its own size and ignores this.
   */
  size?: "default" | "lg" | "compact";
  /**
   * A control under the title, usually a `Button` that opens the file picker. With it the zone is
   * not itself a button: a click on its empty area still opens the picker for the pointer
   * (`onBrowse`), and the control is the keyboard and screenreader path. For the `stacked` layout
   * only: the `inline` zone takes a toolbar row's place (32px), with no room for a button, so it
   * leaves the action out and stays a button itself.
   */
  action?: React.ReactNode;
  /**
   * Where the action stands (0.134.0). `title` (default): right under the title, the hint below it.
   * `end`: after every line of text — title, `description`, hint, set close together (6px) as one
   * block, then the button — for a zone that explains itself first (an empty page's only drop area).
   * Meant to be set once per zone: a change keeps the action (and its focus) but rebuilds the text
   * lines, so a focusable element in the hint would lose its focus.
   */
  actionPlacement?: "title" | "end";
  /**
   * A sentence under the title (0.134.0), before the hint: what else the user can do („oder klicke, …").
   * Plain text: the zone may be a button (`onBrowse`), so a link in it would open the picker instead.
   * The `stacked` layout only. Text size: the hint's step up (`text-sm`); the hint stays the smallest line.
   */
  description?: string;
}

/** The zone handles the drag itself and hands over what was dropped. */
export interface FileDropzoneOwnDragProps extends FileDropzoneBaseProps {
  /** The dropped files (never empty). */
  onFiles: (files: File[]) => void;
  over?: undefined;
  onDrop?: never;
}

/** The app runs the drag (e.g. a list's move controller); the zone only shows it. */
export interface FileDropzoneControlledProps extends FileDropzoneBaseProps {
  /**
   * Controls the highlight: the zone then handles no drag events of its own —
   * spread the controller's handlers (`onDragEnter`, `onDragOver`,
   * `onDragLeave`, `onDrop`) onto it — and only shows `over`.
   */
  over: boolean;
  /** The controller's drop handler. */
  onDrop?: React.DragEventHandler<HTMLDivElement>;
  onFiles?: never;
}

export type FileDropzoneProps = FileDropzoneOwnDragProps | FileDropzoneControlledProps;

/**
 * A drop target for files — and, with `dataType`, for one kind of in-app
 * drag (an item dragged from a list): dashed frame, icon, title and hint,
 * highlighted while something hovers over it (`overTitle` then replaces the
 * title). Dropping is pointer-only — pass `onBrowse` (or
 * keep an upload button beside it) for the keyboard path. Pair with `useWindowFileDrag` to show it
 * only while files are being dragged. Radius follows the Style
 * (`--ui-radius-box`).
 */
/** The drop operation to request: one the drag source allows (copy, else link, else move). */
function effectFor(allowed: DataTransfer["effectAllowed"]): DataTransfer["dropEffect"] {
  if (allowed === "link" || allowed === "linkMove") return "link";
  if (allowed === "move") return "move";
  return "copy";
}

const SIZES = {
  default: { zone: "gap-2 p-6", icon: "[&>svg]:size-8", title: "text-sm", hint: "text-xs" },
  lg: { zone: "gap-5 p-10", icon: "[&>svg]:size-12 [&>svg]:stroke-[1.5]", title: "text-lg", hint: "text-sm" },
  compact: {
    zone: "min-h-28 flex-row flex-wrap gap-x-3 gap-y-2 p-4",
    icon: "hidden",
    title: "text-sm",
    // The whole row's width, so the hint always wraps below the title and the action.
    hint: "w-full text-xs",
  },
} as const;

/** Controls inside the zone that handle their own click (a `label` hands its click to its input): the zone's pointer click leaves them alone. */
// The action's own wrapper is on the list too: a disabled button takes no pointer events, so a click on
// its area lands on the wrapper, and that is still the action's, not a click for the picker.
const OWN_CLICK = "button, a, input, select, textarea, label, [role=button], [data-slot=file-dropzone-action]";

const FileDropzone = React.forwardRef<HTMLDivElement, FileDropzoneProps>(
  ({ onFiles, dataType, onData, overTitle, title, hint, description, icon, onBrowse, variant = "surface", layout = "stacked", size = "default", action: actionProp, actionPlacement = "title", over: overProp, onDrop, className, ...props }, ref) => {
    const sizes = SIZES[size];
    const action = layout === "stacked" ? actionProp : undefined;
    // Shown only with something to show (an empty string is none).
    const hasDescription = layout === "stacked" && !!description;
    // Keyed: a change of `actionPlacement` moves the action instead of remounting it, so its focus
    // (the zone's keyboard path) and its own state survive.
    const actionNode = action && (
      <span key="action" data-slot="file-dropzone-action" className="inline-flex">
        {action}
      </span>
    );
    const [overState, setOver] = React.useState(false);
    const controlled = overProp !== undefined;
    const over = controlled ? overProp : overState;
    const depth = React.useRef(0);
    const actionLast = actionPlacement === "end" && layout === "stacked";
    const titleLine = (
      <p className={cn("m-0 font-medium text-on-surface", layout === "inline" ? "text-sm" : sizes.title)}>
        {over && overTitle != null ? overTitle : title}
      </p>
    );
    const descriptionLine = hasDescription && (
      <p data-slot="file-dropzone-description" className={cn("m-0 text-sm", size === "compact" && "w-full")}>
        {description}
      </p>
    );
    const hintLine = hint != null && layout === "stacked" && (
      // Below a description the hint is the smallest line, also in `lg` (its 14px would equal it).
      <p className={cn("m-0", hasDescription && size === "lg" ? "text-xs" : sizes.hint)}>{hint}</p>
    );
    const types = (e: React.DragEvent) => Array.from(e.dataTransfer?.types ?? []);
    const isData = (e: React.DragEvent) => !!dataType && !!onData && types(e).includes(dataType);
    // Without `dataType` every drag highlights, as before; with it only OS
    // files and that type do, so a text drag never promises a drop.
    const accepts = (e: React.DragEvent) => !dataType || isData(e) || types(e).includes("Files");
    return (
      <div
        ref={ref}
        data-slot="file-dropzone"
        data-over={over || undefined}
        data-variant={variant}
        data-layout={layout}
        data-size={size}
        {...(onBrowse &&
          !action && {
            role: "button",
            tabIndex: 0,
            onClick: onBrowse,
            onKeyDown: (e: React.KeyboardEvent) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onBrowse();
              }
            },
          })}
        {...(onBrowse &&
          action && {
            // The action is the keyboard path; this click is only for the pointer, and a click that
            // began on the action (or any other control inside) is that control's own.
            onClick: (e: React.MouseEvent) => {
              // React bubbles a click out of a portal (a dialog or popover the action opens) to the zone
              // although its target is not inside the zone: that click is not for the picker.
              if (!e.currentTarget.contains(e.target as Node)) return;
              if ((e.target as HTMLElement).closest(OWN_CLICK)) return;
              onBrowse();
            },
          })}
        className={cn(
          // Resting state: the card surface (white in light mode) with the highlight
          // border, so an empty panel's dropzone stands out; hovering files tint it.
          "flex items-center justify-center border-2 border-dashed border-primary text-center text-on-surface-variant transition-colors",
          // Inline stands in for a toolbar row: slim padding, so the row it
          // replaces (a grid cell stretches it) sets the height, never the zone.
          layout === "inline" ? "flex-row gap-2 px-4 py-1" : cn("flex-col", sizes.zone),
          "rounded-[var(--ui-radius-box,var(--radius-xl))]",
          variant === "translucent"
            ? "bg-surface-container-lowest/40 hover:bg-primary/10 data-[over]:bg-primary/15 data-[over]:text-primary"
            : "bg-surface-container-lowest data-[over]:bg-primary/10 data-[over]:text-primary",
          onBrowse &&
            "cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
          onBrowse && variant === "surface" && "hover:bg-primary/5",
          className,
        )}
        {...(controlled && { onDrop })}
        {...(!controlled && {
          onDragEnter: (e: React.DragEvent) => {
            if (!accepts(e)) return;
            e.preventDefault();
            depth.current += 1;
            setOver(true);
          },
          onDragOver: (e: React.DragEvent) => {
            if (!accepts(e)) return;
            e.preventDefault();
            e.dataTransfer.dropEffect = isData(e) ? effectFor(e.dataTransfer.effectAllowed) : "copy";
          },
          onDragLeave: (e: React.DragEvent) => {
            if (!accepts(e)) return;
            depth.current = Math.max(0, depth.current - 1);
            if (depth.current === 0) setOver(false);
          },
          onDrop: (e: React.DragEvent) => {
            if (!accepts(e)) return;
            e.preventDefault();
            depth.current = 0;
            setOver(false);
            const data = dataType ? e.dataTransfer.getData(dataType) : "";
            if (data && onData) {
              onData(data);
              return;
            }
            const files = Array.from(e.dataTransfer.files);
            if (files.length > 0) onFiles?.(files);
          },
        })}
        {...props}
      >
        <span aria-hidden="true" className={cn("flex text-primary", layout === "inline" ? "[&>svg]:size-5" : sizes.icon)}>
          {icon ?? <UploadCloud />}
        </span>
        {actionLast ? (
          // The text as one block, its lines close together (6px), then the action: the zone reads
          // title → what else to do → the files → button. In the compact row it takes the whole
          // width, so the button wraps below it there too.
          <div key="text" data-slot="file-dropzone-text" className={cn("flex flex-col items-center gap-1.5", size === "compact" && "w-full")}>
            {titleLine}
            {descriptionLine}
            {hintLine}
          </div>
        ) : (
          titleLine
        )}
        {/* One flat list of children, so the keyed action moves between its two places. */}
        {!actionLast && actionNode}
        {!actionLast && descriptionLine}
        {!actionLast && hintLine}
        {actionLast && actionNode}
      </div>
    );
  },
);
FileDropzone.displayName = "FileDropzone";

export { FileDropzone };
