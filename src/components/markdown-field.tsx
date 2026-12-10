import * as React from "react";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { TableKit } from "@tiptap/extension-table";
import { Placeholder } from "@tiptap/extensions";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import { Markdown } from "@tiptap/markdown";
import { type VariantProps } from "class-variance-authority";
import { cn } from "../lib/utils";
import {
  ImageAwareLink,
  LinkedImage,
  MarkdownParagraph,
  MarkdownSubscript,
  MarkdownSuperscript,
} from "./markdown-extensions";
import { markdownVariants } from "./markdown-variants";

/**
 * A field you write markdown in and see it formatted while you do: headings, bold, lists, quotes,
 * code and tables show as what they are, and the value you get is markdown. The editable
 * counterpart of `Markdown`, on the same typography, and the formatted counterpart of
 * `Textarea variant="inline"`: it has no frame, no toolbar and no count of its own, so a board
 * (`SplitBoard`) or a form row can frame it. Formatting comes from markdown typed in
 * (`## `, `**x**`, `- `), pasted markdown and the usual shortcuts (Ctrl/Cmd+B, +I). For a document
 * with a toolbar use `RichTextEditor`.
 *
 * Uncontrolled after mount: `value` is the initial markdown, every edit reports the whole
 * document through `onChange`. Remount (a new `key`) to load a different document.
 *
 * Images are not loaded, as in `Markdown`: the alt text stands in, and the image still comes back
 * out as markdown. Put the field's insets and height on it with `className`
 * (`splitBoardContentClassName` in a board).
 */
export interface MarkdownFieldProps
  extends Omit<React.ComponentProps<"div">, "onChange" | "onKeyDown" | "defaultValue" | "children">,
    VariantProps<typeof markdownVariants> {
  /** Initial content, as markdown. */
  value?: string;
  /** The whole document as markdown, after every edit. */
  onChange?: (markdown: string) => void;
  placeholder?: string;
  readOnly?: boolean;
  autoFocus?: boolean;
  /** Called for a key press in the field, before the editor handles it; `true` stops the editor. */
  onKeyDown?: (event: KeyboardEvent) => boolean | void;
}

/** Clipboard HTML that carries real structure (a rendered page, a word processor), not a code editor's coloured spans. */
const STRUCTURED_HTML = /<(h[1-6]|p|ul|ol|li|table|strong|b|em|i|a|blockquote|pre|code)[\s>]/i;

/** Only what an editor adds on top of what `Markdown` styles. */
const editorClass = cn(
  // Scrolls inside a pane of limited height; its automatic minimum height is then 0, so the
  // flex chain around it can shrink it (its own `min-h-*` stays the floor).
  "overflow-y-auto outline-none",
  "[&_pre]:my-[0.75em] [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-surface-container-high [&_pre]:p-4 [&_pre]:font-mono [&_pre]:text-[0.875rem] [&_pre_code]:bg-transparent [&_pre_code]:p-0",
  "[&_.tableWrapper]:my-[0.75em] [&_.tableWrapper]:overflow-x-auto [&_.selectedCell]:bg-primary/10 [&_:is(th,td)_p]:my-0",
  "[&_img]:hidden",
  // Tiptap's task list is `ul[data-type=taskList]` with a label and a div in each item.
  "[&_ul[data-type=taskList]]:list-none [&_ul[data-type=taskList]]:ps-0 [&_ul[data-type=taskList]>li]:flex [&_ul[data-type=taskList]>li]:items-start [&_ul[data-type=taskList]>li]:gap-2 [&_ul[data-type=taskList]>li>label]:mt-[0.35em] [&_ul[data-type=taskList]>li>div]:flex-1 [&_ul[data-type=taskList]>li>div>p]:my-0",
  "[&_li_p]:my-[0.25em]",
  // Placeholder: Tiptap marks the empty first paragraph.
  "[&_p.is-editor-empty:first-child]:before:pointer-events-none [&_p.is-editor-empty:first-child]:before:float-left [&_p.is-editor-empty:first-child]:before:h-0 [&_p.is-editor-empty:first-child]:before:text-outline [&_p.is-editor-empty:first-child]:before:content-[attr(data-placeholder)]",
  "aria-[invalid=true]:[&_p.is-editor-empty:first-child]:before:text-error",
);

