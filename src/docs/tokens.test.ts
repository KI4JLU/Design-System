import { readFileSync } from "node:fs";
import { compile } from "tailwindcss";
import { describe, expect, it } from "vitest";
import { parseTokens, tokensMarkdown, type Token, type TokenDocs } from "./tokens";

const tokensIn = ({ sections }: TokenDocs): Token[] =>
  sections.flatMap((section) => section.groups.flatMap((group) => group.tokens));
const byName = (css: string) => Object.fromEntries(tokensIn(parseTokens(css)).map((token) => [token.name, token]));

describe("parseTokens", () => {
  const css = `
    /** @group Not in a block */
    :root { --p-blue: #00f; }
    @theme {
      /** @group Main
       * What the group
       * is about. */
      /** The main; action. @use bg-main, text-main */
      --color-main: var(--p-blue); /* a plain comment */
      --color-on-main: white;
      /** A series. @use fill-chart-1 */
      --color-chart-1: red;
      --color-chart-2: blue;
      /* Not published. */
      --color-silent: red;
      /** A title. */
      --text-title: 24px;
      --text-title--line-height: 1.2;
      --font-title: "Manrope", sans-serif;
      /** @group Wiring
       * @internal */
      --animate-x: x 1s;
      @keyframes x { from { --color-inner: red; } }
    }
    :root {
      --color-homeless: red;
      /** @group Own */
      /** A palette colour. */
      --color-palette: red;
    }
    [data-theme="dark"] { --color-main: black; --color-only-dark: black; }
  `;
  const tokens = byName(css);

  it("reads purpose, utilities and group from the docblocks", () => {
    expect(tokens["--color-main"]).toMatchObject({
      value: "var(--p-blue)",
      purpose: "The main; action.",
      use: ["bg-main", "text-main"],
    });
    expect(parseTokens(css).sections[0].groups.map((group) => [group.name, group.intro])).toEqual([
      ["Main", "What the group is about."],
      ["Own", ""],
    ]);
  });

  it("derives what follows from another token", () => {
    expect(tokens["--color-on-main"]).toMatchObject({
      purpose: "Text and icons on `main`.",
      use: ["text-on-main"],
      on: "--color-main",
    });
    expect(tokens["--color-chart-2"]).toMatchObject({ purpose: "A series.", use: ["fill-chart-2"] });
    expect(tokens["--text-title"]).toMatchObject({ parts: { "line-height": "1.2", "font-family": '"Manrope", sans-serif' }, use: ["text-title", "font-title"] });
    expect(tokens["--font-title"]).toBeUndefined();
  });

  it("names the variable itself where Tailwind has no utility", () => {
    expect(tokens["--color-palette"].use).toEqual(["var(--color-palette)"]);
  });

  it("reads values with strings and comments in them, and `@theme` with a modifier", () => {
    const odd = byName(`
      @theme static {
        /** @group Odd */
        /** A distance. */
        --spacing-odd: /* compact; { */ 8px;
        /** A typeface. */
        --font-odd: "A; B", 'C}', serif;
        /** The last one, without a semicolon. */
        --spacing-last: calc(1px / 2)
      }
    `);
    expect(Object.fromEntries(Object.values(odd).map((token) => [token.name, token.value]))).toEqual({
      "--spacing-odd": "8px",
      "--font-odd": `"A; B", 'C}', serif`,
      "--spacing-last": "calc(1px / 2)",
    });
    expect(odd["--spacing-odd"].use).toEqual(["p-odd"]);
  });

  it("reports a token without a purpose or a group, and leaves out wiring, primitives and overrides", () => {
    expect(parseTokens(css).undocumented).toEqual(["--color-silent", "--color-homeless"]);
    for (const name of ["--animate-x", "--p-blue", "--color-only-dark", "--color-inner"]) expect(tokens[name]).toBeUndefined();
  });
});

describe("src/tokens.css", () => {
  const css = readFileSync("src/tokens.css", "utf8");
  const docs = parseTokens(css);

  it("says what every token is for (the conventions are at the top of the file)", () => {
    expect(docs.undocumented).toEqual([]);
    expect(tokensIn(docs).length).toBeGreaterThan(100);
  });

  it("is what docs/TOKENS.md says (run `node scripts/tokens-doc.mjs` when this fails)", () => {
    expect(readFileSync("docs/TOKENS.md", "utf8").replace(/\r\n/g, "\n")).toBe(tokensMarkdown(docs));
  });

  // Oracle: Tailwind itself. A utility it does not know, or one that does not
  // reach the token, would be a class that silently does nothing in an app.
  it("names only utilities that Tailwind builds from the token", async () => {
    const wrong: string[] = [];
    for (const token of tokensIn(docs)) {
      for (const use of token.use.filter((text) => !text.startsWith("var("))) {
        const { build } = await compile(`${css}\n@layer built { @tailwind utilities; }`);
        const rule = /@layer built \{([\s\S]*?)\n\}/.exec(build([use]))?.[1] ?? "";
        const isTypeface = use.startsWith("font-") && token.name.startsWith("--text-");
        const name = isTypeface ? token.name.replace("--text-", "--font-") : token.name;
        // Tailwind writes a shadow's value into the utility instead of pointing at the token.
        const reached = name.startsWith("--shadow-")
          ? rule.includes(token.value)
          : new RegExp(`var\\(${name}[,)]`).test(rule); // the whole name: `--color-primary` is not `--color-primary-hover`
        if (!reached) wrong.push(`${use} (${token.name})`);
      }
    }
    expect(wrong).toEqual([]);
  });
});
