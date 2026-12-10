import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { buttonVariants } from "./button-variants";

/*
 * No control in the DS shrinks or grows while it is pressed: a press scale
 * reads as a squish, worst on full-width rows. Oracle: the components' own
 * source, so a new `active:scale-*` anywhere fails here, not in review.
 */

const COMPONENTS = "src/components";

describe("no press squish", () => {
  it("no component scales on :active", () => {
    const hits = readdirSync(COMPONENTS)
      .filter((f) => /\.tsx?$/.test(f) && !/\.(test|stories)\.tsx?$/.test(f))
      .flatMap((f) =>
        readFileSync(join(COMPONENTS, f), "utf8")
          .split("\n")
          .flatMap((line, i) => (/active:(-?scale|zoom)/.test(line) ? [`${f}:${i + 1}`] : [])),
      );
    expect(hits).toEqual([]);
  });

  it("Button animates neither its size nor every property", () => {
    const classes = buttonVariants().split(/\s+/);
    expect(classes.filter((c) => /scale/.test(c))).toEqual([]);
    expect(classes).not.toContain("transition-all");
  });
});
