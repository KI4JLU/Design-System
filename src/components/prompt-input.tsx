/* Vendored from Vercel AI Elements (registry.ai-sdk.dev/prompt-input), re-pointed to
   JLU tokens. Upstream patterns the local lint config rejects are left as shipped so
   the file stays diffable against the registry; re-vendor rather than hand-fix. */
/* eslint-disable react-refresh/only-export-components, react-hooks/refs, react-hooks/set-state-in-effect, @typescript-eslint/no-explicit-any */

import { Button } from "./button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "./command";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./dropdown-menu";
import { useWindowFileDrag } from "../lib/use-window-file-drag";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "./hover-card";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "./input-group";
import { FilePreview } from "./file-preview";
import { HoverPreview, HoverPreviewGroup } from "./hover-preview";
import { usePdfPreviewImage } from "../lib/use-pdf-preview";
import {
  promptInputControlShape,
  promptInputFrameVariants,
} from "./prompt-input-variants";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";
import { cn } from "../lib/utils";
import type { ChatStatus, FileUIPart } from "ai";
import {
  AlertCircleIcon,
  AudioLinesIcon,
  CornerDownLeftIcon,
  ImageIcon,
  Loader2Icon,
  MicIcon,
  PaperclipIcon,
  PlusIcon,
  SquareIcon,
  XIcon,
} from "lucide-react";
import { nanoid } from "nanoid";
import {
  type ChangeEvent,
  type ChangeEventHandler,
  Children,
  type ClipboardEventHandler,
  type ComponentProps,
  createContext,
  Fragment,
  type HTMLAttributes,
  type KeyboardEventHandler,
  type PropsWithChildren,
  type ReactNode,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

// ============================================================================
// Provider Context & Types
// ============================================================================

export type AttachmentsContext = {
  files: (FileUIPart & { id: string })[];
  add: (files: File[] | FileList) => void;
  remove: (id: string) => void;
  clear: () => void;
  openFileDialog: () => void;
  fileInputRef: RefObject<HTMLInputElement | null>;
};

export type TextInputContext = {
  value: string;
  setInput: (v: string) => void;
  clear: () => void;
};

export type PromptInputControllerProps = {
  textInput: TextInputContext;
  attachments: AttachmentsContext;
  /** INTERNAL: Allows PromptInput to register its file textInput + "open" callback */
  __registerFileInput: (
    ref: RefObject<HTMLInputElement | null>,
    open: () => void,
  ) => void;
};

const PromptInputController = createContext<PromptInputControllerProps | null>(
  null,
);
const ProviderAttachmentsContext = createContext<AttachmentsContext | null>(
  null,
);

export const usePromptInputController = () => {
  const ctx = useContext(PromptInputController);
  if (!ctx) {
    throw new Error(
      "Wrap your component inside <PromptInputProvider> to use usePromptInputController().",
    );
  }
  return ctx;
};

// Optional variants (do NOT throw). Useful for dual-mode components.
const useOptionalPromptInputController = () =>
  useContext(PromptInputController);

export const useProviderAttachments = () => {
  const ctx = useContext(ProviderAttachmentsContext);
  if (!ctx) {
    throw new Error(
      "Wrap your component inside <PromptInputProvider> to use useProviderAttachments().",
    );
  }
  return ctx;
};

const useOptionalProviderAttachments = () =>
  useContext(ProviderAttachmentsContext);

export type PromptInputProviderProps = PropsWithChildren<{
  initialInput?: string;
}>;

/**
 * Optional global provider that lifts PromptInput state outside of PromptInput.
 * If you don't use it, PromptInput stays fully self-managed.
 */
export function PromptInputProvider({
  initialInput: initialTextInput = "",
  children,
}: PromptInputProviderProps) {
  // ----- textInput state
  const [textInput, setTextInput] = useState(initialTextInput);
  const clearInput = useCallback(() => setTextInput(""), []);

  // ----- attachments state (global when wrapped)
  const [attachmentFiles, setAttachmentFiles] = useState<
    (FileUIPart & { id: string })[]
  >([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const openRef = useRef<() => void>(() => {});

  const add = useCallback((files: File[] | FileList) => {
    const incoming = Array.from(files);
    if (incoming.length === 0) {
      return;
    }

    setAttachmentFiles((prev) =>
      prev.concat(
        incoming.map((file) => ({
          id: nanoid(),
          type: "file" as const,
          url: URL.createObjectURL(file),
          mediaType: file.type,
          filename: file.name,
        })),
      ),
    );
  }, []);

  const remove = useCallback((id: string) => {
    setAttachmentFiles((prev) => {
      const found = prev.find((f) => f.id === id);
      if (found?.url) {
        URL.revokeObjectURL(found.url);
      }
      return prev.filter((f) => f.id !== id);
    });
  }, []);

  const clear = useCallback(() => {
    setAttachmentFiles((prev) => {
      for (const f of prev) {
        if (f.url) {
          URL.revokeObjectURL(f.url);
        }
      }
      return [];
    });
  }, []);

  // Keep a ref to attachments for cleanup on unmount (avoids stale closure)
  const attachmentsRef = useRef(attachmentFiles);
  attachmentsRef.current = attachmentFiles;

  // Cleanup blob URLs on unmount to prevent memory leaks
  useEffect(() => {
    return () => {
      for (const f of attachmentsRef.current) {
        if (f.url) {
          URL.revokeObjectURL(f.url);
        }
      }
    };
  }, []);

  const openFileDialog = useCallback(() => {
    openRef.current?.();
  }, []);

  const attachments = useMemo<AttachmentsContext>(
    () => ({
      files: attachmentFiles,
      add,
      remove,
      clear,
      openFileDialog,
      fileInputRef,
    }),
    [attachmentFiles, add, remove, clear, openFileDialog],
  );

  const __registerFileInput = useCallback(
    (ref: RefObject<HTMLInputElement | null>, open: () => void) => {
      fileInputRef.current = ref.current;
      openRef.current = open;
    },
    [],
  );

  const controller = useMemo<PromptInputControllerProps>(
    () => ({
      textInput: {
        value: textInput,
        setInput: setTextInput,
        clear: clearInput,
      },
      attachments,
      __registerFileInput,
    }),
    [textInput, clearInput, attachments, __registerFileInput],
  );

  return (
    <PromptInputController.Provider value={controller}>
      <ProviderAttachmentsContext.Provider value={attachments}>
        {children}
      </ProviderAttachmentsContext.Provider>
    </PromptInputController.Provider>
  );
}

// ============================================================================
// Component Context & Hooks
// ============================================================================

const LocalAttachmentsContext = createContext<AttachmentsContext | null>(null);

/** Attachments context when inside a PromptInput/Provider, else null. */
export const useOptionalPromptInputAttachments = () => {
  const provider = useOptionalProviderAttachments();
  const local = useContext(LocalAttachmentsContext);
  return provider ?? local;
};

export const usePromptInputAttachments = () => {
  // Dual-mode: prefer provider if present, otherwise use local
  const provider = useOptionalProviderAttachments();
  const local = useContext(LocalAttachmentsContext);
  const context = provider ?? local;
  if (!context) {
    throw new Error(
      "usePromptInputAttachments must be used within a PromptInput or PromptInputProvider",
    );
  }
  return context;
};

/**
 * Where a consumer's handling of an attached file stands, when it does
 * something with the file before the message is sent (e.g. uploads it).
 * Absent = nothing to report: the plain chip.
 */
export type PromptInputAttachmentStatus = "uploading" | "error";

export type PromptInputAttachmentProps = HTMLAttributes<HTMLDivElement> & {
  data: FileUIPart & { id: string };
  className?: string;
  /** `uploading`: spinner in place of the file glyph, `aria-busy`.
   *  `error`: error-toned chip with an alert glyph; the reason is
   *  `statusMessage`. */
  status?: PromptInputAttachmentStatus;
  /** What the status means, in the consumer's language: read out with the
   *  chip and shown above the preview in the hover card (e.g. the upload
   *  error). Defaults: "Uploading" / "Upload failed". */
  statusMessage?: string;
};

/**
 * A file attached to the message being written: a chip in the composer with
 * a preview on hover, a remove button, and the state of its upload.
 */
export function PromptInputAttachment({
  data,
  className,
  status,
  statusMessage,
  ...props
}: PromptInputAttachmentProps) {
  const attachments = usePromptInputAttachments();
  return (
    <AttachmentChip
      filename={data.filename || ""}
      mediaType={data.mediaType}
      url={data.url}
      status={status}
      statusMessage={statusMessage}
      onRemove={() => attachments.remove(data.id)}
      className={className}
      {...props}
    />
  );
}

export type AttachmentChipProps = Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
  filename: string;
  mediaType?: string;
  /** The file itself (blob:, data: or http(s)): an image's thumbnail and the
   *  preview. Without it the chip shows the paperclip and the preview
   *  the file glyph with its type badge. */
  url?: string;
  status?: PromptInputAttachmentStatus;
  statusMessage?: string;
  /** Shows the remove button (top right, on hover / focus). Absent: a
   *  read-only chip, e.g. on a sent message. */
  onRemove?: () => void;
  /** Where the preview opens. Default `top`, clear of a composer below. */
  previewSide?: "top" | "bottom" | "left" | "right";
  /** The glyph of something that is no file (e.g. a knowledge base attached
   *  to the message), in place of the paperclip. */
  icon?: ReactNode;
  /** The hover card's content in place of the file preview, for something
   *  that is no file. */
  preview?: ReactNode;
  /** The remove button's accessible name, in the consumer's language.
   *  Default "Remove attachment". */
  removeLabel?: string;
};

/**
 * A file chip: the type glyph or image thumbnail, the file name and a
 * preview (`FilePreview` in a `HoverPreview`: it opens when the pointer rests
 * on the chip, not while it passes over). The composer's attachments use it
 * with a remove button (`PromptInputAttachment`); a sent message shows the
 * same chips read-only, so an attachment looks the same before and after
 * sending. Several chips in a `HoverPreviewGroup` share one preview card.
 *
 * It takes no `title`: a tooltip would show together with the preview. A
 * name the chip cuts off is written out under the preview instead. The chip
 * itself is not a focus stop; a consumer that gives it an action makes it a
 * button (`role`, `tabIndex`), and keyboard focus then opens the preview.
 */
export function AttachmentChip({
  filename,
  mediaType: fileType,
  url,
  className,
  status,
  statusMessage,
  onRemove,
  previewSide = "top",
  icon,
  preview,
  removeLabel = "Remove attachment",
  ...rest
}: AttachmentChipProps) {
  // `preview={isTopic && <Details />}` passes false for a file: only real
  // content replaces the file preview.
  const ownPreview = preview !== undefined && preview !== null && preview !== false && preview !== "";
  // Dropped at runtime too (the type already refuses it): a title's tooltip
  // would show together with the preview.
  const { title: _title, ...props } = rest as typeof rest & { title?: string };
  void _title;
  const mediaType =
    fileType?.startsWith("image/") && url ? "image" : "file";
  const isImage = mediaType === "image";
  const attachmentLabel = filename || (isImage ? "Image" : "Attachment");
  const statusText = status
    ? statusMessage || (status === "uploading" ? "Uploading" : "Upload failed")
    : undefined;
  // A PDF's first page is rendered when the chip mounts, so the preview
  // shows a ready bitmap instead of decoding the PDF while it opens.
  const pdfImage = usePdfPreviewImage(url, fileType);
  const labelRef = useRef<HTMLSpanElement>(null);

  return (
    // JLU: the preview opens above the chip by default, so it does not cover
    // the composer; Radix still flips it when there is no room.
    <HoverPreview
      side={previewSide}
      content={
        <>
          {statusText && (
            <p
              className={cn(
                "m-0 mb-2 max-w-40 font-medium text-xs",
                status === "error" ? "text-error" : "text-on-surface-variant",
              )}
            >
              {statusText}
            </p>
          )}
          {/* Fixed-size card regardless of filename (FilePreview): the picture,
              first PDF page, or a file glyph with a filetype badge. */}
          {ownPreview ? (
            <div data-slot="attachment-chip-preview" className="w-56 text-sm">{preview}</div>
          ) : pdfImage !== undefined ? (
            <FilePreview filename={filename} loading={pdfImage === null} mediaType={pdfImage ? "image/png" : undefined} url={pdfImage ?? undefined} />
          ) : (
            <FilePreview filename={filename} mediaType={fileType} url={url} />
          )}
          {!ownPreview && <AttachmentChipFullName labelRef={labelRef} name={filename} />}
        </>
      }
    >
        <div
          data-slot="attachment-chip"
          className={cn(
            "group relative flex h-8 cursor-pointer select-none items-center gap-1.5 border border-hairline-raised px-1.5 font-medium text-sm transition-all hover:bg-hover hover:text-on-surface",
            status === "uploading" && "text-on-surface-variant",
            status === "error" && "border-error text-error hover:text-error",
            promptInputControlShape,
            className,
          )}
          aria-busy={status === "uploading" || undefined}
          data-status={status}
          {...props}
        >
          <div className="relative size-5 shrink-0">
            {/* JLU: only an image thumbnail gets the rounded frame; the file,
                spinner and alert glyphs sit on the chip without a box. */}
            <div
              className={cn(
                "absolute inset-0 flex size-5 items-center justify-center",
                isImage && !status && "overflow-hidden rounded bg-surface",
              )}
            >
              {status === "uploading" ? (
                <Loader2Icon aria-hidden="true" className="size-3 animate-spin text-on-surface-variant" />
              ) : status === "error" ? (
                <AlertCircleIcon aria-hidden="true" className="size-3 text-error" />
              ) : icon ? (
                <div className="flex size-5 items-center justify-center text-on-surface-variant [&>svg]:size-3.5">
                  {icon}
                </div>
              ) : isImage ? (
                <img
                  alt={filename || "attachment"}
                  className="size-5 object-cover"
                  height={20}
                  src={url}
                  width={20}
                />
              ) : (
                <div className="flex size-5 items-center justify-center text-on-surface-variant">
                  <PaperclipIcon className="size-3" />
                </div>
              )}
            </div>
          </div>

          <span ref={labelRef} className="flex-1 truncate">{attachmentLabel}</span>
          {statusText && <span className="sr-only">{`: ${statusText}`}</span>}
          {onRemove && (
            <Button
              aria-label={removeLabel}
              className="absolute -top-2 -right-2 z-10 size-5 cursor-pointer rounded-full border border-outline-variant bg-surface-container-lowest p-0 shadow-card opacity-0 transition-opacity focus-visible:opacity-100 group-hover:opacity-100 [&>svg]:size-3"
              onClick={(e) => {
                e.stopPropagation();
                onRemove();
              }}
              type="button"
              // JLU: removing is a delete action — red like every other (KI-915).
              variant="ghost-destructive"
            >
              <XIcon />
              <span className="sr-only">Remove</span>
            </Button>
          )}
        </div>
    </HoverPreview>
  );
}

export type PromptInputChipProps = HTMLAttributes<HTMLDivElement> & {
  /** A 12px glyph before the label (a lucide icon). */
  icon: ReactNode;
  label: string;
  /** Shows the remove button (top right, on hover / focus). */
  onRemove?: () => void;
  /** The remove button's name, e.g. "Skill deep-research entfernen". */
  removeLabel?: string;
};

/**
 * A chip in the composer's attachment row for something that is not a file —
 * a chosen skill: an attachment chip's look (`AttachmentChip`) with its own
 * glyph and no preview. Goes into `PromptInputAttachments`' `leading`.
 */
export function PromptInputChip({ icon, label, onRemove, removeLabel = "Remove", className, ...props }: PromptInputChipProps) {
  return (
    <div
      data-slot="prompt-input-chip"
      className={cn(
        "group relative flex h-8 select-none items-center gap-1.5 border border-hairline-raised px-1.5 font-medium text-sm transition-all hover:bg-hover hover:text-on-surface",
        promptInputControlShape,
        className,
      )}
      {...props}
    >
      <span aria-hidden="true" className="flex size-5 shrink-0 items-center justify-center text-on-surface-variant [&_svg]:size-3">
        {icon}
      </span>
      <span className="flex-1 truncate pr-1">{label}</span>
      {onRemove && (
        <Button
          aria-label={removeLabel}
          className="absolute -top-2 -right-2 z-10 size-5 cursor-pointer rounded-full border border-outline-variant bg-surface-container-lowest p-0 shadow-card opacity-0 transition-opacity focus-visible:opacity-100 group-hover:opacity-100 [&>svg]:size-3"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          type="button"
          variant="ghost-destructive"
        >
          <XIcon />
        </Button>
      )}
    </div>
  );
}

/**
 * The whole file name under the preview, only when the chip cuts it off:
 * a name that fits is already readable right next to the card.
 */
function AttachmentChipFullName({ labelRef, name }: { labelRef: RefObject<HTMLSpanElement | null>; name: string }) {
  const [cut, setCut] = useState(false);
  useLayoutEffect(() => {
    const label = labelRef.current;
    setCut(Boolean(label && label.scrollWidth > label.clientWidth));
  }, [labelRef, name]);
  if (!cut || !name) return null;
  return (
    <p data-slot="attachment-chip-full-name" className="m-0 mt-2 w-40 text-xs text-on-surface [overflow-wrap:anywhere]">
      {name}
    </p>
  );
}

export type PromptInputAttachmentsProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  "children"
> & {
  children: (attachment: FileUIPart & { id: string }) => ReactNode;
  /** Chips before the files: a chosen skill (`PromptInputChip`) or something
   *  that is no file (`AttachmentChip` with an `icon`, e.g. a knowledge base
   *  attached to the message). The row shows while it or a file is there;
   *  attachment chips here share the files' preview card. */
  leading?: ReactNode;
  /** A hairline under the row, between the chips and the text, fading in and
   *  out from the composer's corner radius on both sides. */
  separated?: boolean;
};

export function PromptInputAttachments({
  children,
  leading,
  separated = false,
  className,
  ...props
}: PromptInputAttachmentsProps) {
  const attachments = usePromptInputAttachments();

  if (!attachments.files.length && !leading) {
    return null;
  }

  return (
    <div
      data-slot="prompt-input-attachments"
      className={cn(
        "flex flex-wrap items-center gap-2 p-3 w-full",
        // A border image, not a pseudo-element: it stays put while the row scrolls sideways.
        // From the composer's corner radius (1.5rem, where the corners' curve ends and the
        // round buttons below are centred) it fades in over 3rem, and out the same way.
        separated &&
          "border-b border-solid pb-2 [border-image:linear-gradient(to_right,transparent_1.5rem,var(--color-outline-variant)_4.5rem,var(--color-outline-variant)_calc(100%-4.5rem),transparent_calc(100%-1.5rem))_1]",
        className,
      )}
      {...props}
    >
      {/* One preview card for the row: it moves from chip to chip. */}
      <HoverPreviewGroup>
        {leading}
        {attachments.files.map((file) => (
          <Fragment key={file.id}>{children(file)}</Fragment>
        ))}
      </HoverPreviewGroup>
    </div>
  );
}

export type PromptInputActionAddAttachmentsProps = ComponentProps<
  typeof DropdownMenuItem
> & {
  label?: string;
};

export const PromptInputActionAddAttachments = ({
  label = "Add photos or files",
  ...props
}: PromptInputActionAddAttachmentsProps) => {
  const attachments = usePromptInputAttachments();

  return (
    <DropdownMenuItem
      {...props}
      onSelect={(e) => {
        e.preventDefault();
        attachments.openFileDialog();
      }}
    >
      <ImageIcon className="mr-2 size-4" /> {label}
    </DropdownMenuItem>
  );
};

export type PromptInputMessage = {
  text: string;
  files: FileUIPart[];
};

export type PromptInputProps = Omit<
  HTMLAttributes<HTMLFormElement>,
  "onSubmit" | "onError"
> & {
  accept?: string; // e.g., "image/*" or leave undefined for any
  multiple?: boolean;
  // When true, accepts drops anywhere on document. Default false (opt-in).
  globalDrop?: boolean;
  // DS: shown over the composer while files are dragged over it (the drop
  // zone). Default „Dateien hier ablegen".
  dropLabel?: string;
  // DS: where a file drag lights the drop zone up. `self` (default): over the
  // composer (the drop target). `page`: anywhere in the window, so the
  // composer announces itself as soon as a file enters the app — the drop
  // itself still lands only on the composer (unless `globalDrop`).
  dropZoneScope?: "self" | "page";
  // Render a hidden input with given name and keep it in sync for native form posts. Default false.
  syncHiddenInput?: boolean;
  // Minimal constraints
  maxFiles?: number;
  maxFileSize?: number; // bytes
  onError?: (err: {
    code: "max_files" | "max_file_size" | "accept";
    message: string;
  }) => void;
  onSubmit: (
    message: PromptInputMessage,
    event: Parameters<NonNullable<ComponentProps<"form">["onSubmit"]>>[0],
  ) => void | Promise<void>;
};

export const PromptInput = ({
  className,
  accept,
  multiple,
  globalDrop,
  dropLabel = "Dateien hier ablegen",
  dropZoneScope = "self",
  syncHiddenInput,
  maxFiles,
  maxFileSize,
  onError,
  onSubmit,
  children,
  ...props
}: PromptInputProps) => {
  // Try to use a provider controller if present
  const controller = useOptionalPromptInputController();
  const usingProvider = !!controller;

  // Refs
  const inputRef = useRef<HTMLInputElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  // ----- Local attachments (only used when no provider)
  const [items, setItems] = useState<(FileUIPart & { id: string })[]>([]);
  const files = usingProvider ? controller.attachments.files : items;

  // Keep a ref to files for cleanup on unmount (avoids stale closure)
  const filesRef = useRef(files);
  filesRef.current = files;

  const openFileDialogLocal = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const matchesAccept = useCallback(
    (f: File) => {
      if (!accept || accept.trim() === "") {
        return true;
      }

      const patterns = accept
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      return patterns.some((pattern) => {
        if (pattern.endsWith("/*")) {
          const prefix = pattern.slice(0, -1); // e.g: image/* -> image/
          return f.type.startsWith(prefix);
        }
        return f.type === pattern;
      });
    },
    [accept],
  );

  const addLocal = useCallback(
    (fileList: File[] | FileList) => {
      const incoming = Array.from(fileList);
      const accepted = incoming.filter((f) => matchesAccept(f));
      if (incoming.length && accepted.length === 0) {
        onError?.({
          code: "accept",
          message: "No files match the accepted types.",
        });
        return;
      }
      const withinSize = (f: File) =>
        maxFileSize ? f.size <= maxFileSize : true;
      const sized = accepted.filter(withinSize);
      if (accepted.length > 0 && sized.length === 0) {
        onError?.({
          code: "max_file_size",
          message: "All files exceed the maximum size.",
        });
        return;
      }

      setItems((prev) => {
        const capacity =
          typeof maxFiles === "number"
            ? Math.max(0, maxFiles - prev.length)
            : undefined;
        const capped =
          typeof capacity === "number" ? sized.slice(0, capacity) : sized;
        if (typeof capacity === "number" && sized.length > capacity) {
          onError?.({
            code: "max_files",
            message: "Too many files. Some were not added.",
          });
        }
        const next: (FileUIPart & { id: string })[] = [];
        for (const file of capped) {
          next.push({
            id: nanoid(),
            type: "file",
            url: URL.createObjectURL(file),
            mediaType: file.type,
            filename: file.name,
          });
        }
        return prev.concat(next);
      });
    },
    [matchesAccept, maxFiles, maxFileSize, onError],
  );

  const removeLocal = useCallback(
    (id: string) =>
      setItems((prev) => {
        const found = prev.find((file) => file.id === id);
        if (found?.url) {
          URL.revokeObjectURL(found.url);
        }
        return prev.filter((file) => file.id !== id);
      }),
    [],
  );

  const clearLocal = useCallback(
    () =>
      setItems((prev) => {
        for (const file of prev) {
          if (file.url) {
            URL.revokeObjectURL(file.url);
          }
        }
        return [];
      }),
    [],
  );

  const add = usingProvider ? controller.attachments.add : addLocal;
  const remove = usingProvider ? controller.attachments.remove : removeLocal;
  const clear = usingProvider ? controller.attachments.clear : clearLocal;
  const openFileDialog = usingProvider
    ? controller.attachments.openFileDialog
    : openFileDialogLocal;

  // Let provider know about our hidden file input so external menus can call openFileDialog()
  useEffect(() => {
    if (!usingProvider) return;
    controller.__registerFileInput(inputRef, () => inputRef.current?.click());
  }, [usingProvider, controller]);

  // Note: File input cannot be programmatically set for security reasons
  // The syncHiddenInput prop is no longer functional
  useEffect(() => {
    if (syncHiddenInput && inputRef.current && files.length === 0) {
      inputRef.current.value = "";
    }
  }, [files, syncHiddenInput]);

  // DS: the composer as a drop zone, in two steps like a side panel's
  // FileDropzone. *Armed* while files are dragged over the area that lights it
  // up — the form, or with `globalDrop` / `dropZoneScope="page"` the whole
  // window (`useWindowFileDrag`) — and *over* while they are directly above
  // the composer, where the drop lands. dragenter/dragleave fire for every
  // child crossed, so a depth counter tells "still inside" from "left"; a
  // drop or a drag ending elsewhere resets.
  const pageScope = globalDrop || dropZoneScope === "page";
  const windowDrag = useWindowFileDrag(pageScope);
  const [overForm, setOverForm] = useState(false);
  const dropState: "armed" | "over" | undefined = overForm ? "over" : pageScope && windowDrag ? "armed" : undefined;
  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    let depth = 0;
    const hasFiles = (e: Event) => !!(e as DragEvent).dataTransfer?.types?.includes("Files");
    const onEnter = (e: Event) => {
      if (!hasFiles(e)) return;
      depth += 1;
      setOverForm(true);
    };
    const onLeave = (e: Event) => {
      if (!hasFiles(e)) return;
      depth = Math.max(0, depth - 1);
      if (depth === 0) setOverForm(false);
    };
    const reset = () => {
      depth = 0;
      setOverForm(false);
    };
    form.addEventListener("dragenter", onEnter);
    form.addEventListener("dragleave", onLeave);
    form.addEventListener("drop", reset);
    document.addEventListener("dragend", reset);
    document.addEventListener("drop", reset);
    window.addEventListener("blur", reset);
    return () => {
      form.removeEventListener("dragenter", onEnter);
      form.removeEventListener("dragleave", onLeave);
      form.removeEventListener("drop", reset);
      document.removeEventListener("dragend", reset);
      document.removeEventListener("drop", reset);
      window.removeEventListener("blur", reset);
    };
  }, []);

  // Attach drop handlers on nearest form and document (opt-in)
  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    if (globalDrop) return; // when global drop is on, let the document-level handler own drops

    const onDragOver = (e: DragEvent) => {
      if (e.dataTransfer?.types?.includes("Files")) {
        e.preventDefault();
      }
    };
    const onDrop = (e: DragEvent) => {
      if (e.dataTransfer?.types?.includes("Files")) {
        e.preventDefault();
      }
      if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
        add(e.dataTransfer.files);
      }
    };
    form.addEventListener("dragover", onDragOver);
    form.addEventListener("drop", onDrop);
    return () => {
      form.removeEventListener("dragover", onDragOver);
      form.removeEventListener("drop", onDrop);
    };
  }, [add, globalDrop]);

  useEffect(() => {
    if (!globalDrop) return;

    const onDragOver = (e: DragEvent) => {
      if (e.dataTransfer?.types?.includes("Files")) {
        e.preventDefault();
      }
    };
    const onDrop = (e: DragEvent) => {
      if (e.dataTransfer?.types?.includes("Files")) {
        e.preventDefault();
      }
      if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
        add(e.dataTransfer.files);
      }
    };
    document.addEventListener("dragover", onDragOver);
    document.addEventListener("drop", onDrop);
    return () => {
      document.removeEventListener("dragover", onDragOver);
      document.removeEventListener("drop", onDrop);
    };
  }, [add, globalDrop]);

  useEffect(
    () => () => {
      if (!usingProvider) {
        for (const f of filesRef.current) {
          if (f.url) URL.revokeObjectURL(f.url);
        }
      }
    },
    [usingProvider],
  );

  const handleChange: ChangeEventHandler<HTMLInputElement> = (event) => {
    if (event.currentTarget.files) {
      add(event.currentTarget.files);
    }
    // Reset input value to allow selecting files that were previously removed
    event.currentTarget.value = "";
  };

  const convertBlobUrlToDataUrl = async (
    url: string,
  ): Promise<string | null> => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(blob);
      });
    } catch {
      return null;
    }
  };

  const ctx = useMemo<AttachmentsContext>(
    () => ({
      files: files.map((item) => ({ ...item, id: item.id })),
      add,
      remove,
      clear,
      openFileDialog,
      fileInputRef: inputRef,
    }),
    [files, add, remove, clear, openFileDialog],
  );

  const handleSubmit: NonNullable<ComponentProps<"form">["onSubmit"]> = (event) => {
    event.preventDefault();

    const form = event.currentTarget;
    const text = usingProvider
      ? controller.textInput.value
      : (() => {
          const formData = new FormData(form);
          return (formData.get("message") as string) || "";
        })();

    // Reset form immediately after capturing text to avoid race condition
    // where user input during async blob conversion would be lost
    if (!usingProvider) {
      form.reset();
    }

    // Convert blob URLs to data URLs asynchronously
    Promise.all(
      // eslint-disable-next-line @typescript-eslint/no-unused-vars -- strip `id` before handing files to the consumer
      files.map(async ({ id: _id, ...item }) => {
        if (item.url && item.url.startsWith("blob:")) {
          const dataUrl = await convertBlobUrlToDataUrl(item.url);
          // If conversion failed, keep the original blob URL
          return {
            ...item,
            url: dataUrl ?? item.url,
          };
        }
        return item;
      }),
    )
      .then((convertedFiles: FileUIPart[]) => {
        try {
          const result = onSubmit({ text, files: convertedFiles }, event);

          // Handle both sync and async onSubmit
          if (result instanceof Promise) {
            result
              .then(() => {
                clear();
                if (usingProvider) {
                  controller.textInput.clear();
                }
              })
              .catch(() => {
                // Don't clear on error - user may want to retry
              });
          } else {
            // Sync function completed without throwing, clear attachments
            clear();
            if (usingProvider) {
              controller.textInput.clear();
            }
          }
        } catch {
          // Don't clear on error - user may want to retry
        }
      })
      .catch(() => {
        // Don't clear on error - user may want to retry
      });
  };

  // Render with or without local provider
  const inner = (
    <>
      <input
        accept={accept}
        aria-label="Upload files"
        className="hidden"
        multiple={multiple}
        onChange={handleChange}
        ref={inputRef}
        title="Upload files"
        type="file"
      />
      <form
        className={cn("w-full", className)}
        onSubmit={handleSubmit}
        ref={formRef}
        {...props}
      >
        <InputGroup
          className={promptInputFrameVariants()}
          data-dragging={dropState}
        >
          {children}
          {dropState && (
            <div
              data-slot="prompt-input-dropzone"
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute inset-0 z-10 flex items-center justify-center gap-2 rounded-[inherit] text-sm font-medium transition-colors",
                // Armed: the card surface, like an idle FileDropzone; over: the
                // primary tint FileDropzone takes under the pointer.
                dropState === "over"
                  ? "bg-[color-mix(in_oklab,var(--color-primary)_10%,var(--color-surface-container-lowest))] text-primary"
                  : "bg-surface-container-lowest/90 text-on-surface-variant",
              )}
            >
              <PaperclipIcon className="size-4" />
              {dropLabel}
            </div>
          )}
        </InputGroup>
      </form>
    </>
  );

  return usingProvider ? (
    inner
  ) : (
    <LocalAttachmentsContext.Provider value={ctx}>
      {inner}
    </LocalAttachmentsContext.Provider>
  );
};

