import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Dialog, DialogBody, DialogContent, DialogEyebrow, DialogFooter, DialogHeader, DialogPager, DialogPaletteHints, DialogTitle } from "./dialog";

function renderSized(props: React.ComponentProps<typeof DialogContent>) {
  return render(
    <Dialog open>
      <DialogContent aria-describedby={undefined} {...props}>
        <DialogTitle>Titel</DialogTitle>
      </DialogContent>
    </Dialog>,
  );
}

function renderDialog(closeLabel?: string) {
  return render(
    <Dialog open>
      <DialogContent aria-describedby={undefined} closeLabel={closeLabel}>
        <DialogTitle>Titel</DialogTitle>
      </DialogContent>
    </Dialog>,
  );
}

describe("DialogContent", () => {
  it("labels the built-in close button 'Schließen' by default", () => {
    renderDialog();
    expect(
      screen.getByRole("button", { name: "Schließen" }),
    ).toBeInTheDocument();
  });

  it("closeLabel overrides the close button's accessible name", () => {
    renderDialog("Close");
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Schließen" }),
    ).not.toBeInTheDocument();
  });
});

describe("DialogContent showClose", () => {
  it("renders the close button by default and leaves it out on request", () => {
    const { rerender } = render(
      <Dialog open>
        <DialogContent aria-describedby={undefined}>
          <DialogTitle>Titel</DialogTitle>
        </DialogContent>
      </Dialog>,
    );
    expect(screen.getByRole("button", { name: "Schließen" })).toBeInTheDocument();
    rerender(
      <Dialog open>
        <DialogContent aria-describedby={undefined} showClose={false}>
          <DialogTitle>Titel</DialogTitle>
        </DialogContent>
      </Dialog>,
    );
    expect(screen.queryByRole("button", { name: "Schließen" })).toBeNull();
  });
});

describe("DialogFooter layout", () => {
  it("defaults to end and switches to the equal-halves grid with fill", () => {
    render(
      <Dialog open>
        <DialogContent aria-describedby={undefined}>
          <DialogTitle>T</DialogTitle>
          <DialogEyebrow>Status</DialogEyebrow>
          <DialogFooter data-testid="end">a</DialogFooter>
          <DialogFooter data-testid="fill" layout="fill">b</DialogFooter>
        </DialogContent>
      </Dialog>,
    );
    expect(screen.getByTestId("end")).toHaveAttribute("data-layout", "end");
    expect(screen.getByTestId("fill")).toHaveAttribute("data-layout", "fill");
    expect(screen.getByTestId("fill")).toHaveClass("sm:grid-cols-2");
    expect(screen.getByText("Status")).toHaveAttribute("data-slot", "dialog-eyebrow");
  });
});

describe("DialogContent size and scrollable", () => {
  it("is 32rem wide and does not scroll by default, as before", () => {
    renderSized({});
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveClass("max-w-lg");
    expect(dialog).not.toHaveClass("overflow-y-auto");
  });

  it("names its width with size", () => {
    const { unmount } = renderSized({ size: "lg" });
    expect(screen.getByRole("dialog")).toHaveClass("max-w-xl");
    expect(screen.getByRole("dialog")).not.toHaveClass("max-w-lg");
    unmount();
    renderSized({ size: "xl" });
    expect(screen.getByRole("dialog")).toHaveClass("max-w-2xl");
  });

  it("scrolls inside the viewport and keeps one shrinkable column when scrollable", () => {
    renderSized({ scrollable: true });
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveClass("max-h-9/10", "overflow-y-auto", "grid-cols-[minmax(0,1fr)]");
  });

  it("keeps header and footer in view with scrollable=\"body\": the dialog clips, only the body scrolls", () => {
    render(
      <Dialog open>
        <DialogContent scrollable="body" size="xl">
          <DialogHeader>
            <DialogTitle>Titel</DialogTitle>
          </DialogHeader>
          <form className="flex min-h-0 flex-col">
            <DialogBody data-testid="body">Inhalt</DialogBody>
            <DialogFooter>Aktionen</DialogFooter>
          </form>
        </DialogContent>
      </Dialog>,
    );
    const dialog = screen.getByRole("dialog");
    // A column: an eyebrow before the header, or none, changes nothing. A short screen scrolls the whole.
    expect(dialog).toHaveClass("max-h-9/10", "flex", "flex-col", "overflow-y-auto");
    expect(dialog).not.toHaveClass("grid");
    const body = screen.getByTestId("body");
    expect(body).toHaveClass("min-h-24", "flex-1", "overflow-y-auto", "-mx-[var(--dialog-inset)]", "px-[var(--dialog-inset)]");
    // The keyboard scrolls it: it is a tab stop.
    expect(body).toHaveAttribute("tabindex", "0");
  });

  it("lets a call site's className win over the size, as the other props do", () => {
    renderSized({ size: "lg", className: "sm:max-w-3xl" });
    expect(screen.getByRole("dialog")).toHaveClass("sm:max-w-3xl");
  });
});

