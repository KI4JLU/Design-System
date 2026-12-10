import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SpeakerColorPicker } from "./speaker-color-picker";
import { TooltipProvider } from "./tooltip";
import { SPEAKER_COLORS } from "../lib/category-color";

/**
 * Oracle: ki-chat's avatar picker (screenshots 9.12.2026, css/transcript.css) — the speaker's dot opens
 * a 5×2 grid of colours under it, the chosen one ringed; and the agreed plan: a key is stored, never a
 * colour, Escape closes and focus returns to the dot (WAI-ARIA disclosure).
 */
function setup(value: (typeof SPEAKER_COLORS)[number] = "category-6") {
  const onChange = vi.fn();
  render(
    <TooltipProvider>
      <SpeakerColorPicker label="Farbe von Stimme 1" value={value} onChange={onChange} />
    </TooltipProvider>,
  );
  return { onChange, trigger: screen.getByRole("button", { name: /^Farbe von Stimme 1/ }) };
}

describe("SpeakerColorPicker", () => {
  it("names the dot with the speaker and its colour, as a button that opens a grid", () => {
    const { trigger } = setup();
    expect(trigger).toHaveAccessibleName("Farbe von Stimme 1: Blau");
    expect(trigger).not.toHaveAttribute("aria-pressed");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger.querySelector("[data-slot=color-swatch]")!.getAttribute("style")).toContain("var(--color-category-6)");
  });

  it("opens the ten colours, the chosen one pressed and focused", async () => {
    const { trigger } = setup("category-3");
    await userEvent.click(trigger);
    const grid = screen.getByRole("group", { name: "Farben" });
    const options = grid.querySelectorAll("button");
    expect(options).toHaveLength(10);
    expect(grid).toHaveClass("grid-cols-5");
    const chosen = screen.getByRole("button", { name: "Hellgrün" });
    expect(chosen).toHaveAttribute("aria-pressed", "true");
    expect(chosen).toHaveFocus();
    expect(screen.getByRole("button", { name: "Dunkelblau" })).toHaveAttribute("aria-pressed", "false");
  });

  it("reports the picked key and closes", async () => {
    const { trigger, onChange } = setup();
    await userEvent.click(trigger);
    await userEvent.click(screen.getByRole("button", { name: "Dunkelblau" }));
    expect(onChange).toHaveBeenCalledWith("brand");
    expect(screen.queryByRole("group", { name: "Farben" })).not.toBeInTheDocument();
  });

  // Oracle: the developer's screenshot (9.12.2026) — after a colour is picked, „Farbe ändern" stayed open on the
  // dot. The focus comes back to the dot (for the keyboard); the hint is for pointing at it, not for that.
  it("does not show its tooltip when the focus comes back after a pick, but again on the next hover", async () => {
    const { trigger } = setup();
    await userEvent.hover(trigger);
    await userEvent.click(trigger);
    await userEvent.click(screen.getByRole("button", { name: "Dunkelblau" }));
    expect(trigger).toHaveFocus();
    await new Promise((resolve) => setTimeout(resolve, 800));
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

    await userEvent.unhover(trigger);
    await userEvent.hover(trigger);
    expect(await screen.findByRole("tooltip", {}, { timeout: 2000 })).toHaveTextContent("Farbe ändern");
  });

  it("closes on Escape without a change and gives focus back to the dot", async () => {
    const { trigger, onChange } = setup();
    await userEvent.click(trigger);
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("group", { name: "Farben" })).not.toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
    expect(trigger).toHaveFocus();
  });

  it("grows only where motion is welcome and never on press", () => {
    const { trigger } = setup();
    const dot = trigger.querySelector("[data-slot=color-swatch]")!;
    const classes = dot.className.split(/\s+/);
    expect(classes).toContain("motion-safe:group-hover/swatch:scale-110");
    expect(classes.filter((c) => /scale/.test(c) && !c.startsWith("motion-safe:"))).toEqual([]);
    expect(classes.filter((c) => c.includes("active:"))).toEqual([]);
  });

  it("names its panel, and marks the chosen colour apart from the focus", async () => {
    const { trigger } = setup("category-3");
    await userEvent.click(trigger);
    expect(screen.getByRole("dialog", { name: "Farben" })).toBeInTheDocument();
    const chosen = screen.getByRole("button", { name: "Hellgrün" });
    // Oracle: COMPONENT_GUIDELINES' visible focus — the choice is an outline (it survives forced colours),
    // the focus the ring further out; neither paints over the other.
    expect(chosen).toHaveClass("aria-pressed:outline-2", "focus-visible:ring-2", "focus-visible:ring-offset-[6px]");
    // The swatch's `outline-none` sets the outline style to none: the chosen one names its style again.
    expect(chosen).toHaveClass("aria-pressed:outline-solid");
    // Contrast themes drop the ring's shadow: the focus is an outline there, further out than the choice's.
    expect(chosen).toHaveClass("forced-colors:focus-visible:outline-solid", "forced-colors:focus-visible:outline-offset-4");
    expect(chosen.className).not.toMatch(/aria-pressed:ring/);
    expect(chosen.querySelector("[data-slot=color-swatch]")).toHaveClass("forced-color-adjust-none");
  });

  it("closes an open grid when it is disabled", async () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <TooltipProvider>
        <SpeakerColorPicker label="Farbe" value="category-1" onChange={onChange} />
      </TooltipProvider>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Farbe: Pink" }));
    expect(screen.getByRole("group", { name: "Farben" })).toBeInTheDocument();
    rerender(
      <TooltipProvider>
        <SpeakerColorPicker label="Farbe" value="category-1" onChange={onChange} disabled />
      </TooltipProvider>,
    );
    expect(screen.queryByRole("group", { name: "Farben" })).not.toBeInTheDocument();
    // Enabled again, it stays closed: nothing opens without the user.
    rerender(
      <TooltipProvider>
        <SpeakerColorPicker label="Farbe" value="category-1" onChange={onChange} />
      </TooltipProvider>,
    );
    expect(screen.queryByRole("group", { name: "Farben" })).not.toBeInTheDocument();
  });

  it("keeps the open look from its own expanded state, and a disabled dot its colour in contrast themes", () => {
    const { rerender } = render(
      <TooltipProvider>
        <SpeakerColorPicker label="Farbe" value="category-1" onChange={vi.fn()} />
      </TooltipProvider>,
    );
    const dot = () => screen.getByRole("button", { name: "Farbe: Pink" }).querySelector("[data-slot=color-swatch]")!;
    // The trigger's `data-state` is the tooltip's: the open look follows `aria-expanded`.
    expect(dot()).toHaveClass("motion-safe:group-aria-expanded/swatch:scale-110");
    expect(dot().className).not.toMatch(/data-\[state=open\]/);
    rerender(
      <TooltipProvider>
        <SpeakerColorPicker label="Farbe" value="category-1" onChange={vi.fn()} disabled />
      </TooltipProvider>,
    );
    expect(dot()).toHaveClass("forced-color-adjust-none");
    expect(dot().className).not.toMatch(/scale-110/);
  });

  it("does not open when disabled", async () => {
    const onChange = vi.fn();
    render(
      <TooltipProvider>
        <SpeakerColorPicker label="Farbe" value="category-1" onChange={onChange} disabled />
      </TooltipProvider>,
    );
    const trigger = screen.getByRole("button", { name: "Farbe: Pink" });
    expect(trigger).toBeDisabled();
    await userEvent.click(trigger);
    expect(screen.queryByRole("group")).not.toBeInTheDocument();
  });

  it("takes its own labels", async () => {
    const onChange = vi.fn();
    render(
      <TooltipProvider>
        <SpeakerColorPicker
          label="Colour of Voice 1"
          value="brand"
          onChange={onChange}
          labels={{ palette: "Colours", colors: { brand: "Dark blue" } }}
        />
      </TooltipProvider>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Colour of Voice 1: Dark blue" }));
    expect(screen.getByRole("group", { name: "Colours" })).toBeInTheDocument();
  });
});
