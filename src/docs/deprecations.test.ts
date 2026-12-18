import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { collectDeprecations, DEPRECATIONS_FILE, serializeDeprecations } from "./deprecations";

const { version } = JSON.parse(readFileSync("package.json", "utf8")) as { version: string };
const { deprecations, malformed } = collectDeprecations();

const parts = (v: string) => v.split(".").map(Number);
const before = (a: string, b: string) => {
  const [x, y] = [parts(a), parts(b)];
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] < y[i];
  return false;
};

const all = [
  ...Object.entries(deprecations.exports),
  ...Object.entries(deprecations.props).flatMap(([component, props]) =>
    Object.entries(props).map(([prop, note]) => [`${component} ${prop}`, note] as const),
  ),
];

describe("deprecations", () => {
  it("every @deprecated note names its version, what to use instead and its removal", () => {
    expect(malformed, "write it as: @deprecated <since> — <instead>. Removed in <version>.").toEqual([]);
  });

  it(`${DEPRECATIONS_FILE} matches the source (node scripts/deprecations.mjs)`, () => {
    expect(readFileSync(DEPRECATIONS_FILE, "utf8").replace(/\r\n/g, "\n")).toBe(serializeDeprecations(deprecations));
  });

  it.each(all)("%s is gone before its removal version", (_, note) => {
    expect(before(version, note.removal), `${version} reached ${note.removal}: remove it`).toBe(true);
  });
});
