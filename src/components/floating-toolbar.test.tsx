import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FloatingToolbar, FloatingToolbarSeparator } from "./floating-toolbar";
import { Button } from "./button";
import { Popover, PopoverAnchor, PopoverContent } from "./popover";

const anchor = { getBoundingClientRect: () => new DOMRect(100, 100, 40, 20) };

function Harness({
  initiallyOpen = true,
  autoFocus,
  onOpenChange,
}: {
  initiallyOpen?: boolean;
  autoFocus?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const [open, setOpen] = React.useState(initiallyOpen);
  return (
    <>
      <p>
        <button type="button" onClick={() => setOpen(true)}>
          Satz
        </button>
      </p>
      <FloatingToolbar
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          onOpenChange?.(next);
        }}
        anchor={anchor}
        label="Satzmenü"
        autoFocus={autoFocus}
      >
        <Button size="sm" variant="ghost">
          Umformulieren
        </Button>
        <FloatingToolbarSeparator />
        <Button size="sm" variant="ghost" disabled>
          Wort ersetzen
        </Button>
        <Button size="sm" variant="ghost">
          Schließen
        </Button>
      </FloatingToolbar>
    </>
  );
}

describe("FloatingToolbar", () => {
  it("is a named toolbar while open and renders nothing while closed", async () => {
    const { rerender } = render(
      <FloatingToolbar open anchor={anchor} label="Satzmenü" onOpenChange={() => {}}>
        <Button>Aktion</Button>
      </FloatingToolbar>,
    );
    const toolbar = await screen.findByRole("toolbar", { name: "Satzmenü" });
    expect(toolbar).toHaveAttribute("aria-orientation", "horizontal");
    rerender(
      <FloatingToolbar open={false} anchor={anchor} label="Satzmenü" onOpenChange={() => {}}>
        <Button>Aktion</Button>
      </FloatingToolbar>,
    );
    await waitFor(() => expect(screen.queryByRole("toolbar")).not.toBeInTheDocument());
  });

  it("stays closed without an anchor", () => {
    render(
      <FloatingToolbar open anchor={null} label="Satzmenü" onOpenChange={() => {}}>
        <Button>Aktion</Button>
      </FloatingToolbar>,
    );
    expect(screen.queryByRole("toolbar")).not.toBeInTheDocument();
  });

  it("does not take focus when it opens, unless autoFocus says so", async () => {
    const { unmount } = render(<Harness />);
    await screen.findByRole("toolbar");
    expect(screen.getByRole("toolbar")).not.toContainElement(document.activeElement as HTMLElement);
    unmount();
    render(<Harness autoFocus />);
    const toolbar = await screen.findByRole("toolbar");
    await waitFor(() => expect(toolbar).toContainElement(document.activeElement as HTMLElement));
  });

  it("closes on Escape", async () => {
    const onOpenChange = vi.fn();
    render(<Harness autoFocus onOpenChange={onOpenChange} />);
    await screen.findByRole("toolbar");
    await userEvent.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalledWith(false);
    await waitFor(() => expect(screen.queryByRole("toolbar")).not.toBeInTheDocument());
  });

  it("closes on a click outside, and not on a click inside", async () => {
    const onOpenChange = vi.fn();
    render(<Harness onOpenChange={onOpenChange} />);
    await userEvent.click(await screen.findByRole("button", { name: "Umformulieren" }));
    expect(onOpenChange).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Satz" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("moves between its actions with the arrow keys, skipping disabled ones, and wraps", async () => {
    render(<Harness autoFocus />);
    const first = await screen.findByRole("button", { name: "Umformulieren" });
    await waitFor(() => expect(screen.getByRole("toolbar")).toContainElement(document.activeElement as HTMLElement));
    first.focus();
    await userEvent.keyboard("{ArrowRight}");
    // „Wort ersetzen“ is disabled and skipped.
    expect(screen.getByRole("button", { name: "Schließen" })).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    expect(first).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(screen.getByRole("button", { name: "Schließen" })).toHaveFocus();
    await userEvent.keyboard("{Home}");
    expect(first).toHaveFocus();
    await userEvent.keyboard("{End}");
    expect(screen.getByRole("button", { name: "Schließen" })).toHaveFocus();
  });

  it("follows the anchor it is given at the time it renders", async () => {
    const spy = vi.fn(() => new DOMRect(10, 10, 10, 10));
    render(
      <FloatingToolbar open anchor={{ getBoundingClientRect: spy }} label="Satzmenü" onOpenChange={() => {}}>
        <Button>Aktion</Button>
      </FloatingToolbar>,
    );
    await screen.findByRole("toolbar");
    await waitFor(() => expect(spy).toHaveBeenCalled());
  });
});

