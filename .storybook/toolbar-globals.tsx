import { useSyncExternalStore, type ReactNode } from 'react';
import type { StoryContext } from '@storybook/react-vite';
import { GLOBALS_UPDATED } from 'storybook/internal/core-events';

/*
 * What the toolbar says, also for a story that a docs page embeds in an iframe
 * (`docs.story.inline: false`). Storybook does not tell such an iframe, so it
 * would stay light on a dark page. It reads the page's own globals instead.
 *
 * Read only, on purpose: an iframe that sets or emits globals reaches the page
 * and the toolbar with them, and the frames overwrite each other in a loop.
 * Nor is the page's address a source: it keeps the old choice when the toolbar
 * goes back to a default.
 */

type Globals = Record<string, unknown>;

interface PreviewWindow {
  __STORYBOOK_PREVIEW__?: { storyStoreValue?: { userGlobals: { globals: Globals } } };
  __STORYBOOK_ADDONS_CHANNEL__?: {
    on: (event: string, listener: () => void) => void;
    off: (event: string, listener: () => void) => void;
  };
}

/** The docs page this story is embedded in, if it is. */
function docsPage(): PreviewWindow | undefined {
  if (window.parent === window) return undefined;
  try {
    const { search } = window.parent.location;
    if (new URLSearchParams(search).get('viewMode') === 'docs') return window.parent as unknown as PreviewWindow;
  } catch {
    // Storybook embedded in a page of another origin.
  }
  return undefined;
}

const page = docsPage() ?? (window as PreviewWindow);
const embedded = page !== (window as PreviewWindow);

const pageGlobals = () => page.__STORYBOOK_PREVIEW__?.storyStoreValue?.userGlobals.globals;

function subscribe(listener: () => void) {
  const channel = page.__STORYBOOK_ADDONS_CHANNEL__;
  channel?.on(GLOBALS_UPDATED, listener);
  return () => channel?.off(GLOBALS_UPDATED, listener);
}

/** What the toolbar says: in this document, or in the docs page it is embedded in. */
export const useToolbarGlobals = () => useSyncExternalStore(subscribe, pageGlobals);

/** Hands a story the toolbar's globals, and again when they change. A story's own `globals` win. */
export function ToolbarGlobals({
  context,
  children,
}: {
  context: StoryContext;
  children: (globals: Globals) => ReactNode;
}) {
  const fromPage = useToolbarGlobals();
  return children(embedded && fromPage ? { ...context.globals, ...fromPage, ...context.storyGlobals } : context.globals);
}
