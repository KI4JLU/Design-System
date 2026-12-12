import { CircleAlert, CircleQuestionMark, PencilLine } from "lucide-react";

import { cn } from "../lib/utils";
import type { SidebarItemStatus } from "./sidebar-status-label";

/**
 * An 8px dot. Forced colours drop fills, so a border draws it instead: a ring
 * for running, a disc for unread — they stay apart without colour or motion.
 */
const dot = "size-2 shrink-0 rounded-full forced-colors:border-[CanvasText]";

/** The glyph of a SidebarItemStatus, sized by the slot it stands in. */
export function SidebarStatusGlyph({ status }: { status: SidebarItemStatus }) {
  switch (status) {
    case "running":
      // The row's text colour, pulsing; still for reduced motion.
      return <span data-status-glyph="running" className={cn(dot, "bg-on-surface motion-safe:animate-pulse forced-colors:border-2")} />;
    case "attention":
      return <CircleQuestionMark data-status-glyph="attention" className="text-primary" />;
    case "failed":
      return <CircleAlert data-status-glyph="failed" className="text-error" />;
    case "unread":
      return <span data-status-glyph="unread" className={cn(dot, "bg-primary forced-colors:border-4")} />;
    case "draft":
      // The caution orange: text left behind, not sent.
      return <PencilLine data-status-glyph="draft" className="text-caution" />;
  }
}
