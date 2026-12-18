import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Alert, AlertAction, AlertDescription, AlertTitle } from "./alert";
import { Button } from "./button";
import { Card, CardContent, CardHeader, CardTitle } from "./card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog";
import { FormControl, FormItem, FormLabel } from "./form";
import { Input } from "./input";

const meta = {
  title: "Components/Feedback/Alert",
  component: Alert,
  subcomponents: { AlertTitle },
  parameters: { a11y: { test: "error" } },
  args: {
    tone: "neutral",
    live: "off",
    children: (
      <AlertDescription>
        Die Übersicht konnte nicht geladen werden.
      </AlertDescription>
    ),
  },
  argTypes: {
    tone: {
      control: "select",
      options: ["neutral", "info", "success", "warning", "error"],
    },
    live: { control: "inline-radio", options: ["off", "polite", "assertive"] },
    children: { control: false },
    icon: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="max-w-xl">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/**
 * The five tones. Every status tone brings its icon (status not by color
 * alone, WCAG 1.4.1); `neutral` has none, as with the toast — there is no
 * status to signal.
 */
export const Tones: Story = {
  render: () => (
    <div className="flex flex-col gap-stack-sm">
      <Alert tone="neutral">
        <AlertTitle>Wartungsfenster</AlertTitle>
        <AlertDescription>
          Am Samstag zwischen 6 und 8 Uhr ist der Campus nur eingeschränkt erreichbar.
        </AlertDescription>
      </Alert>
      <Alert tone="info">
        <AlertTitle>Lokale Transkription</AlertTitle>
        <AlertDescription>
          Aufnahmen werden auf Servern der JLU verarbeitet und verlassen die Universität nicht.
        </AlertDescription>
      </Alert>
      <Alert tone="success">
        <AlertTitle>Vorlage gespeichert</AlertTitle>
        <AlertDescription>Neue Ordner übernehmen die Struktur ab sofort.</AlertDescription>
      </Alert>
      <Alert tone="warning">
        <AlertTitle>Übersetzer nicht eingerichtet</AlertTitle>
        <AlertDescription>
          Für dieses Modul ist noch kein DeepL-Schlüssel hinterlegt. Bitte wende dich an die
          Administration.
        </AlertDescription>
      </Alert>
      <Alert tone="error">
        <AlertTitle>Anmeldung fehlgeschlagen</AlertTitle>
        <AlertDescription>
          Der Anmeldedienst hat nicht geantwortet. Bitte versuche es in einigen Minuten erneut.
        </AlertDescription>
      </Alert>
    </div>
  ),
};

/** The most common case in the app: one line, no title. */
export const DescriptionOnly: Story = {
  render: () => (
    <Alert tone="error">
      <AlertDescription>Die Nutzerliste konnte nicht geladen werden.</AlertDescription>
    </Alert>
  ),
};

/**
 * With an action: DS buttons in `AlertAction`, on their own line below the
 * text — so neither text nor button is squeezed. The buttons are in the normal
 * tab order.
 */
export const WithAction: Story = {
  render: () => (
    <Alert tone="error">
      <AlertTitle>Transkript konnte nicht geladen werden</AlertTitle>
      <AlertDescription>Die Verbindung zum Transkriptionsdienst wurde unterbrochen.</AlertDescription>
      <AlertAction>
        <Button variant="outline" size="sm">
          Erneut versuchen
        </Button>
      </AlertAction>
    </Alert>
  ),
};

function DismissibleDemo() {
  const [open, setOpen] = React.useState(true);
  const restore = React.useRef<HTMLButtonElement>(null);
  return open ? (
    <Alert
      tone="warning"
      onDismiss={() => {
        setOpen(false);
        // The focused close button unmounts with the alert — put focus somewhere sensible.
        requestAnimationFrame(() => restore.current?.focus());
      }}
      dismissLabel="Hinweis schließen"
    >
      <AlertDescription>
        Texte und Dokumente werden zur Übersetzung an DeepL übermittelt. Bitte keine
        personenbezogenen Daten eingeben.
      </AlertDescription>
    </Alert>
  ) : (
    <Button ref={restore} variant="outline" size="sm" onClick={() => setOpen(true)}>
      Hinweis wieder anzeigen
    </Button>
  );
}

/**
 * `onDismiss` renders a close button ("Schließen", overridable via
 * `dismissLabel`). The call site does the hiding — and it moves focus,
 * because the focused button disappears with the alert.
 */
export const Dismissible: Story = {
  render: () => <DismissibleDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Hinweis schließen" }));
    await expect(canvas.queryByText(/DeepL/)).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Hinweis wieder anzeigen" }));
    await expect(canvas.getByText(/DeepL/)).toBeVisible();
  },
};

/**
 * `AlertTitle time`: when the message was raised, at the end of the title
 * row, as the toasts show theirs — the time today, date and time before.
 */
export const WithTime: Story = {
  render: () => {
    const today = new Date();
    today.setHours(9, 5, 0, 0);
    const earlier = new Date(today);
    earlier.setDate(earlier.getDate() - 1);
    earlier.setHours(14, 32);
    return (
      <div className="flex max-w-sm flex-col gap-3">
        <Alert tone="info" layout="toast">
          <AlertTitle time={today}>Neue Version verfügbar</AlertTitle>
          <AlertDescription>Laden Sie neu, um sie zu verwenden.</AlertDescription>
          <AlertAction>
            <Button variant="outline" size="sm">
              Neu laden
            </Button>
          </AlertAction>
        </Alert>
        <Alert tone="warning" layout="toast" onDismiss={() => {}}>
          <AlertTitle time={earlier}>Wartung</AlertTitle>
          <AlertDescription>Heute ab 18 Uhr ist der Dienst kurz nicht erreichbar.</AlertDescription>
        </Alert>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    // Formatted for <html lang>: compare against the same formatter.
    const lang = document.documentElement.lang || "de";
    const [today, earlier] = Array.from(canvasElement.querySelectorAll("time"));
    const at = (el: Element) => new Date(el.getAttribute("dateTime") ?? "");
    await expect(today).toHaveTextContent(
      new Intl.DateTimeFormat(lang, { hour: "2-digit", minute: "2-digit" }).format(at(today)),
    );
    await expect(earlier).toHaveTextContent(
      new Intl.DateTimeFormat(lang, {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      }).format(at(earlier)),
    );
  },
};

/**
 * In a card: the alert brings its tinted surface and needs no card of its own
 * (replaces the card + badge composition of the transcription view).
 */
export const InCard: Story = {
  render: () => (
    <Card>
      <CardHeader>
        <CardTitle>Live-Vorschau</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-stack-md">
        <p className="m-0 text-sm text-on-surface-variant">
          Hier erscheint der erkannte Text, sobald die Aufnahme läuft.
        </p>
        <Alert tone="error" live="assertive">
          <AlertDescription>Der Live-Dienst ist gerade nicht erreichbar.</AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  ),
};

/**
 * In a form dialog: the error message after a failed save sits above the
 * fields and is announced immediately with `live="assertive"`.
 */
export const InFormDialog: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Ordnervorlage bearbeiten</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Ordnervorlage bearbeiten</DialogTitle>
          <DialogDescription>Neue Ordner übernehmen Name und Struktur.</DialogDescription>
        </DialogHeader>
        <form className="flex flex-col gap-stack-md" onSubmit={(e) => e.preventDefault()}>
          <Alert tone="error" live="assertive">
            <AlertDescription>
              Die Vorlage konnte nicht gespeichert werden. Bitte versuche es erneut.
            </AlertDescription>
          </Alert>
          <FormItem>
            <FormLabel>Name</FormLabel>
            <FormControl>
              <Input defaultValue="Seminar Wintersemester" />
            </FormControl>
          </FormItem>
          <DialogFooter>
            <Button type="submit">Speichern</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Ordnervorlage bearbeiten" }));
    const dialog = await within(document.body).findByRole("dialog");
    await expect(within(dialog).getByRole("alert")).toHaveTextContent(
      "Die Vorlage konnte nicht gespeichert werden.",
    );
  },
};

