import { useLayoutEffect, useState, type ReactNode } from "react";
import { expect, userEvent, within } from "storybook/test";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AppShellSidePanel } from "../../components/app-shell";
import { Button } from "../../components/button";
import { ChatStage } from "../../components/chat-stage";
import * as chatStageStories from "../../components/chat-stage.stories";

/* ---------------------------------------------------------------------------
 * Helpers shared by the shell's story pages — `Examples/JLU Atlas/App shell`,
 * `… /On a phone`, `… /In the desktop app`, `… /Settings` and
 * `Templates/Native shell` all render the same `AppShellLayout` and measure it
 * the same way. Not part of the package: `src/test` is excluded from the type
 * build.
 * ------------------------------------------------------------------------- */

/**
 * The chrome row itself: the shell's `banner` landmark. Found by its role and
 * not by a class — `h-14` is exactly the claim checked here, and a selector
 * `.h-14` would be green even if the utility compiled to nothing.
 */
export const bar = (canvasElement: HTMLElement) =>
  canvasElement.querySelector("header") as HTMLElement;

/**
 * **56px, in every combination** (label only / search only / actions only /
 * everything / nothing). The number is not a measure read off this code but
 * the published geometry contract of this row: JustRAG positions its toasts
 * below it with `top: 68px` = 56 + 12 and measures the same 56 in a Chromium
 * test of its own (`AppShellGeometry` in HomeView.stories.tsx).
 */
export async function expectBarHeight(canvasElement: HTMLElement) {
  await expect(getComputedStyle(bar(canvasElement)).height).toBe("56px");
}

/** Sub-pixel slack for "touches but does not overlap". */
export const EDGE_SLACK = 0.5;

/** Portalled layers (menu, dialog) render into `<body>`, outside the canvas. */
export const page = (canvasElement: HTMLElement) => within(canvasElement.ownerDocument.body);

/**
 * The chat column of the topic view: `ChatStage` with the args of its own
 * `Conversation` story. Spread rather than `composeStories`, on purpose — that
 * story's meta decorator pins the stage to a 560px box for its own canvas,
 * and in the shell the stage has to fill `<main>` instead.
 */
export function ChatPage() {
  return <ChatStage {...chatStageStories.default.args} {...chatStageStories.Conversation.args} />;
}

/**
 * The native stories set `data-shell` / `data-titlebar` on `<html>` — the
 * document, not the story. On the Docs page every story shares one document,
 * so inline they would turn every other shell on the page native too (the
 * brand of `Overview` slid 100px to the right, behind the window controls).
 * In its own iframe each keeps its attributes to itself.
 */
export const OWN_IFRAME_IN_DOCS = { docs: { story: { inline: false, iframeHeight: 640 } } };

/** Alpha of a computed colour: 1 for `rgb(…)`, the last component otherwise. */
export const alphaOf = (color: string): number => {
  const match = /(?:\/|,)\s*([\d.]+)\)$/.exec(color);
  return color.startsWith("rgb(") || !match ? 1 : Number(match[1]);
};

/** The panel's texts: the Atlas screens' German by default, the neutral stories pass their own. */
export interface SidePanelText {
  label: string;
  show: string;
  hide: string;
  tabList: string;
  resize: string;
  add: string;
  tabs: { id: string; title: string; closeLabel: string; content: string }[];
}

const ATLAS_SIDE_PANEL: SidePanelText = {
  label: "Seitenbereich",
  show: "Seitenbereich einblenden",
  hide: "Seitenbereich ausblenden",
  tabList: "Geöffnete Inhalte",
  resize: "Breite des Seitenbereichs ändern",
  add: "Inhalt öffnen",
  tabs: [
    {
      id: "po",
      title: "Prüfungsordnung, § 12",
      closeLabel: "Prüfungsordnung, § 12 schließen",
      content: "Die Masterarbeit ist binnen sechs Monaten nach der Ausgabe des Themas abzugeben.",
    },
    {
      id: "hb",
      title: "Modulhandbuch",
      closeLabel: "Modulhandbuch schließen",
      content: "Modul 12: Abschlussmodul, 30 Leistungspunkte.",
    },
  ],
};

/** What a page declares beside itself: tabs it opened, state it keeps. */
export const SidePanelDemo = ({
  initiallyOpen = true,
  text = ATLAS_SIDE_PANEL,
}: {
  initiallyOpen?: boolean;
  text?: SidePanelText;
}) => {
  const [isOpen, setOpen] = useState(initiallyOpen);
  const [tabs, setTabs] = useState(text.tabs);
  const [activeTabId, setActive] = useState<string | null>(text.tabs[0].id);
  const [width, setWidth] = useState(400);
  return (
    <AppShellSidePanel
      label={text.label}
      isOpen={isOpen}
      onOpenChange={setOpen}
      expandLabel={text.show}
      collapseLabel={text.hide}
      tabs={tabs}
      activeTabId={activeTabId}
      onTabChange={setActive}
      onTabClose={(id) => {
        const rest = tabs.filter((tab) => tab.id !== id);
        setTabs(rest);
        if (id === activeTabId) setActive(rest[0]?.id ?? null);
        if (rest.length === 0) setOpen(false);
      }}
      tabListLabel={text.tabList}
      width={width}
      resize={{ minWidth: 320, maxWidth: 720, onWidthChange: setWidth, label: text.resize }}
      launchers={[
        ...text.tabs.map(({ id, title }) => ({ id, label: title })),
        { id: "browser", label: "Browser", disabled: true },
      ]}
      onLaunch={(id) => {
        const tab = text.tabs.find((candidate) => candidate.id === id);
        if (!tab) return;
        if (!tabs.some((open) => open.id === id)) setTabs([...tabs, tab]);
        setActive(id);
      }}
      addLabel={text.add}
    >
      <div className="min-h-0 flex-1 overflow-y-auto p-4 text-sm">
        {text.tabs.find((tab) => tab.id === activeTabId)?.content}
      </div>
    </AppShellSidePanel>
  );
};

