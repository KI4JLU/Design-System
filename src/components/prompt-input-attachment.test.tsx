import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import {
  AttachmentChip,
  PromptInput,
  PromptInputAttachment,
  PromptInputAttachments,
  type PromptInputAttachmentStatus,
} from "./prompt-input";

// jsdom has no object URLs; the chip only needs some string.
beforeEach(() => {
  vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: () => "blob:test", revokeObjectURL: () => {} }));
});
afterEach(() => vi.unstubAllGlobals());

function Composer({ status, statusMessage }: { status?: PromptInputAttachmentStatus; statusMessage?: string }) {
  return (
    <PromptInput onSubmit={() => {}}>
      <PromptInputAttachments>
        {(file) => <PromptInputAttachment data={file} status={status} statusMessage={statusMessage} />}
      </PromptInputAttachments>
    </PromptInput>
  );
}

// A text file, not a PDF: a PDF chip renders its first page through pdf.js,
// which needs Promise.try (missing on the Node CI runs).
function attach(container: HTMLElement, name = "ordnung.txt") {
  const input = container.querySelector<HTMLInputElement>('input[type="file"]');
  if (!input) throw new Error("no file input");
  fireEvent.change(input, { target: { files: [new File(["x"], name, { type: "text/plain" })] } });
}

const chip = (container: HTMLElement) => container.querySelector<HTMLElement>('[data-slot="prompt-input-attachments"] > div');

describe("PromptInputAttachment status", () => {
  it("renders the plain chip without a status", () => {
    const { container } = render(<Composer />);
    attach(container);
    const el = chip(container);
    expect(el).not.toBeNull();
    expect(el).not.toHaveAttribute("aria-busy");
    expect(el).not.toHaveAttribute("data-status");
    expect(el?.textContent).toBe("ordnung.txtRemove");
  });

  it("marks an uploading chip busy and reads the status out", () => {
    const { container } = render(<Composer status="uploading" />);
    attach(container);
    const el = chip(container);
    expect(el).toHaveAttribute("aria-busy", "true");
    expect(el).toHaveAttribute("data-status", "uploading");
    expect(screen.getByText(": Uploading")).toHaveClass("sr-only");
  });

  it("tones an error chip and reads the consumer's message out", () => {
    const { container } = render(<Composer status="error" statusMessage="Datei zu groß" />);
    attach(container);
    const el = chip(container);
    expect(el).toHaveAttribute("data-status", "error");
    expect(el?.className).toContain("border-error");
    expect(screen.getByText(": Datei zu groß")).toHaveClass("sr-only");
  });
});

describe("PromptInputAttachments leading", () => {
  // Oracle: the row renders for leading chips alone, and they sit before the
  // files inside the row's one preview group.
  it("shows the row for leading chips alone, before the files", () => {
    const { container } = render(
      <PromptInput onSubmit={() => {}}>
        <PromptInputAttachments leading={<AttachmentChip filename="Thema A" icon={<svg />} />}>
          {(file) => <PromptInputAttachment data={file} />}
        </PromptInputAttachments>
      </PromptInput>,
    );
    expect(screen.getByText("Thema A")).toBeInTheDocument();
    attach(container);
    const names = [...container.querySelectorAll('[data-slot="attachment-chip"]')].map((el) => el.textContent);
    expect(names[0]).toContain("Thema A");
    expect(names[1]).toContain("ordnung.txt");
  });

  // Oracle: chips in one HoverPreviewGroup share a warm card — once the
  // leading chip's preview is open, moving to the file shows the file's
  // preview at once, without a new rest delay.
  it("shares the files' preview card", () => {
    vi.useFakeTimers();
    try {
      const { container } = render(
        <PromptInput onSubmit={() => {}}>
          <PromptInputAttachments
            leading={<AttachmentChip filename="Thema A" icon={<svg />} preview={<p>Thema-Karte</p>} />}
          >
            {(file) => <PromptInputAttachment data={file} />}
          </PromptInputAttachments>
        </PromptInput>,
      );
      attach(container);
      const [topic, file] = [...container.querySelectorAll<HTMLElement>('[data-slot="attachment-chip"]')];
      fireEvent.pointerEnter(topic, { pointerType: "mouse" });
      act(() => vi.advanceTimersByTime(400));
      expect(document.querySelector('[data-slot="attachment-chip-preview"]')).toHaveTextContent("Thema-Karte");
      fireEvent.pointerLeave(topic, { pointerType: "mouse" });
      fireEvent.pointerEnter(file, { pointerType: "mouse" });
      act(() => vi.advanceTimersByTime(0));
      expect(document.querySelector('[data-slot="file-preview"]')).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });
});
