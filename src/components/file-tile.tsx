import * as React from "react";
import { cn } from "../lib/utils";
import { Checkbox } from "./checkbox";
import { Skeleton } from "./skeleton";

/**
 * A file as a portrait tile in a grid (the „Raster" of a file browser): a
 * 5:6 preview, then the name and one meta line. The preview is the picture
 * (an image, a rendered PDF page), the first lines of a text, or — when
 * there is neither — a large type badge. On the preview: the type badge
 * bottom-left and `marks` (e.g. the dots of linked topics) bottom-right.
 *
 * Hand-built on the registry contract (docs/COMPONENT_GUIDELINES.md); its
 * relative is the fixed-size `FilePreview`, which a grid cannot use because
 * the tile's width follows the grid column. One root element, `data-slot`,
 * state as data attributes (`data-selected`). Opening is a real button over
 * the whole tile (the name is its label); the selection checkbox sits on top
 * of it and shows on hover, focus, while anything is selected, and always on
 * devices without hover.
 */
export interface FileTileProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** The file name; the tile's accessible name. */
  title: string;
  /** One line under the name, e.g. „Verwaltung · gestern". */
  meta?: React.ReactNode;
  /** The short type label („PDF", „WEB"). */
  badge?: string;
  /** A picture URL (object/data URL): an image or a rendered first page. */
  imageUrl?: string;
  /** The start of a text file, shown as a miniature page when there is no picture. */
  text?: string;
  /** The preview is being prepared: a skeleton at the preview's final size. */
  loading?: boolean;
  /** Bottom-right corner of the preview (topic dots); decorative unless named. */
  marks?: React.ReactNode;
  /** Opens the file. Without it the tile is not a button. */
  onOpen?: () => void;
  /** Shows the selection checkbox. */
  selectable?: boolean;
  selected?: boolean;
  onSelectedChange?: (selected: boolean) => void;
  /** Accessible name of the checkbox: `${selectLabel} ${title}`. */
  selectLabel?: string;
  /** Keep the checkbox visible (something in the grid is selected). */
  selectionMode?: boolean;
}

const FileTile = React.forwardRef<HTMLDivElement, FileTileProps>(
  (
    {
      title, meta, badge, imageUrl, text, loading = false, marks, onOpen,
      selectable = false, selected = false, onSelectedChange, selectLabel = "Select", selectionMode = false,
      className, ...props
    },
    ref,
  ) => {
    const typeBadge = (big: boolean) => (
      <span
        aria-hidden="true"
        data-slot="file-tile-badge"
        className={cn(
          "inline-flex items-center justify-center rounded-[5px] bg-surface-container font-semibold tracking-wide text-on-surface-variant",
          big ? "h-10 min-w-[60px] px-2 text-sm" : "h-5 min-w-[30px] px-1 text-[9px]",
        )}
      >
        {badge ?? "FILE"}
      </span>
    );

    return (
      <div
        ref={ref}
        data-slot="file-tile"
        data-selected={selected ? "" : undefined}
        className={cn("group/file-tile relative flex min-w-0 flex-col gap-2", className)}
        {...props}
      >
        <div
          data-slot="file-tile-preview"
          className={cn(
            "relative aspect-[5/6] w-full overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest",
            "group-hover/file-tile:border-outline group-data-[selected]/file-tile:border-primary group-data-[selected]/file-tile:ring-2 group-data-[selected]/file-tile:ring-primary/30",
          )}
        >
          {loading ? (
            <Skeleton className="absolute inset-0 rounded-none" />
          ) : imageUrl ? (
            <img alt="" src={imageUrl} className="absolute inset-0 size-full object-cover object-top" />
          ) : text ? (
            <div
              aria-hidden="true"
              data-slot="file-tile-text"
              className="absolute inset-0 overflow-hidden whitespace-pre-wrap break-words p-3 text-[8px] leading-[1.4] text-on-surface-variant [mask-image:linear-gradient(to_bottom,black_65%,transparent_92%)]"
            >
              {text}
            </div>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">{typeBadge(true)}</div>
          )}
          {(imageUrl || text) && !loading && <span className="absolute bottom-2 start-2">{typeBadge(false)}</span>}
          {marks && <span className="absolute bottom-2 end-2 inline-flex items-center">{marks}</span>}
        </div>
        <div className="min-w-0 px-0.5">
          <div data-slot="file-tile-title" className="truncate text-sm font-medium text-on-surface">
            {title}
          </div>
          {meta && (
            <div data-slot="file-tile-meta" className="truncate text-xs text-on-surface-variant">
              {meta}
            </div>
          )}
        </div>
        {onOpen && (
          <button
            type="button"
            aria-label={title}
            onClick={onOpen}
            className="absolute inset-0 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
          />
        )}
        {selectable && (
          <Checkbox
            aria-label={`${selectLabel} ${title}`}
            checked={selected}
            onCheckedChange={(v) => onSelectedChange?.(v === true)}
            className={cn(
              // A touch-sized hit area around the 20px box.
              "absolute start-2 top-2 bg-surface-container-lowest after:absolute after:-inset-3 after:content-['']",
              // Without hover (touch) it is always shown: an invisible box would still take taps.
              !selected && !selectionMode &&
                "opacity-0 focus-visible:opacity-100 group-hover/file-tile:opacity-100 [@media(hover:none)]:opacity-100",
            )}
          />
        )}
      </div>
    );
  },
);
FileTile.displayName = "FileTile";

export { FileTile };
