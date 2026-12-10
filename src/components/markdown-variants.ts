import { cva } from "class-variance-authority";

/**
 * Typography of a rendered markdown document (cva). Descendant selectors on the one root, so the
 * elements the renderer emits need no classes of their own, and the whole thing is tokens only —
 * both themes work. Sizes inside are in `em`, so `size` scales headings, code and spacing
 * together with the body text.
 *
 * `size`: `default` is the body text (`text-body-base`); `lg` is the large text a board shows
 * while its texts are short (`text-xl`), the size `SplitBoard` fields use.
 *
 * The first block starts flush at the top and the last one ends flush at the bottom, so the
 * container's own padding is the only inset.
 */
export const markdownVariants = cva(
  [
    "min-w-0 break-words text-on-surface",
    "[&>*:first-child]:mt-0 [&>*:last-child]:mb-0",
    // Headings: relative sizes, so a `#` in a board is a heading and not a billboard.
    "[&_h1]:mt-[1.2em] [&_h1]:mb-[0.4em] [&_h1]:text-[1.5em] [&_h1]:leading-tight [&_h1]:font-semibold",
    "[&_h2]:mt-[1.2em] [&_h2]:mb-[0.4em] [&_h2]:text-[1.25em] [&_h2]:leading-tight [&_h2]:font-semibold",
    "[&_h3]:mt-[1.1em] [&_h3]:mb-[0.3em] [&_h3]:text-[1.125em] [&_h3]:leading-snug [&_h3]:font-semibold",
    "[&_:is(h4,h5,h6)]:mt-[1em] [&_:is(h4,h5,h6)]:mb-[0.3em] [&_:is(h4,h5,h6)]:text-[1em] [&_:is(h4,h5,h6)]:font-semibold",
    // Text blocks: the line height of the size above, and a blank line between paragraphs, so a text
    // reads the same in a plain field (`Textarea`) and here.
    "[&_p]:my-[1lh] [&_p]:leading-[inherit]",
    "[&_strong]:font-semibold [&_em]:italic [&_del]:line-through",
    "[&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2 [&_a:hover]:no-underline",
    "[&_a]:rounded-[2px] [&_a:focus-visible]:outline-none [&_a:focus-visible]:ring-2 [&_a:focus-visible]:ring-focus-ring",
    // Quote and rule.
    "[&_blockquote]:my-[0.75em] [&_blockquote]:border-s-4 [&_blockquote]:border-outline-variant [&_blockquote]:ps-[1em] [&_blockquote]:text-on-surface-variant",
    "[&_hr]:my-[1.25em] [&_hr]:border-0 [&_hr]:border-t [&_hr]:border-outline-variant",
    // Lists, nested ones tighter; a task list has no marker, its checkbox is the marker.
    "[&_ul]:my-[0.75em] [&_ul]:list-disc [&_ul]:ps-[1.5em] [&_ol]:my-[0.75em] [&_ol]:list-decimal [&_ol]:ps-[1.5em]",
    "[&_li]:my-[0.25em] [&_li>:is(ul,ol)]:my-[0.25em] [&_ul_ul]:list-[circle]",
    "[&_li.task-list-item]:list-none [&_li.task-list-item]:-ms-[1.5em] [&_li.task-list-item_input]:me-[0.5em] [&_li.task-list-item_input]:align-middle",
    // Inline code; fenced code is a `CodeBlock` and keeps its own look.
    "[&_:not(pre)>code]:rounded-DEFAULT [&_:not(pre)>code]:bg-surface-container-high [&_:not(pre)>code]:px-[0.35em] [&_:not(pre)>code]:py-[0.1em] [&_:not(pre)>code]:font-mono [&_:not(pre)>code]:text-[0.9em]",
    "[&_[data-slot=code-block]]:my-[0.75em] [&_[data-slot=code-block]]:text-[0.875rem]",
    // Tables scroll in their own wrapper, never widen the board.
    "[&_[data-slot=markdown-table]]:my-[0.75em] [&_[data-slot=markdown-table]]:overflow-x-auto",
    "[&_table]:w-full [&_table]:border-collapse [&_table]:text-[0.9em]",
    "[&_:is(th,td)]:border [&_:is(th,td)]:border-outline-variant [&_:is(th,td)]:px-[0.75em] [&_:is(th,td)]:py-[0.4em] [&_:is(th,td)]:text-start",
    "[&_th]:bg-surface-container [&_th]:font-semibold",
  ],
  {
    variants: {
      size: {
        default: "font-body-base text-body-base",
        lg: "text-xl",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);