/**
 * Banner and pill run title · text on one line; the dot belongs between a
 * title and the text. A banner without a title has its icon right before the
 * text in that line — and no dot after it. Oracle: the computed `::before`
 * content of each description.
 */
export const InlineSeparator: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <Alert tone="info" layout="banner" data-testid="untitled">
        <AlertDescription>Dieses Angebot befindet sich im Testbetrieb.</AlertDescription>
      </Alert>
      <Alert tone="info" layout="banner" data-testid="titled">
        <AlertTitle>Testbetrieb</AlertTitle>
        <AlertDescription>Antworten können Fehler enthalten.</AlertDescription>
      </Alert>
      <Alert tone="warning" layout="pill" data-testid="pill">
        <AlertDescription>Antworten können länger dauern.</AlertDescription>
      </Alert>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const dot = (text: string) =>
      getComputedStyle(canvas.getByText(text), "::before").content;
    await expect(dot("Dieses Angebot befindet sich im Testbetrieb.")).not.toContain("·");
    await expect(dot("Antworten können Fehler enthalten.")).toContain("·");
    await expect(dot("Antworten können länger dauern.")).not.toContain("·");

    // The banner's icon is centred on the text's first line. Oracle: the
    // line box of the text's first glyph run (a Range over its text node).
    for (const id of ["untitled", "titled"]) {
      const banner = canvas.getByTestId(id);
      const icon = banner.querySelector("svg")!.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(banner.querySelector("[data-flow=inline] > div")!.lastElementChild!.firstChild!);
      const line = range.getClientRects()[0];
      // Half a pixel is the browser rounding the font's glyph box, not an offset.
      await expect(Math.abs(icon.top + icon.height / 2 - (line.top + line.height / 2))).toBeLessThanOrEqual(0.5);
    }
  },
};