export type PromptInputBodyProps = HTMLAttributes<HTMLDivElement>;

export const PromptInputBody = ({
  className,
  ...props
}: PromptInputBodyProps) => (
  <div className={cn("contents", className)} {...props} />
);

export type PromptInputTextareaProps = ComponentProps<
  typeof InputGroupTextarea
>;

export const PromptInputTextarea = ({
  onChange,
  onKeyDown,
  className,
  placeholder = "What would you like to know?",
  ...props
}: PromptInputTextareaProps) => {
  const controller = useOptionalPromptInputController();
  const attachments = usePromptInputAttachments();
  const [isComposing, setIsComposing] = useState(false);

  const handleKeyDown: KeyboardEventHandler<HTMLTextAreaElement> = (e) => {
    // The consumer's handler first; a key it took (preventDefault), e.g. ↵
    // picking from a PromptInputMenu, neither sends nor removes a file.
    onKeyDown?.(e);
    if (e.defaultPrevented) {
      return;
    }
    if (e.key === "Enter") {
      // keyCode 229: still composing (Safari reports isComposing false on that Enter).
      // eslint-disable-next-line @typescript-eslint/no-deprecated -- Safari's IME Enter is only seen by keyCode
      if (isComposing || e.nativeEvent.isComposing || e.keyCode === 229) {
        return;
      }
      if (e.shiftKey) {
        return;
      }
      e.preventDefault();

      // Check if the submit button is disabled before submitting
      const form = e.currentTarget.form;
      const submitButton = form?.querySelector(
        'button[type="submit"]',
      ) as HTMLButtonElement | null;
      if (submitButton?.disabled) {
        return;
      }

      form?.requestSubmit();
    }

    // Remove last attachment when Backspace is pressed and textarea is empty
    if (
      e.key === "Backspace" &&
      e.currentTarget.value === "" &&
      attachments.files.length > 0
    ) {
      e.preventDefault();
      const lastAttachment = attachments.files.at(-1);
      if (lastAttachment) {
        attachments.remove(lastAttachment.id);
      }
    }
  };

  const handlePaste: ClipboardEventHandler<HTMLTextAreaElement> = (event) => {
    const items = event.clipboardData?.items;

    if (!items) {
      return;
    }

    const files: File[] = [];

    for (const item of items) {
      if (item.kind === "file") {
        const file = item.getAsFile();
        if (file) {
          files.push(file);
        }
      }
    }

    if (files.length > 0) {
      event.preventDefault();
      attachments.add(files);
    }
  };

  const controlledProps = controller
    ? {
        value: controller.textInput.value,
        onChange: (e: ChangeEvent<HTMLTextAreaElement>) => {
          controller.textInput.setInput(e.currentTarget.value);
          onChange?.(e);
        },
      }
    : {
        onChange,
      };

  return (
    <InputGroupTextarea
      // Never a horizontal scrollbar: text always wraps, an unbroken run
      // (a URL) included. Classic (always-visible) scrollbars — Safari with a
      // mouse — would otherwise draw a bar under the text. Vertical
      // scrolling stays for long drafts.
      className={cn(
        "field-sizing-content max-h-48 min-h-16 overflow-x-hidden wrap-anywhere",
        className,
      )}
      name="message"
      onCompositionEnd={() => setIsComposing(false)}
      onCompositionStart={() => setIsComposing(true)}
      onKeyDown={handleKeyDown}
      onPaste={handlePaste}
      placeholder={placeholder}
      {...props}
      {...controlledProps}
    />
  );
};