const MarkdownField = React.forwardRef<HTMLDivElement, MarkdownFieldProps>(
  (
    {
      value = "",
      onChange,
      placeholder,
      readOnly = false,
      autoFocus,
      onKeyDown,
      size,
      className,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      lang,
      dir,
      id,
      ...props
    },
    ref,
  ) => {
    const onChangeRef = React.useRef(onChange);
    const onKeyDownRef = React.useRef(onKeyDown);
    React.useEffect(() => {
      onChangeRef.current = onChange;
      onKeyDownRef.current = onKeyDown;
    });

    const editorRef = React.useRef<Editor | null>(null);
    const editor = useEditor({
      extensions: [
        StarterKit.configure({ underline: false, paragraph: false, link: false }),
        MarkdownParagraph,
        ImageAwareLink.configure({ openOnClick: false }),
        TableKit.configure({ table: { resizable: false } }),
        TaskList,
        TaskItem.configure({ nested: true }),
        // The picture is never loaded (see `images` on `Markdown`), but the node stays in the document.
        LinkedImage.configure({ inline: true }).extend({
          renderHTML: ({ node }) => ["span", { "data-image": "" }, String(node.attrs.alt ?? "")],
        }),
        MarkdownSuperscript,
        MarkdownSubscript,
        Markdown,
        Placeholder.configure({ placeholder: ({ editor: e }) => e.view.dom.dataset.placeholderText ?? "" }),
      ],
      content: value,
      contentType: "markdown",
      editable: !readOnly,
      autofocus: autoFocus && !readOnly ? "end" : false,
      immediatelyRender: true,
      editorProps: {
        handleKeyDown: (_view, event) => onKeyDownRef.current?.(event) === true,
        // Pasted plain text is markdown to format, not literal text: without this `# Title` lands as a
        // paragraph. Structured HTML on the clipboard keeps the editor's own paste.
        handlePaste: (_view, event) => {
          const text = event.clipboardData?.getData("text/plain");
          if (!text || STRUCTURED_HTML.test(event.clipboardData?.getData("text/html") ?? "")) return false;
          const editor = editorRef.current;
          // In code the text is code: the editor's own paste keeps it as typed.
          if (!editor || editor.isActive("codeBlock")) return false;
          const doc = editor.markdown?.parse(text);
          if (!doc?.content?.length) return false;
          event.preventDefault();
          // One paragraph goes in as inline content, so a paste in the middle of a line stays in that line.
          const [first] = doc.content;
          const content = doc.content.length === 1 && first.type === "paragraph" ? (first.content ?? []) : doc.content;
          editor.chain().focus().insertContent(content).run();
          return true;
        },
        attributes: {
          id: id ?? "",
          role: "textbox",
          "aria-multiline": "true",
          "data-placeholder-text": placeholder ?? "",
          class: cn(markdownVariants({ size }), editorClass, className),
          ...(lang ? { lang } : {}),
          ...(dir ? { dir } : {}),
          ...(readOnly ? { "aria-readonly": "true" } : {}),
          ...(ariaLabel ? { "aria-label": ariaLabel } : {}),
          ...(ariaLabelledBy ? { "aria-labelledby": ariaLabelledBy } : {}),
          ...(ariaDescribedBy ? { "aria-describedby": ariaDescribedBy } : {}),
          ...(ariaInvalid && ariaInvalid !== "false" ? { "aria-invalid": String(ariaInvalid) } : {}),
        },
      },
      onUpdate: ({ editor: e }) => onChangeRef.current?.(e.getMarkdown()),
    });

    React.useEffect(() => {
      editorRef.current = editor;
      editor?.setEditable(!readOnly, false);
    }, [editor, readOnly]);

    return (
      // `min-h-0` on the wrappers: in a pane of limited height the editor scrolls inside it (its
      // own `overflow-y-auto`) instead of growing past it, down to its own `min-h-*`.
      <div ref={ref} data-slot="markdown-field" className="flex min-h-0 min-w-0 flex-1 flex-col" {...props}>
        <EditorContent editor={editor} className="flex min-h-0 flex-1 flex-col [&>div]:flex-1" />
      </div>
    );
  },
);
MarkdownField.displayName = "MarkdownField";

export { MarkdownField };
