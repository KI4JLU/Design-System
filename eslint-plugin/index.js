/**
 * The design system's ESLint plugin. Every rule enforces one rule record in
 * `rules/<ID>.md`; `rules/INDEX.md` lists them with their lint rule and
 * severity. Its messages end with the record's ID in brackets and
 * `meta.docs.url` points at the record (`cite` below); `src/docs/rules.test.ts`
 * checks that both sides agree.
 *
 * `configs.recommended` turns the rules on with the severities the records
 * give: `recommended.json` is generated from them (`npm run generate`).
 */

import DEPRECATIONS from "./deprecations.json" with { type: "json" };
import RECOMMENDED from "./recommended.json" with { type: "json" };

const PALETTE = [
  "slate", "gray", "zinc", "neutral", "stone", "red", "orange", "amber",
  "yellow", "lime", "green", "emerald", "teal", "cyan", "sky", "blue",
  "indigo", "violet", "purple", "fuchsia", "pink", "rose",
].join("|");

const PREFIX = [
  "bg", "text", "border", "ring", "ring-offset", "from", "to", "via", "divide",
  "outline", "decoration", "fill", "stroke", "caret", "accent", "shadow",
  "placeholder",
].join("|");

// A palette utility, optionally with a variant prefix (dark:, hover:, md:, …)
// and an opacity suffix (/80). Anchored to a class boundary to avoid matching
// substrings of semantic tokens.
const paletteRe = new RegExp(
  `(?:^|[\\s:'"\`])(?:${PREFIX})-(?:${PALETTE})-\\d{2,3}\\b`,
);
// Arbitrary hex color class, e.g. bg-[#1e1e2e], text-[#fff].
const hexClassRe = /-\[#[0-9a-fA-F]{3,8}\]/;
// Translucent black as a background — that is a scrim, and there is a token
// for it. Opaque `bg-black` and `text-white` stay allowed (contrast overlays).
const scrimRe = /(?:^|[\s:'"`])(?:bg|from|to|via)-black\/\d/;

/** Returns the messageId to report, or null when the text is clean. */
function testColor(text) {
  if (typeof text !== "string") return null;
  if (scrimRe.test(text)) return "scrim";
  if (paletteRe.test(text) || hexClassRe.test(text)) return "hardcoded";
  return null;
}

const noHardcodedColors = {
  meta: {
    type: "problem",
    docs: { description: "Disallow raw Tailwind palette / hex colors; use semantic tokens." },
    messages: {
      hardcoded:
        "Hardcoded color class. Use a semantic token (e.g. bg-primary, text-on-surface, bg-success) — see docs/TOKENS.md.",
      scrim:
        "Translucent black background. Use the scrim token instead (bg-scrim/50) — see Storybook „Tokens“.",
    },
    schema: [],
  },
  create(context) {
    return {
      Literal(node) {
        const messageId = testColor(node.value);
        if (messageId) context.report({ node, messageId });
      },
      TemplateElement(node) {
        const messageId = testColor(node.value && node.value.cooked);
        if (messageId) context.report({ node, messageId });
      },
    };
  },
};

const noRawUiElements = {
  meta: {
    type: "suggestion",
    docs: { description: "Prefer shared @ki4jlu/design-system controls over raw <button>/<input>." },
    messages: {
      button:
        "Raw <button>. Prefer <Button> from @ki4jlu/design-system (or add an eslint-disable with a reason).",
      input:
        "Raw <input>. Prefer <Input> from @ki4jlu/design-system (or add an eslint-disable with a reason).",
    },
    schema: [],
  },
  create(context) {
    // `<Badge asChild><button>…</button></Badge>`: the raw button or link is the DS
    // component's own render target (Slot), not a hand-rolled control. Only a
    // <button>/<a> directly inside a DS slot component with a literal `asChild`.
    const SLOT_HOSTS = new Set(["Badge", "Button"]);
    const isAsChildTarget = (node) => {
      if (node.name.name !== "button") return false;
      let parent = node.parent && node.parent.parent;
      if (parent && parent.type === "JSXExpressionContainer") parent = parent.parent;
      if (!parent || parent.type !== "JSXElement") return false;
      const host = parent.openingElement;
      if (host.name.type !== "JSXIdentifier" || !SLOT_HOSTS.has(host.name.name)) return false;
      return host.attributes.some(
        (a) =>
          a.type === "JSXAttribute" &&
          a.name.name === "asChild" &&
          (a.value === null ||
            (a.value.type === "JSXExpressionContainer" && a.value.expression.value === true)),
      );
    };
    return {
      JSXOpeningElement(node) {
        const name = node.name;
        if (name.type !== "JSXIdentifier") return;
        if (isAsChildTarget(node)) return;
        if (name.name === "button") context.report({ node, messageId: "button" });
        else if (name.name === "input") context.report({ node, messageId: "input" });
      },
    };
  },
};

/**
 * design-system/layout-only-classname (warn)
 *
 * className on design-system controls is layout-only (rules CMP-02, CMP-03). Flags "skin" classes that re-style a control at the call site —
 * positive paddings, font sizes, font families, line-height/tracking, and
 * text wrapping/clipping utilities. These are exactly the hacks that shrink
 * a button until its label no longer fits (the WidgetCard footer bug): if a
 * control doesn't fit, reduce the number of actions or use an icon button
 * with aria-label — never shrink the control.
 *
 * Allowed: zero paddings (p-0 — the sanctioned flush/inline pattern) and any
 * padding on fields with variant="inline" (the surrounding frame owns the
 * spacing there). Genuine exceptions get an eslint-disable with a reason.
 */
const DS_CONTROLS = [
  "Button",
  "Input",
  "Textarea",
  "Badge",
  "MenuItem",
  // Combobox's field and rows are the Input / MenuItem look under a new
  // name — the same layout-only contract applies to them.
  "ComboboxInput",
  "ComboboxItem",
  "NavItem",
  "Switch",
  "SegmentedControl",
  "CodeBlock",
];

// The card's parts (0.146.0) bring their own inset (`Card size`), so the same contract applies to
// them: `<CardContent className="px-3">` re-skins the part. `Card` itself is not listed: it has no
// padding, and a card without parts takes its padding from the call site (story PaddedContainer).
// Matched by import, not by spelling: the package's export (also renamed or through a namespace),
// or inside this repo the export of `./card`; an app's own `CardContent` is not the part.
const CARD_PARTS = ["CardBand", "CardHairline", "CardStrip", "CardHeader", "CardContent", "CardFooter"];

// Positive SYMMETRIC paddings (p-2, px-1.5, p-[3px] — not p-0): the
// shrink-to-fit hack. Single-side paddings (pl-9, pr-10) are layout insets
// for overlaid icons/affordances and stay allowed. Font sizes (text-xs,
// text-[10px]), font families, line-height/tracking, wrapping/clipping.
const paddingRe = /^(?:p|px|py)-(?!0$)(?:\d|\[)/;
const skinRe =
  /^(?:text-(?:xs|sm|base|lg|xl|\dxl)$|text-\[[\d.]+(?:px|rem|em)\]$|font-(?:mono|sans|serif)$|leading-|tracking-|whitespace-|break-(?:words|all)$|truncate$)/;

const layoutOnlyClassname = {
  meta: {
    type: "suggestion",
    docs: {
      description:
        "className on design-system controls is layout-only; move looks into variants.",
    },
    messages: {
      skin:
        "Skin class '{{cls}}' on <{{component}}> — className on design-system controls is layout-only. Move the look into a variant/size, or add an eslint-disable with a reason.",
    },
    schema: [],
  },
  create(context) {
    const check = (text, component, node, allowPadding) => {
      if (typeof text !== "string") return;
      for (const raw of text.split(/\s+/)) {
        if (!raw) continue;
        const cls = raw.split(":").pop();
        const isSkin = skinRe.test(cls) || (!allowPadding && paddingRe.test(cls));
        if (isSkin) context.report({ node, messageId: "skin", data: { cls: raw, component } });
      }
    };
    const visit = (v, component, node, allowPadding) => {
      if (!v) return;
      switch (v.type) {
        case "Literal":
          check(v.value, component, node, allowPadding);
          break;
        case "TemplateLiteral":
          v.quasis.forEach((q) => check(q.value && q.value.cooked, component, node, allowPadding));
          v.expressions.forEach((e) => visit(e, component, node, allowPadding));
          break;
        case "ConditionalExpression":
          visit(v.consequent, component, node, allowPadding);
          visit(v.alternate, component, node, allowPadding);
          break;
        case "LogicalExpression":
          visit(v.right, component, node, allowPadding);
          break;
        case "JSXExpressionContainer":
          visit(v.expression, component, node, allowPadding);
          break;
      }
    };
    const dsExport = dsExportOf(context);
    const sourceCode = context.sourceCode ?? context.getSourceCode();
    const cardPartOf = (name, node) => {
      const exported = dsExport(name, node);
      if (exported) return CARD_PARTS.includes(exported) ? exported : undefined;
      if (name.type !== "JSXIdentifier") return undefined;
      for (let scope = sourceCode.getScope(node); scope; scope = scope.upper) {
        const variable = scope.set.get(name.name);
        if (!variable) continue;
        const def = variable.defs[0];
        if (!def || def.type !== "ImportBinding" || def.node.type !== "ImportSpecifier") return undefined;
        if (!/^\.{1,2}\/(?:.*\/)?card$/.test(def.parent.source.value)) return undefined;
        const imported = def.node.imported.name ?? def.node.imported.value;
        return CARD_PARTS.includes(imported) ? imported : undefined;
      }
      return undefined;
    };
    return {
      JSXOpeningElement(node) {
        const component =
          node.name.type === "JSXIdentifier" && DS_CONTROLS.includes(node.name.name)
            ? node.name.name
            : cardPartOf(node.name, node);
        if (!component) return;
        const attrs = node.attributes.filter((a) => a.type === "JSXAttribute");
        const classNameAttr = attrs.find((a) => a.name.name === "className");
        if (!classNameAttr || !classNameAttr.value) return;
        // Inline fields removed their own padding; the call site provides the
        // spacing inside the surrounding frame — padding is layout there.
        const variantAttr = attrs.find((a) => a.name.name === "variant");
        const allowPadding =
          !!variantAttr &&
          !!variantAttr.value &&
          variantAttr.value.type === "Literal" &&
          variantAttr.value.value === "inline";
        visit(classNameAttr.value, component, classNameAttr, allowPadding);
      },
    };
  },
};

/**
 * design-system/no-masked-placeholder (error)
 *
 * A placeholder made only of mask characters (`••••••••`, `********`) looks
 * like a filled-in password: people take the field for done, and password
 * managers and screen readers get nothing from it. A secret field has no
 * placeholder; what belongs in it is said by the label or the help text.
 * Flags every `placeholder` that can statically be seen to consist of mask
 * characters only (a literal, a branch of `?:`/`||`/`&&`/`??`, `"•".repeat(n)`),
 * on any element, since the field may be a wrapper (`FieldRow`, `Input`).
 */
const maskOnlyRe = /^[\s\u2022\u25CF\u2219\u22C5\u00B7\u25E6\u25CB\u26AB\u2B24*\u2217\uFE61\uFF0A]+$/;

/** Every string an expression can statically be seen to produce. */
function staticStrings(e) {
  if (!e) return [];
  switch (e.type) {
    case "Literal":
      return typeof e.value === "string" ? [e.value] : [];
    case "TemplateLiteral":
      return e.expressions.length === 0 ? [e.quasis[0].value.cooked] : [];
    case "JSXExpressionContainer":
      return staticStrings(e.expression);
    case "ConditionalExpression":
      return [...staticStrings(e.consequent), ...staticStrings(e.alternate)];
    case "LogicalExpression":
      return [...staticStrings(e.left), ...staticStrings(e.right)];
    case "CallExpression":
      // "•".repeat(8): a repeated mask is a mask.
      return e.callee.type === "MemberExpression" &&
        e.callee.property.type === "Identifier" &&
        e.callee.property.name === "repeat"
        ? staticStrings(e.callee.object)
        : [];
    case "TSAsExpression":
    case "TSNonNullExpression":
    case "TSSatisfiesExpression":
      return staticStrings(e.expression);
    default:
      return [];
  }
}

const noMaskedPlaceholder = {
  meta: {
    type: "problem",
    docs: { description: "A placeholder is never a row of mask characters (dots, asterisks)." },
    messages: {
      masked:
        "Placeholder of mask characters only: it reads as a filled-in password. Remove it; the label or help text says what belongs here.",
    },
    schema: [],
  },
  create(context) {
    return {
      JSXAttribute(node) {
        if (node.name.type !== "JSXIdentifier" || node.name.name !== "placeholder") return;
        const masked = staticStrings(node.value).some((text) => text.trim() !== "" && maskOnlyRe.test(text));
        if (masked) context.report({ node, messageId: "masked" });
      },
    };
  },
};

/**
 * design-system/no-page-header-actions (error)
 *
 * `PageHeader` holds the title and its description, nothing else; the page's
 * filters, search field and actions sit in one `PageToolbar` under it
 * (rule PAG-01). The `actions` prop is
 * deprecated since 0.107.0. A page that still passes it builds its own row
 * beside the title, which wraps and overflows differently on every page.
 */
const noPageHeaderActions = {
  meta: {
    type: "problem",
    docs: { description: "PageHeader holds title and description only; controls go into PageToolbar." },
    messages: {
      actions:
        "<PageHeader actions> is deprecated: put the page's controls into a <PageToolbar> under the header (filters / search / actions).",
    },
    schema: [],
  },
  create(context) {
    // Only the design system's PageHeader: the JSX name resolves, through the
    // scope chain (a parameter or local of the same name shadows it), to an
    // import from the package — under any local name, or as a namespace import
    // (`DS.PageHeader`). Imports are module-scoped, so their position does not matter.
    const sourceCode = context.sourceCode ?? context.getSourceCode();
    const resolve = (name, node) => {
      for (let scope = sourceCode.getScope(node); scope; scope = scope.upper) {
        const variable = scope.set.get(name);
        if (variable) return variable.defs[0];
      }
      return undefined;
    };
    const dsImport = (def, kind) =>
      def && def.type === "ImportBinding" && def.parent.source.value === "@ki4jlu/design-system" &&
      def.node.type === kind;
    return {
      JSXOpeningElement(node) {
        const n = node.name;
        let isDS = false;
        if (n.type === "JSXIdentifier") {
          const def = resolve(n.name, node);
          isDS = dsImport(def, "ImportSpecifier") &&
            (def.node.imported.name ?? def.node.imported.value) === "PageHeader";
        } else if (n.type === "JSXMemberExpression" && n.object.type === "JSXIdentifier" && n.property.name === "PageHeader") {
          isDS = dsImport(resolve(n.object.name, node), "ImportNamespaceSpecifier");
        }
        if (!isDS) return;
        const attr = node.attributes.find((a) => a.type === "JSXAttribute" && a.name.name === "actions");
        if (attr) context.report({ node: attr, messageId: "actions" });
      },
    };
  },
};

// Both public entry points; the list holds each name once.
const PACKAGES = new Set(["@ki4jlu/design-system", "@ki4jlu/design-system/a2ui"]);
// Own keys only: a prop named `toString` is no deprecation.
const noteOf = (map, key) => (map && Object.hasOwn(map, key) ? map[key] : undefined);
const exportNote = (name) => noteOf(DEPRECATIONS.exports, name);
const propNote = (component, prop) => noteOf(noteOf(DEPRECATIONS.props, component), prop);

const noDeprecated = {
  meta: {
    type: "problem",
    docs: { description: "Disallow deprecated design-system exports and props; the message names the replacement." },
    messages: {
      deprecated: "{{name}} is deprecated since {{since}} and removed in {{removal}}. {{replacement}}",
    },
    schema: [],
  },
  create(context) {
    const sourceCode = context.sourceCode ?? context.getSourceCode();
    const report = (node, name, note) => context.report({ node, messageId: "deprecated", data: { name, ...note } });
    // What a name stands for, through the scope chain: a local of the same name shadows an import.
    const resolve = (name, node) => {
      for (let scope = sourceCode.getScope(node); scope; scope = scope.upper) {
        const variable = scope.set.get(name);
        if (variable) return variable.defs[0];
      }
      return undefined;
    };
    const fromPackage = (def, kind) =>
      def && def.type === "ImportBinding" && PACKAGES.has(def.parent.source.value) && def.node.type === kind;
    const isNamespace = (node, identifier) =>
      identifier.type === "Identifier" && fromPackage(resolve(identifier.name, node), "ImportNamespaceSpecifier");
    const keyName = (key, computed) =>
      !computed && key.type === "Identifier" ? key.name : key.type === "Literal" && typeof key.value === "string" ? key.value : undefined;
    const moduleName = (specifier) => specifier.name ?? specifier.value;
    const checkExport = (node, name) => {
      const note = exportNote(name);
      if (note) report(node, `\`${name}\``, note);
    };
    /** The package's export a JSX element name stands for, or undefined. */
    const component = (name, node) => {
      if (name.type === "JSXIdentifier") {
        const def = resolve(name.name, node);
        return fromPackage(def, "ImportSpecifier") ? moduleName(def.node.imported) : undefined;
      }
      if (name.type === "JSXMemberExpression" && name.object.type === "JSXIdentifier") {
        return fromPackage(resolve(name.object.name, node), "ImportNamespaceSpecifier") ? name.property.name : undefined;
      }
      return undefined;
    };
    return {
      ImportDeclaration(node) {
        if (!PACKAGES.has(node.source.value)) return;
        for (const specifier of node.specifiers) {
          if (specifier.type === "ImportSpecifier") checkExport(specifier, moduleName(specifier.imported));
        }
      },
      // `export { Notice as Banner } from "@ki4jlu/design-system"`: a barrel passes it on.
      ExportNamedDeclaration(node) {
        if (!node.source || !PACKAGES.has(node.source.value)) return;
        for (const specifier of node.specifiers) checkExport(specifier, moduleName(specifier.local));
      },
      // `DS.Notice`, `DS["Notice"]`, and as a type `DS.SpeakerDotProps`.
      MemberExpression(node) {
        const name = keyName(node.property, node.computed);
        if (name !== undefined && isNamespace(node, node.object)) checkExport(node, name);
      },
      TSQualifiedName(node) {
        if (isNamespace(node, node.left)) checkExport(node, node.right.name);
      },
      // `const { Notice } = DS`.
      VariableDeclarator(node) {
        if (node.id.type !== "ObjectPattern" || !node.init || !isNamespace(node, node.init)) return;
        for (const property of node.id.properties) {
          if (property.type !== "Property") continue;
          const name = keyName(property.key, property.computed);
          if (name !== undefined) checkExport(property, name);
        }
      },
      JSXOpeningElement(node) {
        const name = component(node.name, node);
        if (name === undefined) return;
        if (node.name.type === "JSXMemberExpression") checkExport(node.name, name);
        const check = (where, prop) => {
          const note = propNote(name, prop);
          if (note) report(where, `\`<${name} ${prop}>\``, note);
        };
        for (const attribute of node.attributes) {
          if (attribute.type === "JSXAttribute" && attribute.name.type === "JSXIdentifier") check(attribute, attribute.name.name);
          // `{...{ search: field }}`: the keys are written out; a spread of a variable is left alone.
          if (attribute.type === "JSXSpreadAttribute" && attribute.argument.type === "ObjectExpression") {
            for (const property of attribute.argument.properties) {
              if (property.type !== "Property") continue;
              const prop = keyName(property.key, property.computed);
              if (prop !== undefined) check(property, prop);
            }
          }
        }
      },
    };
  },
};

/**
 * The design system's export a JSX element name stands for — `<Button>`,
 * `<B>` imported as `Button`, `<DS.Button>` — through the scope chain, so a
 * local of the same name shadows the import. Undefined for anything else.
 */
function dsExportOf(context) {
  const sourceCode = context.sourceCode ?? context.getSourceCode();
  const resolve = (name, node) => {
    for (let scope = sourceCode.getScope(node); scope; scope = scope.upper) {
      const variable = scope.set.get(name);
      if (variable) return variable.defs[0];
    }
    return undefined;
  };
  const fromPackage = (def, kind) =>
    def && def.type === "ImportBinding" && PACKAGES.has(def.parent.source.value) && def.node.type === kind;
  return (name, node) => {
    if (name.type === "JSXIdentifier") {
      const def = resolve(name.name, node);
      return fromPackage(def, "ImportSpecifier") ? (def.node.imported.name ?? def.node.imported.value) : undefined;
    }
    if (name.type === "JSXMemberExpression" && name.object.type === "JSXIdentifier") {
      return fromPackage(resolve(name.object.name, node), "ImportNamespaceSpecifier") ? name.property.name : undefined;
    }
    return undefined;
  };
}

/**
 * design-system/no-geometry-on-ds-parts (warn)
 *
 * Positioning and sizing set from outside on any design-system part (rule
 * CMP-07): `absolute`/`fixed`/`sticky`, offsets (`top-*`, `inset-*`,
 * `start-*`, …), `translate-*`, `size-*` and fixed heights. Where a part
 * sits and how big it is belongs to the part (a variant, a size, a slot) or
 * to a layout of the design system. Widths, margins, flex/grid placement
 * stay allowed: they are layout (CMP-02).
 */
const GEOMETRY_KEEP = /^(?:h|min-h|max-h)-(?:0|auto|full|fit|min|max|none)$/;
// Parts whose size the call site sets by design: a skeleton stands in for
// content at that content's final size.
const SIZED_BY_CALLER = new Set(["Skeleton"]);
const geometryRe =
  /^(?:absolute|fixed|sticky|-?(?:top|right|bottom|left|inset|inset-x|inset-y|start|end)-.+|-?translate(?:-[xyz])?-.+|size-.+|(?:h|min-h|max-h)-.+)$/;
// `inset-shadow-*` / `inset-ring-*` are effects, not offsets.
const NOT_GEOMETRY = /^inset-(?:shadow|ring)(?:-|$)/;
// The class joiners whose arguments are class strings; any other call's
// arguments (a predicate like `isMode("fixed")`) are not classes.
const CLASS_JOINERS = new Set(["cn", "clsx", "cx", "classnames", "classNames", "twMerge", "twJoin"]);
/** The utility of a class: variants (`sm:`, `hover:`) stripped at the top level only — `[length:24px]` keeps its colon — and the `!` modifier. */
function utilityOf(raw) {
  let depth = 0;
  let start = 0;
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i];
    if (c === "[" || c === "(") depth++;
    else if (c === "]" || c === ")") depth--;
    else if (c === ":" && depth === 0) start = i + 1;
  }
  return raw.slice(start).replace(/^!|!$/g, "");
}

const noGeometryOnDsParts = {
  meta: {
    type: "suggestion",
    docs: { description: "No positioning or sizing classes on design-system parts; build it in the design system." },
    messages: {
      geometry:
        "Geometry class '{{cls}}' on <{{component}}> — where a design-system part sits and how big it is belongs in the design system (a variant, size, slot or layout). Build it there, or add an eslint-disable with a reason.",
    },
    schema: [],
  },
  create(context) {
    const dsExport = dsExportOf(context);
    const sourceCode = context.sourceCode ?? context.getSourceCode();
    /** A call's function by its imported name: `join` from `cn as join` is `cn`; `DS.cn` and `cn!` are `cn`. */
    const joinerName = (callee, node) => {
      while (callee.type === "TSNonNullExpression" || callee.type === "TSAsExpression") callee = callee.expression;
      if (callee.type === "MemberExpression" && !callee.computed && callee.property.type === "Identifier") return callee.property.name;
      if (callee.type !== "Identifier") return undefined;
      for (let scope = sourceCode.getScope(node); scope; scope = scope.upper) {
        const variable = scope.set.get(callee.name);
        if (!variable) continue;
        const def = variable.defs[0];
        if (def && def.type === "ImportBinding" && def.node.type === "ImportSpecifier") {
          return def.node.imported.name ?? def.node.imported.value;
        }
        return callee.name;
      }
      return callee.name;
    };
    const check = (text, component, node) => {
      for (const raw of staticStrings(text).flatMap((t) => t.split(/\s+/))) {
        if (!raw) continue;
        const cls = utilityOf(raw);
        if (geometryRe.test(cls) && !GEOMETRY_KEEP.test(cls) && !NOT_GEOMETRY.test(cls)) {
          context.report({ node, messageId: "geometry", data: { cls: raw, component } });
        }
      }
    };
    const visit = (v, component, node) => {
      if (!v) return;
      switch (v.type) {
        case "JSXExpressionContainer":
          return visit(v.expression, component, node);
        case "CallExpression": {
          // cn(…) / clsx(…): every argument; any other call is opaque.
          const callee = joinerName(v.callee, v);
          if (!callee || !CLASS_JOINERS.has(callee)) return;
          return v.arguments.forEach((a) => visit(a.type === "SpreadElement" ? a.argument : a, component, node));
        }
        case "ArrayExpression":
          return v.elements.forEach((e) => e && visit(e.type === "SpreadElement" ? e.argument : e, component, node));
        case "ObjectExpression":
          // clsx({ absolute: open, "top-2": pinned }): the keys are the classes.
          return v.properties.forEach((p) => {
            if (p.type !== "Property" || p.computed) return;
            const key = p.key.type === "Identifier" ? p.key.name : p.key.value;
            // `{ absolute: false }` never applies the class.
            if (p.value.type === "Literal" && p.value.value === false) return;
            if (typeof key === "string") check({ type: "Literal", value: key }, component, node);
          });
        case "TSAsExpression":
        case "TSNonNullExpression":
        case "TSSatisfiesExpression":
          return visit(v.expression, component, node);
        case "TemplateLiteral":
          v.quasis.forEach((q) => check({ type: "Literal", value: q.value.cooked }, component, node));
          return v.expressions.forEach((e) => visit(e, component, node));
        case "ConditionalExpression":
          visit(v.consequent, component, node);
          return visit(v.alternate, component, node);
        case "LogicalExpression":
          // `cond && "x"`: the left side is a condition, not a class.
          if (v.operator !== "&&") visit(v.left, component, node);
          return visit(v.right, component, node);
        default:
          return check(v, component, node);
      }
    };
    return {
      JSXOpeningElement(node) {
        const component = dsExport(node.name, node);
        if (!component || SIZED_BY_CALLER.has(component)) return;
        const attr = node.attributes.find((a) => a.type === "JSXAttribute" && a.name.name === "className");
        if (attr) visit(attr.value, component, attr);
      },
    };
  },
};

/** What a dialog's content may act with: these belong in its DialogFooter. */
const DIALOG_ACTIONS = new Set(["Button", "IconAction", "ActionMenu"]);
const isRawButton = (name) => name.type === "JSXIdentifier" && name.name === "button";

/**
 * design-system/dialog-actions-in-footer (DLG-01)
 *
 * A `Button`, `IconAction`, `ActionMenu` or raw `<button>` anywhere inside a
 * `DialogHeader` or `DialogEyebrow` of the design system, or in an element of
 * its own that also holds the `DialogHeader` (a hand-built row beside the
 * title): a dialog's actions go in its `DialogFooter`, or in a `DialogToolbar` when they act on
 * what the dialog shows. A raw `<button>` that is a DS action's own
 * `asChild` target is reported once, as that action.
 */
const dialogActionsInFooter = {
  meta: {
    type: "problem",
    docs: { description: "A dialog's actions go in its DialogFooter or DialogToolbar, not in its header." },
    messages: {
      action: "{{action}} in <{{part}}>: a dialog's actions go in its <DialogFooter>, or in a <DialogToolbar> under the header when they act on what it shows.",
      beside: "{{action}} in a row with the <DialogHeader>: a dialog's actions go in its <DialogFooter>, or in a <DialogToolbar> under the header when they act on what it shows.",
    },
    schema: [],
  },
  create(context) {
    const dsExport = dsExportOf(context);
    const nearestElement = (node) => {
      for (let parent = node.parent; parent; parent = parent.parent) if (parent.type === "JSXElement") return parent;
      return undefined;
    };
    return {
      JSXOpeningElement(node) {
        const raw = isRawButton(node.name);
        const exported = raw ? undefined : dsExport(node.name, node);
        if (!raw && !DIALOG_ACTIONS.has(exported)) return;
        if (raw) {
          const host = nearestElement(node.parent);
          if (host && DIALOG_ACTIONS.has(dsExport(host.openingElement.name, host.openingElement))) return;
        }
        const action = raw ? "<button>" : `<${exported}>`;
        // A toolbar is a place for actions, but only under the header, not inside it: keep walking.
        let inToolbar = false;
        for (let element = nearestElement(node.parent); element; element = nearestElement(element)) {
          const part = dsExport(element.openingElement.name, element.openingElement);
          if (part === "DialogHeader" || part === "DialogEyebrow") {
            context.report({ node, messageId: "action", data: { action, part } });
            return;
          }
          // The footer and the toolbar are where they belong; the content itself holds the body's own controls.
          if (part === "DialogFooter" || part === "DialogContent") return;
          if (part === "DialogToolbar") {
            inToolbar = true;
            continue;
          }
          // A row of its own around the header and the action (JustRAG's `MembersModal`).
          const besideHeader = element.children.some(
            (child) => child.type === "JSXElement" && dsExport(child.openingElement.name, child.openingElement) === "DialogHeader",
          );
          if (besideHeader && !inToolbar) {
            context.report({ node, messageId: "beside", data: { action } });
            return;
          }
        }
      },
    };
  },
};

/** What a DialogHeader holds, top to bottom. */
const DIALOG_HEADER_CONTENT = new Set(["DialogEyebrow", "BreadcrumbBack", "DialogTitle", "DialogDescription"]);

/**
 * design-system/dialog-header-content (DLG-02)
 *
 * A child of a design-system `DialogHeader` that is not a `DialogEyebrow`,
 * `BreadcrumbBack`, `DialogTitle` or `DialogDescription` — another element or
 * bare text, also as a string in braces. Looks through fragments and the
 * branches of `?:` and `&&`; what a
 * variable or call produces is not visible and left alone. Actions are
 * DLG-01's and reported by `dialog-actions-in-footer`, not here.
 */
const dialogHeaderContent = {
  meta: {
    type: "problem",
    docs: { description: "A DialogHeader holds eyebrow, title and description only." },
    messages: {
      element: "{{element}} in <DialogHeader>: it holds a DialogEyebrow or BreadcrumbBack, the DialogTitle and a DialogDescription only.",
      text: "Bare text in <DialogHeader>: put it in the DialogTitle or a DialogDescription.",
    },
    schema: [],
  },
  create(context) {
    const sourceCode = context.sourceCode ?? context.getSourceCode();
    const dsExport = dsExportOf(context);
    const check = (child) => {
      switch (child.type) {
        case "JSXText":
          if (child.value.trim() !== "") context.report({ node: child, messageId: "text" });
          return;
        case "JSXFragment":
          child.children.forEach(check);
          return;
        case "JSXExpressionContainer":
          expression(child.expression);
          return;
        case "JSXElement": {
          const name = child.openingElement.name;
          if (isRawButton(name)) return;
          const exported = dsExport(name, child.openingElement);
          if (DIALOG_HEADER_CONTENT.has(exported) || DIALOG_ACTIONS.has(exported)) return;
          context.report({ node: child.openingElement, messageId: "element", data: { element: `<${sourceCode.getText(name)}>` } });
          return;
        }
      }
    };
    const expression = (e) => {
      if (!e) return;
      if (e.type === "JSXElement" || e.type === "JSXFragment") check(e);
      else if ((e.type === "Literal" || e.type === "TemplateLiteral") && staticStrings(e).some((text) => text.trim() !== "")) {
        context.report({ node: e, messageId: "text" });
      }
      else if (e.type === "ConditionalExpression") {
        expression(e.consequent);
        expression(e.alternate);
      } else if (e.type === "LogicalExpression") expression(e.right);
    };
    return {
      JSXElement(node) {
        if (dsExport(node.openingElement.name, node.openingElement) === "DialogHeader") node.children.forEach(check);
      },
    };
  },
};

/**
 * design-system/state-keeps-type (CMP-08)
 *
 * A state changes colour, fill, border or opacity, never letter spacing, font
 * size or weight. The one exception: the chosen entry (checked, selected,
 * current, active, pressed, on) may be `font-medium`. Flags such a class behind
 * a state variant in any string — `data-[state=open]:tracking-wide`,
 * `hover:text-sm`, `group-aria-disabled:font-semibold`. A size variant
 * (`data-[size=sm]:`) is not a state; a class chosen by a prop in a ternary is
 * not visible here.
 */
// The DS's own type scale (`--text-*` in tokens.css; a test keeps them equal).
const TYPE_SCALE = ["body-base", "display-lg", "headline-md", "headline-md-mobile", "label-sm", "stat-lg"];
const WEIGHTS = ["thin", "extralight", "light", "normal", "medium", "semibold", "bold", "extrabold", "black"];
const SIZE_NAMES = ["xs", "sm", "base", "lg", "xl", "[2-9]xl", ...TYPE_SCALE].join("|");
// `text-sm`, `text-sm/6`, `text-[13px]`, `text-[length:var(--x)]`, `text-(length:--x)`,
// `text-[calc(…)]` — not a colour (`text-primary`, `text-[color:…]`, `text-[#fff]`).
const sizeRe = new RegExp(
  `^text-(?:(?:${SIZE_NAMES})|\\[[\\d.]+(?:px|r?em|%|ch|vw|vh|pt)\\]|\\[(?:calc|clamp|min|max)\\(.*\\)\\]|\\[length:.+\\]|\\(length:.+\\))(?:/\\S+)?$`,
);
// Named weights, `font-[600]`, and typed values (`font-[number:…]`, `font-(weight:--x)`).
const weightRe = new RegExp(`^font-(?:${WEIGHTS.join("|")}|\\[\\d+\\]|[[(](?:number|weight):.+[\\])])$`);
const trackingRe = /^-?tracking-/;

const STATES = [
  "hover", "focus", "focus-visible", "focus-within", "active", "disabled", "enabled", "checked",
  "indeterminate", "open", "invalid", "visited", "read-only", "placeholder-shown",
];
// The attributes that carry a state, in both spellings: `data-[selected]` /
// `data-[selected=true]` / `data-selected`, `aria-[current=page]` / `aria-current`.
const STATE_NAMES = "state|active|selected|current|checked|disabled|highlighted|muted|pressed|open|expanded|busy|invalid";
const STATE_ATTRS = new RegExp(`^(?:data|aria)-(?:\\[(?:${STATE_NAMES})(?:=[^\\]]*)?\\]|(?:${STATE_NAMES})$)`);
// An arbitrary selector that names a state: `[&>a:hover]`, `[&[aria-selected=true]]`.
const SELECTOR_STATE = new RegExp(`^\\[.*(?::(?:${STATES.join("|")})\\b|\\[(?:data|aria)-(?:${STATE_NAMES})\\b)`);
// The chosen entry, a positive value only: here `font-medium` is allowed.
const CHOSEN = /^(?:checked|data-\[state=(?:checked|active|on|selected)\]|(?:data|aria)-\[(?:active|selected|checked|pressed)(?:=true)?\]|(?:data|aria)-\[current(?:=(?:true|page|step|location|date|time))?\]|(?:data|aria)-(?:active|selected|current|checked|pressed))$/;

/** A class split into its variants and utility; colons inside brackets are not separators. */
function splitClass(raw) {
  const parts = [];
  let depth = 0, start = 0;
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i];
    if (c === "[" || c === "(") depth++;
    else if (c === "]" || c === ")") depth--;
    else if (c === ":" && depth === 0) { parts.push(raw.slice(start, i)); start = i + 1; }
  }
  return { variants: parts, utility: raw.slice(start).replace(/^!/, "").replace(/!$/, "") };
}

