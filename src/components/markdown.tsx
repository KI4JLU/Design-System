import * as React from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { type VariantProps } from "class-variance-authority";
import { cn } from "../lib/utils";
import { CodeBlock } from "./code-block";
import { Highlight } from "./highlight";
import { markChanges, remarkChanges, type MarkdownChange } from "./markdown-changes";
import { markdownVariants } from "./markdown-variants";

/**
 * A markdown text, shown formatted and read-only: headings, paragraphs, bold/italic/strike,
 * links, quotes, rules, bullet/numbered/task lists, inline code, fenced code (a `CodeBlock`, so it
 * can be copied) and GFM tables. For text a model wrote or a user typed, in a result board, a
 * preview, a message body.
 *
 * Safe for text from anywhere: HTML inside the markdown is dropped, not rendered, and
 * `javascript:` links are stripped. Links open in a new tab with `rel="noopener noreferrer"`.
 * Images are **not** loaded (no request leaves the page because of someone else's text): by
 * default the alt text stands in; `images` turns them on for a trusted source.
 *
 * It renders `children`, a string, and nothing else: no editing, no selection handling. To edit
 * markdown, use `RichTextEditor`. The text is laid out in the DOM direction of the surrounding
 * element; set `dir="auto"` / `lang` on it like on any text.
 *
 * ```tsx
 * <Markdown size="lg" labels={{ copyCode: "Copy code", copiedCode: "Copied" }}>
 *   {result}
 * </Markdown>
 * ```
 */
export interface MarkdownProps
  extends Omit<React.ComponentProps<"div">, "children">,
    VariantProps<typeof markdownVariants> {
  /** The markdown source. Not used with `changes`. */
  children?: string;
  /**
   * Show what changed instead of `children`: the new text with each replaced passage as
   * `old → new` (`Highlight`: deleted struck through, inserted underlined), still formatted. The
   * pieces come from a word diff of two markdown texts; the new text decides the structure.
   */
  changes?: readonly MarkdownChange[];
  /**
   * The words the renderer adds itself, default German: the copy button of a fenced code block, the
   * state of a task list's checkbox (which has no text of its own to name it) and, for screen
   * readers, the „eingefügt:" / „gelöscht:" before a change.
   */
  labels?: Partial<MarkdownLabels>;
  /** Load images (`![alt](url)`). Off by default: the alt text is shown instead. */
  images?: boolean;
}

export interface MarkdownLabels {
  copyCode: string;
  copiedCode: string;
  taskDone: string;
  taskOpen: string;
  inserted: string;
  deleted: string;
}

const DEFAULT_LABELS: MarkdownLabels = {
  copyCode: "Code kopieren",
  copiedCode: "Kopiert",
  taskDone: "Erledigt",
  taskOpen: "Offen",
  inserted: "eingefügt:",
  deleted: "gelöscht:",
};

const languageOf = (className: string | undefined): string | undefined =>
  /language-([^\s]+)/.exec(className ?? "")?.[1];

function plainText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(plainText).join("");
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) return plainText(node.props.children);
  return "";
}

/** react-markdown passes the syntax node along; it is not a DOM attribute. */
function withoutNode<T extends { node?: unknown }>(props: T): Omit<T, "node"> {
  const rest = { ...props };
  delete rest.node;
  return rest;
}

function components(labels: MarkdownLabels, images: boolean): Components {
  return {
    a: (props) => <a {...withoutNode(props)} target="_blank" rel="noopener noreferrer" />,
    img: (props) => {
      const { alt, src, ...rest } = withoutNode(props);
      return images ? <img alt={alt ?? ""} src={typeof src === "string" ? src : undefined} {...rest} /> : <span>{alt}</span>;
    },
    pre: ({ children }) => {
      // react-markdown hands a fenced block over as `<pre><code class="language-x">…</code></pre>`.
      const code = React.Children.toArray(children)[0];
      const className = React.isValidElement<{ className?: string }>(code) ? code.props.className : undefined;
      return (
        <CodeBlock
          code={plainText(children).replace(/\n$/, "")}
          language={languageOf(className)}
          copyLabel={labels.copyCode}
          copiedLabel={labels.copiedCode}
        />
      );
    },
    input: (props) => {
      const { checked, type } = withoutNode(props);
      // A task list's box shows a state; it is not a control, so it is named by that state.
      return type === "checkbox" ? (
        <input type="checkbox" checked={!!checked} disabled readOnly aria-label={checked ? labels.taskDone : labels.taskOpen} />
      ) : null;
    },
    // A change from `changes` carries `data-change`; `~~x~~` in the text stays a plain `del`.
    ins: (props) => {
      const { children, ...rest } = withoutNode(props as typeof props & { "data-change"?: string });
      return rest["data-change"] ? (
        <Highlight kind="insert" label={labels.inserted} data-change="insert">{children}</Highlight>
      ) : (
        <ins {...withoutNode(props)} />
      );
    },
    del: (props) => {
      const { children, ...rest } = withoutNode(props as typeof props & { "data-change"?: string });
      return rest["data-change"] ? (
        <Highlight kind="delete" label={labels.deleted} data-change="delete">{children}</Highlight>
      ) : (
        <del {...withoutNode(props)} />
      );
    },
    table: (props) => (
      <div data-slot="markdown-table">
        <table {...withoutNode(props)} />
      </div>
    ),
  };
}

const Markdown = React.forwardRef<HTMLDivElement, MarkdownProps>(
  ({ children, changes, size, className, labels, images = false, ...props }, ref) => {
    const { copyCode, copiedCode, taskDone, taskOpen, inserted, deleted } = { ...DEFAULT_LABELS, ...labels };
    const mapping = React.useMemo(
      () => components({ copyCode, copiedCode, taskDone, taskOpen, inserted, deleted }, images),
      [copyCode, copiedCode, taskDone, taskOpen, inserted, deleted, images],
    );
    const source = React.useMemo(() => (changes ? markChanges(changes) : (children ?? "")), [changes, children]);
    return (
      <div ref={ref} data-slot="markdown" className={cn(markdownVariants({ size }), "[&_p]:whitespace-pre-line", className)} {...props}>
        <ReactMarkdown remarkPlugins={changes ? [remarkGfm, remarkChanges] : [remarkGfm]} skipHtml components={mapping}>
          {source}
        </ReactMarkdown>
      </div>
    );
  },
);
Markdown.displayName = "Markdown";

export { Markdown };
