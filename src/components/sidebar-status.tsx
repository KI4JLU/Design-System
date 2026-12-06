import { CircleAlert, CircleCheck, CircleDashed, CircleQuestionMark } from "lucide-react";

import type { SidebarItemStatus } from "./sidebar-status-label";

/** The glyph of a SidebarItemStatus, sized by the slot it stands in. */
export function SidebarStatusGlyph({ status }: { status: SidebarItemStatus }) {
  switch (status) {
    case "running":
      return <CircleDashed data-status-glyph="running" className="text-primary" />;
    case "attention":
      return <CircleQuestionMark data-status-glyph="attention" className="text-primary" />;
    case "failed":
      return <CircleAlert data-status-glyph="failed" className="text-error" />;
    case "unread":
      return <CircleCheck data-status-glyph="unread" className="text-success" />;
  }
}
