import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fieldVariants } from "./field-variants";

/*
 * A placeholder takes `--color-placeholder`, never the muted text token: in
 * dark mode that one sits 1.3:1 from typed text, and at contrast "more" it is
 * the text colour. Oracle: the components' own source and the token file.
 */

const COMPONENTS = "src/components";
const PLACEHOLDER_IN_MUTED = /(placeholder\]?:|data-empty:|is-editor-empty[^\s"]*:before:)text-on-surface-variant/;

describe("placeholder token", () => {
  it("no component colours a placeholder with the muted text token", () => {
    const hits = readdirSync(COMPONENTS)
      .filter((f) => /\.tsx?$/.test(f) && !/\.(test|stories)\.tsx?$/.test(f))
      .flatMap((f) =>
        readFileSync(join(COMPONENTS, f), "utf8")
          .split("\n")
          .flatMap((line, i) => (PLACEHOLDER_IN_MUTED.test(line) ? [`${f}:${i + 1}`] : [])),
      );
    expect(hits).toEqual([]);
  });

  it("fields use the placeholder token", () => {
    expect(fieldVariants().split(/\s+/)).toContain("placeholder:text-placeholder");
  });

  it("the token is set per theme and not aliased at contrast more", () => {
    const css = readFileSync("src/tokens.css", "utf8");
    expect(css.match(/--color-placeholder:\s*var\(--p-gray-(\d+)\)/g)).toEqual([
      "--color-placeholder: var(--p-gray-700)",
      "--color-placeholder: var(--p-gray-450)",
    ]);
    expect(css).not.toMatch(/--color-placeholder:\s*var\(--color-/);
  });
});
