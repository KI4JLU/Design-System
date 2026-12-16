import type { StorybookConfig } from '@storybook/react-vite';
import remarkGfm from 'remark-gfm';

const config: StorybookConfig = {
  stories: [
    "../src/**/*.mdx",
    "../src/**/*.stories.@(ts|tsx)"
  ],
  addons: [
    "@storybook/addon-a11y",
    {
      // GitHub-flavoured Markdown in the MDX pages: without it a Markdown
      // table („Slots & Props", „When to use it") renders as raw text with pipes.
      name: "@storybook/addon-docs",
      options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } },
    },
    "@storybook/addon-vitest"
  ],
  framework: "@storybook/react-vite",
  // Storybook writes `manifests/components.json` (per component: its JSDoc
  // description, props and story code) next to `index.json`, in dev and in the
  // build. The generated pages read it (src/docs/catalog.ts) — it is the
  // design system's machine-readable inventory, and no script of ours.
  features: { componentsManifest: true },
};
export default config;
