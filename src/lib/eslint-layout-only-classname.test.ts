import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { Linter } from "eslint";
import { describe, expect, it } from "vitest";

/*
 * `design-system/layout-only-classname` (CMP-02). Oracle: the shipped plugin,
 * run by ESLint itself. Only the card's parts are covered here (0.146.0).
 */

const pluginUrl = pathToFileURL(resolve("eslint-plugin/index.js")).href;

async function lint(code: string) {
  const plugin = (await import(/* @vite-ignore */ pluginUrl)).default;
  return new Linter()
    .verify(
      'import { Card, CardStrip, CardContent, CardHeader, CardFooter, CardContent as Body } from "@ki4jlu/design-system";\nimport * as DS from "@ki4jlu/design-system";\n' + code,
      [
        {
          files: ["**/*.jsx"],
          plugins: { "design-system": plugin },
          rules: { "design-system/layout-only-classname": "error" },
          languageOptions: { sourceType: "module", parserOptions: { ecmaFeatures: { jsx: true } } },
        },
      ],
      { filename: "view.jsx" },
    )
    .map((m) => m.message);
}

describe("layout-only-classname on the card's parts", () => {
  it.each([
    ['<CardContent className="px-3" />', "px-3", "CardContent"],
    ['<CardStrip className="rounded-t-[inherit] px-3" />', "px-3", "CardStrip"],
    ['<CardHeader className="p-4" />', "p-4", "CardHeader"],
    ['<CardFooter className="text-sm" />', "text-sm", "CardFooter"],
    ['<Body className="px-3" />', "px-3", "CardContent"],
    ['<DS.CardContent className="px-3" />', "px-3", "CardContent"],
  ])("flags %s", async (jsx, cls, component) => {
    expect(await lint(jsx)).toEqual([expect.stringContaining(`Skin class '${cls}' on <${component}>`)]);
  });

  it.each([
    '<CardContent className="flex flex-col gap-2" />',
    '<CardStrip className="flex items-center justify-between" />',
    '<CardHeader className="pr-12" />',
    '<CardContent className="p-0" />',
    // A card without parts takes its padding from the call site.
    '<Card className="max-w-sm p-6" />',
  ])("leaves %s alone", async (jsx) => {
    expect(await lint(jsx)).toEqual([]);
  });

  it("leaves an app's own component of the same name alone", async () => {
    const plugin = (await import(/* @vite-ignore */ pluginUrl)).default;
    const messages = new Linter().verify(
      'function CardContent(props) { return <div {...props} />; }\nconst x = <CardContent className="px-3" />;',
      [
        {
          files: ["**/*.jsx"],
          plugins: { "design-system": plugin },
          rules: { "design-system/layout-only-classname": "error" },
          languageOptions: { sourceType: "module", parserOptions: { ecmaFeatures: { jsx: true } } },
        },
      ],
      { filename: "view.jsx" },
    );
    expect(messages).toEqual([]);
  });
});
