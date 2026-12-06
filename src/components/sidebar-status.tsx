import { CircleAlert, CircleQuestionMark, Loader2 } from "lucide-react";

import type { SidebarItemStatus } from "./sidebar-status-label";

/** The glyph of a SidebarItemStatus, sized by the slot it stands in. */
export function SidebarStatusGlyph({ status }: { status: SidebarItemStatus }) {
  switch (status) {
    case "running":
      return <Loader2 data-status-glyph="running" className="animate-spin motion-reduce:animate-none" />;
    case "attention":
      return <CircleQuestionMark data-status-glyph="attention" className="text-primary" />;
    case "failed":
      return <CircleAlert data-status-glyph="failed" className="text-error" />;
    case "unread":
      // The border keeps the dot visible in forced-colors mode, where backgrounds are dropped.
      return <span data-status-glyph="unread" className="size-2 shrink-0 rounded-full bg-primary forced-colors:border-4 forced-colors:border-[CanvasText]" />;
  }
}
