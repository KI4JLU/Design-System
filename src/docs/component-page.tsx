import type { ReactNode } from "react";
import { Controls, Description, Heading, Primary, Stories, Title } from "@storybook/addon-docs/blocks";

/**
 * The one skeleton of every component's docs page. Everything on it is read
 * from the source: the description from the JSDoc on the stories file's `meta`
 * or on the component, the examples from the stories, the props from the
 * component's types and their comments. Only `children` is written by hand —
 * an MDX guide's guidance (why, when not to use it, do and don't), which
 * nothing else can say.
 *
 * Autodocs use it as `parameters.docs.page` (.storybook/preview.tsx); a guide
 * wraps its guidance in it, so a page with a guide differs from one without
 * only by that guidance.
 */
export function ComponentPage({ children }: { children?: ReactNode }) {
  return (
    <>
      <Title />
      <Description />
      <Primary />
      <Heading>Props</Heading>
      <Controls />
      {children}
      <Stories title="Examples" includePrimary={false} />
    </>
  );
}
