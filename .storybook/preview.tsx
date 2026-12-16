import type { Preview, Decorator } from '@storybook/react-vite';
import { useEffect } from 'react';
import { ThemeProvider, useTheme, type Theme } from '../src/theme/ThemeContext';
import { AppearanceProvider } from '../src/components/appearance-provider';
import {
  useAccent,
  useContrast,
  type AccentColor,
  type ContrastChoice,
} from '../src/components/appearance-context';
import { create } from 'storybook/theming';
// tokens.css names Inter and Manrope and leaves loading them to the app (README);
// Storybook is the app here. The weights are the ones the DS sets.
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/manrope/latin-600.css';
import '@fontsource/manrope/latin-700.css';
import './preview.css';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { setPdfWorkerSrc } from '../src/lib/pdf-render';

// The DS leaves the pdf.js worker to the app (pdfjs-dist is a peer); Storybook
// is the app here.
setPdfWorkerSrc(pdfWorkerUrl);

/** Bridges the Storybook toolbar selection into the real ThemeProvider, so
 * stories exercise the same runtime (data-theme on <html>) as the apps. */
function ThemeSync({ theme }: { theme: Theme }) {
  const { setTheme } = useTheme();
  useEffect(() => setTheme(theme), [theme, setTheme]);
  return null;
}

/** The same bridge for the two AppearanceProvider axes (data-contrast and
 * data-accent on <html>). One-way like ThemeSync: the toolbar
 * sets the value whenever it changes; a control inside a story (e.g.
 * AppearanceSettings) may change it afterwards, and the toolbar's next change
 * wins again. */
function AppearanceSync({
  contrast,
  accent,
}: {
  contrast: ContrastChoice;
  accent: AccentColor;
}) {
  const { setContrast } = useContrast();
  const { setAccent } = useAccent();
  useEffect(() => setContrast(contrast), [contrast, setContrast]);
  useEffect(() => setAccent(accent), [accent, setAccent]);
  return null;
}

const withTheme: Decorator = (Story, context) => (
  <ThemeProvider>
    <ThemeSync theme={context.globals.theme as Theme} />
    <AppearanceProvider>
      <AppearanceSync
        contrast={context.globals.contrast as ContrastChoice}
        accent={context.globals.accent as AccentColor}
      />
      {/* Full-page templates (parameters.layout: "fullscreen") render edge-to-edge;
          component stories keep the padded canvas. A component story fills the
          screen on its own page only: on a Docs page every example is inline,
          and a screen-high canvas each made a page of examples screens long. */}
      <div
        className={
          context.parameters.layout === "fullscreen"
            ? "bg-surface text-on-surface min-h-screen"
            : context.viewMode === "docs"
              ? "bg-surface text-on-surface p-8"
              : "bg-surface text-on-surface min-h-screen p-8"
        }
      >
        <Story />
      </div>
    </AppearanceProvider>
  </ThemeProvider>
);

const preview: Preview = {
  // The DS's faces are there before the first story renders: a `play` function
  // that measures text would otherwise race the swap from the fallback font. A
  // face that fails to load leaves the fallback; it does not stop the stories.
  beforeAll: async () => {
    const faces = [...document.fonts].filter((face) => /Inter|Manrope/.test(face.family));
    await Promise.allSettled(faces.map((face) => face.load()));
  },
  globalTypes: {
    theme: {
      description: 'Farbschema',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Hell' },
          { value: 'dark', title: 'Dunkel' },
          { value: 'system', title: 'System' },
        ],
        dynamicTitle: true,
      },
    },
    contrast: {
      description: 'Kontrast',
      toolbar: {
        title: 'Kontrast',
        icon: 'contrast',
        items: [
          { value: 'normal', title: 'Kontrast: Standard' },
          { value: 'medium', title: 'Kontrast: Mittel' },
          { value: 'more', title: 'Kontrast: Hoch' },
          { value: 'system', title: 'Kontrast: System' },
        ],
        dynamicTitle: true,
      },
    },
    accent: {
      description: 'Akzentfarbe',
      toolbar: {
        title: 'Akzent',
        icon: 'paintbrush',
        // The values are ACCENT_COLORS (appearance-context.ts).
        items: [
          { value: 'standard', title: 'Akzent: Standard' },
          { value: 'teal', title: 'Akzent: Türkis' },
          { value: 'violet', title: 'Akzent: Violett' },
          { value: 'green', title: 'Akzent: Grün' },
          { value: 'rose', title: 'Akzent: Rosé' },
          { value: 'amber', title: 'Akzent: Bernstein' },
        ],
        dynamicTitle: true,
      },
    },
  },
  // Deterministic defaults — the design as drawn, like `theme: 'light'`.
  // `normal` rather than `system` contrast, so a story test does not depend
  // on the contrast setting of the machine running it.
  initialGlobals: {
    theme: 'light',
    contrast: 'normal',
    accent: 'standard',
  },
  decorators: [withTheme],
  parameters: {
    // Sidebar order. Without it Storybook keeps the index in import order,
    // which put `Layout/BottomTabBar` first and the landing page `Introduction`
    // third. `Components` is grouped by purpose, in the order a page is
    // usually built; a new group must be added here or it sorts last. Keep it
    // a plain object literal: Storybook reads `storySort` statically when it
    // builds the index.
    options: {
      storySort: {
        order: [
          "Introduction",
          "Components overview",
          "Installation",
          "Theming",
          "Tokens",
          "Foundations",
          "Templates",
          // The building blocks templates are made of (Stack, Grid, Container,
          // the shell's frame pieces) — not „Layout", which read as the
          // templates' `…Layout` components.
          "Primitives",
          "Components",
          [
            "Actions",
            "Forms",
            "Feedback",
            "Overlays",
            "Navigation",
            "Lists & Filters",
            "Data Display",
            "Files",
            "AI",
          ],
          "*",
          // Parts of the DS that are not exported (`AppShell`): for work on
          // the DS itself, last in the sidebar.
          "Internals",
        ],
      },
    },
    // The docs pages are set in the design system's own faces (tokens.css:
    // `--font-body-base`, `--font-mono`), not in Storybook's. Otherwise a page
    // that mixes prose and components (`Components overview`) shows two fonts.
    docs: {
      theme: create({
        base: 'light',
        fontBase: '"Inter", sans-serif',
        fontCode: 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace',
      }),
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      test: 'todo',
    },
  },
  tags: ['autodocs'],
};

export default preview;
