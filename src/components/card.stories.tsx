import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";
import { FileText, MessageSquare, RefreshCw, Clock, Shield, Star, User } from "lucide-react";
import {
  Card,
  CardBand,
  CardHairline,
  CardStrip,
  CardMeta,
  CardMetaList,
  CardMetaItem,
  CardMetaLabel,
  CardMetaValue,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "./card";
import { Button } from "./button";
import { ScrollingText } from "./scrolling-text";
import { cardNeutralAccent } from "./card-variants";
import { Badge } from "./badge";
import { ActionMenu } from "./action-menu";
import { Eyebrow } from "./eyebrow";
import { PageHeader } from "./page-header";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "./item";

const meta = {
  title: "Components/Data Display/Card",
  component: Card,
  subcomponents: { CardTitle, CardMetaItem },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  render: () => (
    <Card className="max-w-sm">
      <CardHeader>
        <CardTitle>Element-Statistik</CardTitle>
        <CardDescription>Letzte 30 Tage</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-on-surface-variant">1 284 Vorgänge, 92 % abgeschlossen.</p>
      </CardContent>
      <CardFooter className="justify-end">
        <Button variant="outline" size="sm">
          Details
        </Button>
      </CardFooter>
    </Card>
  ),
};

/**
 * `CardTitle size="sm"`: a card that names one section of a page, under the
 * page's own 24px title — 18px, so the section reads below the page (on a
 * phone the page title is 20px, the default card title would be larger).
 * The title still wraps; the default stays 24px.
 */
export const SectionTitle: Story = {
  render: () => (
    <div className="flex max-w-md flex-col gap-4">
      <PageHeader title="Transkription" />
      <Card>
        <CardHeader>
          <CardTitle asChild size="sm">
            <h2>Aufnahmen und Audiodateien</h2>
          </CardTitle>
          <CardDescription>Audiodateien hierher ziehen oder auswählen.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="m-0 text-on-surface-variant">Noch keine Dateien.</p>
        </CardContent>
      </Card>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const title = canvas.getByRole("heading", { level: 2 });
    await expect(getComputedStyle(title).fontSize).toBe("18px");
    await expect(getComputedStyle(title).fontWeight).toBe("600");
    const page = canvas.getByRole("heading", { level: 1 });
    await expect(parseFloat(getComputedStyle(page).fontSize)).toBeGreaterThan(18);
  },
};

/**
 * A clickable card in a grid: `interactive` colours the border on hover — the
 * card does not move. Keyboard users need a focusable element (link/button)
 * in the card.
 */
export const Interactive: Story = {
  render: () => (
    <div className="grid max-w-2xl grid-cols-2 gap-4">
      {["Element A", "Element B"].map((name) => (
        <Card key={name} interactive>
          <CardHeader>
            <CardTitle className="text-body-base">{name}</CardTitle>
            <CardDescription>Zuletzt aktiv vor 2 Std.</CardDescription>
          </CardHeader>
          <CardFooter>
            <Button variant="outline" size="sm">
              Öffnen
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  ),
};

/**
 * `interactive="fill"`: the flat hover of a nav row or a ghost button — the card takes the hover
 * fill, also on a tinted card (the tint gives way while it shows), and keeps it while a popover it
 * opens is open. Hover the cards.
 */
export const InteractiveFill: Story = {
  name: "Interactive fill",
  render: () => (
    <div className="grid max-w-2xl grid-cols-2 gap-4">
      <Card interactive="fill">
        <CardHeader>
          <CardTitle className="text-body-base">Plain</CardTitle>
          <CardDescription>Hover: the flat fill</CardDescription>
        </CardHeader>
      </Card>
      <Card interactive="fill" tint accentColor="var(--color-category-3)">
        <CardHeader>
          <CardTitle className="text-body-base">Tinted</CardTitle>
          <CardDescription>Hover: the fill over the tint</CardDescription>
        </CardHeader>
      </Card>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [plain, tinted] = Array.from(canvasElement.querySelectorAll<HTMLElement>("[data-slot=card]"));
    await expect(plain!.className).toContain("hover:bg-hover");
    await expect(tinted!.className).toContain("hover:bg-none");
  },
};

/** Step/callout card with a left accent border (`accent`). */
export const Accent: Story = {
  render: () => (
    <Card accent className="max-w-sm">
      <CardHeader>
        <CardTitle className="text-body-base">Schritt 1: Skript einbinden</CardTitle>
        <CardDescription>
          Fügen Sie das Snippet vor dem schließenden <code>&lt;/body&gt;</code> ein.
        </CardDescription>
      </CardHeader>
    </Card>
  ),
};

/** Card has no default padding — without sub-parts, set the padding yourself. */
export const PaddedContainer: Story = {
  render: () => (
    <Card className="max-w-sm p-6">
      <p>
        Card ohne Sub-Parts — Padding per <code>className=&quot;p-6&quot;</code>.
      </p>
    </Card>
  ),
};

/** A category pill on the hairline: opaque, outlined in the card's colour. */
function CategoryPill({ name }: { name: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--card-accent,var(--color-outline-variant))] bg-surface-container-lowest px-2 py-0.5 text-xs font-semibold text-on-surface">
      <span aria-hidden="true" className="size-2 rounded-full bg-[var(--card-accent)]" /> {name}
    </span>
  );
}

const topics = [
  { name: "Test", category: "Verwaltung", color: "var(--color-category-3)", files: 311, chats: 56 },
  { name: "FAQ Test 3", category: "KI", color: "var(--color-category-1)", files: 36, chats: 56 },
  { name: "Startseite E2E", category: null, color: undefined, files: 1, chats: 3 },
];

/**
 * The hairline card (developer mockup „Hairline", 30.10.2026) as a topic tile:
 * `CardBand` (title, star, ⋯ lit by a glow of `accentColor`), `CardHairline`
 * with the category on the rule, the meta block, and a `CardFooter` at the
 * bottom. Without a category the card has no `accentColor`: a faint primary
 * glow and a 1px rule in the border colour.
 */
export const Hairline: Story = {
  render: () => (
    <div className="grid max-w-5xl auto-rows-fr grid-cols-3 gap-6">
      {topics.map((topic) => (
        <Card key={topic.name} accentColor={topic.color ?? undefined} interactive>
          <CardBand>
            <CardTitle>{topic.name}</CardTitle>
            <Button variant="ghost" size="icon" aria-label="Zu Favoriten hinzufügen">
              <Star aria-hidden="true" className="size-4" />
            </Button>
            <ActionMenu label={`Aktionen: ${topic.name}`} actions={[{ label: "Umbenennen…", onSelect: () => {} }]} variant="ghost" />
          </CardBand>
          <CardHairline>{topic.category && <CategoryPill name={topic.category} />}</CardHairline>
          <CardContent>
            <CardMetaList>
              <CardMetaItem><Clock aria-hidden="true" /><CardMetaLabel>Genutzt</CardMetaLabel><CardMetaValue>vorgestern</CardMetaValue></CardMetaItem>
              <CardMetaItem><RefreshCw aria-hidden="true" /><CardMetaLabel>Aktualisiert</CardMetaLabel><CardMetaValue>vor 19 Stunden</CardMetaValue></CardMetaItem>
            </CardMetaList>
          </CardContent>
          <CardFooter>
            <Badge><FileText aria-hidden="true" className="size-3" /> {topic.files}</Badge>
            <Badge><MessageSquare aria-hidden="true" className="size-3" /> {topic.chats}</Badge>
            <Badge tone="neutral" className="ml-auto"><User aria-hidden="true" className="size-3" /> Privat</Badge>
          </CardFooter>
        </Card>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    // Without an accentColor the band still glows (in the primary colour), not
    // bare: an unresolved colour would make the gradient invalid (`none`).
    const neutral = within(canvasElement).getByText("Startseite E2E").closest("[data-slot=card]")!;
    await expect(getComputedStyle(neutral.querySelector("[data-slot=card-band]")!).backgroundImage).toContain("radial-gradient");
    // Its rule is 1px in the border colour: the fill under the top border stays empty.
    await expect(getComputedStyle(neutral.querySelector("[data-slot=card-hairline]")!, "::before").backgroundColor).toBe("rgba(0, 0, 0, 0)");
    // The title in the band is set in the body face, not the system UI font
    // Tailwind's `font-sans` falls back to without `--font-sans`. Oracle: the
    // `--font-body-base` token, resolved through a probe.
    const probe = document.createElement("span");
    probe.style.fontFamily = "var(--font-body-base)";
    canvasElement.appendChild(probe);
    const bodyFace = getComputedStyle(probe).fontFamily;
    probe.remove();
    const title = neutral.querySelector<HTMLElement>("[data-slot=card-title]")!;
    await expect(getComputedStyle(title).fontFamily).toBe(bodyFace);
  },
};

const GLOW_TOPICS = [
  { name: "Rollen-Test", category: "Verwaltung", color: "#1E3A8A" },
  { name: "Neuer Test", category: "HRZ", color: "#4A8FE7" },
  { name: "FAQ Test 3", category: "KI", color: "#E5B000" },
  { name: "Startseite E2E", category: null, color: undefined },
];

/**
 * The glow (developer mockup, 05.11.2026), light and dark side by side: the
 * band is the card's own surface, lit from the rule's lower left in the
 * card's colour, and the rule glows softly. A dark colour (navy) glows in its
 * lighter self (`cardGlowColor`); a card without a colour glows faintly in the
 * primary colour over a 1px rule.
 */
export const HairlineGlow: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      {(["light", "dark"] as const).map((theme) => (
        <div key={theme} data-theme={theme} className="grid grid-cols-4 gap-6 rounded-xl bg-background p-6">
          {GLOW_TOPICS.map((topic) => (
            <Card key={topic.name} accentColor={topic.color} interactive data-testid={`${theme}-${topic.name}`}>
              <CardBand>
                <CardTitle>{topic.name}</CardTitle>
                <Button variant="ghost" size="icon" aria-label="Zu Favoriten hinzufügen">
                  <Star aria-hidden="true" className="size-4" />
                </Button>
              </CardBand>
              <CardHairline>{topic.category && <CategoryPill name={topic.category} />}</CardHairline>
              <CardContent>
                <CardDescription className="flex items-center gap-2"><Clock aria-hidden="true" className="size-4" /> Genutzt <b className="text-on-surface">vor 7 Tagen</b></CardDescription>
              </CardContent>
              <CardFooter>
                <Badge tone="neutral" className="ml-auto"><User aria-hidden="true" className="size-3" /> Privat</Badge>
              </CardFooter>
            </Card>
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const band = (id: string) => getComputedStyle(c.getByTestId(id).querySelector("[data-slot=card-band]")!);
    const rule = (id: string) => getComputedStyle(c.getByTestId(id).querySelector("[data-slot=card-hairline]")!, "::before");
    for (const theme of ["light", "dark"]) {
      for (const topic of GLOW_TOPICS) {
        // Never a grey bar: the band's own colour is transparent, the glow is an image.
        await expect(band(`${theme}-${topic.name}`).backgroundColor).toBe("rgba(0, 0, 0, 0)");
        await expect(band(`${theme}-${topic.name}`).backgroundImage).toContain("radial-gradient");
      }
      // A coloured rule glows; the neutral one does not.
      await expect(rule(`${theme}-Neuer Test`).boxShadow).not.toBe("none");
      // (a transparent shadow serialises as `rgba(0, 0, 0, 0) …` or `oklch(… / 0) …`).
      await expect(rule(`${theme}-Startseite E2E`).boxShadow).toMatch(/^(none|rgba\(0, 0, 0, 0\)|oklch\([^)]*\/ 0\))/);
    }
  },
};

const LEGIBLE_SAMPLES = [
  { name: "Weiß", color: "#FFFFFF" },
  { name: "Schwarz", color: "#000000" },
  { name: "Gelb", color: "#FACF37" },
  { name: "Blau", color: "#0056B3" },
];

/** OKLCH lightness of a computed colour (browsers report `oklch(...)` for these). */
const lightness = (css: string) => Number(/oklch\(([\d.e-]+)/.exec(css)?.[1] ?? NaN);

/**
 * A free colour that would vanish on the card is inverted (`legibleColor`):
 * white turns black on the light card, black turns white on the dark one; the
 * icon tile's glyph is black or white, whichever reads (`--card-on-accent`).
 */
export const LegibleAccent: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      {(["light", "dark"] as const).map((theme) => (
        <div key={theme} data-theme={theme} data-testid={theme} className="grid grid-cols-4 gap-4 rounded-xl bg-surface p-4">
          {LEGIBLE_SAMPLES.map((s) => (
            <Card key={s.name} accentColor={s.color} data-testid={`${theme}-${s.name}`}>
              <CardBand><CardTitle>{s.name}</CardTitle></CardBand>
              <CardHairline>
                <span
                  data-testid={`${theme}-${s.name}-tile`}
                  className="flex size-9 items-center justify-center rounded-[var(--ui-radius-tile)] bg-[var(--card-accent)] text-[var(--card-on-accent)] ring-4 ring-surface-container-lowest"
                >
                  <User aria-hidden="true" className="size-[18px]" />
                </span>
              </CardHairline>
              <CardContent><CardDescription>{s.color}</CardDescription></CardContent>
            </Card>
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const rule = (id: string) =>
      lightness(getComputedStyle(c.getByTestId(id).querySelector("[data-slot=card-hairline]")!, "::before").backgroundColor);
    // onColor resolves to `color(srgb-linear 1 1 1)` (white) or `… 0 0 0` (black).
    const glyph = (id: string) => Number(getComputedStyle(c.getByTestId(`${id}-tile`)).color.match(/srgb-linear ([\d.]+)/)?.[1]);
    // White on the light card: inverted to black, with a white glyph.
    await expect(rule("light-Weiß")).toBeLessThan(0.1);
    await expect(glyph("light-Weiß")).toBe(1);
    // Black on the dark card: inverted to white, with a black glyph.
    await expect(rule("dark-Schwarz")).toBeGreaterThan(0.9);
    await expect(glyph("dark-Schwarz")).toBe(0);
    // Colours that read stay as they are; yellow takes a black glyph.
    await expect(rule("light-Schwarz")).toBeLessThan(0.01);
    await expect(rule("dark-Weiß")).toBeGreaterThan(0.99);
    await expect(rule("light-Blau")).toBeCloseTo(0.47, 1);
    await expect(rule("light-Gelb")).toBeCloseTo(0.87, 1);
    await expect(glyph("light-Gelb")).toBe(0);
    await expect(glyph("light-Blau")).toBe(1);
  },
};

/**
 * Raised contrast (`data-contrast` `medium` or `more`, AppearanceProvider):
 * the band's tint is solid instead of a glow.
 */
export const HairlineContrast: Story = {
  render: () => (
    <div className="grid max-w-4xl grid-cols-3 gap-6">
      {(["normal", "medium", "more"] as const).map((contrast) => (
        <div key={contrast} data-contrast={contrast} className="flex flex-col gap-2">
          <span className="text-sm text-on-surface-variant">{contrast}</span>
          <Card accentColor="#EE4589" data-testid={`card-${contrast}`}>
            <CardBand><CardTitle>Einführung in die Statistik</CardTitle></CardBand>
            <CardHairline />
            <CardContent><CardDescription>Kontrast: {contrast}</CardDescription></CardContent>
          </Card>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const band = (contrast: string) =>
      getComputedStyle(c.getByTestId(`card-${contrast}`).querySelector("[data-slot=card-band]")!);
    await expect(band("normal").backgroundImage).toContain("radial-gradient");
    await expect(band("normal").backgroundColor).toBe("rgba(0, 0, 0, 0)");
    for (const contrast of ["medium", "more"]) {
      await expect(band(contrast).backgroundImage).toBe("none");
      // The card's colour, solid: not transparent.
      await expect(band(contrast).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    }
  },
};

/**
 * Reduced colours (`data-colors="reduced"`, AppearanceProvider): the band has
 * no tint at any contrast; the rule keeps the card's colour.
 */
export const HairlineReducedColors: Story = {
  render: () => (
    <div data-colors="reduced" className="grid max-w-4xl grid-cols-2 gap-6">
      {(["normal", "medium"] as const).map((contrast) => (
        <div key={contrast} data-contrast={contrast} className="flex flex-col gap-2">
          <span className="text-sm text-on-surface-variant">{contrast}</span>
          <Card accentColor="#EE4589" data-testid={`card-${contrast}`}>
            <CardBand><CardTitle>Einführung in die Statistik</CardTitle></CardBand>
            <CardHairline />
            <CardContent><CardDescription>Farben: reduziert</CardDescription></CardContent>
          </Card>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    for (const contrast of ["normal", "medium"]) {
      const card = c.getByTestId(`card-${contrast}`);
      const band = getComputedStyle(card.querySelector("[data-slot=card-band]")!);
      await expect(band.backgroundImage).toBe("none");
      await expect(band.backgroundColor).toBe("rgba(0, 0, 0, 0)");
      // The rule keeps the colour.
      await expect(getComputedStyle(card.querySelector("[data-slot=card-hairline]")!, "::before").backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    }
  },
};

/**
 * A long title stays on one line and ends in an ellipsis, as plain text and as
 * a button in the title (a `ScrollingText`), so the band — and with it the
 * rule — is at the same height on every card of a grid. Rest the pointer on a
 * card (or focus the button): after a short pause the title scrolls to its end.
 */
export const HairlineLongTitle: Story = {
  render: () => (
    <div className="grid max-w-3xl grid-cols-3 gap-6">
      <Card accentColor="var(--color-category-1)" data-testid="short">
        <CardBand><CardTitle>FAQ Test 3</CardTitle></CardBand>
        <CardHairline><CategoryPill name="KI" /></CardHairline>
        <CardContent />
      </Card>
      <Card accentColor="var(--color-category-3)" data-testid="long">
        <CardBand>
          <CardTitle>Briefing-Tool Selbstbericht Systemakkreditierung</CardTitle>
          <Button variant="ghost" size="icon" aria-label="Zu Favoriten hinzufügen">
            <Star aria-hidden="true" className="size-4" />
          </Button>
        </CardBand>
        <CardHairline><CategoryPill name="HRZ" /></CardHairline>
        <CardContent />
      </Card>
      <Card data-testid="button">
        <CardBand>
          <CardTitle>
            <ScrollingText asChild>
              <button type="button">Einführungsveranstaltungsverzeichnisübersicht</button>
            </ScrollingText>
          </CardTitle>
        </CardBand>
        <CardHairline />
        <CardContent />
      </Card>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const band = (id: string) => c.getByTestId(id).querySelector<HTMLElement>("[data-slot=card-band]")!;
    const title = (id: string) => c.getByTestId(id).querySelector<HTMLElement>("[data-slot=card-title]")!;
    // Oracle: the short title's band, measured in the same frame.
    const height = band("short").getBoundingClientRect().height;
    for (const id of ["long", "button"]) {
      await expect(Math.abs(band(id).getBoundingClientRect().height - height)).toBeLessThanOrEqual(0.5);
      await expect(title(id).getBoundingClientRect().height).toBe(title("short").getBoundingClientRect().height);
      // The title stays inside its band: nothing runs under the controls or out of the card.
      await expect(title(id).getBoundingClientRect().right).toBeLessThanOrEqual(band(id).getBoundingClientRect().right);
    }
    // Both long titles are in fact cut — the text is wider than its box.
    await expect(title("long").scrollWidth).toBeGreaterThan(title("long").clientWidth);
    const button = title("button").querySelector("button")!;
    await expect(button.scrollWidth).toBeGreaterThan(button.clientWidth);
    // Holding the focus (as under a resting pointer) it scrolls until its end
    // is in view: moved left by exactly what did not fit. Back at once on blur.
    const overflow = button.scrollWidth - button.clientWidth;
    // The pace is not under test: the run would take as long as the text is wide.
    const quick = () => {
      button.style.setProperty("--scrolling-text-delay", "0ms");
      button.style.setProperty("--scrolling-text-duration", "0.2s");
    };
    // The browser's pointer may rest on this card (where another story left
    // it): the line is then on its way already. Bring it back first.
    quick();
    button.style.setProperty("--scrolling-text-overflow", "0px");
    await waitFor(() => expect(parseFloat(getComputedStyle(button).textIndent)).toBe(0));
    button.focus();
    quick();
    await waitFor(() => expect(parseFloat(getComputedStyle(button).textIndent)).toBeCloseTo(-overflow, 0), { timeout: 5000 });
    // The text's own box now ends inside the button: its last letter is in view.
    const text = document.createRange();
    text.selectNodeContents(button);
    await expect(text.getBoundingClientRect().right).toBeLessThanOrEqual(button.getBoundingClientRect().right + 1);
    button.blur();
    // Under a resting pointer the line rightly stays at its end.
    if (!button.closest("[data-slot=card]")!.matches(":hover")) {
      await waitFor(() => expect(parseFloat(getComputedStyle(button).textIndent)).toBe(0));
    }
  },
};

/** The catalog card („Entdecken"): the same parts, a description and the facts line. */
export const HairlineCatalog: Story = {
  render: () => (
    <div className="grid max-w-3xl grid-cols-2 gap-6">
      <Card accentColor="var(--color-category-1)" interactive>
        <CardBand>
          <CardTitle>Discovery Test</CardTitle>
          <Button variant="ghost" size="icon" aria-label="Abonnieren"><Star aria-hidden="true" className="size-4" /></Button>
        </CardBand>
        <CardHairline><CategoryPill name="KI" /></CardHairline>
        <CardContent>
          <CardDescription className="line-clamp-3">
            Frage mich alles, was du über deine Quellen wissen möchtest. Ich kann dir helfen, Zusammenfassungen zu
            erstellen, Informationen zu finden und Ideen zu synthetisieren.
          </CardDescription>
        </CardContent>
        <CardFooter>
          <CardMeta>
            <Badge><FileText aria-hidden="true" className="size-3" /> 2 Dokumente</Badge>
            <span>Stand 27.10.2026</span>
          </CardMeta>
        </CardFooter>
      </Card>
      <Card interactive>
        <CardBand>
          <CardTitle>Bibliothek FAQ</CardTitle>
          <Button variant="ghost" size="icon" aria-label="Abonnieren"><Star aria-hidden="true" className="size-4" /></Button>
        </CardBand>
        <CardHairline />
        <CardContent>
          <CardDescription>Öffnungszeiten, Ausleihe und Fernleihe – kurz erklärt.</CardDescription>
        </CardContent>
        <CardFooter>
          <CardMeta>
            <Badge><FileText aria-hidden="true" className="size-3" /> 9 Dokumente</Badge>
            <span>Stand 02.10.2026</span>
          </CardMeta>
        </CardFooter>
      </Card>
    </div>
  ),
};

/**
 * A list row: `accent` draws the left bar in `accentColor`, `tint` fades the
 * colour in from that edge. Without a category the bar is grey and there is no
 * tint (`cardNeutralAccent` as `accentColor`, `tint` off).
 */
/**
 * The card's facts as `CardMetaItem`s: an icon, a muted label, the value. In a
 * `CardMetaList` one per line; the role line (JustRAG „Geteiltes Wissen")
 * is `tone="primary"`: icon and value in the primary colour. A value too long for the card ends in an
 * ellipsis while its label keeps its width. In a `CardMeta` the same items
 * sit side by side.
 */
export const HairlineMetaItems: Story = {
  render: () => (
    <div className="grid max-w-5xl grid-cols-1 gap-6 sm:grid-cols-3">
      <Card interactive>
        <CardBand>
          <CardTitle>Test Verwalten</CardTitle>
          <ActionMenu label="Aktionen: Test Verwalten" actions={[{ label: "Umbenennen…", onSelect: () => {} }]} variant="ghost" />
        </CardBand>
        <CardHairline />
        <CardContent>
          <CardMetaList>
            <CardMetaItem tone="primary" data-testid="role">
              <Shield aria-hidden="true" />
              <CardMetaLabel>Du bist</CardMetaLabel>
              <CardMetaValue>Admin</CardMetaValue>
            </CardMetaItem>
            <CardMetaItem><Clock aria-hidden="true" /><CardMetaLabel>Genutzt</CardMetaLabel><CardMetaValue>vor 2 Stunden</CardMetaValue></CardMetaItem>
            <CardMetaItem data-testid="long-owner">
              <User aria-hidden="true" />
              <CardMetaLabel>von</CardMetaLabel>
              <CardMetaValue>Maximiliane Mustermann-Schönberg-Wittelsbach</CardMetaValue>
            </CardMetaItem>
          </CardMetaList>
        </CardContent>
        <CardFooter>
          <Badge className="ml-auto"><User aria-hidden="true" className="size-3" /> Geteilt (2)</Badge>
        </CardFooter>
      </Card>
      <Card>
        <CardBand><CardTitle>Facts in a row</CardTitle></CardBand>
        <CardHairline />
        <CardContent>
          <CardMeta>
            <CardMetaItem><FileText aria-hidden="true" /><CardMetaValue>12</CardMetaValue><CardMetaLabel>Quellen</CardMetaLabel></CardMetaItem>
            <CardMetaItem><MessageSquare aria-hidden="true" /><CardMetaValue>4</CardMetaValue><CardMetaLabel>Chats</CardMetaLabel></CardMetaItem>
          </CardMeta>
        </CardContent>
      </Card>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // The icon is 16px and the label stays whole; the long line is cut to
    // the card's width (oracle: the browser's own scroll metrics and boxes).
    const item = canvas.getByTestId("long-owner");
    const icon = item.querySelector("svg")!;
    await expect(icon.getBoundingClientRect().width).toBe(16);
    await expect(item.scrollWidth).toBeGreaterThan(item.clientWidth);
    const label = item.querySelector<HTMLElement>("[data-slot=card-meta-label]")!;
    await expect(label.getBoundingClientRect().right).toBeLessThanOrEqual(item.getBoundingClientRect().right);
    await expect(item.getBoundingClientRect().right).toBeLessThanOrEqual(item.closest("[data-slot=card]")!.getBoundingClientRect().right);
    // Icon and text share one 16px line, the text centred on the icon.
    const text = label.getBoundingClientRect();
    const iconBox = icon.getBoundingClientRect();
    await expect(item.getBoundingClientRect().height).toBe(16);
    await expect(Math.abs(text.top + text.height / 2 - (iconBox.top + iconBox.height / 2))).toBeLessThanOrEqual(1);
    // Copying a line gives one line of text with a space between label and
    // value, in either order (oracle: the browser's own selection).
    const copied = (node: Element) => {
      const selection = window.getSelection()!;
      selection.selectAllChildren(node);
      const result = selection.toString();
      selection.removeAllRanges();
      return result;
    };
    await expect(copied(canvas.getByText("vor 2 Stunden").parentElement!)).toBe("Genutzt vor 2 Stunden");
    await expect(copied(canvas.getByText("Quellen").parentElement!)).toBe("12 Quellen");
    // tone="primary" colours icon and value alike and leaves the label muted
    // (oracle: the primary token, resolved through a probe).
    const probe = document.createElement("span");
    probe.style.color = "var(--color-primary)";
    canvasElement.appendChild(probe);
    const primary = getComputedStyle(probe).color;
    probe.remove();
    const role = canvas.getByTestId("role");
    await expect(getComputedStyle(role.querySelector("svg")!).color).toBe(primary);
    await expect(getComputedStyle(role.querySelector("[data-slot=card-meta-value]")!).color).toBe(primary);
    await expect(getComputedStyle(role.querySelector("[data-slot=card-meta-label]")!).color).not.toBe(primary);
  },
};

export const Row: Story = {
  render: () => (
    <div className="flex max-w-4xl flex-col gap-2">
      {topics.map((topic) => (
        <Card
          key={topic.name}
          accent
          tint={!!topic.color}
          accentColor={topic.color ?? cardNeutralAccent}
          className="flex items-center gap-4 px-5 py-3"
        >
          <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
            <span className="font-semibold">{topic.name}</span>
            {topic.category && <CategoryPill name={topic.category} />}
          </div>
          <Badge><FileText aria-hidden="true" className="size-3" /> {topic.files}</Badge>
          <Badge><MessageSquare aria-hidden="true" className="size-3" /> {topic.chats}</Badge>
        </Card>
      ))}
    </div>
  ),
};

/**
 * `CardStrip`: rows across the whole card. A plain strip at the head names the content (`Eyebrow`
 * as the card's heading), a raised band holds a control, the foot is `divider="top"` in the muted
 * tone. The strips are flush with the card's edges; the first and the last take the card's rounded
 * corners, without `overflow-hidden` on the card. The `CardContent` between them keeps the card's
 * inset on top, below the strip's hairline.
 */
export const Strips: Story = {
  render: () => (
    <Card className="max-w-xl">
      <CardStrip>
        <Eyebrow asChild>
          <h2>Vorschau</h2>
        </Eyebrow>
      </CardStrip>
      <CardStrip tone="raised" size="sm">
        <div className="h-10 rounded-md bg-surface-container-highest" />
      </CardStrip>
      <CardContent><CardDescription>Der Inhalt der Karte steht zwischen den Streifen.</CardDescription></CardContent>
      <CardStrip divider="top" tone="muted" className="flex items-center justify-between gap-3">
        <Eyebrow tone="muted">Herunterladen als</Eyebrow>
        <Button size="sm">Herunterladen</Button>
      </CardStrip>
    </Card>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 2, name: "Vorschau" })).toBeInTheDocument();
    const card = canvasElement.querySelector<HTMLElement>("[data-slot=card]");
    if (!card) throw new Error("no card");
    const strips = Array.from(canvasElement.querySelectorAll<HTMLElement>("[data-slot=card-strip]"));
    await expect(strips).toHaveLength(3);
    // Flush with the card: as wide as its inner box (the card's 1px border on each side).
    const inner = card.getBoundingClientRect().width - 2;
    for (const strip of strips) await expect(Math.round(strip.getBoundingClientRect().width)).toBe(Math.round(inner));
    // The first strip takes the card's top corners, the last its bottom corners; a strip between
    // them stays square. No overflow-hidden needed.
    const radius = getComputedStyle(card).borderTopLeftRadius;
    await expect(radius).not.toBe("0px");
    await expect(getComputedStyle(strips[0]!).borderTopLeftRadius).toBe(radius);
    await expect(getComputedStyle(strips[0]!).borderBottomLeftRadius).toBe("0px");
    await expect(getComputedStyle(strips[1]!).borderTopLeftRadius).toBe("0px");
    await expect(getComputedStyle(strips[2]!).borderBottomRightRadius).toBe(radius);
    await expect(getComputedStyle(card).overflow).toBe("visible");
    // The content after a strip keeps the card's inset on top, below the hairline.
    const content = canvasElement.querySelector<HTMLElement>("[data-slot=card-content]")!;
    await expect(getComputedStyle(content).paddingTop).toBe("24px");
    // The muted strip is the hover tone itself: inside it the hover is one step above (hover-raised),
    // so a hovered control on it stays visible.
    // The fill a hovered outline/ghost control paints (`bg-hover`, `var(--color-hover)`), resolved inside
    // the strip, against the one-step tone (`hover-raised`) and the strip's own background.
    const muted = strips[2]!;
    const fill = (host: HTMLElement, value: string) => {
      const probe = document.createElement("div");
      probe.style.background = value;
      host.append(probe);
      const colour = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return colour;
    };
    const hovered = fill(muted, "var(--color-hover)");
    await expect(hovered).toBe(fill(document.body, "var(--color-hover-raised)"));
    await expect(hovered).not.toBe(getComputedStyle(muted).backgroundColor);
  },
};

const columns = [
  { name: "Offen", rows: [["Login-Seite", "Formular und Validierung"], ["Suche", "Filter nach Datum"]] },
  { name: "In Arbeit", rows: [["Export", "CSV und PDF"]] },
  { name: "Prüfung", rows: [["Benachrichtigungen", "E-Mail bei neuen Kommentaren"]] },
  { name: "Erledigt", rows: [["Profil", "Bild und Anzeigename"], ["Hilfe", "Erste Schritte"]] },
  { name: "Archiv", rows: [] as string[][] },
];

/**
 * `size="sm"`: the parts' side inset is 12px instead of 24px — a card in a narrow column, here the
 * five columns of a board. Each column is a `Card` with a `CardStrip` as its head and a
 * `CardContent` with the rows; the strip, the content and the rows' edges line up at 12px. The
 * strip's top and bottom inset is its own `size`.
 */
export const Compact: Story = {
  render: () => (
    <div className="grid grid-cols-[repeat(5,minmax(10rem,1fr))] gap-3 overflow-x-auto">
      {columns.map((column, index) => (
        <Card key={column.name} size="sm">
          <CardStrip tone={index === 1 ? "raised" : "muted"} size="sm">
            <Eyebrow asChild>
              <h2>
                {column.name} · {column.rows.length}
              </h2>
            </Eyebrow>
          </CardStrip>
          <CardContent>
            <ItemGroup className="gap-2">
              {column.rows.map(([title, description]) => (
                <Item key={title} size="sm" variant="outline">
                  <ItemContent>
                    <ItemTitle>{title}</ItemTitle>
                    <ItemDescription>{description}</ItemDescription>
                  </ItemContent>
                </Item>
              ))}
            </ItemGroup>
          </CardContent>
        </Card>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const card = canvasElement.querySelector<HTMLElement>("[data-slot=card]")!;
    await expect(card).toHaveAttribute("data-size", "sm");
    const strip = card.querySelector<HTMLElement>("[data-slot=card-strip]")!;
    const content = card.querySelector<HTMLElement>("[data-slot=card-content]")!;
    // 12px on every side of the content, the strip's sides too.
    for (const side of ["Left", "Right", "Top", "Bottom"] as const)
      await expect(getComputedStyle(content)[`padding${side}`]).toBe("12px");
    await expect(getComputedStyle(strip).paddingLeft).toBe("12px");
    await expect(getComputedStyle(strip).paddingRight).toBe("12px");
    // The strip's tinted fill follows the card's corners.
    await expect(getComputedStyle(strip).borderTopLeftRadius).toBe(getComputedStyle(card).borderTopLeftRadius);
  },
};
