import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CopyButton } from "./copy-button";

const liveRegion = () => document.querySelector('span[aria-live="polite"]') as HTMLElement;

let writeText: ReturnType<typeof vi.fn>;

beforeEach(() => {
  writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
});

afterEach(() => {
  Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true });
  vi.restoreAllMocks();
});

describe("CopyButton", () => {
  it("writes the text, says „Kopiert!“ in the tooltip and a polite live region, and calls onCopied", async () => {
    const onCopied = vi.fn();
    render(<CopyButton text="Hallo Welt" onCopied={onCopied} />);
    expect(liveRegion()).toHaveTextContent("");
    await userEvent.click(screen.getByRole("button", { name: "Kopieren" }));
    expect(writeText).toHaveBeenCalledWith("Hallo Welt");
    expect(onCopied).toHaveBeenCalledWith("Hallo Welt");
    await waitFor(() => expect(liveRegion()).toHaveTextContent("Kopiert!"));
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Kopiert!");
  });

  it("hides the confirmation again after confirmDuration", async () => {
    render(<CopyButton text="Hallo" confirmDuration={400} />);
    await userEvent.click(screen.getByRole("button", { name: "Kopieren" }));
    await waitFor(() => expect(liveRegion()).toHaveTextContent("Kopiert!"));
    await waitFor(() => expect(liveRegion()).toHaveTextContent(""));
  });

  it("is disabled without a text", () => {
    const { rerender } = render(<CopyButton text={undefined} />);
    expect(screen.getByRole("button", { name: "Kopieren" })).toBeDisabled();
    rerender(<CopyButton text="" />);
    expect(screen.getByRole("button", { name: "Kopieren" })).toBeDisabled();
  });

  it("with whenEmpty=\"confirm\" stays usable and only confirms, leaving the clipboard alone", async () => {
    render(<CopyButton text={undefined} whenEmpty="confirm" />);
    const button = screen.getByRole("button", { name: "Kopieren" });
    expect(button).toBeEnabled();
    await userEvent.click(button);
    expect(writeText).not.toHaveBeenCalled();
    await waitFor(() => expect(liveRegion()).toHaveTextContent("Kopiert!"));
  });

  it("calls onCopyError and does not confirm when the text cannot be written", async () => {
    writeText.mockRejectedValue(new Error("denied"));
    Object.defineProperty(document, "execCommand", { value: vi.fn().mockReturnValue(false), configurable: true });
    const onCopied = vi.fn();
    const onCopyError = vi.fn();
    render(<CopyButton text="Hallo" onCopied={onCopied} onCopyError={onCopyError} />);
    await userEvent.click(screen.getByRole("button", { name: "Kopieren" }));
    await waitFor(() => expect(onCopyError).toHaveBeenCalledOnce());
    expect(onCopied).not.toHaveBeenCalled();
    expect(liveRegion()).toHaveTextContent("");
  });

  it("falls back to execCommand where the Clipboard API is missing", async () => {
    Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true });
    const execCommand = vi.fn().mockReturnValue(true);
    Object.defineProperty(document, "execCommand", { value: execCommand, configurable: true });
    const onCopied = vi.fn();
    render(<CopyButton text="Hallo" onCopied={onCopied} />);
    await userEvent.click(screen.getByRole("button", { name: "Kopieren" }));
    await waitFor(() => expect(onCopied).toHaveBeenCalledWith("Hallo"));
    expect(execCommand).toHaveBeenCalledWith("copy");
    // The hidden textarea is removed again.
    expect(document.querySelector("textarea")).toBeNull();
  });

  it("takes its words from labels", async () => {
    render(<CopyButton text="Hello" labels={{ copy: "Copy", copied: "Copied!" }} />);
    await userEvent.click(screen.getByRole("button", { name: "Copy" }));
    await waitFor(() => expect(liveRegion()).toHaveTextContent("Copied!"));
  });
});