/** `group-hover/row` → `hover`, `peer-data-[state=open]` → `data-[state=open]`. */
const bareVariant = (v) => v.replace(/^(?:group|peer|in)-/, "").replace(/\/[\w-]+$/, "");

function typeOnState(text) {
  if (typeof text !== "string" || !text.includes(":")) return [];
  const found = [];
  for (const raw of text.split(/\s+/)) {
    if (!raw.includes(":")) continue;
    const { variants, utility } = splitClass(raw);
    const kind = trackingRe.test(utility) ? "tracking" : sizeRe.test(utility) ? "size" : weightRe.test(utility) ? "weight" : null;
    if (!kind) continue;
    const states = variants.map(bareVariant).filter((v) => STATES.includes(v) || STATE_ATTRS.test(v) || SELECTOR_STATE.test(v));
    if (states.length === 0) continue;
    if (kind === "weight" && utility === "font-medium" && states.every((v) => CHOSEN.test(v))) continue;
    found.push({ cls: raw, kind });
  }
  return found;
}

const stateKeepsType = {
  meta: {
    type: "problem",
    docs: { description: "A state changes colour, never letter spacing, size or weight (chosen entry: font-medium allowed)." },
    messages: {
      tracking: "'{{cls}}' changes letter spacing with a state. A state changes colour, fill, border or opacity only.",
      size: "'{{cls}}' changes the font size with a state. A state changes colour, fill, border or opacity only.",
      weight: "'{{cls}}' changes the weight with a state. Only the chosen entry (checked, selected, current, active) may be font-medium.",
    },
    schema: [],
  },
  create(context) {
    const check = (node, text) => {
      for (const { cls, kind } of typeOnState(text)) context.report({ node, messageId: kind, data: { cls } });
    };
    return {
      Literal(node) { check(node, node.value); },
      TemplateElement(node) { check(node, node.value && node.value.cooked); },
    };
  },
};


