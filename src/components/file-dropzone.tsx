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

const FileDropzone = React.forwardRef<HTMLDivElement, FileDropzoneProps>(
  ({ onFiles, dataType, onData, overTitle, title, hint, icon, onBrowse, variant = "surface", layout = "stacked", over: overProp, onDrop, className, ...props }, ref) => {
    const [overState, setOver] = React.useState(false);
    const controlled = overProp !== undefined;
    const over = controlled ? overProp : overState;
    const depth = React.useRef(0);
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
        {...(onBrowse && {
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
        className={cn(
          // Resting state: the card surface (white in light mode) with the highlight
          // border, so an empty panel's dropzone stands out; hovering files tint it.
          "flex items-center justify-center gap-2 border-2 border-dashed border-primary text-center text-on-surface-variant transition-colors",
          // Inline stands in for a toolbar row: slim padding, so the row it
          // replaces (a grid cell stretches it) sets the height, never the zone.
          layout === "inline" ? "flex-row px-4 py-1" : "flex-col p-6",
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
        <span aria-hidden="true" className={cn("flex text-primary", layout === "inline" ? "[&>svg]:size-5" : "[&>svg]:size-8")}>
          {icon ?? <UploadCloud />}
        </span>
        <p className="m-0 text-sm font-medium text-on-surface">{over && overTitle != null ? overTitle : title}</p>
        {hint != null && layout === "stacked" && <p className="m-0 text-xs">{hint}</p>}
      </div>
    );
  },
);
FileDropzone.displayName = "FileDropzone";

export { FileDropzone };
