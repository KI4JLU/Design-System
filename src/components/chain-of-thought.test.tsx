import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  ChainOfThought,
  ChainOfThoughtContent,
  ChainOfThoughtHeader,
  ChainOfThoughtImage,
  ChainOfThoughtSearchResult,
  ChainOfThoughtSearchResults,
  ChainOfThoughtStep,
} from "./chain-of-thought";

// Oracle for this file: the AI Elements registry source of `chain-of-thought`
// (https://elements.ai-sdk.dev/api/registry/chain-of-thought.json, the
// revision the AI Elements CLI installed): `defaultOpen = false`, header and
// content each in their own Collapsible driven by one shared open state,
// the header's fallback label "Chain of Thought" (here its German
// translation „Gedankengang"), the step's label/description/children
// layout, the image's optional caption, and the context-guard message.
describe("ChainOfThought", () => {
  function Subject(props: { defaultOpen?: boolean; open?: boolean; onOpenChange?: (o: boolean) => void }) {
    return (
      <ChainOfThought {...props}>
        <ChainOfThoughtHeader />
        <ChainOfThoughtContent>
          <ChainOfThoughtStep label="Suche" description="Zwei Treffer">
            <ChainOfThoughtSearchResults>
              <ChainOfThoughtSearchResult>PO Informatik</ChainOfThoughtSearchResult>
            </ChainOfThoughtSearchResults>
          </ChainOfThoughtStep>
        </ChainOfThoughtContent>
      </ChainOfThought>
    );
  }

  it("is closed by default with the default header label", () => {
    render(<Subject />);
    const header = screen.getByRole("button", { name: "Gedankengang" });
    expect(header).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Suche")).not.toBeInTheDocument();
  });

  it("opens the content from the header (shared open state across both Collapsibles)", () => {
    render(<Subject />);
    fireEvent.click(screen.getByRole("button", { name: "Gedankengang" }));
    expect(screen.getByRole("button", { name: "Gedankengang" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Suche")).toBeInTheDocument();
    expect(screen.getByText("Zwei Treffer")).toBeInTheDocument();
    expect(screen.getByText("PO Informatik")).toBeInTheDocument();
  });

  it("reports toggles through onOpenChange when controlled", () => {
    const onOpenChange = vi.fn();
    render(<Subject open={false} onOpenChange={onOpenChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Gedankengang" }));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    // Controlled and still `open={false}`: stays closed.
    expect(screen.queryByText("Suche")).not.toBeInTheDocument();
  });

  it("uses header children instead of the default label", () => {
    render(
      <ChainOfThought>
        <ChainOfThoughtHeader>Recherche</ChainOfThoughtHeader>
      </ChainOfThought>,
    );
    expect(screen.getByRole("button", { name: "Recherche" })).toBeInTheDocument();
  });

  it("renders an image with its caption", () => {
    render(
      <ChainOfThoughtImage caption="Fristen">
        <span>Bild</span>
      </ChainOfThoughtImage>,
    );
    expect(screen.getByText("Bild")).toBeInTheDocument();
    expect(screen.getByText("Fristen")).toBeInTheDocument();
  });

  // Deviations from upstream (DESIGN_SYSTEM.md, KI-916 fixes).
  it("points the header's aria-controls at the rendered content (WAI-ARIA disclosure)", () => {
    // Oracle: APG disclosure pattern — the button's aria-controls names the
    // element it shows and hides.
    render(<Subject defaultOpen />);
    const header = screen.getByRole("button", { name: "Gedankengang" });
    const id = header.getAttribute("aria-controls");
    expect(id).toBeTruthy();
    const controlled = document.getElementById(id!);
    expect(controlled).not.toBeNull();
    expect(controlled).toHaveTextContent("Suche");
  });

  it("ignores asChild on the header instead of throwing in the Slot", () => {
    // Oracle: the defect — asChild made the Radix Slot receive three
    // children (icon, label, chevron) and throw. asChild is not a prop any
    // more (the directive fails tsc if it becomes one again) and is ignored
    // at runtime.
    render(
      <ChainOfThought>
        {/* @ts-expect-error asChild is not a ChainOfThoughtHeader prop */}
        <ChainOfThoughtHeader asChild />
      </ChainOfThought>,
    );
    expect(screen.getByRole("button", { name: "Gedankengang" }).tagName).toBe("BUTTON");
  });

  // Step lifecycle and per-row disclosure (DS additions, not upstream).
  it("marks each status on the step and tints the icon of failed and waiting steps", () => {
    // Oracle: the status contract in ChainOfThoughtStepProps — failed is
    // error-tinted, waiting warning-tinted, declined and stopped muted.
    const statuses = ["complete", "active", "waiting", "failed", "declined", "stopped"] as const;
    render(<>{statuses.map(status => <ChainOfThoughtStep key={status} label={status} status={status} />)}</>);
    const icon = (status: string) => screen.getByText(status).closest("[data-slot=chain-of-thought-step]")!.querySelector("svg")!;
    for (const status of statuses) {
      expect(screen.getByText(status).closest("[data-slot=chain-of-thought-step]")).toHaveAttribute("data-status", status);
    }
    expect(icon("failed")).toHaveClass("text-error");
    expect(icon("waiting")).toHaveClass("text-warning");
    expect(icon("declined")).toHaveClass("text-outline");
    expect(icon("stopped")).toHaveClass("text-outline");
    expect(icon("active")).toHaveClass("motion-safe:animate-pulse");
  });

  it("folds a collapsible step's detail under its label (APG disclosure)", () => {
    // Oracle: APG disclosure — the label is a button whose aria-expanded
    // follows the detail; the detail is not rendered while folded.
    const onOpenChange = vi.fn();
    render(<ChainOfThoughtStep label="Websuche" collapsible onOpenChange={onOpenChange}><p>Treffer</p></ChainOfThoughtStep>);
    const toggle = screen.getByRole("button", { name: "Websuche" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Treffer")).not.toBeInTheDocument();
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Treffer")).toBeInTheDocument();
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it("keeps a collapsible step without detail a plain row, and a controlled one closed", () => {
    render(<>
      <ChainOfThoughtStep label="Ohne Detail" collapsible />
      <ChainOfThoughtStep label="Gesteuert" collapsible open={false}><p>Verborgen</p></ChainOfThoughtStep>
    </>);
    expect(screen.queryByRole("button", { name: "Ohne Detail" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Gesteuert" }));
    expect(screen.queryByText("Verborgen")).not.toBeInTheDocument();
  });

  it("animates in by default and not with appear={false}", () => {
    render(<>
      <ChainOfThoughtStep label="Neu" />
      <ChainOfThoughtStep label="Alt" appear={false} />
    </>);
    const step = (label: string) => screen.getByText(label).closest("[data-slot=chain-of-thought-step]");
    expect(step("Neu")).toHaveClass("animate-in");
    expect(step("Alt")).not.toHaveClass("animate-in");
  });

  it("throws when a part is used outside ChainOfThought", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<ChainOfThoughtHeader />)).toThrow(
      "ChainOfThought components must be used within ChainOfThought",
    );
    spy.mockRestore();
  });
});
