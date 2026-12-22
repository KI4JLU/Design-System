import { beforeEach, describe, expect, it, vi } from "vitest";
import * as React from "react";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SidebarCard, SidebarCardList, SidebarSelectionBar } from "./sidebar-card";
import { SidebarRailItem } from "./sidebar-rail";
import { SidebarAction } from "./sidebar-action";
beforeEach(() => {
  window.localStorage.clear();
});

/** The class a muted card part carries: every text in it `outline`. */
const MUTED = '[class~="**:text-outline"]';

const card = (props: Partial<React.ComponentProps<typeof SidebarCard>> = {}) => (
  <ul>
    <SidebarCard title="Budget" onOpen={"onOpen" in props ? props.onOpen : () => {}} {...props} />
  </ul>
);

// Oracles: WAI-ARIA roles as testing-library resolves them, and the props
// handed in — nothing computed by the component itself.
describe("SidebarCard", () => {
  it("opens on a click anywhere on the card, but not on its own controls", async () => {
    const onOpen = vi.fn();
    const onSelect = vi.fn();
    const onSelectedChange = vi.fn();
    render(card({
      onOpen,
      selectable: true,
      selectLabel: "Auswählen",
      onSelectedChange,
      actionsLabel: "Aktionen für",
      actions: [{ label: "Umbenennen", onSelect }],
    }));

    await userEvent.click(screen.getByRole("listitem"));
    expect(onOpen).toHaveBeenCalledTimes(1);

    await userEvent.click(screen.getByRole("checkbox", { name: "Auswählen Budget" }));
    await userEvent.click(screen.getByRole("button", { name: "Aktionen für Budget" }));
    await userEvent.click(screen.getByRole("menuitem", { name: "Umbenennen" }));
    expect(onSelectedChange).toHaveBeenCalledWith(true);
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it("in selection mode toggles instead of opening and hides the menu", async () => {
    const onOpen = vi.fn();
    const onSelectedChange = vi.fn();
    render(card({
      onOpen, selectable: true, selectionMode: true, selected: false, onSelectedChange,
      actions: [{ label: "Umbenennen", onSelect: () => {} }],
    }));
    expect(screen.queryByRole("button", { name: /Budget$/ , hidden: false })).toBeInTheDocument();
    expect(screen.queryByRole("menuitem")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Budget" }));
    expect(onSelectedChange).toHaveBeenCalledWith(true);
    expect(onOpen).not.toHaveBeenCalled();
  });

  // Oracle: the prop's contract — dimmed content, controls at full strength,
  // behaviour unchanged. Muted is a colour (`outline`, 4.5:1), not an opacity,
  // which would fall below that.
  it("muted dims tile, title and meta, but not the checkbox or menu, and still opens", async () => {
    const onOpen = vi.fn();
    const { container } = render(card({
      onOpen, muted: true, icon: <svg />, meta: <span>Ausgeschlossen</span>,
      selectable: true, selectLabel: "Auswählen", actions: [{ label: "Umbenennen", onSelect: () => {} }], actionsLabel: "Aktionen für",
    }));
    const li = container.querySelector("[data-slot=sidebar-card]")!;
    expect(li).toHaveAttribute("data-muted");
    expect(li).not.toHaveClass("text-outline");
    expect(screen.getByRole("button", { name: "Budget" }).closest(MUTED)).not.toBeNull();
    expect(screen.getByText("Ausgeschlossen").closest(MUTED)).not.toBeNull();
    expect(li.querySelector("[aria-hidden=true]")!.matches(MUTED)).toBe(true);
    expect(screen.getByRole("checkbox", { name: "Auswählen Budget" }).closest(MUTED)).toBeNull();
    expect(screen.getByRole("button", { name: "Aktionen für Budget" }).closest(MUTED)).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Budget" }));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  // Oracle: the variant classes by name — the colours themselves are checked
  // in the DeleteSelection story, where tokens resolve.
  it("selectionTone destructive marks a ticked card and its checkbox in the error colour", () => {
    const { container } = render(card({
      selectable: true, selectionMode: true, selected: true, onSelectedChange: () => {},
      selectionTone: "destructive", selectLabel: "Auswählen",
    }));
    const li = container.querySelector("[data-slot=sidebar-card]")!;
    expect(li).toHaveClass("bg-error/10");
    expect(li).not.toHaveClass("bg-selected");
    expect(screen.getByRole("checkbox", { name: "Auswählen Budget" }).className).toContain("data-[state=checked]:bg-error");
  });

  it("selectionTone destructive leaves an unticked card and the default tone as before", () => {
    const { container, rerender } = render(card({
      selectable: true, selectionMode: true, selected: false, onSelectedChange: () => {}, selectionTone: "destructive",
    }));
    expect(container.querySelector("[data-slot=sidebar-card]")).not.toHaveClass("bg-error/10");
    // Outside selection mode the tone does nothing — neither card nor checkbox.
    rerender(card({ selectable: true, selected: true, onSelectedChange: () => {}, selectionTone: "destructive" }));
    expect(container.querySelector("[data-slot=sidebar-card]")).not.toHaveClass("bg-error/10");
    expect(screen.getByRole("checkbox").className).not.toContain("bg-error");
    rerender(card({ selectable: true, selectionMode: true, selected: true, onSelectedChange: () => {} }));
    expect(container.querySelector("[data-slot=sidebar-card]")).toHaveClass("bg-selected");
    expect(container.querySelector("[data-slot=sidebar-card]")).not.toHaveClass("bg-error/10");
  });

  // Oracle: the documented error signals — tint class by name, the native
  // tooltip, the accessible description — and a selection tint winning.
  it("error tints the row and carries the message as its description", () => {
    const { container, rerender } = render(card({ error: "Zeitüberschreitung" }));
    const li = container.querySelector("[data-slot=sidebar-card]")!;
    expect(li).toHaveAttribute("data-error");
    expect(li).toHaveClass("bg-error/10");
    expect(screen.getByText("Zeitüberschreitung")).toHaveClass("sr-only");
    expect(screen.getByRole("button", { name: "Budget" })).toHaveAccessibleDescription("Zeitüberschreitung");
    rerender(card({ error: "Zeitüberschreitung", selectable: true, selectionMode: true, selected: true, onSelectedChange: () => {} }));
    expect(container.querySelector("[data-slot=sidebar-card]")).toHaveClass("bg-selected");
  });

  // Oracle: the documented status signals — the status glyph in place of
  // the icon (the icon only on a row with nothing to report), the label as
  // description, no row tint, and the indicator column left to the indicator.
  it.each([
    ["running", "Antwort wird erstellt"],
    ["attention", "Wartet auf deine Antwort"],
    ["failed", "Antwort fehlgeschlagen"],
    ["unread", "Neue Antwort"],
    ["draft", "Entwurf nicht gesendet"],
  ] as const)("status %s replaces the icon and describes the row", (status, label) => {
    const { container } = render(card({ icon: <svg data-testid="glyph" />, indicator: <svg data-testid="area" />, status, statusLabel: label }));
    const li = container.querySelector("[data-slot=sidebar-card]")!;
    const slot = li.querySelector("[data-slot=sidebar-card-icon]")!;
    expect(slot).toHaveAttribute("data-status", status);
    expect(slot.querySelector(`[data-status-glyph=${status}]`)).not.toBeNull();
    expect(screen.queryByTestId("glyph")).toBeNull();
    expect(screen.getByTestId("area")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Budget" })).toHaveAccessibleDescription(label);
    expect(li).not.toHaveClass("bg-error/10");
    expect(li).not.toHaveAttribute("data-error");
  });

  // Oracle: the documented statusSlot contract — "indicator" keeps the icon,
  // shows the glyph in the trailing column, and still describes the row; an
  // explicit indicator wins over the glyph.
  it("statusSlot indicator keeps the icon and shows the glyph at the row's end", () => {
    const { container, rerender } = render(card({ icon: <svg data-testid="glyph" />, status: "failed", statusLabel: "Fehlgeschlagen", statusSlot: "indicator" }));
    const li = container.querySelector("[data-slot=sidebar-card]")!;
    expect(screen.getByTestId("glyph")).toBeInTheDocument();
    expect(li.querySelector("[data-slot=sidebar-card-icon]")).not.toHaveAttribute("data-status");
    expect(li.querySelector("[data-slot=sidebar-card-indicator] [data-status-glyph=failed]")).not.toBeNull();
    expect(screen.getByRole("button", { name: "Budget" })).toHaveAccessibleDescription("Fehlgeschlagen");
    rerender(card({ icon: <svg data-testid="glyph" />, status: "failed", statusSlot: "indicator", indicator: <svg data-testid="area" /> }));
    expect(screen.getByTestId("area")).toBeInTheDocument();
    expect(li.querySelector("[data-status-glyph]")).toBeNull();
    rerender(card({ status: "running", statusSlot: "indicator", indicator: false }));
    expect(li.querySelector("[data-slot=sidebar-card-indicator] [data-status-glyph=running]")).not.toBeNull();
  });

  it("shows the icon again once there is nothing to report, and busy or error win over status", () => {
    const { container, rerender } = render(card({ icon: <svg data-testid="glyph" />, status: "unread", statusLabel: "Neu" }));
    rerender(card({ icon: <svg data-testid="glyph" /> }));
    expect(screen.getByTestId("glyph")).toBeInTheDocument();
    expect(container.querySelector("[data-slot=sidebar-card-icon]")).not.toHaveAttribute("data-status");
    expect(screen.getByRole("button", { name: "Budget" })).not.toHaveAccessibleDescription();
    rerender(card({ icon: <svg data-testid="glyph" />, status: "unread", statusLabel: "Neu", error: "Fehler" }));
    expect(container.querySelector("[data-status-glyph]")).toBeNull();
    expect(screen.getByRole("button", { name: "Budget" })).toHaveAccessibleDescription("Fehler");
  });

  // Oracle: the status's default text when no label is given.
  it("describes a status without a label by its default text", () => {
    render(card({ status: "failed" }));
    expect(screen.getByRole("button", { name: "Budget" })).toHaveAccessibleDescription("Fehlgeschlagen");
  });

  // Oracle: DOM identity and focus. A status change must not remount the row:
  // an open menu and the focused menu item survive running → unread.
  it("keeps an open menu and its focus across status changes", async () => {
    const user = userEvent.setup();
    const props = { icon: <svg />, actions: [{ label: "Umbenennen", onSelect: () => {} }], actionsLabel: "Aktionen für" };
    const { rerender } = render(card({ ...props, status: "running", statusLabel: "Läuft" }));
    await user.click(screen.getByRole("button", { name: "Aktionen für Budget" }));
    const item = await screen.findByRole("menuitem", { name: "Umbenennen" });
    item.focus();
    rerender(card({ ...props, status: "unread", statusLabel: "Neu" }));
    expect(screen.getByRole("menuitem", { name: "Umbenennen" })).toBe(item);
    expect(item).toHaveFocus();
    rerender(card(props));
    expect(screen.getByRole("menuitem", { name: "Umbenennen" })).toBe(item);
    expect(item).toHaveFocus();
  });

  // Oracle: the rail entry shows the same glyph in place of its icon child.
  it("a rail entry's status replaces its icon", () => {
    const { rerender } = render(<SidebarRailItem aria-label="Budget, neue Antwort" status="attention"><svg data-testid="glyph" /></SidebarRailItem>);
    expect(screen.queryByTestId("glyph")).toBeNull();
    expect(screen.getByRole("button", { name: "Budget, neue Antwort" }).querySelector("[data-status-glyph=attention]")).not.toBeNull();
    rerender(<SidebarRailItem aria-label="Budget"><svg data-testid="glyph" /></SidebarRailItem>);
    expect(screen.getByTestId("glyph")).toBeInTheDocument();
  });

  // Oracle: the documented busy signals — aria-busy, the spinner in place of
  // the type badge, the text as description — and error winning over busy.
  it("busy swaps the tile for a spinner and describes the row", () => {
    const { container, rerender } = render(card({ iconText: "PDF", busy: "3/4 Embeddings" }));
    const li = container.querySelector("[data-slot=sidebar-card]")!;
    expect(li).toHaveAttribute("aria-busy", "true");
    expect(screen.queryByText("PDF")).toBeNull();
    expect(li.querySelector(".animate-spin")).not.toBeNull();
    expect(screen.getByRole("button", { name: "Budget" })).toHaveAccessibleDescription("3/4 Embeddings");
    // A status change keeps the row mounted: focus on the title survives.
    const titleButton = screen.getByRole("button", { name: "Budget" });
    titleButton.focus();
    rerender(card({ iconText: "PDF" }));
    expect(screen.getByRole("button", { name: "Budget" })).toBe(titleButton);
    expect(titleButton).toHaveFocus();
    rerender(card({ iconText: "PDF", busy: "3/4 Embeddings", error: "Fehler" }));
    expect(container.querySelector("[data-slot=sidebar-card]")).not.toHaveAttribute("aria-busy");
    expect(screen.getByText("PDF")).toBeInTheDocument();
  });

  // Oracle: `outline` on the raised fill of a neutral current row is 3.6:1 in dark.
  it("muted on a neutral current row uses secondary text, which reads at 4.5:1 there", () => {
    render(card({ muted: true, active: true, activeTone: "neutral", icon: <svg /> }));
    const title = screen.getByRole("button", { name: "Budget" });
    expect(title.closest('[class~="**:text-on-surface-variant"]')).not.toBeNull();
    expect(title.closest(MUTED)).toBeNull();
  });

  it("without muted carries no data-muted and no dimming", () => {
    const { container } = render(card());
    expect(container.querySelector("[data-slot=sidebar-card]")).not.toHaveAttribute("data-muted");
    expect(container.querySelector(MUTED)).toBeNull();
    expect(container.querySelector(".opacity-50")).toBeNull();
  });

  it("with onOpen, the title is a focusable button", async () => {
    render(card());
    const title = screen.getByRole("button", { name: "Budget" });
    await userEvent.tab();
    expect(title).toHaveFocus();
    expect(screen.getByRole("listitem")).not.toHaveAttribute("data-static");
    expect(screen.getByRole("listitem")).toHaveClass("cursor-pointer", "hover:bg-hover");
  });

  it("without onOpen, the title is plain text: no button, not focusable, no click affordance", async () => {
    const onSelect = vi.fn();
    const onSelectedChange = vi.fn();
    const onClick = vi.fn();
    render(card({
      onOpen: undefined,
      onClick,
      titleTestId: "title",
      selectable: true,
      selectLabel: "Auswählen",
      onSelectedChange,
      actionsLabel: "Aktionen für",
      actions: [{ label: "Umbenennen", onSelect }],
    }));

    expect(screen.queryByRole("button", { name: "Budget" })).not.toBeInTheDocument();
    const title = screen.getByTestId("title");
    expect(title.tagName).toBe("SPAN");
    expect(title).toHaveTextContent("Budget");
    // No native tooltip: a row shows its full name in the app's own preview or tooltip.
    expect(title).not.toHaveAttribute("title");
    expect(title).not.toHaveAttribute("tabindex");

    const item = screen.getByRole("listitem");
    expect(item).toHaveAttribute("data-static", "");
    expect(item).toHaveClass("cursor-default");
    expect(item).not.toHaveClass("cursor-pointer", "hover:bg-hover");

    // A click on the card reaches the consumer's onClick and nothing else.
    await userEvent.click(item);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onSelectedChange).not.toHaveBeenCalled();

    // Tab skips the title and lands on the card's own controls.
    await userEvent.tab();
    expect(screen.getByRole("checkbox", { name: "Auswählen Budget" })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Aktionen für Budget" })).toHaveFocus();

    await userEvent.click(screen.getByRole("checkbox", { name: "Auswählen Budget" }));
    expect(onSelectedChange).toHaveBeenCalledWith(true);
    await userEvent.click(screen.getByRole("button", { name: "Aktionen für Budget" }));
    await userEvent.click(screen.getByRole("menuitem", { name: "Umbenennen" }));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("without onOpen, selection mode still toggles on a card click", async () => {
    const onSelectedChange = vi.fn();
    render(card({ onOpen: undefined, selectable: true, selectionMode: true, onSelectedChange }));
    expect(screen.queryByRole("button", { name: "Budget" })).not.toBeInTheDocument();
    expect(screen.getByRole("listitem")).toHaveClass("cursor-pointer");
    await userEvent.click(screen.getByText("Budget"));
    expect(onSelectedChange).toHaveBeenCalledWith(true);
  });

  it("without onOpen or a checkbox, a toggling card keeps the title button as its keyboard path", async () => {
    const onSelectedChange = vi.fn();
    render(card({ onOpen: undefined, selectionMode: true, onSelectedChange }));
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    const title = screen.getByRole("button", { name: "Budget" });
    title.focus();
    await userEvent.keyboard("{Enter}");
    expect(onSelectedChange).toHaveBeenCalledWith(true);
  });
});

// Oracle: the prop's contract — the indicator is the row's trailing mark at
// rest and the ⋯ trigger stands on it; an extra or a checkbox holds that
// column instead. Geometry is measured in the story (Chromium), not here.
describe("SidebarCard indicator", () => {
  const mark = <span role="img" aria-label="Geteiltes Wissen">g</span>;
  const slot = () => document.querySelector('[data-slot="sidebar-card-indicator"]');
  const actions = [{ label: "Umbenennen", onSelect: () => {} }];

  it("shows the mark in the trailing column, and the menu trigger stands over it", () => {
    render(card({ indicator: mark, actions, actionsLabel: "Aktionen für" }));
    expect(slot()).toContainElement(screen.getByRole("img", { name: "Geteiltes Wissen" }));
    // Same 32px box as every trailing control, last in the row.
    expect(slot()).toHaveClass("size-8");
    expect(screen.getByRole("listitem").lastElementChild).toBe(slot());
    // The trigger is out of the flow, on the row's end inset — where the mark is.
    expect(screen.getByRole("button", { name: "Aktionen für Budget" })).toHaveClass("absolute", "right-1");
    expect(screen.getByRole("listitem")).toHaveClass("relative");
    // And the mark gives way while the trigger shows.
    expect(slot()?.className).toContain("group-hover/sidebar-card:opacity-0");
    expect(slot()?.className).toContain("group-has-[:focus-visible]/sidebar-card:opacity-0");
    // …and never takes the trigger's clicks while it is under it.
    expect(slot()?.className).toContain("pointer-events-none");
  });

  // Oracle: JustRAG's report of 2026-12-04 — after a row was dragged (or
  // clicked), its ⋯ stayed visible: the pressed row keeps focus, and a reveal
  // on focus-within showed it. Only keyboard focus (:focus-visible) reveals it.
  it("reveals the trigger on hover and keyboard focus, not on a row that merely holds focus", () => {
    render(card({ indicator: mark, actions, actionsLabel: "Aktionen für" }));
    const trigger = screen.getByRole("button", { name: "Aktionen für Budget" });
    expect(trigger.className).toContain("group-has-[:focus-visible]/sidebar-card:opacity-100");
    // A focusable card itself (tabIndex) is no descendant of itself: its own focus-visible counts too.
    expect(trigger.className).toContain("group-focus-visible/sidebar-card:opacity-100");
    for (const el of [trigger, slot()!]) expect(el.className).not.toContain("focus-within");
  });

  it("keeps the title clear of the mark: no fade under the menu, the column is reserved", () => {
    render(card({ indicator: mark, actions, actionsLabel: "Aktionen für" }));
    expect(screen.getByRole("button", { name: "Budget" }).querySelector("[data-slot=sidebar-card-title-text]")?.className).not.toContain("group-hover/sidebar-card:[mask-image");
    expect(screen.getByRole("listitem")).not.toHaveAttribute("data-menu");
  });

  it("stays visible on a row without a menu", () => {
    render(card({ indicator: mark }));
    expect(slot()).not.toBeNull();
    expect(slot()?.className).not.toContain("opacity-0");
  });

  it.each([
    ["an extra", { extra: <button type="button">Erneut</button> }],
    ["a checkbox", { selectable: true, onSelectedChange: () => {}, selectLabel: "Auswählen" }],
    ["selection mode", { selectionMode: true, selectable: true, onSelectedChange: () => {} }],
  ])("leaves the trailing column to %s", (_name, props) => {
    render(card({ indicator: mark, actions, actionsLabel: "Aktionen für", ...props }));
    expect(slot()).toBeNull();
  });

  it("opens the menu from the trigger over the mark", async () => {
    const onSelect = vi.fn();
    render(card({ indicator: mark, actionsLabel: "Aktionen für", actions: [{ label: "Umbenennen", onSelect }] }));
    await userEvent.click(screen.getByRole("button", { name: "Aktionen für Budget" }));
    await userEvent.click(screen.getByRole("menuitem", { name: "Umbenennen" }));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });
});

describe("SidebarRailItem / SidebarSelectionBar", () => {
  it("marks the open entry and shows a type label when given", () => {
    render(<><SidebarRailItem aria-label="a.pdf" iconText="PDF" active /><SidebarRailItem aria-label="b" /></>);
    expect(screen.getByRole("button", { name: "a.pdf" })).toHaveAttribute("aria-current", "true");
    expect(screen.getByRole("button", { name: "a.pdf" })).toHaveTextContent("PDF");
    expect(screen.getByRole("button", { name: "b" })).not.toHaveAttribute("aria-current");
  });

  it("is a focusable button by default", async () => {
    const onClick = vi.fn();
    render(<SidebarRailItem aria-label="a.pdf" iconText="PDF" onClick={onClick} />);
    const item = screen.getByRole("button", { name: "a.pdf" });
    await userEvent.tab();
    expect(item).toHaveFocus();
    await userEvent.click(item);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("interactive={false} is a named, unfocusable image with no button affordance", async () => {
    render(
      <>
        <SidebarRailItem aria-label="a.pdf" iconText="PDF" interactive={false} muted active aria-pressed type="button" />
        <button type="button">danach</button>
      </>,
    );
    expect(screen.queryByRole("button", { name: "a.pdf" })).not.toBeInTheDocument();
    const item = screen.getByRole("img", { name: "a.pdf" });
    expect(item.tagName).toBe("SPAN");
    expect(item).toHaveAttribute("data-static", "");
    expect(item).toHaveAttribute("aria-current", "true");
    expect(item).not.toHaveAttribute("aria-pressed");
    expect(item).not.toHaveAttribute("type");
    expect(item).not.toHaveAttribute("tabindex");
    expect(item).toHaveTextContent("PDF");
    expect(item).toHaveClass("text-outline");
    expect(item.className).not.toMatch(/hover:|focus-visible:/);

    await userEvent.tab();
    expect(screen.getByRole("button", { name: "danach" })).toHaveFocus();
  });

  // Oracle: muted is a state of the entry, so no hover, variant or content may drop it.
  it("muted holds on hover, on the action variant, on a status glyph and on an emoji", () => {
    render(
      <>
        <SidebarRailItem aria-label="t.xlsx" iconText="XLSX" muted />
        <SidebarRailItem aria-label="neu" variant="action" muted><svg /></SidebarRailItem>
        <SidebarRailItem aria-label="s.pdf" status="failed" muted />
        <SidebarRailItem aria-label="emoji" muted>📄</SidebarRailItem>
      </>,
    );
    const tile = screen.getByRole("button", { name: "t.xlsx" });
    expect(tile).toHaveClass("text-outline");
    expect(tile.className).not.toMatch(/hover:text-/);
    expect(screen.getByRole("button", { name: "neu" })).toHaveClass("text-outline");
    expect(screen.getByRole("button", { name: "s.pdf" }).querySelector("[data-status]")).toHaveClass("opacity-60");
    expect(screen.getByRole("button", { name: "emoji" }).querySelector(".grayscale")).toHaveTextContent("📄");
  });

  it("interactive={false} without a name stays out of the role tree", () => {
    const { container } = render(<SidebarRailItem interactive={false}>x</SidebarRailItem>);
    const item = container.querySelector('[data-slot="sidebar-rail-item"]') as HTMLElement;
    expect(item).not.toHaveAttribute("role");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("names its count and cancels", async () => {
    const onCancel = vi.fn();
    render(<SidebarSelectionBar aria-label="Auswahl" countLabel="2 ausgewählt" onCancel={onCancel} />);
    expect(screen.getByRole("toolbar", { name: "Auswahl" })).toHaveTextContent("2 ausgewählt");
    await userEvent.click(screen.getByRole("button", { name: "Abbrechen" }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});

describe("SidebarScrollArea", () => {
  // Oracle: stubbed geometry — a classic scrollbar is offsetWidth − clientWidth
  // (here 300 − 285 = 15px), an overlay one is 0 (jsdom's default).
  it("takes the scrollbar's width out of the right gutter", async () => {
    const { SidebarScrollArea } = await import("./sidebar-scroll-area");
    const offset = vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(300);
    const client = vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(285);
    render(<SidebarScrollArea data-testid="area" gutter={16}><p>x</p></SidebarScrollArea>);
    expect(screen.getByTestId("area").style.paddingRight).toBe("1px");
    offset.mockRestore();
    client.mockRestore();
  });

  it("keeps the full gutter when there is no scrollbar", async () => {
    const { SidebarScrollArea } = await import("./sidebar-scroll-area");
    render(<SidebarScrollArea data-testid="area" gutter={16}><p>x</p></SidebarScrollArea>);
    expect(screen.getByTestId("area").style.paddingRight).toBe("16px");
  });
});

describe("useScrollFade (via SidebarScrollArea)", () => {
  // Oracle: stubbed scroll geometry — 100px visible of 300px content.
  const geometry = (top: number) => {
    const spies = [
      vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(300),
      vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(100),
      vi.spyOn(HTMLElement.prototype, "scrollTop", "get").mockReturnValue(top),
    ];
    return () => spies.forEach((s) => s.mockRestore());
  };

  it("fades only the bottom at the top, both edges mid-way, none without overflow", async () => {
    const { SidebarScrollArea } = await import("./sidebar-scroll-area");
    let restore = geometry(0);
    const { unmount } = render(<SidebarScrollArea data-testid="area"><p>x</p></SidebarScrollArea>);
    expect(screen.getByTestId("area")).toHaveAttribute("data-scroll-fade", "bottom");
    restore();
    unmount();

    restore = geometry(50);
    const second = render(<SidebarScrollArea data-testid="area"><p>x</p></SidebarScrollArea>);
    expect(screen.getByTestId("area")).toHaveAttribute("data-scroll-fade", "top bottom");
    restore();
    second.unmount();

    // jsdom default geometry: nothing to scroll → no mask.
    render(<SidebarScrollArea data-testid="area"><p>x</p></SidebarScrollArea>);
    expect(screen.getByTestId("area")).not.toHaveAttribute("data-scroll-fade");
  });
});

describe("SidebarPanel", () => {
  // Oracle: the props handed in; WAI-ARIA heading role.
  it("puts title and head in the fixed part, children in the scroll area", async () => {
    const { SidebarPanel } = await import("./sidebar-panel");
    render(
      <SidebarPanel title="Verlauf" head={<button type="button">Neuer Chat</button>}>
        <p>Liste</p>
      </SidebarPanel>,
    );
    const heading = screen.getByRole("heading", { level: 2, name: "Verlauf" });
    const head = heading.closest('[data-slot="sidebar-panel-head"]');
    expect(head).toContainElement(screen.getByRole("button", { name: "Neuer Chat" }));
    const scroller = screen.getByText("Liste").closest('[data-slot="sidebar-scroll-area"]');
    expect(scroller).not.toBeNull();
    expect(head).not.toContainElement(screen.getByText("Liste"));
  });
});

describe("SidebarPanel without title, head or nav", () => {
  // Oracle: the props handed in and DOM containment — which slots a test
  // passes decides whether a head exists, not anything the component computes.
  // No class is asserted: the head-less panel's 16px top inset is a layout
  // fact, and its oracle is Chromium's layout boxes in
  // `Examples/JLU Atlas/App shell → CollapsedRailKeepsVerticalPositions` (KI-852).
  const headOf = (container: HTMLElement) =>
    container.querySelector('[data-slot="sidebar-panel-head"]');

  it("renders no head, and the children still go into the scroll area", async () => {
    const { SidebarPanel } = await import("./sidebar-panel");
    const { container } = render(
      <SidebarPanel>
        <button type="button">Übersicht</button>
      </SidebarPanel>,
    );
    expect(headOf(container)).toBeNull();
    const row = screen.getByRole("button", { name: "Übersicht" });
    expect(row.closest('[data-slot="sidebar-scroll-area"]')).not.toBeNull();
    expect(row.closest('[data-slot="sidebar-panel"]')).toBe(container.firstElementChild);
  });

  it("treats a head React renders as nothing as not passed", async () => {
    const { SidebarPanel } = await import("./sidebar-panel");
    for (const head of [null, undefined, false, ""]) {
      const { container, unmount } = render(<SidebarPanel head={head}>x</SidebarPanel>);
      expect(headOf(container), `head=${JSON.stringify(head)}`).toBeNull();
      unmount();
    }
  });

  it("keeps no head for a titleAside alone — it only renders beside a title", async () => {
    const { SidebarPanel } = await import("./sidebar-panel");
    const { container } = render(<SidebarPanel titleAside={<span>3</span>}>x</SidebarPanel>);
    expect(headOf(container)).toBeNull();
  });

  it("renders the head as soon as any one of title, head or nav is passed", async () => {
    const { SidebarPanel } = await import("./sidebar-panel");
    const cases = [
      { name: "title", props: { title: "Verlauf" }, marker: () => screen.getByRole("heading", { name: "Verlauf" }) },
      { name: "head", props: { head: <button type="button">Neu</button> }, marker: () => screen.getByRole("button", { name: "Neu" }) },
      { name: "nav", props: { nav: <button type="button">Start</button> }, marker: () => screen.getByRole("button", { name: "Start" }) },
    ];
    for (const { name, props, marker } of cases) {
      const { container, unmount } = render(<SidebarPanel {...props}>x</SidebarPanel>);
      const head = headOf(container);
      expect(head, name).not.toBeNull();
      expect(head, name).toContainElement(marker());
      unmount();
    }
  });
});

describe("HoverCardContent", () => {
  // Oracle: DOM containment — a portaled card is not a descendant of the
  // scroll container that holds its trigger.
  it("renders outside its trigger's scroll container", async () => {
    const { HoverCard, HoverCardContent, HoverCardTrigger } = await import("./hover-card");
    render(
      <div data-testid="scroller" style={{ overflow: "auto" }}>
        <HoverCard open>
          <HoverCardTrigger>row</HoverCardTrigger>
          <HoverCardContent>preview</HoverCardContent>
        </HoverCard>
      </div>,
    );
    expect(screen.getByText("preview")).toBeInTheDocument();
    expect(screen.getByTestId("scroller")).not.toContainElement(screen.getByText("preview"));
  });
});

describe("SidebarPanel nav slot", () => {
  // Oracle: the props handed in and DOM containment.
  it("keeps nav rows fixed in the head and the list in the scroll area", async () => {
    const { SidebarPanel } = await import("./sidebar-panel");
    render(
      <SidebarPanel title="Arbeitsbereich" nav={<button type="button">Übersicht</button>}>
        <p>Karte</p>
      </SidebarPanel>,
    );
    const nav = screen.getByRole("button", { name: "Übersicht" }).closest('[data-slot="sidebar-panel-nav"]');
    expect(nav?.closest('[data-slot="sidebar-panel-head"]')).not.toBeNull();
    expect(screen.getByText("Karte").closest('[data-slot="sidebar-scroll-area"]')).not.toBeNull();
  });
});

// Oracle: the shared row inset (sidebarRowInset) — the action row carries the
// same side padding as a card row, so both icons share an axis.
describe("SidebarAction", () => {
  it("left-aligns its label and uses the card rows' side inset", () => {
    render(<SidebarAction icon={<svg />}>Neuer Chat</SidebarAction>);
    const button = screen.getByRole("button", { name: "Neuer Chat" });
    expect(button).toHaveClass("justify-start", "px-2.5");
    expect(button).not.toHaveClass("justify-center");
  });

  // Oracle: Button's own variant classes — the ghost row colours must not
  // paint over a filled variant.
  it("keeps a filled variant's colours", () => {
    render(<SidebarAction icon={<svg />} variant="default">Neuer Chat</SidebarAction>);
    const button = screen.getByRole("button", { name: "Neuer Chat" });
    expect(button).toHaveClass("text-on-primary");
    expect(button).not.toHaveClass("text-on-surface", "hover:bg-hover");
  });
});

/**
 * Keyboard navigation (`useRovingRows`). Oracle: the WAI-ARIA APG's roving
 * tabindex — a composite widget is ONE Tab stop, arrow keys move inside it,
 * and exactly one of its elements has `tabindex="0"` at any time — plus the
 * card's own promise that every control of a row stays reachable.
 */
describe("SidebarCardList — keyboard navigation", () => {
  const menu = [{ label: "Umbenennen", onSelect: () => {} }];
  const rows = (
    <>
      <SidebarCard title="Alpha" onOpen={() => {}} actions={menu} actionsLabel="Aktionen für" />
      <SidebarCard title="Beta" onOpen={() => {}} actions={menu} actionsLabel="Aktionen für" active />
      <SidebarCard title="Gamma" onOpen={() => {}} actions={menu} actionsLabel="Aktionen für" />
    </>
  );
  const title = (name: string) => screen.getByRole("button", { name });
  const tabStops = (root: HTMLElement) =>
    Array.from(root.querySelectorAll<HTMLElement>("button, a, input")).filter((el) => el.tabIndex === 0);

  it("is one Tab stop: the current row's title, the active row first", async () => {
    const { container } = render(
      <>
        <button type="button">davor</button>
        <SidebarCardList>{rows}</SidebarCardList>
        <button type="button">danach</button>
      </>,
    );
    const list = container.querySelector("ul")!;
    expect(tabStops(list)).toEqual([title("Beta")]);
    await userEvent.tab();
    await userEvent.tab();
    expect(title("Beta")).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "danach" })).toHaveFocus();
  });

  it("moves between rows with the arrow keys, Home and End, without wrapping", async () => {
    render(<SidebarCardList>{rows}</SidebarCardList>);
    title("Beta").focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(title("Gamma")).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    expect(title("Gamma")).toHaveFocus();
    await userEvent.keyboard("{Home}");
    expect(title("Alpha")).toHaveFocus();
    await userEvent.keyboard("{ArrowUp}");
    expect(title("Alpha")).toHaveFocus();
    await userEvent.keyboard("{End}");
    expect(title("Gamma")).toHaveFocus();
  });

  it("reaches a row's own controls with the right and left arrow", async () => {
    render(<SidebarCardList>{rows}</SidebarCardList>);
    title("Alpha").focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("button", { name: "Aktionen für Alpha" })).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(title("Alpha")).toHaveFocus();
  });

  it("keeps the Tab stop on the row that last had focus", async () => {
    const { container } = render(<SidebarCardList>{rows}</SidebarCardList>);
    title("Beta").focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(tabStops(container.querySelector("ul")!)).toEqual([title("Gamma")]);
  });

  // Rows that come and go inside a child with its own state: the list itself
  // does not render again.
  it("stays one Tab stop when rows change without the list rendering again", async () => {
    let setNames: (names: string[]) => void = () => {};
    const Rows = () => {
      const [names, set] = React.useState(["Alpha", "Beta"]);
      setNames = set;
      return names.map((name) => (
        <SidebarCard key={name} title={name} onOpen={() => {}} actions={menu} actionsLabel="Aktionen für" />
      ));
    };
    const { container } = render(<SidebarCardList><Rows /></SidebarCardList>);
    const list = container.querySelector("ul")!;
    expect(tabStops(list)).toEqual([title("Alpha")]);

    act(() => setNames(["Alpha", "Beta", "Gamma"]));
    await waitFor(() => expect(tabStops(list)).toEqual([title("Alpha")]));

    // The row holding the Tab stop goes: the list must keep an entry point.
    act(() => setNames(["Beta", "Gamma"]));
    await waitFor(() => expect(tabStops(list)).toEqual([title("Beta")]));
  });

  // A Radix checkbox inside a <form> renders a hidden proxy <input> beside
  // its button; it is not a control a user can be on.
  it("skips a checkbox's hidden form input", async () => {
    render(
      <form>
        <SidebarCardList>
          <SidebarCard title="Quelle" onOpen={() => {}} selectable selectLabel="Auswählen" actions={menu} actionsLabel="Aktionen für" />
        </SidebarCardList>
      </form>,
    );
    title("Quelle").focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("checkbox", { name: "Auswählen Quelle" })).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("button", { name: "Aktionen für Quelle" })).toHaveFocus();
  });

  // A list in a collapsed pane is mounted but hidden; opening the pane does
  // not render the list again.
  it("is one Tab stop the moment a hidden list is shown, without rendering again", () => {
    const { container } = render(
      <div hidden data-testid="pane">
        <SidebarCardList>{rows}</SidebarCardList>
      </div>,
    );
    screen.getByTestId("pane").hidden = false;
    expect(tabStops(container.querySelector("ul")!)).toEqual([title("Beta")]);
  });

  it("runs through the rows of several lists as one inside `data-sidebar-card-groups`", async () => {
    const { container } = render(
      <ul data-sidebar-card-groups="">
        <li>
          <SidebarCardList>
            <SidebarCard title="Heute 1" onOpen={() => {}} />
            <SidebarCard title="Heute 2" onOpen={() => {}} />
          </SidebarCardList>
        </li>
        <li>
          <SidebarCardList>
            <SidebarCard title="Gestern 1" onOpen={() => {}} />
          </SidebarCardList>
        </li>
      </ul>,
    );
    expect(tabStops(container)).toEqual([title("Heute 1")]);
    title("Heute 1").focus();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    expect(title("Gestern 1")).toHaveFocus();
    expect(tabStops(container)).toEqual([title("Gestern 1")]);
  });

  // Oracle: the developer's screenshot of Claude's chat list (8.12.2026): no icon, the open row grey, its title as it is.
  it("leaves no icon slot when there is no icon, so the title starts at the row's inset", () => {
    const { container } = render(card());
    expect(container.querySelector("[data-slot=sidebar-card-icon]")).toBeNull();
    const { container: withIcon } = render(card({ icon: <svg /> }));
    expect(withIcon.querySelector("[data-slot=sidebar-card-icon]")).not.toBeNull();
  });

  it("marks the open row grey with its title as it is when activeTone is neutral", () => {
    const { container } = render(card({ active: true, activeTone: "neutral" }));
    const li = container.querySelector("[data-slot=sidebar-card]")!;
    expect(li).toHaveClass("bg-hover-raised");
    expect(li).not.toHaveClass("bg-selected");
    const title = screen.getByRole("button", { name: "Budget" });
    expect(title).toHaveAttribute("aria-current", "true");
    expect(title).not.toHaveClass("text-primary");
    expect(title).not.toHaveClass("font-medium");
  });
});