export type PromptInputHeaderProps = Omit<
  ComponentProps<typeof InputGroupAddon>,
  "align"
>;

export const PromptInputHeader = ({
  className,
  ...props
}: PromptInputHeaderProps) => (
  <InputGroupAddon
    align="block-end"
    className={cn("order-first flex-wrap gap-1", className)}
    {...props}
  />
);

export type PromptInputFooterProps = Omit<
  ComponentProps<typeof InputGroupAddon>,
  "align"
>;

export const PromptInputFooter = ({
  className,
  ...props
}: PromptInputFooterProps) => (
  <InputGroupAddon
    align="block-end"
    className={cn("justify-between gap-1", className)}
    {...props}
  />
);

export type PromptInputToolsProps = HTMLAttributes<HTMLDivElement>;

export const PromptInputTools = ({
  className,
  ...props
}: PromptInputToolsProps) => (
  <div className={cn("flex items-center gap-1", className)} {...props} />
);

export type PromptInputButtonProps = ComponentProps<typeof InputGroupButton>;

export const PromptInputButton = ({
  variant = "ghost",
  className,
  size,
  ...props
}: PromptInputButtonProps) => {
  const newSize =
    size ?? (Children.count(props.children) > 1 ? "sm" : "icon-sm");

  return (
    <InputGroupButton
      className={cn(className)}
      size={newSize}
      type="button"
      variant={variant}
      {...props}
    />
  );
};

