import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SubViewHeader } from "./sub-view-header";

// ORACLES: the fixture's strings and spy, and what assistive tech is given (heading level,
// the back link's accessible name, document order). Nothing the component returns is fed back.
describe("SubViewHeader", () => {
  it("leads back to the parent level from above an h3 title by default", async () => {
    const onBack = vi.fn();
    render(<SubViewHeader title="Konto anlegen" back={{ trail: ["Benutzer"], onClick: onBack }} />);
    const back = screen.getByRole("button", { name: "Zurück zu Benutzer" });
    const title = screen.getByRole("heading", { level: 3, name: "Konto anlegen" });
    expect(back.compareDocumentPosition(title) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    await userEvent.click(back);
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it("takes another heading level, an href and a description", () => {
    render(
      <SubViewHeader
        title="Passwort ändern"
        description="Danach wirst du überall abgemeldet."
        headingLevel={2}
        back={{ trail: ["Profil"], href: "/profil", labels: { back: "Back to" } }}
      />,
    );
    expect(screen.getByRole("heading", { level: 2, name: "Passwort ändern" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to Profil" })).toHaveAttribute("href", "/profil");
    expect(screen.getByText("Danach wirst du überall abgemeldet.")).toBeInTheDocument();
  });

  it("renders a numeric description in its muted line, and needs exactly one way back", () => {
    render(<SubViewHeader title="Offene Links" description={0} back={{ trail: ["Benutzer"], onClick: () => {} }} />);
    expect(screen.getByText("0").tagName).toBe("P");
    // Type-level: no way back, or both ways at once, do not compile (checked by tsc).
    // @ts-expect-error neither onClick nor href
    void (<SubViewHeader title="x" back={{ trail: ["Benutzer"] }} />);
    // @ts-expect-error both onClick and href
    void (<SubViewHeader title="x" back={{ trail: ["Benutzer"], href: "/b", onClick: () => {} }} />);
  });
});
