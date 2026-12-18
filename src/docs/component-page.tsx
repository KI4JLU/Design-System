import type { ReactNode } from "react";
import {
  ArgTypes,
  Controls,
  Description,
  Heading,
  Primary,
  Stories,
  Subheading,
  Title,
  useOf,
} from "@storybook/addon-docs/blocks";

/**
 * The one skeleton of every component's docs page. Everything on it is read
 * from the source: the description from the JSDoc on the stories file's `meta`
 * or on the component, the examples from the stories and their JSDoc, the props
 * from the component's types and their comments (its parts' too, where `meta`
 * names them as `subcomponents`). Only `children` is written by hand — an MDX
 * guide's guidance (why, when not to use it, do and don't), which nothing else
 * can say.
 *
 * Autodocs use it as `parameters.docs.page` (.storybook/preview.tsx); a guide
 * wraps its guidance in it, so a page with a guide differs from one without
 * only by that guidance.
 */
export function ComponentPage({ children }: { children?: ReactNode }) {
  const { preparedMeta } = useOf("meta", ["meta"]);
  const { story: primary } = useOf("story", ["story"]);
  const own = Object.keys(preparedMeta.argTypes ?? {}).length > 0;
  const parts = Object.entries(preparedMeta.subcomponents ?? {});
  // A primary story in a frame of its own (one that opens a modal on load)
  // does not hear the page's controls: its props are listed, not editable.
  const framed = primary.parameters.docs?.story?.inline === false;
  // `Controls` shows the parts as tabs beside the component's own props. Where
  // it cannot — no own props (a Radix root), or no controls — each part gets
  // its own table.
  const tabs = own && !framed;
  return (
    <>
      <Title />
      <Description />
      <Description of="story" />
      <Primary />
      {(own || parts.length > 0) && (
        <>
          <Heading>Props</Heading>
          {tabs ? <Controls /> : own && <ArgTypes />}
          {!tabs &&
            parts.map(([name, part]) => (
              <section key={name}>
                <Subheading>{name}</Subheading>
                <ArgTypes of={part} />
              </section>
            ))}
        </>
      )}
      {children}
      <Stories title="Examples" includePrimary={false} />
    </>
  );
}
