import { StrictMode } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { questionMessages } from "../test/fixtures/a2ui-question";
import { A2uiView } from "./a2ui-view";

afterEach(() => vi.restoreAllMocks());
/** The same JSON with every object's keys in reverse. */
const reordered = <T,>(value: T): T => JSON.parse(JSON.stringify(value, (_k, v) =>
  v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).reverse()) : v));
const button = (name: string) => screen.getByRole("button", { name });

it("collects the answers and sends A2UI's own action message", async () => {
  const onAction = vi.fn();
  render(<StrictMode><A2uiView messages={questionMessages} onAction={onAction} /></StrictMode>);
  await screen.findByRole("radiogroup", { name: "Wie soll der Bericht aussehen?" });
  expect(button("Antworten")).toBeDisabled();
  fireEvent.click(screen.getByRole("radio", { name: /Langfassung/ }));
  fireEvent.click(screen.getByRole("checkbox", { name: "Skills" }));
  fireEvent.click(screen.getByRole("checkbox", { name: "Web" }));
  fireEvent.change(screen.getByRole("textbox", { name: "Eigene Antwort: Wie soll der Bericht aussehen?" }), { target: { value: "mit Bildern" } });
  await waitFor(() => expect(button("Antworten")).toBeEnabled());
  fireEvent.click(button("Antworten"));
  await waitFor(() => expect(onAction).toHaveBeenCalledTimes(1));
  expect(onAction.mock.calls[0][0]).toMatchObject({
    version: "1.0",
    action: {
      name: "answer", surfaceId: "question", sourceComponentId: "send",
      context: { answers: [{ selected: ["Langfassung"], other: "mit Bildern" }, { selected: ["Web", "Skills"], other: "" }] },
    },
  });
});

it("an own answer alone is enough, blanks are not, and a failing check says why", async () => {
  render(<A2uiView messages={questionMessages} onAction={vi.fn()} />);
  fireEvent.click(await screen.findByRole("checkbox", { name: "Web" }));
  const field = screen.getByRole("textbox");
  fireEvent.change(field, { target: { value: "   " } });
  expect(button("Antworten")).toBeDisabled();
  fireEvent.change(field, { target: { value: "x" } });
  await waitFor(() => expect(button("Antworten")).toBeEnabled());
  fireEvent.change(field, { target: { value: "x".repeat(21) } });
  await waitFor(() => expect(field).toHaveAccessibleDescription("Höchstens 20 Zeichen."));
  expect(field).toBeInvalid();
});

it("takes a single choice back on a second click", async () => {
  render(<A2uiView messages={questionMessages} onAction={vi.fn()} />);
  const radio = await screen.findByRole("radio", { name: /Kurzfassung/ });
  fireEvent.click(radio);
  expect(radio).toBeChecked();
  fireEvent.click(radio);
  expect(radio).not.toBeChecked();
  expect(screen.getByRole("tablist", { name: "Vorschau" })).toBeInTheDocument();
});

it("locks while disabled and keeps the entries", async () => {
  const onAction = vi.fn();
  const { rerender } = render(<A2uiView messages={questionMessages} onAction={onAction} />);
  fireEvent.click(await screen.findByRole("checkbox", { name: "Web" }));
  rerender(<A2uiView messages={questionMessages} onAction={onAction} disabled />);
  expect(button("Überspringen")).toBeDisabled();
  expect(screen.getByRole("checkbox", { name: "Web" })).toBeDisabled();
  rerender(<A2uiView messages={reordered(questionMessages)} onAction={onAction} />);
  expect(screen.getByRole("checkbox", { name: "Web" })).toBeChecked();
  fireEvent.click(button("Überspringen"));
  await waitFor(() => expect(onAction.mock.calls[0][0].action.name).toBe("skip"));
});

it("shows the fallback for messages it cannot show", async () => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
  const update = questionMessages[2].updateComponents!;
  for (const messages of [
    [],
    [questionMessages[2]],
    questionMessages.slice(0, 2),
    [questionMessages[0], { version: "1.0", updateComponents: { ...update, components: [{ id: "root", component: "Video", url: "https://example.org/v.mp4" }] } }],
    [{ version: "1.0", createSurface: { surfaceId: "x", catalogId: "https://example.org/unknown.json" } }],
  ]) {
    const { unmount } = render(<A2uiView messages={messages} onAction={vi.fn()} fallback="Nicht darstellbar" />);
    expect(await screen.findByText("Nicht darstellbar")).toBeInTheDocument();
    unmount();
  }
});
