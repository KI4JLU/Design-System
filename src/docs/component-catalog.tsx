import { useCallback, useEffect, useMemo, useState, type MouseEvent } from "react";
import { Search } from "lucide-react";
import { addons } from "storybook/preview-api";
import { NAVIGATE_URL } from "storybook/internal/core-events";
import { Badge } from "../components/badge";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "../components/empty";
import { Grid } from "../components/grid";
import { Input } from "../components/input";
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from "../components/item";
import { Spinner } from "../components/spinner";
import { Stack } from "../components/stack";
import { countItems, loadCatalog, loadCount, type CatalogItem, type CatalogSection } from "./catalog";

/*
 * The documentation's own pages are built from the design system: the
 * overview of all building blocks (`Components/Overview`) and the figures on
 * `Introduction`. Their data is Storybook's own (see ./catalog.ts), so neither
 * page lists anything by hand.
 */

/** A link inside Storybook: the manager changes the page, the preview is not reloaded. */
function navigate(event: MouseEvent<HTMLAnchorElement>) {
  if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  addons.getChannel().emit(NAVIGATE_URL, new URL(event.currentTarget.href).search);
}

/** A JSDoc sentence with its `code` spans set as code. */
function Sentence({ text }: { text: string }) {
  return (
    <>
      {text.split("`").map((part, index) =>
        index % 2 === 1 ? (
          <code key={index} className="font-mono">
            {part}
          </code>
        ) : (
          part
        ),
      )}
    </>
  );
}

function CatalogCard({ item }: { item: CatalogItem }) {
  return (
    // An `Item` and not a `Card`: with 130 entries on the page the name is a
    // row's title, not a headline, and the sentence is cut after two lines.
    <Item variant="outline" asChild className="h-full no-underline">
      <a href={item.href} onClick={navigate}>
        <ItemContent>
          <ItemTitle>{item.name}</ItemTitle>
          {item.summary && (
            <ItemDescription>
              <Sentence text={item.summary} />
            </ItemDescription>
          )}
        </ItemContent>
        {item.guide && (
          <ItemActions>
            <Badge tone="primary">Guide</Badge>
          </ItemActions>
        )}
      </a>
    </Item>
  );
}

export interface ComponentCatalogProps {
  /** The building blocks to list, grouped as in the sidebar (see `buildCatalog`). */
  sections: CatalogSection[];
}

/**
 * Every building block as a card: its name, one sentence from its JSDoc and a
 * link to its page; a „Guide" badge where a written page exists. The field
 * filters by name and description.
 */
export function ComponentCatalog({ sections }: ComponentCatalogProps) {
  const [query, setQuery] = useState("");
  const shown = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return sections;
    return sections
      .map((section) => ({
        ...section,
        groups: section.groups
          .map((group) => ({
            ...group,
            items: group.items.filter((item) => `${item.name} ${item.summary}`.toLowerCase().includes(needle)),
          }))
          .filter((group) => group.items.length > 0),
      }))
      .filter((section) => section.groups.length > 0);
  }, [sections, query]);

  return (
    <Stack gap="lg">
      <Input
        type="search"
        aria-label="Filter building blocks"
        placeholder="Filter by name or description"
        leadingIcon={<Search />}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {shown.length === 0 && (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>Nothing matches „{query.trim()}"</EmptyTitle>
            <EmptyDescription>The filter looks at names and descriptions.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
      {shown.map((section) => (
        <section key={section.name} aria-labelledby={`catalog-${section.name}`}>
          <Stack gap="md">
            <h2 id={`catalog-${section.name}`} className="m-0 font-headline-md text-headline-md text-on-surface">
              {section.name} <span className="text-on-surface-variant">{countItems(section)}</span>
            </h2>
            {section.groups.map((group) => (
              <Stack key={group.name} gap="sm">
                {group.name && <h3 className="m-0 font-label-sm text-label-sm text-on-surface-variant">{group.name}</h3>}
                <Grid cols="auto" asChild>
                  <ul className="m-0 list-none p-0">
                    {group.items.map((item) => (
                      <li key={item.id} className="grid">
                        <CatalogCard item={item} />
                      </li>
                    ))}
                  </ul>
                </Grid>
              </Stack>
            ))}
          </Stack>
        </section>
      ))}
    </Stack>
  );
}

type Loaded<T> = { value: T } | { error: string } | undefined;

/** `load` runs once per mount; `load` must be the same function on every render. */
function useLoaded<T>(load: () => Promise<T>): Loaded<T> {
  const [state, setState] = useState<Loaded<T>>();
  useEffect(() => {
    let current = true;
    load().then(
      (value) => current && setState({ value }),
      (error: unknown) => current && setState({ error: error instanceof Error ? error.message : String(error) }),
    );
    return () => {
      current = false;
    };
  }, [load]);
  return state;
}

/**
 * `ComponentCatalog` over this Storybook's own index and component manifest. On
 * a surface of its own: a docs page stays light, while the tokens follow the
 * theme chosen in the toolbar.
 */
export function LiveComponentCatalog() {
  return (
    <div className="rounded-[var(--ui-radius-box)] bg-surface p-gutter text-on-surface">
      <LoadedCatalog />
    </div>
  );
}

function LoadedCatalog() {
  const state = useLoaded(loadCatalog);
  if (!state) return <Spinner label="Loading the building blocks" />;
  if ("error" in state) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>The component manifest could not be loaded</EmptyTitle>
          <EmptyDescription>{state.error}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }
  return <ComponentCatalog sections={state.value} />;
}

/**
 * The number of building blocks in a sidebar section, for running text
 * (`Introduction`): counted from the index, so the sentence stays true.
 */
export function CatalogCount({ section }: { section: string }) {
  const load = useCallback(() => loadCount(section), [section]);
  const state = useLoaded(load);
  return <>{state && "value" in state ? state.value : "…"}</>;
}
