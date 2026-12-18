/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import dts from "vite-plugin-dts";

/**
 * Library build: ESM + type declarations. All runtime deps (react, radix,
 * cva/clsx/tailwind-merge, lucide) stay external — consumers install them via
 * the package's dependencies/peerDependencies. Tailwind classes ship as plain
 * strings; consumers compile them with their own Tailwind 4 setup (see README).
 *
 * pdfjs-dist is external too (a peer dependency): library mode inlines every
 * `?url` asset as a data: URL, and pdf.js turns a data: worker into a blob:
 * worker, both of which a strict script-src CSP blocks. The consuming app sets
 * `GlobalWorkerOptions.workerSrc` from its own build instead (see README).
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { builtinResolvers, makeFsImporter, parse } from 'react-docgen';
const dirname = typeof __dirname !== 'undefined' ? __dirname : path.dirname(fileURLToPath(import.meta.url));

/**
 * The story tests run without Storybook's docgen step (its Vitest plugin takes
 * it out for speed). The templates' `Anatomy` stories read their slots from it,
 * so it is put back for the template files and their field types alone: the same parser, the same
 * `__docgenInfo`.
 */
const templateDocgen = {
  name: 'jlu:template-docgen',
  enforce: 'pre' as const,
  transform(source: string, id: string) {
    if (!/\/src\/(templates\/[\w-]+|docs\/section-fields)\.tsx$/.test(id.split('?')[0])) return;
    const components = parse(source, { filename: id, resolver: new builtinResolvers.FindExportedDefinitionsResolver(), importer: makeFsImporter() });
    const info = components.map((component) => `${component.displayName}.__docgenInfo = ${JSON.stringify(component)};`);
    return { code: `${source}\n${info.join('\n')}\n`, map: null };
  }
};

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(dirname, "./src") }
  },
  plugins: [react(), tailwindcss(), dts({
    // Pinned: a Storybook page that imports a file from outside `src` would
    // otherwise move every declaration to `dist/src/`.
    entryRoot: "src",
    include: ["src"],
    exclude: ["src/**/*.stories.tsx", "src/**/*.test.ts", "src/**/*.test.tsx", "src/test", "src/vendor/test"]
  })],
  build: {
    lib: {
      // `a2ui` is its own entry, so only the views that show a surface load its runtime.
      entry: { index: "./src/index.ts", "a2ui/index": "./src/a2ui/index.ts" },
      formats: ["es"]
    },
    rollupOptions: {
      external: [/^@a2ui\//, /^react($|\/)/, /^react-dom($|\/)/, /^@radix-ui\//, /^radix-ui($|\/)/, "class-variance-authority", "clsx", "tailwind-merge", /^lucide-react($|\/)/, /^@shadcn\/react($|\/)/, /^@tiptap\//, /^react-markdown($|\/)/, /^remark-gfm($|\/)/, /^pdfjs-dist($|\/)/, /^@base-ui\//]
    }
  },
  test: {
    projects: [{
      extends: true,
      test: {
        name: 'unit',
        // globals: needed for @testing-library/react's automatic DOM cleanup
        globals: true,
        environment: "jsdom",
        setupFiles: ["./src/test/setup.ts"],
        include: ["src/**/*.test.{ts,tsx}"],
        // The vendored Base UI tests run in their own project with Base UI's setup.
        exclude: ["src/vendor/**", "**/node_modules/**"]
      }
    }, {
      extends: true,
      // Base UI's own Tree/TreeGrid tests for the copy in src/vendor (see its README).
      resolve: {
        alias: { "#test-utils": path.resolve(dirname, "./src/vendor/test/index.ts") }
      },
      define: { "process.env.NODE_ENV": JSON.stringify("test") },
      test: {
        name: 'vendor',
        globals: true,
        environment: "jsdom",
        environmentOptions: { jsdom: { pretendToBeVisual: true, url: "http://localhost" } },
        sequence: { hooks: "list" },
        setupFiles: ["./src/vendor/test/setupVitest.ts"],
        include: ["src/vendor/**/*.test.{ts,tsx}"]
      }
    }, {
      extends: true,
      plugins: [
      templateDocgen,
      // The plugin will run tests for the stories defined in your Storybook config
      // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
      storybookTest({
        configDir: path.join(dirname, '.storybook')
      })],
      optimizeDeps: {
        // aria-query is CJS-only; pre-bundle it (and its importers) so the
        // browser-mode server can serve its named exports as ESM
        include: ["aria-query", "@testing-library/dom", "@testing-library/user-event"]
      },
      test: {
        name: 'storybook',
        // Parks the real pointer before every story — see the file.
        setupFiles: ['./src/test/storybook-setup.ts'],
        browser: {
          enabled: true,
          headless: true,
          provider: playwright({}),
          // Vitest's own default is 414x896 (`resolved.browser.viewport.width
          // ??= 414` in vitest's config resolution), i.e. a phone — below the
          // `lg` boundary (1024px) that `AppShell` asks `matchMedia` for.
          // Story tests would therefore all run the narrow-screen
          // arrangement, and every desktop geometry a `play`
          // function measures (the 64px chrome bar, the centred search slot,
          // the three columns) would be measured on a layout no desktop user
          // sees. 1280x800 is a desktop window; a story that wants the narrow
          // arrangement says so per story.
          viewport: { width: 1280, height: 800 },
          commands: {
            // Moves Playwright's real mouse off the page. A story that hovers
            // with the real pointer (`realHover`) leaves it where it was, and
            // the next story — in another file, at the same spot — would
            // start under a pointer it never moved: `:hover` styles at rest.
            parkPointer: async ({ page }) => {
              await page.mouse.move(-1, -1);
            },
          },
          instances: [{
            browser: 'chromium'
          }]
        }
      }
    }]
  }
});