/*
 * What the tokens page (`Tokens`) and docs/TOKENS.md say, read from
 * src/tokens.css itself: names, values, and the `/** … *\/` sentence above each
 * token. The comment conventions are described at the top of that file. A token
 * added there shows up on the page with no further edit.
 *
 * No imports: scripts/tokens-doc.mjs runs this file in plain Node.
 */

export interface Token {
  /** With its dashes: `--color-primary`. */
  name: string;
  /** As written: `var(--p-blue-700)`, `24px`. */
  value: string;
  /** What it is for, as Markdown. */
  purpose: string;
  /** How a component writes it: `bg-primary`, `rounded-action`, `var(--color-category-1)`. */
  use: string[];
  /** For a text style: its line height, weight and typeface (`line-height`, `font-weight`, `font-family`). */
  parts: Record<string, string>;
  /** For text on a colour: the token it is set on. */
  on?: string;
}

export interface TokenGroup {
  name: string;
  intro: string;
  tokens: Token[];
}

export interface TokenSection {
  name: "Colours" | "Typography" | "Spacing" | "Widths" | "Radius" | "Elevation";
  groups: TokenGroup[];
}

export interface TokenDocs {
  sections: TokenSection[];
  /** Tokens that say nothing about their purpose, belong to no group or are of an unknown kind: a defect. */
  undocumented: string[];
}

interface Declaration {
  name: string;
  value: string;
  /** Declared in `@theme`, so Tailwind has utilities for it. */
  theme: boolean;
  doc?: string;
  group?: { name: string; intro: string; internal: boolean };
}

const KINDS: [prefix: string, section: TokenSection["name"]][] = [
  ["--color-", "Colours"],
  ["--text-", "Typography"],
  ["--font-", "Typography"],
  ["--spacing-", "Spacing"],
  ["--titlebar-", "Spacing"],
  ["--max-width-", "Widths"],
  ["--width-", "Widths"],
  ["--radius-", "Radius"],
  ["--ui-radius-", "Radius"],
  ["--shadow-", "Elevation"],
];
const SECTIONS: TokenSection["name"][] = ["Colours", "Typography", "Spacing", "Widths", "Radius", "Elevation"];

/** The text of a docblock without its stars, one line per source line. */
function docText(comment: string): string {
  return comment
    .slice(3, -2)
    .split("\n")
    .map((line) => line.replace(/^\s*\*? ?/, "").trimEnd())
    .join("\n")
    .trim();
}

/** The custom properties of the top-level `:root` and `@theme` blocks, with the docblocks in front of them. */
function declarations(css: string): Declaration[] {
  const found: Declaration[] = [];
  // A comment; a custom property up to its `;`, over strings and comments in its
  // value; the start and the end of a block; any other statement.
  const token =
    /\/\*[\s\S]*?\*\/|--[\w-]+\s*:(?:\/\*[\s\S]*?\*\/|"[^"]*"|'[^']*'|[^;{}"'/]|\/(?!\*))*;?|[^{};/]*\{|\}|(?:[^{};/]|\/(?!\*))+?(?=--[\w-]+\s*:|[{};]|\/\*|$);?/g;
  const stack: string[] = [];
  let group: Declaration["group"];
  let doc: string | undefined;
  for (const [text] of css.matchAll(token)) {
    if (text.startsWith("/*")) {
      if (!text.startsWith("/**") || text.startsWith("/***")) continue;
      const body = docText(text);
      const heading = /^@group (.+)/.exec(body);
      if (!heading) {
        doc = body;
        continue;
      }
      const rest = body.slice(heading[0].length);
      group = {
        name: heading[1].trim(),
        internal: /^@internal$/m.test(rest),
        intro: rest.replace(/^@internal$/m, "").replace(/\s+/g, " ").trim(),
      };
      doc = undefined;
    } else if (text.endsWith("{")) {
      stack.push(text.slice(0, -1).trim());
      if (stack.length === 1) group = doc = undefined;
    } else if (text === "}") {
      stack.pop();
    } else {
      const declaration = /^\s*(--[\w-]+)\s*:\s*([\s\S]+?)\s*;?\s*$/.exec(text);
      // `@theme static`, `@theme inline`: Tailwind's modifiers.
      const theme = /^@theme\b/.test(stack[0] ?? "");
      if (!declaration || stack.length !== 1 || (stack[0] !== ":root" && !theme)) continue;
      const [, name, raw] = declaration;
      const value = raw.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/\s+/g, " ").trim();
      found.push({ name, value, theme, doc, group });
      doc = undefined;
    }
  }
  return found;
}

/** The standard way to write a token: its Tailwind utility, or the variable itself where Tailwind has none. */
function standardUse(name: string, theme: boolean): string {
  if (name.startsWith("--ui-radius-")) return `rounded-[var(${name})]`;
  // `cn()` (tailwind-merge) does not see `max-w-<name>` as a width, so a call
  // site's own width would not win; see container-variants.ts.
  if (name.startsWith("--max-width-")) return `max-w-(${name})`;
  if (name.startsWith("--width-")) return `w-(${name})`;
  if (!theme) return `var(${name})`;
  if (name.startsWith("--color-on-")) return `text-${name.slice(8)}`;
  if (name.startsWith("--color-")) return `bg-${name.slice(8)}`;
  if (name.startsWith("--radius-")) return `rounded-${name.slice(9)}`;
  if (name.startsWith("--spacing-")) return `p-${name.slice(10)}`;
  return name.slice(2); // `shadow-card`, `text-body-base`, `font-mono`: the token's own name
}

