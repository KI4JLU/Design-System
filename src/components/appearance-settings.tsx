import * as React from "react";
import { useTheme, type Theme } from "../theme/ThemeContext";
import { AccentSwatch } from "./accent-swatch";
import {
  ACCENT_COLORS,
  useAccent,
  useColors,
  useContrast,
  type AccentColor,
  type ColorsChoice,
  type ContrastChoice,
} from "./appearance-context";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";
import { SettingsRow } from "./settings-dialog";

/** Every visible string of `AppearanceSettings`. German defaults; override any subset via `labels`. */
export interface AppearanceSettingsLabels {
  /** Row label of the colour scheme. Default "Farbschema". */
  theme: string;
  themeDescription?: React.ReactNode;
  themeLight: string;
  themeDark: string;
  themeSystem: string;
  /** Row label of the contrast. Default "Kontrast". */
  contrast: string;
  contrastDescription?: React.ReactNode;
  contrastSystem: string;
  contrastNormal: string;
  contrastMedium: string;
  contrastMore: string;
  /** Row label of the accent colour. Default "Akzentfarbe". */
  accent: string;
  accentDescription?: React.ReactNode;
  /** One name per accent family; a partial map overrides only the names it carries. */
  accents: Record<AccentColor, string>;
  /** Row label of the colours. Default "Farben". */
  colors: string;
  colorsDescription?: React.ReactNode;
  colorsSystem: string;
  colorsReduced: string;
}

const DEFAULT_LABELS: AppearanceSettingsLabels = {
  theme: "Farbschema",
  themeLight: "Hell",
  themeDark: "Dunkel",
  themeSystem: "System",
  contrast: "Kontrast",
  contrastSystem: "System",
  contrastNormal: "Standard",
  contrastMedium: "Mittel",
  contrastMore: "Hoch",
  accent: "Akzentfarbe",
  accents: {
    standard: "Standard",
    teal: "Türkis",
    violet: "Violett",
    green: "Grün",
    rose: "Rosé",
    amber: "Bernstein",
  },
  colors: "Farben",
  colorsSystem: "System",
  colorsReduced: "Reduziert",
};

export interface AppearanceSettingsProps {
  /**
   * Overrides for the visible strings. Keys left out — or passed as
   * `undefined` — keep their German default; pass `null` or `""` to a
   * `*Description` to drop that description.
   */
  labels?: Omit<Partial<AppearanceSettingsLabels>, "accents"> & {
    accents?: Partial<Record<AccentColor, string>>;
  };
}

/** Merge that ignores explicit `undefined`, so `{ theme: undefined }` keeps the default. */
function mergeLabels(overrides: AppearanceSettingsProps["labels"]): AppearanceSettingsLabels {
  const merged = { ...DEFAULT_LABELS, accents: { ...DEFAULT_LABELS.accents } };
  if (!overrides) return merged;
  for (const [key, value] of Object.entries(overrides)) {
    if (value === undefined || key === "accents") continue;
    (merged as Record<string, unknown>)[key] = value;
  }
  for (const [accent, name] of Object.entries(overrides.accents ?? {})) {
    if (name !== undefined) merged.accents[accent as AccentColor] = name;
  }
  return merged;
}

/**
 * One row's choice: the DS `Select`, named by the row label (`aria-labelledby`)
 * and described by the row description when there is one.
 */
function Choice<T extends string>({
  labelId,
  descriptionId,
  value,
  onChange,
  options,
}: {
  labelId: string;
  descriptionId?: string;
  value: T;
  onChange: (value: T) => void;
  options: readonly (readonly [T, React.ReactNode])[];
}) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v as T)}>
      <SelectTrigger variant="ghost" aria-labelledby={labelId} aria-describedby={descriptionId}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="end">
        {options.map(([v, label]) => (
          <SelectItem key={v} value={v}>{label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/**
 * The appearance rows of a settings window — colour scheme, contrast,
 * accent colour and colours — each wired to the provider that owns that preference:
 * `useTheme` (ThemeProvider), `useContrast` / `useAccent` / `useColors` (AppearanceProvider). Choosing a value calls the provider's setter, so the
 * provider persists it and mirrors it to `<html>` exactly as it does for any
 * other caller; this component holds no state of its own.
 *
 * Renders `SettingsRow`s as a fragment, with no wrapper: put it into a
 * `SettingsSection`'s `content`, alone or next to the app's own rows, and the
 * rules between rows stay continuous.
 *
 * Needs a `ThemeProvider` above it (`useTheme` throws without one). Without an
 * `AppearanceProvider` the contrast and accent rows show their defaults
 * and choosing does nothing — the hooks' documented read-only fallback.
 *
 * Language, profile fields, API keys and app switches are deliberately not in
 * it: they depend on app state and i18n the package does not know. The app
 * adds them as its own `SettingsRow`s beside it or in sections of its own.
 */
function AppearanceSettings({ labels: labelsProp }: AppearanceSettingsProps) {
  const labels = mergeLabels(labelsProp);
  const { theme, setTheme } = useTheme();
  const { contrast, setContrast } = useContrast();
  const { accent, setAccent } = useAccent();
  const { colors, setColors } = useColors();
  const id = React.useId();
  const ids = (row: string) => ({ label: `${id}-${row}`, description: `${id}-${row}-description` });

  const row = (
    key: "theme" | "contrast" | "accent" | "colors",
    description: React.ReactNode,
    control: (labelId: string, descriptionId?: string) => React.ReactNode,
  ) => {
    const { label, description: descriptionId } = ids(key);
    const hasDescription = description !== undefined && description !== null && description !== "" && description !== false;
    return (
      <SettingsRow
        label={labels[key]}
        labelId={label}
        // SettingsRow renders the description in a <p> without an id; the
        // span carries the id the Select points aria-describedby at.
        description={hasDescription ? <span id={descriptionId}>{description}</span> : undefined}
        control={control(label, hasDescription ? descriptionId : undefined)}
      />
    );
  };

  return (
    <>
      {row("theme", labels.themeDescription, (labelId, descriptionId) => (
        <Choice<Theme>
          labelId={labelId}
          descriptionId={descriptionId}
          value={theme}
          onChange={setTheme}
          options={[
            ["system", labels.themeSystem],
            ["light", labels.themeLight],
            ["dark", labels.themeDark],
          ]}
        />
      ))}
      {row("contrast", labels.contrastDescription, (labelId, descriptionId) => (
        <Choice<ContrastChoice>
          labelId={labelId}
          descriptionId={descriptionId}
          value={contrast}
          onChange={setContrast}
          options={[
            ["system", labels.contrastSystem],
            ["normal", labels.contrastNormal],
            ["medium", labels.contrastMedium],
            ["more", labels.contrastMore],
          ]}
        />
      ))}
      {row("accent", labels.accentDescription, (labelId, descriptionId) => (
        <Choice<AccentColor>
          labelId={labelId}
          descriptionId={descriptionId}
          value={accent}
          onChange={setAccent}
          options={ACCENT_COLORS.map((a) => [
            a,
            <span key={a} className="flex items-center gap-2">
              <AccentSwatch accent={a} />
              {labels.accents[a]}
            </span>,
          ] as const)}
        />
      ))}
      {row("colors", labels.colorsDescription, (labelId, descriptionId) => (
        <Choice<ColorsChoice>
          labelId={labelId}
          descriptionId={descriptionId}
          value={colors}
          onChange={setColors}
          options={[
            ["system", labels.colorsSystem],
            ["reduced", labels.colorsReduced],
          ]}
        />
      ))}
    </>
  );
}

export { AppearanceSettings };
