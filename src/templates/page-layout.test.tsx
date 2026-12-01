import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { PageLayout, PageSection } from "./page-layout";

describe("PageLayout", () => {
  it("is one named region with the title, the toolbar and the content in order", () => {
    const { container } = render(
      <PageLayout label="Benachrichtigungen" title="Benachrichtigungen" toolbarActions={<button>Alle gelesen</button>}>
        <p>Inhalt</p>
      </PageLayout>,
    );
    expect(screen.getByRole("region", { name: "Benachrichtigungen" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "Benachrichtigungen" })).toBeInTheDocument();
    const toolbar = container.querySelector("[data-slot='page-toolbar']")!;
    expect(toolbar.compareDocumentPosition(screen.getByText("Inhalt")) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("gives a section the level under the page title, or the one it asks for", () => {
    render(
      <PageLayout label="Seite" title="Seite" headingLevel={2}>
        <PageSection heading="Heute">a</PageSection>
        <PageSection heading="Gestern" headingLevel={4}>b</PageSection>
      </PageLayout>,
    );
    expect(screen.getByRole("heading", { level: 3, name: "Heute" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Heute" })).toHaveTextContent("a");
    expect(screen.getByRole("heading", { level: 4, name: "Gestern" })).toBeInTheDocument();
  });

  it("renders no toolbar without filters and actions", () => {
    const { container } = render(<PageLayout label="Seite">x</PageLayout>);
    expect(container.querySelector("[data-slot='page-toolbar']")).toBeNull();
  });
});
