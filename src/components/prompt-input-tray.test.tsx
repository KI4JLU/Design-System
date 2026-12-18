import * as React from "react";
import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { PromptInputTrayScroll } from "./prompt-input-tray";

describe("PromptInputTrayScroll", () => {
  it("sets an object ref and clears it on unmount", () => {
    const ref = React.createRef<HTMLDivElement>();
    const { unmount } = render(<PromptInputTrayScroll ref={ref}>x</PromptInputTrayScroll>);
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
    unmount();
    expect(ref.current).toBeNull();
  });

  it("runs a callback ref's own cleanup on unmount", () => {
    const cleanup = vi.fn();
    const seen: Array<HTMLDivElement | null> = [];
    const ref = (node: HTMLDivElement | null) => {
      seen.push(node);
      return cleanup;
    };
    const { unmount } = render(<PromptInputTrayScroll ref={ref}>x</PromptInputTrayScroll>);
    unmount();
    expect(cleanup).toHaveBeenCalledTimes(1);
    expect(seen).toHaveLength(1);
  });
});