export type PromptInputActionMenuProps = ComponentProps<typeof DropdownMenu>;
export const PromptInputActionMenu = (props: PromptInputActionMenuProps) => (
  <DropdownMenu {...props} />
);

export type PromptInputActionMenuTriggerProps = PromptInputButtonProps;

export const PromptInputActionMenuTrigger = ({
  className,
  children,
  ...props
}: PromptInputActionMenuTriggerProps) => (
  <DropdownMenuTrigger asChild>
    <PromptInputButton className={className} {...props}>
      {children ?? <PlusIcon className="size-4" />}
    </PromptInputButton>
  </DropdownMenuTrigger>
);

export type PromptInputActionMenuContentProps = ComponentProps<
  typeof DropdownMenuContent
>;
export const PromptInputActionMenuContent = ({
  className,
  ...props
}: PromptInputActionMenuContentProps) => (
  <DropdownMenuContent align="start" className={cn(className)} {...props} />
);

export type PromptInputActionMenuItemProps = ComponentProps<
  typeof DropdownMenuItem
>;
export const PromptInputActionMenuItem = ({
  className,
  ...props
}: PromptInputActionMenuItemProps) => (
  <DropdownMenuItem className={cn(className)} {...props} />
);

// Note: Actions that perform side-effects (like opening a file dialog)
// are provided in opt-in modules (e.g., prompt-input-attachments).

