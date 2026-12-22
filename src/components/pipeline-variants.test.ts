import { describe, expect, it } from "vitest";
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
