import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { collectDeprecations, DEPRECATIONS_FILE, removalFor, serializeDeprecations } from "./deprecations";

const { version } = JSON.parse(readFileSync("package.json", "utf8")) as { version: string };
const { deprecations, malformed, misdated } = collectDeprecations();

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

  it("every removal version is the computed one (npm run generate)", () => {
    expect(misdated.map((m) => `${m.where}: ${m.written}, should be ${m.expected}`)).toEqual([]);
  });

  it.each([
    ["0.62.0", "0.150.0"],
    ["0.144.5", "0.150.0"],
    ["0.145.0", "0.150.0"],
    ["0.146.0", "0.160.0"],
    ["0.155.2", "0.160.0"],
    ["0.156.0", "0.170.0"],
    ["1.3.0", "1.10.0"],
  ])("a deprecation in %s is removed in %s", (since, removal) => {
    expect(removalFor(since)).toBe(removal);
  });

  it(`${DEPRECATIONS_FILE} matches the source (npm run generate)`, () => {
    expect(readFileSync(DEPRECATIONS_FILE, "utf8").replace(/\r\n/g, "\n")).toBe(serializeDeprecations(deprecations));
  });

  it.each(all)("%s is gone before its removal version", (_, note) => {
    expect(before(version, note.removal), `${version} reached ${note.removal}: remove it`).toBe(true);
  });
});