export type PromptInputSubmitProps = ComponentProps<typeof InputGroupButton> & {
  status?: ChatStatus;
  /**
   * Voice input for the idle state. Opt-in on purpose: it needs a configured
   * speech-to-text provider on the consumer's side, so the DS only offers the
   * hook. While `idle` is true (empty draft) and nothing is in flight, the
   * button shows an audio-lines glyph and calls `onActivate` instead of
   * submitting; `active` marks a running recording (aria-pressed). Without
   * `voice` the idle button is the plain, disabled send arrow.
   */
  voice?: { onActivate: () => void; label: string; active?: boolean };
  /** The draft is empty — consumer-controlled, the button cannot read an uncontrolled textarea. */
  idle?: boolean;
};

export const PromptInputSubmit = ({
  className,
  variant = "default",
  size = "icon-sm",
  status,
  voice,
  idle,
  children,
  ...props
}: PromptInputSubmitProps) => {
  const inFlight = status === "submitted" || status === "streaming";
  if (voice && idle && !inFlight) {
    return (
      <InputGroupButton
        aria-label={voice.label}
        aria-pressed={voice.active}
        className={cn(className)}
        size={size}
        type="button"
        variant={variant}
        onClick={voice.onActivate}
        {...props}
        // The consumer disables the send arrow on an empty draft; the voice
        // trigger is exactly for that state, so it stays enabled.
        disabled={false}
        title={voice.label}
      >
        <AudioLinesIcon className={cn("size-4", voice.active && "animate-pulse")} />
      </InputGroupButton>
    );
  }

  let Icon = <CornerDownLeftIcon className="size-4" />;

  if (status === "submitted") {
    Icon = <Loader2Icon className="size-4 animate-spin" />;
  } else if (status === "streaming") {
    Icon = <SquareIcon className="size-4" />;
  } else if (status === "error") {
    Icon = <XIcon className="size-4" />;
  }

  return (
    <InputGroupButton
      aria-label="Submit"
      className={cn(className)}
      size={size}
      type="submit"
      variant={variant}
      {...props}
    >
      {children ?? Icon}
    </InputGroupButton>
  );
};

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onstart: ((this: SpeechRecognition, ev: Event) => any) | null;
  onend: ((this: SpeechRecognition, ev: Event) => any) | null;
  onresult:
    ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => any) | null;
  onerror:
    ((this: SpeechRecognition, ev: SpeechRecognitionErrorEvent) => any) | null;
}

interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

type SpeechRecognitionResultList = {
  readonly length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
};

type SpeechRecognitionResult = {
  readonly length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
  isFinal: boolean;
};

type SpeechRecognitionAlternative = {
  transcript: string;
  confidence: number;
};

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
}

declare global {
  interface Window {
    SpeechRecognition: {
      new (): SpeechRecognition;
    };
    webkitSpeechRecognition: {
      new (): SpeechRecognition;
    };
  }
}

export type PromptInputSpeechButtonProps = ComponentProps<
  typeof PromptInputButton
> & {
  textareaRef?: RefObject<HTMLTextAreaElement | null>;
  onTranscriptionChange?: (text: string) => void;
};

export const PromptInputSpeechButton = ({
  className,
  textareaRef,
  onTranscriptionChange,
  ...props
}: PromptInputSpeechButtonProps) => {
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<SpeechRecognition | null>(
    null,
  );
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      ("SpeechRecognition" in window || "webkitSpeechRecognition" in window)
    ) {
      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;
      const speechRecognition = new SpeechRecognition();

      speechRecognition.continuous = true;
      speechRecognition.interimResults = true;
      speechRecognition.lang = "en-US";

      speechRecognition.onstart = () => {
        setIsListening(true);
      };

      speechRecognition.onend = () => {
        setIsListening(false);
      };

      speechRecognition.onresult = (event) => {
        let finalTranscript = "";

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          if (result.isFinal) {
            finalTranscript += result[0]?.transcript ?? "";
          }
        }

        if (finalTranscript && textareaRef?.current) {
          const textarea = textareaRef.current;
          const currentValue = textarea.value;
          const newValue =
            currentValue + (currentValue ? " " : "") + finalTranscript;

          textarea.value = newValue;
          textarea.dispatchEvent(new Event("input", { bubbles: true }));
          onTranscriptionChange?.(newValue);
        }
      };

      speechRecognition.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
        setIsListening(false);
      };

      recognitionRef.current = speechRecognition;
      setRecognition(speechRecognition);
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [textareaRef, onTranscriptionChange]);

  const toggleListening = useCallback(() => {
    if (!recognition) {
      return;
    }

    if (isListening) {
      recognition.stop();
    } else {
      recognition.start();
    }
  }, [recognition, isListening]);

  return (
    <PromptInputButton
      className={cn(
        "relative transition-all duration-200",
        isListening &&
          "animate-pulse bg-surface-container-high text-on-surface",
        className,
      )}
      disabled={!recognition}
      onClick={toggleListening}
      {...props}
    >
      <MicIcon className="size-4" />
    </PromptInputButton>
  );
};

