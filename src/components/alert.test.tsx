import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Alert, AlertAction, AlertDescription, AlertTitle } from "./alert";
import { Button } from "./button";

describe("Alert", () => {
  it("is a static notice without a role by default", () => {
    const { container } = render(
      <Alert>
        <AlertDescription>Hinweis</AlertDescription>
      </Alert>,
    );
    expect(container.firstElementChild).not.toHaveAttribute("role");
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("maps live to status and alert roles", () => {
    const { rerender } = render(
      <Alert live="polite">
        <AlertDescription>Gespeichert</AlertDescription>
      </Alert>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Gespeichert");

    rerender(
      <Alert live="assertive" tone="error">
        <AlertDescription>Speichern fehlgeschlagen</AlertDescription>
      </Alert>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Speichern fehlgeschlagen");
  });

  it("marks its layout, box by default and banner on request", () => {
    const { container, rerender } = render(
      <Alert>
        <AlertDescription>Hinweis</AlertDescription>
      </Alert>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-layout", "box");
    rerender(
      <Alert layout="banner" tone="warning">
        <AlertDescription>Wartung</AlertDescription>
        <AlertAction>
          <Button>Mehr</Button>
        </AlertAction>
      </Alert>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-layout", "banner");
    // Same content, no role: the banner is still a static notice by default.
    expect(container.firstElementChild).not.toHaveAttribute("role");
    expect(screen.getByRole("button", { name: "Mehr" })).toBeInTheDocument();
  });

  it("gives a banner the tone's solid colour and a pill its container", () => {
    const { container, rerender } = render(
      <Alert tone="error" layout="banner">
        <AlertTitle>Dienst nicht verfügbar</AlertTitle>
        <AlertDescription>Wir arbeiten an der Behebung.</AlertDescription>
      </Alert>,
    );
    const root = container.firstElementChild!;
    expect(root).toHaveClass("bg-error", "text-on-error", "justify-center", "text-center");
    expect(root).not.toHaveClass("bg-error-container");
    expect(root).toHaveAttribute("data-flow", "inline");

    rerender(
      <Alert tone="warning" layout="pill">
        <AlertDescription>x</AlertDescription>
      </Alert>,
    );
    expect(container.firstElementChild).toHaveClass(
      "bg-warning-container",
      "border-warning/40",
      "w-fit",
    );

    rerender(<Alert>x</Alert>);
    expect(container.firstElementChild).not.toHaveAttribute("data-flow");
  });

  // The corner card: the pill's floating surface, the box's flow (title over
  // text, no inline run).
  it("gives a toast the toasts' surface — no visible frame — and the box's flow", () => {
    const { container } = render(
      <Alert tone="warning" layout="toast">
        <AlertTitle>Wartung</AlertTitle>
        <AlertDescription>Heute ab 18 Uhr.</AlertDescription>
      </Alert>,
    );
    const root = container.firstElementChild!;
    expect(root).toHaveAttribute("data-layout", "toast");
    expect(root).not.toHaveAttribute("data-flow");
    expect(root).toHaveClass("bg-warning-container", "border-transparent", "shadow-overlay", "w-full", "items-start");
    expect(root).not.toHaveClass("border-warning/40");
    expect(screen.getByText("Wartung").parentElement).toHaveClass("flex-col");
  });

  it("keeps a description's paragraphs inline in a banner", () => {
    render(
      <Alert layout="banner">
        <AlertDescription>
          <p>Erster Satz.</p>
          <p>Zweiter Satz.</p>
        </AlertDescription>
      </Alert>,
    );
    const description = screen.getByText("Erster Satz.").parentElement!;
    expect(description.className).toContain("[[data-flow=inline]_&_p]:inline");
  });

  it("applies the tone's container tokens", () => {
    const { container } = render(<Alert tone="warning">x</Alert>);
    expect(container.firstElementChild).toHaveClass(
      "bg-warning-container",
      "text-on-warning-container",
    );
  });

  it("renders a decorative icon per status tone and none for neutral", () => {
    const { container, rerender } = render(<Alert tone="error">x</Alert>);
    const icon = container.querySelector("svg");
    expect(icon).not.toBeNull();
    expect(icon).toHaveAttribute("aria-hidden", "true");

    rerender(<Alert tone="neutral">x</Alert>);
    expect(container.querySelector("svg")).toBeNull();
  });

  it("replaces the icon via icon and drops it with icon={null}", () => {
    const { container, rerender } = render(
      <Alert tone="info" icon={<span data-testid="custom" />}>
        x
      </Alert>,
    );
    expect(screen.getByTestId("custom")).toBeInTheDocument();
    expect(container.querySelector("svg")).toBeNull();

    rerender(
      <Alert tone="info" icon={null}>
        x
      </Alert>,
    );
    expect(container.querySelector("svg")).toBeNull();
  });

  it("renders a close button only with onDismiss", async () => {
    const onDismiss = vi.fn();
    const { rerender } = render(<Alert tone="warning">x</Alert>);
    expect(screen.queryByRole("button")).toBeNull();

    rerender(
      <Alert tone="warning" onDismiss={onDismiss}>
        x
      </Alert>,
    );
    const close = screen.getByRole("button", { name: "Schließen" });
    expect(close).toHaveAttribute("type", "button");
    await userEvent.click(close);
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("accepts a custom dismiss label and is keyboard operable", async () => {
    const onDismiss = vi.fn();
    render(
      <Alert onDismiss={onDismiss} dismissLabel="Hinweis ausblenden">
        x
      </Alert>,
    );
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Hinweis ausblenden" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("keeps action buttons in the tab order before the close button", async () => {
    render(
      <Alert tone="error" onDismiss={() => {}}>
        <AlertDescription>Laden fehlgeschlagen</AlertDescription>
        <AlertAction>
          <Button variant="outline" size="sm">
            Erneut versuchen
          </Button>
        </AlertAction>
      </Alert>,
    );
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Erneut versuchen" })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Schließen" })).toHaveFocus();
  });

  it("resets user-agent margins on title and description", () => {
    render(
      <Alert>
        <AlertTitle asChild>
          <h3>Titel</h3>
        </AlertTitle>
        <AlertDescription>Text</AlertDescription>
      </Alert>,
    );
    expect(screen.getByRole("heading", { level: 3, name: "Titel" })).toHaveClass("m-0");
    expect(screen.getByText("Text")).toHaveClass("m-0");
  });

  it("shows the creation time at the end of the title row", () => {
    const at = new Date();
    at.setHours(9, 5, 0, 0);
    render(
      <Alert tone="info" layout="toast">
        <AlertTitle time={at}>Neue Version</AlertTitle>
        <AlertDescription>Text</AlertDescription>
      </Alert>,
    );
    const time = screen.getByText("09:05").closest("time")!;
    expect(time).toHaveAttribute("dateTime", at.toISOString());
    const row = time.closest("[data-slot=alert-title-row]");
    expect(row).toContainElement(screen.getByText("Neue Version"));
    expect(row?.lastElementChild).toBe(time);
  });

  it("dates a time from another day", () => {
    const at = new Date();
    at.setDate(at.getDate() - 2);
    at.setHours(14, 32, 0, 0);
    render(
      <Alert>
        <AlertTitle time={at}>Wartung</AlertTitle>
      </Alert>,
    );
    const dd = String(at.getDate()).padStart(2, "0");
    const mm = String(at.getMonth() + 1).padStart(2, "0");
    expect(screen.getByText(`${dd}.${mm}., 14:32`)).toBeInTheDocument();
    // Read out with the year, the same before and after midnight.
    expect(screen.getByText(`${dd}.${mm}.${at.getFullYear()}, 14:32`)).toHaveClass("sr-only");
  });

  it("renders no title row without a time", () => {
    const { container } = render(
      <Alert>
        <AlertTitle>Titel</AlertTitle>
      </Alert>,
    );
    expect(container.querySelector("[data-slot=alert-title-row]")).toBeNull();
    expect(container.querySelector("time")).toBeNull();
  });

  it("passes className through and forwards the ref", () => {
    const ref = { current: null as HTMLDivElement | null };
    render(
      <Alert ref={ref} className="mt-4">
        x
      </Alert>,
    );
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
    expect(ref.current).toHaveClass("mt-4");
  });
});

describe("Alert layout row", () => {
  it("puts the message and its action in one row-flow container", () => {
    const { container } = render(
      <Alert tone="warning" layout="row">
        <AlertDescription>2 Themen haben Fehler.</AlertDescription>
        <AlertAction><Button size="sm">Nur diese zeigen</Button></AlertAction>
      </Alert>,
    );
    const root = container.firstElementChild!;
    expect(root).toHaveAttribute("data-layout", "row");
    expect(root).toHaveAttribute("data-flow", "row");
    expect(screen.getByRole("button", { name: "Nur diese zeigen" })).toBeInTheDocument();
  });
});

describe("Alert layout strip", () => {
  it("is the row as a band across a card: no radius, no side frame, a rule below in the tone, the card's inset", () => {
    const { container } = render(
      <Alert tone="info" layout="strip">
        <AlertDescription>Beispielinhalt.</AlertDescription>
        <AlertAction><Button variant="link">Audio hinzufügen</Button></AlertAction>
      </Alert>,
    );
    const root = container.firstElementChild!;
    expect(root).toHaveAttribute("data-layout", "strip");
    expect(root).toHaveAttribute("data-flow", "row");
    expect(root).toHaveClass("rounded-t-[inherit]", "rounded-b-none", "border-x-0", "border-t-0", "border-b-info/40", "py-2", "[--alert-inset:1.5rem]");
  });

  it("sizes the text from 16rem and keeps the action whole, also without an action or with several", () => {
    const { container, rerender } = render(
      <Alert tone="info" layout="strip">
        <AlertDescription>Nur ein Hinweis.</AlertDescription>
      </Alert>,
    );
    const flow = () => container.firstElementChild!.lastElementChild as HTMLElement;
    // The rules target the action's slot, not the last child: a strip without an action wraps its text.
    expect(flow().className).toContain("[&>:not([data-slot=alert-action])]:flex-[1_1_16rem]");
    expect(flow().className).not.toContain("last:");
    rerender(
      <Alert tone="info" layout="strip">
        <AlertDescription>Text</AlertDescription>
        <AlertAction><Button>Eins</Button><Button>Zwei</Button></AlertAction>
      </Alert>,
    );
    expect(screen.getByRole("button", { name: "Eins" }).parentElement).toHaveAttribute("data-slot", "alert-action");
    expect(flow().className).toContain("[&>[data-slot=alert-action]]:max-w-full");
  });

  it("emits one side inset per layout from the bare helper", async () => {
    const { alertVariants } = await import("./alert-variants");
    for (const layout of ["box", "banner", "pill", "toast", "row", "strip", null] as const) {
      const insets = alertVariants({ layout }).split(" ").filter((c) => /^px-/.test(c));
      expect(insets).toEqual(["px-[var(--alert-inset,1rem)]"]);
    }
  });
});
