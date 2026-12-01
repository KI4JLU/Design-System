/**
 * "Show changes" for `Markdown`: the pieces of a word diff become one markdown text with private
 * marks around the changed runs, and a remark plugin turns the marks into `ins` / `del` elements
 * after the markdown is parsed. The marks are single private-use characters, so they mean nothing
 * to the markdown parser and cannot collide with real text (the ones in the input are dropped).
 */

/** What changed, in order: the text kept, the text inserted or deleted (spaces after it apart, so a mark covers words only) and the arrow between a deletion and its replacement. */
export type MarkdownChange =
  | { type: "equal"; text: string }
  | { type: "insert" | "delete"; text: string; trailing?: string }
  | { type: "arrow" };

const INSERT_START = "";
const INSERT_END = "";
const DELETE_START = "";
const DELETE_END = "";
const ARROW = "";
const MARKS = /[-]/g;
const MARK_OR_TEXT = /([-])/;

/** A block's own syntax at the start of a line: quote, heading, list or task marker. */
const BLOCK_PREFIX = /^[ \t]*(?:>[ \t]?)*(?:#{1,6}[ \t]+|[-*+][ \t]+(?:\[[ xX]\][ \t]+)?|\d+[.)][ \t]+)?/;
const LEADING_MARKS = /^([-]+)/;

/**
 * The markdown of the new text with the changes marked. The new text decides the structure: a
 * deleted line's own block syntax is dropped where it would take the place of the new one, and a
 * mark at the start of a line moves behind the line's syntax (`## ` stays a heading).
 */
export function markChanges(changes: readonly MarkdownChange[]): string {
  let out = "";
  for (const change of changes) {
    if (change.type === "arrow") {
      out += ARROW;
      continue;
    }
    const text = change.text.replace(MARKS, "");
    const trailing = ("trailing" in change ? (change.trailing ?? "") : "").replace(MARKS, "");
    if (change.type === "equal") {
      out += text;
    } else if (change.type === "insert") {
      out += INSERT_START + text + INSERT_END + trailing;
    } else {
      const atLineStart = out === "" || out.endsWith("\n");
      const kept = atLineStart ? text.replace(BLOCK_PREFIX, "") : text;
      out += (kept.trim() ? DELETE_START + kept + DELETE_END : "") + trailing;
    }
  }
  return out
    .split("\n")
    .map((line) => {
      const marks = LEADING_MARKS.exec(line)?.[1];
      if (!marks) return line;
      const rest = line.slice(marks.length);
      const prefix = BLOCK_PREFIX.exec(rest)?.[0] ?? "";
      return prefix ? prefix + marks + rest.slice(prefix.length) : line;
    })
    .join("\n");
}

interface MdNode {
  type: string;
  value?: string;
  children?: MdNode[];
  data?: { hName?: string; hProperties?: Record<string, unknown> };
}

type State = "insert" | "delete" | null;

const nextState = (state: State, mark: string): State =>
  mark === INSERT_START ? "insert" : mark === DELETE_START ? "delete" : mark === INSERT_END || mark === DELETE_END ? null : state;

/** A text without what the marks say was deleted, and without the marks. */
const newSide = (value: string): string => value.replace(new RegExp(`${DELETE_START}[^${DELETE_END}]*${DELETE_END}`, "g"), "").replace(MARKS, "");

const wrap = (kind: "insert" | "delete", child: MdNode): MdNode => ({
  type: "emphasis",
  data: { hName: kind === "insert" ? "ins" : "del", hProperties: { dataChange: kind } },
  children: [child],
});

/** Remark plugin: marks in the text nodes become `ins` / `del` (`data-change`) and an arrow. */
export function remarkChanges() {
  return (tree: MdNode) => {
    let state: State = null;
    const walk = (parent: MdNode): void => {
      if (!parent.children) return;
      const next: MdNode[] = [];
      for (const child of parent.children) {
        if (child.type === "text") {
          for (const piece of (child.value ?? "").split(MARK_OR_TEXT)) {
            if (piece === INSERT_START) state = "insert";
            else if (piece === DELETE_START) state = "delete";
            else if (piece === INSERT_END || piece === DELETE_END) state = null;
            else if (piece === ARROW) {
              next.push({
                type: "emphasis",
                data: { hName: "span", hProperties: { className: ["text-on-surface-variant"], ariaHidden: "true" } },
                children: [{ type: "text", value: " → " }],
              });
            } else if (piece) {
              const text: MdNode = { type: "text", value: piece };
              next.push(state ? wrap(state, text) : text);
            }
          }
        } else if (child.type === "inlineCode") {
          // A change inside code: each run is its own code span, so `foo` -> `bar` is two spans, not `foobar`.
          for (const piece of (child.value ?? "").split(MARK_OR_TEXT)) {
            if (piece === INSERT_START) state = "insert";
            else if (piece === DELETE_START) state = "delete";
            else if (piece === INSERT_END || piece === DELETE_END) state = null;
            else if (piece) {
              const code: MdNode = { type: "inlineCode", value: piece };
              next.push(state ? wrap(state, code) : code);
            }
          }
        } else if (child.type === "code" || child.type === "html") {
          for (const mark of (child.value ?? "").match(MARKS) ?? []) state = nextState(state, mark);
          next.push({ ...child, value: (child.value ?? "").replace(MARKS, "") });
        } else if (child.type === "link" || child.type === "image" || child.type === "definition") {
          // The address and the alt text come from the new text only: what was deleted from them is gone, no mark is left in them.
          const attrs = child as MdNode & { url?: string; alt?: string; title?: string };
          for (const key of ["url", "alt", "title"] as const) {
            const value = attrs[key];
            if (typeof value !== "string") continue;
            for (const mark of value.match(MARKS) ?? []) state = nextState(state, mark);
            attrs[key] = newSide(value);
          }
          walk(child);
          next.push(child);
        } else {
          walk(child);
          next.push(child);
        }
      }
      parent.children = next;
    };
    walk(tree);
  };
}