export type PromptInputSelectProps = ComponentProps<typeof Select>;

export const PromptInputSelect = (props: PromptInputSelectProps) => (
  <Select {...props} />
);

export type PromptInputSelectTriggerProps = ComponentProps<
  typeof SelectTrigger
>;

export const PromptInputSelectTrigger = ({
  className,
  ...props
}: PromptInputSelectTriggerProps) => (
  <SelectTrigger
    className={cn(
      "border-none bg-transparent font-medium text-on-surface-variant shadow-none transition-colors",
      "hover:bg-hover hover:text-on-surface aria-expanded:bg-hover aria-expanded:text-on-surface",
      className,
    )}
    {...props}
  />
);

export type PromptInputSelectContentProps = ComponentProps<
  typeof SelectContent
>;

export const PromptInputSelectContent = ({
  className,
  ...props
}: PromptInputSelectContentProps) => (
  <SelectContent className={cn(className)} {...props} />
);

export type PromptInputSelectItemProps = ComponentProps<typeof SelectItem>;

export const PromptInputSelectItem = ({
  className,
  ...props
}: PromptInputSelectItemProps) => (
  <SelectItem className={cn(className)} {...props} />
);

export type PromptInputSelectValueProps = ComponentProps<typeof SelectValue>;

export const PromptInputSelectValue = ({
  className,
  ...props
}: PromptInputSelectValueProps) => (
  <SelectValue className={cn(className)} {...props} />
);

