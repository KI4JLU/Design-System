import { describe, expect, it } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NavItem } from "./nav-item";
import { SidePanel } from "./side-panel";

/**
 * A row inside a `SidePanel` in the given state. That is the only way to reach
 * the collapsed form, since it is not a consumer prop. The row is mounted where
 * `AppShellLayout` mounts its nav: in the pane body while the pane is open, in
 * `collapsedPreview` (the visible part of the 60px rail) while it is collapsed.
 * The collapsed state reaches the row on `SidebarCollapsedContext`, which
 * `SidePanel` publishes as `!isOpen`. Until KI-846 this host was the legacy
 * 80px `Sidebar`, which published the same context.
 */
const inSidePanel = (collapsed: boolean, row: React.ReactNode) =>
  render(
    <SidePanel
      side="left"
      isOpen={!collapsed}
      width={256}
      onExpand={() => {}}
      onCollapse={() => {}}
      expandLabel="Expand navigation"
      collapseLabel="Collapse navigation"
      collapsedPreview={collapsed ? row : undefined}
    >
      {collapsed ? null : row}
    </SidePanel>,
  );

describe("NavItem", () => {
  it("marks the active item as the current page", () => {
    render(<NavItem active>Agenten</NavItem>);
    const item = screen.getByRole("button", { name: "Agenten" });
    expect(item).toHaveAttribute("aria-current", "page");
    expect(item).toHaveClass("bg-primary/10", "text-primary");
  });

  it("renders inactive items without aria-current", () => {
    render(<NavItem>Agenten</NavItem>);
    const item = screen.getByRole("button", { name: "Agenten" });
    expect(item).not.toHaveAttribute("aria-current");
    expect(item).toHaveClass("text-on-surface");
    expect(item).not.toHaveClass("bg-primary/10");
  });

  it("renders the child element when asChild is set", () => {
    render(
      <NavItem asChild active>
        <a href="/statistiken">Statistiken</a>
      </NavItem>,
    );
    const link = screen.getByRole("link", { name: "Statistiken" });
    expect(link).toHaveAttribute("aria-current", "page");
    expect(link).toHaveClass("bg-primary/10");
  });

  it("uses the nested sizing for level=sub", () => {
    render(<NavItem level="sub">Unterpunkt</NavItem>);
    expect(screen.getByRole("button")).toHaveClass("h-9", "px-2.5");
  });

  /**
   * Oracles here: the accname spec as implemented by `getByRole({ name })`
   * (an `aria-label` overrides the contents), and the card's rule that a row
   * only collapses when it was told its own name. Whether the hide utility
   * actually resolves to `display: none` is asserted in `nav-item.stories.tsx`
   * (`CollapsedInRail`), where Tailwind is compiled — jsdom loads no CSS.
   */
  describe("inside a collapsed SidePanel", () => {
    it("labels the row from `label` and hides its non-svg children", () => {
      inSidePanel(
        true,
        <NavItem label="Team">
          <svg aria-hidden />
          <span>Team</span>
        </NavItem>,
      );
      const item = screen.getByRole("button", { name: "Team" });
      expect(item).toHaveAttribute("aria-label", "Team");
      expect(item).toHaveClass("justify-center", "[&>*:not(svg)]:hidden");
    });

    it("leaves a row without `label` exactly as it was", () => {
      inSidePanel(
        true,
        <NavItem>
          <svg aria-hidden />
          <span>Ohne Label</span>
        </NavItem>,
      );
      const item = screen.getByRole("button", { name: "Ohne Label" });
      expect(item).not.toHaveAttribute("aria-label");
      expect(item).not.toHaveClass("justify-center");
      // …and no tooltip was wrapped around it.
      expect(item).not.toHaveAttribute("aria-describedby");
      expect(item).not.toHaveAttribute("data-state");
    });

    it("collapses an asChild row too — the class and the name land on the <a>", () => {
      inSidePanel(
        true,
        <NavItem asChild label="Statistiken" active>
          <a href="/statistiken">
            <svg aria-hidden />
            <span>Statistiken</span>
          </a>
        </NavItem>,
      );
      const link = screen.getByRole("link", { name: "Statistiken" });
      expect(link).toHaveAttribute("aria-label", "Statistiken");
      expect(link).toHaveAttribute("aria-current", "page");
      expect(link).toHaveClass("[&>*:not(svg)]:hidden");
    });

    /*
      Moved from the deleted `sidebar.test.tsx` (KI-846). Oracles: the APG
      tooltip pattern as Radix implements it (`role="tooltip"`, referenced by
      the trigger's `aria-describedby`), and the accname rule that a
      description does not become the name.
    */
    it("gives a labelled row a tooltip carrying the same text", async () => {
      inSidePanel(
        true,
        <NavItem label="Team">
          <svg aria-hidden />
          <span>Team</span>
        </NavItem>,
      );
      const item = screen.getByRole("button", { name: "Team" });
      await userEvent.hover(item);
      await waitFor(() => expect(item).toHaveAttribute("aria-describedby"));
      const tip = document.getElementById(item.getAttribute("aria-describedby")!);
      expect(tip).toHaveAttribute("role", "tooltip");
      expect(tip).toHaveTextContent("Team");
      expect(screen.getByRole("button", { name: "Team" })).toBe(item);
    });
  });

  it("ignores `label` outside a SidePanel and in an expanded one", () => {
    render(<NavItem label="Team">Team</NavItem>);
    expect(screen.getByRole("button", { name: "Team" })).not.toHaveAttribute("aria-label");

    inSidePanel(false, <NavItem label="Andere">Andere</NavItem>);
    const expanded = screen.getByRole("button", { name: "Andere" });
    expect(expanded).not.toHaveAttribute("aria-label");
    expect(expanded).not.toHaveClass("justify-center");
  });

  describe("disabled", () => {
    it("styles the native disabled state and keeps the button disabled", () => {
      render(
        <NavItem disabled>
          <svg aria-hidden />
          <span>Glossar</span>
        </NavItem>,
      );
      const item = screen.getByRole("button", { name: "Glossar" });
      expect(item).toBeDisabled();
      expect(item).toHaveClass(
        "disabled:cursor-not-allowed",
        "disabled:text-on-disabled",
        "disabled:hover:bg-transparent",
      );
    });

    it("styles aria-disabled on an asChild link", () => {
      render(
        <NavItem asChild aria-disabled="true">
          <a href="/glossar">Glossar</a>
        </NavItem>,
      );
      const link = screen.getByRole("link", { name: "Glossar" });
      expect(link).toHaveAttribute("aria-disabled", "true");
      expect(link).toHaveClass("aria-disabled:cursor-not-allowed", "aria-disabled:text-on-disabled");
    });
  });

  describe("description", () => {
    it("renders a second line that describes the row without joining its name", () => {
      render(
        <NavItem description="Untertitel mit Zeitstempeln">
          <svg aria-hidden />
          <span>SRT</span>
        </NavItem>,
      );
      const item = screen.getByRole("button", { name: "SRT" });
      expect(item).toHaveAccessibleDescription("Untertitel mit Zeitstempeln");
      expect(item).toHaveClass("grid");
      const line = screen.getByText("Untertitel mit Zeitstempeln");
      expect(line).toHaveAttribute("data-slot", "nav-item-description");
      expect(line).toHaveClass("row-start-2", "text-sm");
    });

    it("uses the smaller size on sub rows", () => {
      render(
        <NavItem level="sub" description="Nur Text">
          <span>TXT</span>
        </NavItem>,
      );
      expect(screen.getByText("Nur Text")).toHaveClass("text-xs");
    });

    it("keeps a consumer aria-describedby", () => {
      render(
        <>
          <p id="hint">Kein Backend konfiguriert</p>
          <NavItem description="Untertitel" aria-describedby="hint">
            <span>SRT</span>
          </NavItem>
        </>,
      );
      expect(screen.getByRole("button", { name: "SRT" })).toHaveAccessibleDescription(
        "Untertitel Kein Backend konfiguriert",
      );
    });

    it("goes inside the link with asChild", () => {
      render(
        <NavItem asChild description="Untertitel mit Zeitstempeln">
          <a href="/srt">
            <svg aria-hidden />
            <span>SRT</span>
          </a>
        </NavItem>,
      );
      const link = screen.getByRole("link", { name: "SRT" });
      expect(link).toContainElement(screen.getByText("Untertitel mit Zeitstempeln"));
      expect(link).toHaveAccessibleDescription("Untertitel mit Zeitstempeln");
      expect(link).toHaveClass("grid");
    });

    it("wraps a bare-text label so it joins the icon's first row", () => {
      render(
        <NavItem description="Sprache, Design">
          <svg aria-hidden data-testid="icon" />
          Einstellungen
          <svg aria-hidden data-testid="chevron" />
        </NavItem>,
      );
      const item = screen.getByRole("button", { name: "Einstellungen" });
      const label = screen.getByText("Einstellungen");
      expect(label.tagName).toBe("SPAN");
      expect(label.parentElement).toBe(item);
      expect([...item.children].map((c) => c.getAttribute("data-testid") ?? c.textContent)).toEqual([
        "icon",
        "Einstellungen",
        "chevron",
        "Sprache, Design",
      ]);
    });

    it("wraps a bare-text label inside the link with asChild", () => {
      render(
        <NavItem asChild description="Sprache, Design">
          <a href="/einstellungen">
            <svg aria-hidden />
            Einstellungen
          </a>
        </NavItem>,
      );
      const label = screen.getByText("Einstellungen");
      expect(label.tagName).toBe("SPAN");
      expect(label.parentElement).toBe(screen.getByRole("link", { name: "Einstellungen" }));
    });

    it("renders no line and stays a flex row without description", () => {
      render(<NavItem>Agenten</NavItem>);
      const item = screen.getByRole("button", { name: "Agenten" });
      expect(item).toHaveClass("flex");
      expect(item).not.toHaveClass("grid");
      expect(item).not.toHaveAttribute("aria-describedby");
    });

    it("is hidden with the other text in a collapsed SidePanel, and the tooltip still describes the row", async () => {
      inSidePanel(
        true,
        <NavItem label="SRT" description="Untertitel mit Zeitstempeln">
          <svg aria-hidden />
          <span>SRT</span>
        </NavItem>,
      );
      const item = screen.getByRole("button", { name: "SRT" });
      expect(item).not.toHaveClass("grid");
      expect(item).toHaveClass("[&>*:not(svg)]:hidden");
      expect(item).not.toHaveAttribute("aria-describedby");
      await userEvent.hover(item);
      await waitFor(() => expect(item).toHaveAttribute("aria-describedby"));
      const tip = document.getElementById(item.getAttribute("aria-describedby")!);
      expect(tip).toHaveAttribute("role", "tooltip");
    });
  });
});