describe("reading dialog", () => {
  it("titles itself like a page, keeps the inset on every side and opens a step above the body", () => {
    render(
      <Dialog open>
        <DialogContent aria-describedby={undefined} size="reading" scrollable="body">
          <DialogEyebrow>
            <DialogTitle>Neuigkeiten</DialogTitle>
          </DialogEyebrow>
          <DialogBody data-testid="body">Text</DialogBody>
          <DialogFooter>Aktionen</DialogFooter>
        </DialogContent>
      </Dialog>,
    );
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("data-size", "reading");
    expect(dialog).toHaveClass("max-w-3xl", "sm:[--dialog-inset:2.5rem]", "p-[var(--dialog-inset)]", "group/dialog");
    const title = screen.getByRole("heading", { name: "Neuigkeiten" });
    expect(title.className).toMatch(/group-data-\[size=reading\]\/dialog:text-headline-md-mobile/);
    expect(screen.getByTestId("body")).toHaveClass("group-data-[size=reading]/dialog:pt-stack-md");
  });

  it("names the default size md", () => {
    renderSized({});
    expect(screen.getByRole("dialog")).toHaveAttribute("data-size", "md");
  });
});

describe("DialogPager", () => {
  it("pages with its buttons and disables the side without a handler", () => {
    const onPrevious = vi.fn();
    render(
      <Dialog open>
        <DialogContent aria-describedby={undefined}>
          <DialogEyebrow>
            <DialogTitle>Neuigkeiten</DialogTitle>
            <DialogPager position="3 von 3" previousLabel="Vorherige" nextLabel="Nächste" onPrevious={onPrevious} />
          </DialogEyebrow>
        </DialogContent>
      </Dialog>,
    );
    expect(screen.getByText("3 von 3")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Nächste" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Vorherige" }));
    expect(onPrevious).toHaveBeenCalledOnce();
    // The eyebrow keeps the close button's room; the title in it does not keep its own.
    expect(screen.getByRole("heading", { name: "Neuigkeiten" }).parentElement).toHaveClass("[&>[data-slot=dialog-title]]:pr-0");
  });
});

describe("DialogContent size=palette", () => {
  it("is a box that paints nothing, placed by the palette rule, with its hints row", () => {
    render(
      <Dialog open>
        <DialogContent size="palette" aria-describedby={undefined}>
          <DialogTitle>Suche</DialogTitle>
          <DialogPaletteHints hints={[{ keys: ["Tab"], label: "Suchen" }]} />
        </DialogContent>
      </Dialog>,
    );
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("data-size", "palette");
    // The centred box's classes are replaced, not stacked under the palette's.
    expect(dialog).toHaveClass("translate-y-0", "bg-transparent", "p-0", "shadow-none", "max-w-[44rem]");
    expect(dialog).not.toHaveClass("top-1/2", "-translate-y-1/2", "bg-surface-container-lowest", "max-w-lg");
    expect(dialog.querySelector('[data-slot="dialog-palette-hints"] [data-slot="kbd-hints"]')).toHaveAttribute("aria-hidden", "true");
    // No close button by default: the open field would cover it.
    expect(screen.queryByRole("button", { name: "Schließen" })).not.toBeInTheDocument();
  });
});