export function parseTokens(css: string): TokenDocs {
  // Primitives (`--p-*`) are raw values; nothing outside tokens.css uses them.
  const all = declarations(css).filter((d) => !d.name.startsWith("--p-"));
  const names = new Set(all.map((d) => d.name));
  const sections = new Map(SECTIONS.map((name) => [name, new Map<string, TokenGroup>()]));
  const undocumented: string[] = [];
  const typefaces = new Map(all.filter((d) => d.name.startsWith("--font-")).map((d) => [d.name.slice(7), d.value]));
  const byName = new Map<string, Token>();

  for (const { name, value, theme, doc, group } of all) {
    if (group?.internal) continue;
    const [base, part] = name.slice(2).split("--");
    if (part) {
      const style = byName.get(`--${base}`);
      if (style) style.parts[part] = value;
      else undocumented.push(name);
      continue;
    }
    // The typeface of a text style is told with the style (below).
    if (name.startsWith("--font-") && names.has(`--text-${name.slice(7)}`)) continue;

    const [sentence, use] = (doc ?? "").split("@use").map((text) => text.replace(/\s+/g, " ").trim());
    const token: Token = {
      name,
      value,
      purpose: sentence,
      use: use ? use.split(",").map((text) => text.trim()) : [standardUse(name, theme)],
      parts: {},
    };

    const on = /^--color-(?:on-(.+?)|inverse-(?:on-surface|primary))(?:-variant)?$/.exec(name);
    const surface = on && `--color-${on[1] ?? "inverse-surface"}`;
    if (surface && names.has(surface)) token.on = surface;
    if (!sentence && token.on) token.purpose = `Text and icons on \`${token.on.slice(8)}\`.`;

    // `chart-2` is for what `chart-1` is for, and is written the same way.
    const step = /^(.+-)(\d+)$/.exec(name);
    const previous = step && byName.get(`${step[1]}${Number(step[2]) - 1}`);
    if (!doc && step && previous) {
      token.purpose = previous.purpose;
      token.use = previous.use.map((text) => text.replace(previous.name.slice(previous.name.lastIndexOf("-")), `-${step[2]}`));
    }

    const typeface = name.startsWith("--text-") && typefaces.get(name.slice(7));
    if (typeface) {
      token.use.push(`font-${name.slice(7)}`);
      token.parts["font-family"] = typeface;
    }

    const section = KINDS.find(([prefix]) => name.startsWith(prefix))?.[1];
    if (!section || !group || !token.purpose) {
      undocumented.push(name);
      continue;
    }
    byName.set(name, token);
    const groups = sections.get(section)!;
    const existing = groups.get(group.name);
    if (existing) existing.tokens.push(token);
    else groups.set(group.name, { name: group.name, intro: group.intro, tokens: [token] });
  }

  return {
    sections: [...sections].map(([name, groups]) => ({ name, groups: [...groups.values()] })),
    undocumented,
  };
}

/** A token's value for reading, a text style's as `24px / 1.3 / 600 / "Manrope", sans-serif`. */
function tokenValue({ value, parts }: Token): string {
  const { "font-family": typeface, ...rest } = parts;
  return [value, ...Object.values(rest), ...(typeface ? [typeface] : [])].join(" / ");
}

/** docs/TOKENS.md: the same tables as the page, for GitHub and for agents. */
export function tokensMarkdown({ sections }: TokenDocs): string {
  const cell = (text: string) => text.replace(/\|/g, "\\|");
  const lines = [
    "<!-- Generated from src/tokens.css by `node scripts/tokens-doc.mjs`. Do not edit. -->",
    "",
    "# Tokens",
    "",
    "Every token a component or an app may use, and what it is for. Storybook's",
    "[Tokens](https://ki4jlu.github.io/Design-System/?path=/docs/tokens--docs) page shows the same list with",
    "light and dark samples. If none fits, do not invent a value: propose a token",
    "([DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) §6).",
  ];
  for (const section of sections) {
    lines.push("", `## ${section.name}`);
    for (const group of section.groups) {
      if (group.name !== section.name) lines.push("", `### ${group.name}`);
      if (group.intro) lines.push("", group.intro);
      // A colour's value differs per theme and accent; the page shows it.
      const values = section.name !== "Colours" && section.name !== "Elevation";
      lines.push("", values ? "| Use | For | Value |" : "| Use | For |", values ? "|---|---|---|" : "|---|---|");
      for (const token of group.tokens) {
        const use = token.use.map((text) => `\`${text}\``).join(" ");
        lines.push(`| ${use} | ${cell(token.purpose)} |${values ? ` \`${tokenValue(token)}\` |` : ""}`);
      }
    }
  }
  return `${lines.join("\n")}\n`;
}
