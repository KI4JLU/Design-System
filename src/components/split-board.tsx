import * as React from "react";
import { type VariantProps } from "class-variance-authority";
import { cn } from "../lib/utils";
import { splitBoardContentClassName, splitBoardCornerVariants } from "./split-board-variants";

/**
 * Two panes side by side, as a source and its result: stacked below 42rem of the board's own
 * width (a container query, so it follows a narrowed column and not only the window) and in two
 * equal columns from there. Between the panes one hairline: horizontal when stacked, vertical
 * when side by side. It is a frame for the panes only; put it in a `Card` for the surface, and
 * rows that span both panes (a language bar, an error, an action bar) before and after it.
 *
 * ```tsx
 * <SplitBoard>
 *   <SplitBoardPane>
 *     <SplitBoardBody>
 *       <Textarea variant="inline" className={splitBoardInsetClassName} />
 *       <SplitBoardCorner><IconAction label="Leeren">…</IconAction></SplitBoardCorner>
 *     </SplitBoardBody>
 *     <SplitBoardFooter>…</SplitBoardFooter>
 *   </SplitBoardPane>
 *   <SplitBoardPane>…</SplitBoardPane>
 * </SplitBoard>
 * ```
 */
const SplitBoard = React.forwardRef<HTMLDivElement, React.ComponentProps<"div">>(
  ({ className, children, ...props }, ref) => (
    <div ref={ref} data-slot="split-board" className={cn("@container", className)} {...props}>
      <div
        className={cn(
          "grid @2xl:grid-cols-2",
          // The hairline between the panes: on top when stacked, at the start when side by side.
          "[&>*+*]:border-t [&>*+*]:border-outline-variant @2xl:[&>*+*]:border-t-0 @2xl:[&>*+*]:border-s",
        )}
      >
        {children}
      </div>
    </div>
  ),
);
SplitBoard.displayName = "SplitBoard";

/** One pane: a column that may shrink (`min-w-0`), its body growing and its footer at the foot. */
const SplitBoardPane = React.forwardRef<HTMLDivElement, React.ComponentProps<"div">>(
  ({ className, ...props }, ref) => (
    <div ref={ref} data-slot="split-board-pane" className={cn("flex min-w-0 flex-col", className)} {...props} />
  ),
);
SplitBoardPane.displayName = "SplitBoardPane";

/**
 * The part of a pane that holds the field, and what floats over it (`SplitBoardCorner`): a
 * positioning context that fills the pane's height.
 */
const SplitBoardBody = React.forwardRef<HTMLDivElement, React.ComponentProps<"div">>(
  ({ className, ...props }, ref) => (
    <div ref={ref} data-slot="split-board-body" className={cn("relative flex min-h-0 flex-1 flex-col", className)} {...props} />
  ),
);
SplitBoardBody.displayName = "SplitBoardBody";

export interface SplitBoardCornerProps
  extends React.ComponentProps<"div">,
    VariantProps<typeof splitBoardCornerVariants> {}

/** A control over the top end corner of a `SplitBoardBody`: a clear button, a lock badge. */
const SplitBoardCorner = React.forwardRef<HTMLDivElement, SplitBoardCornerProps>(
  ({ className, inset, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="split-board-corner"
      className={cn(splitBoardCornerVariants({ inset }), "z-10", className)}
      {...props}
    />
  ),
);
SplitBoardCorner.displayName = "SplitBoardCorner";

/**
 * The foot of a pane: what it counts on the start side (a character count) and what can be done
 * with its text on the end side (copy, improve). One hairline above, 56px high at least.
 */
const SplitBoardFooter = React.forwardRef<HTMLDivElement, React.ComponentProps<"div">>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="split-board-footer"
      className={cn(
        "flex min-h-14 items-center justify-between gap-stack-sm border-t border-outline-variant px-stack-md py-stack-sm",
        className,
      )}
      {...props}
    />
  ),
);
SplitBoardFooter.displayName = "SplitBoardFooter";

/**
 * A read-only field in a pane's place, for content that is shown and not typed in: a formatted
 * result (`Markdown`), a preview. It has the height and the insets the pane's editable field has,
 * so switching between the two does not move the board, and it scrolls when the content is longer.
 * Focusable (`tabIndex=0`) so a keyboard user can scroll it; name it with `aria-label`.
 */
const SplitBoardContent = React.forwardRef<HTMLDivElement, React.ComponentProps<"div">>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="split-board-content"
      role="region"
      tabIndex={0}
      className={cn(
        splitBoardContentClassName,
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus-ring",
        className,
      )}
      {...props}
    />
  ),
);
SplitBoardContent.displayName = "SplitBoardContent";

export { SplitBoard, SplitBoardPane, SplitBoardBody, SplitBoardCorner, SplitBoardContent, SplitBoardFooter };
