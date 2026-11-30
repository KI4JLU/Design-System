import * as React from "react";
import { Copy } from "lucide-react";
import { copyText } from "../lib/copy-text";
import { IconAction, type IconActionProps } from "./icon-action";

export interface CopyButtonLabels {
  /** The button's name and its tooltip at rest. */
  copy: string;
  /** The tooltip, and what a screenreader hears, for a moment after a copy. */
  copied: string;
}

export interface CopyButtonProps
  extends Omit<IconActionProps, "label" | "tooltip" | "tooltipOpen" | "onTooltipOpenChange" | "children" | "onClick"> {
  /**
   * The text to copy. Without it (or with an empty one) the button is disabled, unless
   * `whenEmpty` says otherwise.
   */
  text: string | undefined;
  /**
   * Without a text: `disable` turns the button off, `confirm` keeps it usable. It then only says
   * "Kopiert!" and leaves the clipboard as it is (a board that may still be empty).
   */
  whenEmpty?: "disable" | "confirm";
  /** German defaults „Kopieren“ / „Kopiert!“. */
  labels?: Partial<CopyButtonLabels>;
  /** How long the confirmation stays, in milliseconds. */
  confirmDuration?: number;
  /** Called with the text once it is on the clipboard (`onCopy` stays the DOM's copy-event handler). */
  onCopied?: (text: string) => void;
  /** Called when the text could not be written (the app says so, e.g. with a toast). */
  onCopyError?: () => void;
}

const DEFAULT_LABELS: CopyButtonLabels = { copy: "Kopieren", copied: "Kopiert!" };

/**
 * Copies a text to the clipboard. Its tooltip says "Kopieren" and, for a moment after a copy,
 * "Kopiert!", which a polite live region reads out as well. Every copy hides the confirmation on
 * its own timer and none is restarted, so a second copy does not keep it longer than the first.
 */
const CopyButton = React.forwardRef<HTMLButtonElement, CopyButtonProps>(
  (
    { text, whenEmpty = "disable", labels, confirmDuration = 1500, onCopied, onCopyError, disabled, ...props },
    ref,
  ) => {
    const words = { ...DEFAULT_LABELS, ...labels };
    const [copied, setCopied] = React.useState(false);
    const [hovered, setHovered] = React.useState(false);
    const timers = React.useRef(new Set<ReturnType<typeof setTimeout>>());
    React.useEffect(() => {
      const pending = timers.current;
      return () => {
        for (const timer of pending) clearTimeout(timer);
      };
    }, []);
    const empty = !text;

    const confirm = () => {
      setCopied(true);
      const timer = setTimeout(() => {
        timers.current.delete(timer);
        setCopied(false);
      }, confirmDuration);
      timers.current.add(timer);
    };

    const copy = async () => {
      if (!text) {
        if (whenEmpty === "confirm") confirm();
        return;
      }
      if (await copyText(text)) {
        confirm();
        onCopied?.(text);
      } else {
        onCopyError?.();
      }
    };

    return (
      <>
        <IconAction
          ref={ref}
          label={words.copy}
          tooltip={copied ? words.copied : words.copy}
          tooltipOpen={copied || hovered}
          onTooltipOpenChange={setHovered}
          disabled={disabled || (empty && whenEmpty === "disable")}
          onClick={() => void copy()}
          {...props}
        >
          <Copy aria-hidden="true" className="size-4" />
        </IconAction>
        <span aria-live="polite" className="sr-only">
          {copied ? words.copied : ""}
        </span>
      </>
    );
  },
);
CopyButton.displayName = "CopyButton";

export { CopyButton };