/**
 * `layout="strip"`: the `row` as a band across the top of a card, edge to edge, a rule below in a tint
 * of the tone — a notice about everything the card shows (JustRAG's export on an example transcript).
 * 57px high with two lines of text.
 */
function StripCard({ className, testId }: { className: string; testId: string }) {
  return (
    <Card className={className} data-testid={testId}>
      <Alert tone="info" layout="strip">
        <AlertDescription>
          <strong>Beispielinhalt.</strong> Du hast noch keine Audiodatei, darum zeigt die Vorschau ein Beispieltranskript.
          Vorlagen und Formatierungen, die du jetzt anlegst, gelten für alle künftigen Transkripte.
        </AlertDescription>
        <AlertAction>
          <Button variant="ghost-primary" size="control">Audio hinzufügen</Button>
        </AlertAction>
      </Alert>
      <CardHeader>
        <CardTitle>Vorschau</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="m-0 text-on-surface-variant">Inhalt der Karte.</p>
      </CardContent>
    </Card>
  );
}

export const StripInCard: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <StripCard className="w-[56rem] max-w-none" testId="wide" />
      <StripCard className="w-80" testId="narrow" />
    </div>
  ),
  // ORACLE: the browser's layout (the Atlas proposal's notice, 16.12.2026) — flush with the card's edges,
  // square corners, the rule below in the tone and none at the sides, the card's 24px inset. A wide card
  // keeps the action beside two lines of text (57px); a narrow one puts it under the text.
  play: async ({ canvasElement }) => {
    const parts = (id: string) => {
      const card = canvasElement.querySelector<HTMLElement>(`[data-testid="${id}"]`)!;
      const strip = card.querySelector<HTMLElement>('[data-layout="strip"]')!;
      return {
        card,
        strip,
        text: strip.querySelector("strong")!.parentElement!.getBoundingClientRect(),
        action: strip.querySelector("button")!.getBoundingClientRect(),
      };
    };
    const wide = parts("wide");
    const style = getComputedStyle(wide.strip);
    await expect(Math.round(wide.strip.getBoundingClientRect().left)).toBe(
      Math.round(wide.card.getBoundingClientRect().left + parseFloat(getComputedStyle(wide.card).borderLeftWidth)),
    );
    // The top corners are the card's (inherited), so the fill stays inside them; the bottom is square.
    await expect(style.borderTopLeftRadius).toBe(getComputedStyle(wide.card).borderTopLeftRadius);
    await expect(style.borderBottomLeftRadius).toBe("0px");
    await expect(style.borderLeftWidth).toBe("0px");
    await expect(style.borderBottomWidth).toBe("1px");
    await expect(style.borderBottomColor).not.toBe("rgba(0, 0, 0, 0)");
    await expect(style.paddingLeft).toBe("24px");
    // Wide: the action beside the text, which wraps to two 20px lines — 8 + 40 + 8 + the 1px rule.
    await expect(wide.action.left).toBeGreaterThanOrEqual(wide.text.right);
    await expect(Math.round(wide.text.height)).toBe(40);
    await expect(Math.round(wide.strip.getBoundingClientRect().height)).toBe(57);
    // Narrow: the action under the text, at its stock size.
    const narrow = parts("narrow");
    await expect(narrow.action.top).toBeGreaterThanOrEqual(narrow.text.bottom);
    await expect(Math.round(narrow.action.height)).toBe(Math.round(wide.action.height));
  },
};

/**
 * `layout="row"`: a `box` on one line, the message at the start and the
 * action at its end — a notice over a list. On a narrow screen the action
 * wraps under the text.
 */
export const RowWithAction: Story = {
  render: () => (
    <Alert tone="warning" layout="row">
      <AlertDescription>2 von 412 Themen haben fehlgeschlagene oder auffällige Quellen.</AlertDescription>
      <AlertAction>
        <Button variant="ghost" size="sm">Nur diese zeigen</Button>
      </AlertAction>
    </Alert>
  ),
};