describe("FloatingToolbar moving to another anchor", () => {
  it("stays open when a click on another target closes and reopens it in one go", async () => {
    function Two() {
      const [target, setTarget] = React.useState<HTMLElement | null>(null);
      return (
        <>
          <button type="button" onClick={(event) => setTarget(event.currentTarget)}>
            Eins
          </button>
          <button type="button" onClick={(event) => setTarget(event.currentTarget)}>
            Zwei
          </button>
          <FloatingToolbar open={target !== null} onOpenChange={(open) => !open && setTarget(null)} anchor={target} label="Satzmenü">
            <Button>Aktion</Button>
          </FloatingToolbar>
        </>
      );
    }
    render(<Two />);
    // jsdom lays nothing out: give the two targets different places.
    screen.getByRole("button", { name: "Eins" }).getBoundingClientRect = () => new DOMRect(0, 0, 40, 20);
    screen.getByRole("button", { name: "Zwei" }).getBoundingClientRect = () => new DOMRect(0, 40, 40, 20);
    await userEvent.click(screen.getByRole("button", { name: "Eins" }));
    await screen.findByRole("toolbar");
    await userEvent.click(screen.getByRole("button", { name: "Zwei" }));
    // Closed by the click outside and opened by the same click on the next target.
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(screen.getByRole("toolbar", { name: "Satzmenü" })).toBeInTheDocument();
  });
});

describe("FloatingToolbar with an anchor made anew on every render", () => {
  it("still closes on a click outside (an app often builds the anchor inline)", async () => {
    const onOpenChange = vi.fn();
    function Inline() {
      const [open, setOpen] = React.useState(true);
      const [, rerender] = React.useState(0);
      return (
        <>
          <button type="button" onClick={() => rerender((n) => n + 1)}>
            Außen
          </button>
          <FloatingToolbar
            open={open}
            onOpenChange={(next) => {
              setOpen(next);
              onOpenChange(next);
            }}
            // A new object each render, measuring the same place.
            anchor={{ getBoundingClientRect: () => new DOMRect(100, 100, 40, 20) }}
            label="Satzmenü"
          >
            <Button>Aktion</Button>
          </FloatingToolbar>
        </>
      );
    }
    render(<Inline />);
    await screen.findByRole("toolbar");
    // The press re-renders the app (a new anchor object) before the dismissal is settled.
    await userEvent.click(screen.getByRole("button", { name: "Außen" }));
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
  });
});

describe("FloatingToolbar with a panel of its own", () => {
  it("is not closed by a click inside a popover rendered from its children", async () => {
    const onOpenChange = vi.fn();
    const picked = vi.fn();
    function WithPanel() {
      const toolbar = React.useRef<HTMLDivElement>(null);
      const [panel, setPanel] = React.useState(false);
      return (
        <FloatingToolbar open anchor={anchor} label="Satzmenü" onOpenChange={onOpenChange} ref={toolbar}>
          <Button onClick={() => setPanel(true)}>Umformulieren</Button>
          <Popover open={panel}>
            <PopoverAnchor virtualRef={toolbar as React.RefObject<HTMLDivElement>} />
            <PopoverContent side="bottom" align="start" aria-label="Vorschläge">
              <button type="button" onClick={picked}>
                Guten Morgen
              </button>
            </PopoverContent>
          </Popover>
        </FloatingToolbar>
      );
    }
    render(<WithPanel />);
    await userEvent.click(await screen.findByRole("button", { name: "Umformulieren" }));
    await userEvent.click(await screen.findByRole("button", { name: "Guten Morgen" }));
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(picked).toHaveBeenCalledOnce();
    expect(onOpenChange).not.toHaveBeenCalledWith(false);
    expect(screen.getByRole("toolbar", { name: "Satzmenü" })).toBeInTheDocument();
  });
});