export type PromptInputHoverCardProps = ComponentProps<typeof HoverCard>;

export const PromptInputHoverCard = ({
  openDelay = 0,
  closeDelay = 0,
  ...props
}: PromptInputHoverCardProps) => (
  <HoverCard closeDelay={closeDelay} openDelay={openDelay} {...props} />
);

export type PromptInputHoverCardTriggerProps = ComponentProps<
  typeof HoverCardTrigger
>;

export const PromptInputHoverCardTrigger = (
  props: PromptInputHoverCardTriggerProps,
) => <HoverCardTrigger {...props} />;

export type PromptInputHoverCardContentProps = ComponentProps<
  typeof HoverCardContent
>;

export const PromptInputHoverCardContent = ({
  align = "start",
  ...props
}: PromptInputHoverCardContentProps) => (
  <HoverCardContent align={align} {...props} />
);

export type PromptInputTabsListProps = HTMLAttributes<HTMLDivElement>;

export const PromptInputTabsList = ({
  className,
  ...props
}: PromptInputTabsListProps) => <div className={cn(className)} {...props} />;

export type PromptInputTabProps = HTMLAttributes<HTMLDivElement>;

export const PromptInputTab = ({
  className,
  ...props
}: PromptInputTabProps) => <div className={cn(className)} {...props} />;

export type PromptInputTabLabelProps = HTMLAttributes<HTMLHeadingElement>;

export const PromptInputTabLabel = ({
  className,
  ...props
}: PromptInputTabLabelProps) => (
  <h3
    className={cn(
      "mb-2 px-3 font-medium text-on-surface-variant text-xs",
      className,
    )}
    {...props}
  />
);

export type PromptInputTabBodyProps = HTMLAttributes<HTMLDivElement>;

export const PromptInputTabBody = ({
  className,
  ...props
}: PromptInputTabBodyProps) => (
  <div className={cn("space-y-1", className)} {...props} />
);

export type PromptInputTabItemProps = HTMLAttributes<HTMLDivElement>;

export const PromptInputTabItem = ({
  className,
  ...props
}: PromptInputTabItemProps) => (
  <div
    className={cn(
      "flex items-center gap-2 px-3 py-2 text-xs hover:bg-hover",
      className,
    )}
    {...props}
  />
);

export type PromptInputCommandProps = ComponentProps<typeof Command>;

export const PromptInputCommand = ({
  className,
  ...props
}: PromptInputCommandProps) => <Command className={cn(className)} {...props} />;

export type PromptInputCommandInputProps = ComponentProps<typeof CommandInput>;

export const PromptInputCommandInput = ({
  className,
  ...props
}: PromptInputCommandInputProps) => (
  <CommandInput className={cn(className)} {...props} />
);

export type PromptInputCommandListProps = ComponentProps<typeof CommandList>;

export const PromptInputCommandList = ({
  className,
  ...props
}: PromptInputCommandListProps) => (
  <CommandList className={cn(className)} {...props} />
);

export type PromptInputCommandEmptyProps = ComponentProps<typeof CommandEmpty>;

export const PromptInputCommandEmpty = ({
  className,
  ...props
}: PromptInputCommandEmptyProps) => (
  <CommandEmpty className={cn(className)} {...props} />
);

export type PromptInputCommandGroupProps = ComponentProps<typeof CommandGroup>;

export const PromptInputCommandGroup = ({
  className,
  ...props
}: PromptInputCommandGroupProps) => (
  <CommandGroup className={cn(className)} {...props} />
);

export type PromptInputCommandItemProps = ComponentProps<typeof CommandItem>;

export const PromptInputCommandItem = ({
  className,
  ...props
}: PromptInputCommandItemProps) => (
  <CommandItem className={cn(className)} {...props} />
);

export type PromptInputCommandSeparatorProps = ComponentProps<
  typeof CommandSeparator
>;

export const PromptInputCommandSeparator = ({
  className,
  ...props
}: PromptInputCommandSeparatorProps) => (
  <CommandSeparator className={cn(className)} {...props} />
);