const ATLAS_NAMES = {
  panel: ATLAS_SIDE_PANEL.label,
  hidePanel: ATLAS_SIDE_PANEL.hide,
  card: "Quellen",
  showCard: "Quellen ausklappen",
  hideCard: "Quellen einklappen",
};

/** The panel and the floating card side by side: neither covers the other. */
export const expectPanelBesideCard = async (canvas: ReturnType<typeof within>, canvasElement: HTMLElement, names = ATLAS_NAMES) => {
  const column = await canvas.findByRole("complementary", { name: names.panel });
  const box = column.getBoundingClientRect();
  const content = canvasElement.querySelector("[data-slot='app-shell-content']") as HTMLElement;
  const frame = content.parentElement!.parentElement!.getBoundingClientRect();
  const main = canvas.getByRole("main").getBoundingClientRect();
  // Where the panel leaves the card no room beside the page, the card has
  // closed (rule 4); asked for again, it lies over the page.
  const reopen = within(bar(canvasElement)).queryByRole("button", { name: names.showCard });
  if (reopen) await userEvent.click(reopen);
  const card = (await canvas.findByRole("complementary", { name: names.card })).getBoundingClientRect();
  // A column of the frame: full height, at the end edge, the main area before it.
  await expect(box.width).toBe(400);
  await expect(box.top).toBeCloseTo(frame.top, 0);
  await expect(box.bottom).toBeCloseTo(frame.bottom, 0);
  await expect(box.right).toBeCloseTo(frame.right, 0);
  await expect(main.right).toBeCloseTo(box.left, 0);
  // The card floats over the main area and stops before the panel; so does its toggle.
  await expect(card.width).toBeGreaterThan(0);
  await expect(card.right).toBeLessThan(box.left);
  const cardToggle = within(bar(canvasElement)).getByRole("button", { name: names.hideCard });
  await expect(cardToggle.getBoundingClientRect().right).toBeLessThan(box.left);
  // The strip is level with the bar; the panel's toggle is its last control,
  // in the frame's top end corner.
  const strip = column.querySelector("[data-slot='app-shell-side-panel-strip']") as HTMLElement;
  await expect(strip.getBoundingClientRect().height).toBe(56);
  await expect(strip.getBoundingClientRect().top).toBeCloseTo(bar(canvasElement).getBoundingClientRect().top, 0);
  const toggle = within(column).getByRole("button", { name: names.hidePanel });
  await expect(frame.right - toggle.getBoundingClientRect().right).toBeCloseTo(8, 0);
  return { column, strip, frame };
};

/**
 * History buttons as an app would hang them into `titlebarControls`. A native
 * story also passes the small logo, as the reference consumer does: the header
 * row's minimum width is sized for it.
 */
export function HistoryControls({ back, forward }: { back: string; forward: string }) {
  return (
    <>
      <Button variant="ghost" size="icon" aria-label={back}>
        <ChevronLeft size={20} aria-hidden="true" />
      </Button>
      <Button variant="ghost" size="icon" aria-label={forward}>
        <ChevronRight size={20} aria-hidden="true" />
      </Button>
    </>
  );
}

/**
 * Stands in for the Electron host of „Native shell": sets the two `<html>`
 * attributes the preload would set, paints a neutral gray where the OS material
 * would be (the column over it stays transparent), and draws three dots where macOS puts the window controls.
 */
export function NativeShellHost({
  children,
  titlebar = "inset",
}: {
  children: ReactNode;
  /** `hidden`: full screen, where the window controls are gone. */
  titlebar?: "inset" | "hidden";
}) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.shell = "native";
    root.dataset.titlebar = titlebar;
    return () => {
      delete root.dataset.shell;
      delete root.dataset.titlebar;
    };
  }, [titlebar]);
  return (
    <div className="relative bg-surface-container-high">
      {titlebar === "inset" && (
        <div
          aria-hidden="true"
          data-slot="window-controls"
          className="pointer-events-none absolute top-5.5 left-4.75 z-30 flex gap-2"
        >
          <span className="size-3 rounded-full bg-on-surface-variant/50" />
          <span className="size-3 rounded-full bg-on-surface-variant/50" />
          <span className="size-3 rounded-full bg-on-surface-variant/50" />
        </div>
      )}
      {children}
    </div>
  );
}
