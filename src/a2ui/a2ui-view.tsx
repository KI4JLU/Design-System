import * as React from "react";
import { A2uiSurface, type ReactComponentImplementation } from "@a2ui/react";
import { MessageProcessor, type SurfaceModel } from "@a2ui/web_core";
import { designSystemCatalog } from "./catalog";

/** The user's action in A2UI's renderer-to-agent envelope: send it to the agent as it is. */
export interface A2uiActionMessage {
  version: string;
  action: {
    name: string;
    surfaceId: string;
    sourceComponentId: string;
    timestamp: string;
    context: Record<string, unknown>;
  };
}

export interface A2uiViewProps {
  /**
   * The agent's A2UI v1.0 messages, complete and in order. Other content
   * starts the surface over, and what the user entered is lost; a new array
   * with the same content (the same message read again) keeps it.
   */
  messages: readonly unknown[];
  onAction: (message: A2uiActionMessage) => void;
  /** Locks every control, e.g. while an action is on its way. The entries stay. */
  disabled?: boolean;
  /** Shown when the messages are no surface this catalog can show. */
  fallback?: React.ReactNode;
}

/** JSON with sorted keys: a database may hand the same message back in another key order. */
const stableJson = (value: unknown) => JSON.stringify(value, (_key, v: unknown) =>
  v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v);

type Surface = SurfaceModel<ReactComponentImplementation>;
type Messages = Parameters<MessageProcessor<ReactComponentImplementation>["processMessages"]>[0];

/** A binding can resolve to a value its component cannot show, which only comes out while rendering. */
class SurfaceBoundary extends React.Component<{ fallback: React.ReactNode; children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/**
 * Shows an interface an agent describes with A2UI (https://a2ui.org), built
 * from design-system components. The agent sends data, never code; what it can
 * use is the catalog. The entries live in the surface's data model until an
 * action sends them.
 */
export function A2uiView({ messages, onAction, disabled = false, fallback = null }: A2uiViewProps) {
  // Undefined until the messages are read (the first commit), null when they are refused.
  const [surfaces, setSurfaces] = React.useState<Surface[] | null>();
  const content = stableJson(messages);
  const act = React.useEffectEvent((message: unknown) => {
    if (!disabled && message && typeof message === "object" && "action" in message) {
      // A copy: the envelope points into the live data model, which the user can go on editing.
      onAction(structuredClone(message) as A2uiActionMessage);
    }
  });
  React.useEffect(() => {
    const processor = new MessageProcessor<ReactComponentImplementation>([designSystemCatalog], undefined, {
      version: "1.0",
      unifiedOutbound: true,
      outboundListener: (message: unknown) => act(message),
    });
    let shown: Surface[] | null = null;
    try {
      processor.processMessages(JSON.parse(content) as Messages);
      const all = [...processor.model.surfacesMap.values()] as Surface[];
      // The processor lets a component it does not know pass and the surface leaves it out: better no form than half of one.
      if (all.some((surface) => !surface.componentsModel.has("root"))) throw new Error("a surface has no root component");
      const unknown = all.flatMap((surface) => [...surface.componentsModel.entries].map(([, c]) => c.type)).find((type) => !designSystemCatalog.components.has(type));
      if (unknown) throw new Error(`unknown component ${unknown}`);
      for (const { componentsModel } of all) {
        componentsModel.validateTopology({ allowOrphanComponents: true });
        // A control inside a button would act twice on one click.
        for (const [id, { type, properties }] of componentsModel.entries) {
          if (type === "Button" && componentsModel.get(String(properties.child))?.type !== "Text") throw new Error(`the label of button ${id} is no Text`);
        }
      }
      if (all.length) shown = all;
    } catch (error) {
      console.warn("A2uiView: the messages cannot be shown", error);
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the processor owns subscriptions, so it lives with the effect
    setSurfaces(shown);
    return () => processor.dispose();
  }, [content]);
  if (surfaces === null) return fallback;
  return (
    <SurfaceBoundary key={content} fallback={fallback}>
      <fieldset data-slot="a2ui-view" disabled={disabled} className="m-0 min-w-0 border-0 p-0 text-sm">
        {surfaces?.map((surface) => <A2uiSurface key={surface.id} surface={surface} />)}
      </fieldset>
    </SurfaceBoundary>
  );
}