/**
 * The design-system lint rules, each with the rule record it enforces. The
 * record's ID ends every message, so a consumer's lint output names the rule to
 * look up; `meta.docs.url` is the record itself.
 */
const RECORDS = "https://github.com/KI4JLU/Design-System/blob/main/rules";

function cite(id, rule) {
  const messages = Object.fromEntries(
    Object.entries(rule.meta.messages).map(([key, message]) => [key, `${message} [${id}]`]),
  );
  return {
    ...rule,
    meta: { ...rule.meta, messages, docs: { ...rule.meta.docs, url: `${RECORDS}/${id}.md` } },
  };
}

const plugin = {
  rules: {
    "no-deprecated": cite("API-01", noDeprecated),
    "no-page-header-actions": cite("PAG-01", noPageHeaderActions),
    "no-hardcoded-colors": cite("TOK-01", noHardcodedColors),
    "no-raw-ui-elements": cite("CMP-01", noRawUiElements),
    "layout-only-classname": cite("CMP-02", layoutOnlyClassname),
    "no-masked-placeholder": cite("FRM-01", noMaskedPlaceholder),
    "dialog-actions-in-footer": cite("DLG-01", dialogActionsInFooter),
    "dialog-header-content": cite("DLG-02", dialogHeaderContent),
    "no-geometry-on-ds-parts": cite("CMP-07", noGeometryOnDsParts),
    "state-keeps-type": cite("CMP-08", stateKeepsType),
  },
};

/** `{ files: [...], ...designSystem.configs.recommended }` in an app's eslint.config.js. */
plugin.configs = {
  recommended: { plugins: { "design-system": plugin }, rules: { ...RECOMMENDED } },
};

export { TYPE_SCALE };
export default plugin;
