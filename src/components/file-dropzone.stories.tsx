import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, waitFor } from "storybook/test";
import { Button } from "./button";
import { FileDropzone, type FileDropzoneOwnDragProps } from "./file-dropzone";

/**
 * A drop target for files. JLURAG shows it in an empty sources panel and over
 * the whole window while files are dragged in (`useWindowFileDrag`).
 */
const meta = {
  title: "Components/Files/FileDropzone",
  component: FileDropzone,
  parameters: { layout: "padded" },
  args: {
    title: "Dateien hier ablegen",
    hint: "PDF, DOCX, XLSX, TXT – bis 50 MB",
    onFiles: fn(),
    onBrowse: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-96">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<FileDropzoneOwnDragProps>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A drag event carrying `files`, as the browser sends it. */
function dragEvent(type: string, files: File[]) {
  const data = new DataTransfer();
  for (const file of files) data.items.add(file);
  return new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: data });
}

/**
 * **The dropzone on the card surface**, with `onBrowse` as its keyboard path.
 *
 * `play` (Chromium), oracles in brackets:
 * 1. it is a named button, and Enter opens the picker [ARIA `button`; the
 *    `onBrowse` call count];
 * 2. files dragged over it highlight it, and leaving clears that
 *    [`data-over`];
 * 3. a drop hands over exactly the dropped files [the `onFiles` call].
 */
export const Default: Story = {
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const zone = canvas.getByRole("button", { name: /Dateien hier ablegen/ });
    zone.focus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onBrowse).toHaveBeenCalledTimes(1);

    const file = new File(["Prüfungsordnung"], "Pruefungsordnung.txt", { type: "text/plain" });
    const target = canvasElement.querySelector<HTMLElement>("[data-slot='file-dropzone']")!;
    // React applies the state after the event, so the attribute is awaited.
    target.dispatchEvent(dragEvent("dragenter", [file]));
    await waitFor(() => expect(target).toHaveAttribute("data-over"));
    target.dispatchEvent(dragEvent("dragleave", [file]));
    await waitFor(() => expect(target).not.toHaveAttribute("data-over"));

    target.dispatchEvent(dragEvent("dragenter", [file]));
    target.dispatchEvent(dragEvent("drop", [file]));
    await waitFor(() => expect(args.onFiles).toHaveBeenCalledTimes(1));
    const dropped = (args.onFiles as ReturnType<typeof fn>).mock.calls[0][0] as File[];
    await expect(dropped.map((f) => f.name)).toEqual(["Pruefungsordnung.txt"]);
    await waitFor(() => expect(target).not.toHaveAttribute("data-over"));
  },
};

/**
 * **`variant="translucent"`** over a coloured page glow: the fill lets the
 * colour through. Without `onBrowse` the zone is not a button — drop only,
 * so an upload button beside it is the keyboard path.
 *
 * `play` oracle: no button role [ARIA].
 */
export const Translucent: Story = {
  args: { variant: "translucent", onBrowse: undefined },
  decorators: [
    (Story) => (
      <div className="bg-linear-to-br from-primary-container to-tertiary-container p-6">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("button")).toBeNull();
  },
};

/**
 * `layout="inline"` with a controlled `over`: a slim zone that takes a
 * toolbar row's place while the app's own drag runs (JustRAG's file library:
 * „Hier ablegen für einen neuen Ordner"). The app spreads its drag
 * controller's handlers onto it; the zone only shows `over`.
 *
 * `play` oracle: one row, highlighted [this story's args].
 */
export const InlineControlled: Story = {
  render: () => <FileDropzone layout="inline" over title="Hier ablegen für einen neuen Ordner" />,
  play: async ({ canvasElement }) => {
    const zone = canvasElement.querySelector<HTMLElement>("[data-slot=file-dropzone]")!;
    await expect(zone).toHaveAttribute("data-over");
    await expect(zone).toHaveAttribute("data-layout", "inline");
  },
};

/**
 * **The page's main drop area**, as on ki-chat's transcript page: `size="lg"` (40px inset, 48px
 * icon, 18px title) and an `action` button under the
 * title. With an `action` the zone is not a button: a click on its empty area opens the picker
 * for the pointer, the button is the keyboard path.
 *
 * `play` oracles: the zone has no button role of its own, only the action [ARIA]; a click on the
 * action opens the picker once, not twice [`onBrowse` call count]; a click on the empty area opens
 * it as well [`onBrowse`].
 */
export const LargeWithAction: Story = {
  args: {
    size: "lg",
    title: "Dokumente hierher ziehen, oder",
    hint: (
      <>
        Wir unterstützen .mp3, .wav, .m4a und .ogg.
        <br />
        Maximal 500 MB pro Datei.
      </>
    ),
    onBrowse: fn(),
  },
  decorators: [
    (Story) => (
      <div className="max-w-2xl">
        <Story />
      </div>
    ),
  ],
  render: (args) => <FileDropzone {...args} action={<Button onClick={() => args.onBrowse?.()}>Vom Computer auswählen</Button>} />,
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    await expect(canvas.getAllByRole("button")).toHaveLength(1);
    await userEvent.click(canvas.getByRole("button", { name: "Vom Computer auswählen" }));
    await expect(args.onBrowse).toHaveBeenCalledTimes(1);
    const zone = canvasElement.querySelector<HTMLElement>("[data-slot='file-dropzone']")!;
    await userEvent.click(zone);
    await expect(args.onBrowse).toHaveBeenCalledTimes(2);
  },
};

/**
 * **`description` and `actionPlacement="end"`**: an empty page's only drop area explains itself
 * first — the title, what else the user can do, the accepted files — and ends in the button.
 */
export const ActionAtEnd: Story = {
  args: {
    size: "lg",
    title: "Audiodatei hierher ziehen",
    description: "oder klicke, um eine Datei auszuwählen. Du kannst auch oben direkt aufnehmen.",
    hint: "MP3, WAV, M4A, MP4, OGG und WEBM, maximal 500 MB pro Datei",
    actionPlacement: "end",
    onBrowse: fn(),
  },
  decorators: [
    (Story) => (
      <div className="max-w-2xl">
        <Story />
      </div>
    ),
  ],
  render: (args) => <FileDropzone {...args} action={<Button onClick={() => args.onBrowse?.()}>Vom Computer auswählen</Button>} />,
  // ORACLE: the browser's layout — the lines in reading order top to bottom, the button last.
  play: async ({ canvas }) => {
    const top = (text: string | RegExp) => canvas.getByText(text).getBoundingClientRect().top;
    const button = canvas.getByRole("button", { name: "Vom Computer auswählen" }).getBoundingClientRect().top;
    await expect(top("Audiodatei hierher ziehen")).toBeLessThan(top(/oder klicke/));
    await expect(top(/oder klicke/)).toBeLessThan(top(/MP3, WAV/));
    await expect(top(/MP3, WAV/)).toBeLessThan(button);
  },
};

/**
 * **`size="compact"`**: the zone beside what it filled (a queue of files) — one wrapping row,
 * no icon, the action smaller. It keeps taking drops.
 */
export const Compact: Story = {
  args: { size: "compact", title: "Weitere Dateien hierher ziehen, oder", onBrowse: fn() },
  decorators: [
    (Story) => (
      <div className="max-w-2xl">
        <Story />
      </div>
    ),
  ],
  render: (args) => <FileDropzone {...args} action={<Button size="sm" variant="outline" onClick={() => args.onBrowse?.()}>Vom Computer auswählen</Button>} />,
};
