/**
 * Tiptap extensions that make the editor read and write markdown faithfully: the pieces
 * `RichTextEditor` and `MarkdownField` share.
 */
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Superscript from "@tiptap/extension-superscript";
import Subscript from "@tiptap/extension-subscript";
import Paragraph from "@tiptap/extension-paragraph";
import type { JSONContent } from "@tiptap/core";

/*
 * Superscript and subscript have no markdown syntax: they parse from inline
 * `<sup>`/`<sub>` HTML (CommonMark allows it) and are written back the same
 * way, so a round trip keeps `x<sup>2</sup>` instead of turning it into `x2`.
 */
export const MarkdownSuperscript = Superscript.extend({
  renderMarkdown: (node: JSONContent, h: { renderChildren: (n: JSONContent) => string }) =>
    `<sup>${h.renderChildren(node)}</sup>`,
});
export const MarkdownSubscript = Subscript.extend({
  renderMarkdown: (node: JSONContent, h: { renderChildren: (n: JSONContent) => string }) =>
    `<sub>${h.renderChildren(node)}</sub>`,
});

/*
 * Tiptap's paragraph parser unwraps a paragraph holding only an image into a
 * bare image node — valid for block images, but images here are inline (so
 * `text ![a](b) text` works), and a top-level inline node breaks the schema.
 * Keep the paragraph around a standalone image; defer everything else.
 */
export const MarkdownParagraph = Paragraph.extend({
  parseMarkdown(token, helpers) {
    const tokens = token.tokens ?? [];
    if (tokens.length === 1 && tokens[0].type === "image") {
      // The image token parses as a node (as the original does), then gets its paragraph back.
      return helpers.createNode("paragraph", undefined, helpers.parseChildren(tokens));
    }
    return this.parent!(token, helpers);
  },
});

/*
 * Linked images, `[![alt](src)](href)`. Tiptap's markdown parser puts no link
 * mark on an image node, so the link would be dropped on load and lost on the
 * next save. Instead the image carries the link as an `href` attribute: a link
 * whose only content is an image parses into that image, and the image writes
 * itself back wrapped in the link. In the editor it stays a plain image
 * (`data-href`), not a clickable anchor.
 */
export const LinkedImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      href: {
        default: null,
        parseHTML: (el: HTMLElement) => el.getAttribute("data-href"),
        renderHTML: (attrs: { href?: string | null }) => (attrs.href ? { "data-href": attrs.href } : {}),
      },
    };
  },
  renderMarkdown(node, h, ctx) {
    const image = this.parent!(node, h, ctx);
    const href = node.attrs?.href as string | null | undefined;
    return href ? `[${image}](${markdownDestination(href)})` : image;
  },
});

/*
 * A link destination as CommonMark accepts it back. The bare form takes no
 * whitespace, `<`/`>`, parentheses or backslashes (balanced parentheses would
 * be legal, but checking costs more than it saves); anything else goes in
 * angle brackets, where only `<`, `>` and `\` need escaping. Tiptap's own Link
 * writes `href` raw, so `[a](<x y>)` lost its link on the next load.
 */
function markdownDestination(href: string): string {
  return /[\s<>()\\]/.test(href) ? `<${href.replace(/[<>\\]/g, "\\$&")}>` : href;
}

/*
 * A link around an image moves onto the image's `href` (see LinkedImage) —
 * also when the link holds text besides the image: the text keeps the link
 * mark, and the next save writes image and text as two adjacent links.
 */
export const ImageAwareLink = Link.extend({
  parseMarkdown(token, helpers) {
    const tokens = token.tokens ?? [];
    if (!tokens.some((t) => t.type === "image")) return this.parent!(token, helpers);
    // `applyMark` puts the mark on text nodes only, so the images need their `href` first.
    const content = helpers
      .parseInline(tokens)
      .map((n) => (n.type === "image" ? { ...n, attrs: { ...n.attrs, href: token.href } } : n));
    return helpers.applyMark("link", content, { href: token.href, title: token.title || null });
  },
  renderMarkdown(node, h) {
    const title = node.attrs?.title as string | null | undefined;
    const destination = markdownDestination((node.attrs?.href as string | null | undefined) ?? "");
    return `[${h.renderChildren(node)}](${destination}${title ? ` "${title.replace(/["\\]/g, "\\$&")}"` : ""})`;
  },
});
