/* eslint-disable @typescript-eslint/no-deprecated -- the deprecated Notice itself */
import * as React from "react";
import { Alert, AlertDescription, type AlertProps } from "./alert";

/** @deprecated 0.62.0 — Use Alert's `tone`. Removed in 0.140.0. */
export type NoticeTone = "neutral" | "info" | "warning";

/** @deprecated 0.62.0 — Use `AlertProps`. Removed in 0.140.0. */
export interface NoticeProps extends Omit<AlertProps, "tone" | "live"> {
  /** Default `"neutral"`. */
  tone?: NoticeTone;
}

/**
 * A thin wrapper over `Alert`. Alert is static by default too, and
 * `icon={null}` keeps Notice's "no icon unless given".
 *
 * @deprecated 0.62.0 — Use `Alert`: `<Notice tone icon>text</Notice>` is
 * `<Alert tone icon={icon ?? null}><AlertDescription>text</AlertDescription></Alert>`.
 * Removed in 0.140.0.
 */
const Notice = React.forwardRef<HTMLDivElement, NoticeProps>(
  ({ tone = "neutral", icon, children, ...props }, ref) => (
    <Alert
      ref={ref}
      data-slot="notice"
      data-tone={tone}
      tone={tone}
      icon={icon ?? null}
      {...props}
    >
      {/* One normal-flow block, as before: text and an inline link must not
          become separate items of Alert's column. */}
      <AlertDescription>{children}</AlertDescription>
    </Alert>
  ),
);
Notice.displayName = "Notice";

export { Notice };
