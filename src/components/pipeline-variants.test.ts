import { describe, expect, it } from "vitest";
import * as pkg from "../index";
import * as pipeline from "./pipeline";
import * as variants from "./pipeline-variants";
import { pipelineTimeTone } from "./pipeline-variants";

describe("pipelineTimeTone", () => {
  it("goes blue, green, yellow, orange from 30, red from 60 minutes", () => {
    expect(
      [0, 4.9, 5, 14.9, 15, 29.9, 30, 59.9, 60, 240].map(pipelineTimeTone),
    ).toEqual([
      "info",
      "info",
      "success",
      "success",
      "warning",
      "warning",
      "caution",
      "caution",
      "error",
      "error",
    ]);
  });
});

// Oracle: the source files themselves. A helper the stories and docs use but the package leaves
// out breaks an app's import (`pipelineStepTone` in 0.148.0, reported by the factory board).
describe("the package's exports", () => {
  it("include every runtime export of pipeline.tsx and pipeline-variants.ts", () => {
    const missing = [...Object.keys(pipeline), ...Object.keys(variants)].filter(
      (name) => !(name in pkg),
    );
    expect(missing).toEqual([]);
  });
});
