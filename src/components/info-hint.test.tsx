import type * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { InfoHint } from "./info-hint";

const text = "Ältere Nachrichten werden zusammengefasst.";
const setup = (props = {}) => {
  render(<InfoHint label="Mehr zum Kontext" {...props}>{text}</InfoHint>);
  return screen.getByRole("button", { name: "Mehr zum Kontext" });
};

describe("InfoHint", () => {
  it("describes its button on keyboard focus and closes on Escape", async () => {
    const button = setup();
    await userEvent.tab();
    expect(button).toHaveFocus();
    await waitFor(() => expect(button).toHaveAccessibleDescription(text));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
  });

  it("uses the dark tone", async () => {
    await userEvent.hover(setup());
    await screen.findByRole("tooltip");
    expect(document.querySelector('[data-slot="tooltip-content"]')).toHaveAttribute("data-tone", "dark");
  });

  it("opens on a tap and closes on the next", async () => {
    const onClick = vi.fn();
    const button = setup({ onClick });
    const user = userEvent.setup();
    await user.pointer({ keys: "[TouchA]", target: button });
    expect(await screen.findByRole("tooltip")).toHaveTextContent(text);
    await user.pointer({ keys: "[TouchA]", target: button });
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("stays open when a mouse user clicks what hovering opened", async () => {
    const button = setup();
    await userEvent.hover(button);
    await screen.findByRole("tooltip");
    await userEvent.click(button);
    expect(screen.getByRole("tooltip")).toHaveTextContent(text);
  });

  it("stays closed when the consumer cancels the click", async () => {
    setup({ onClick: (event: React.MouseEvent) => event.preventDefault() });
    await userEvent.tab();
    await screen.findByRole("tooltip");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
    await userEvent.keyboard("{Enter}");
    expect(screen.queryByRole("tooltip")).toBeNull();
  });
});
