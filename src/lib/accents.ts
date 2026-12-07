/*
 * Die Akzentfarben der App - nur Namen, ohne Farbrechnung, damit jede Seite
 * sie kennen darf. Wie eine Farbe aussieht, steht in theme-palette.ts.
 */

export const ACCENT_IDS = [
  "gruen",
  "petrol",
  "blau",
  "indigo",
  "violett",
  "pink",
  "rot",
  "orange",
  "gold",
  "graphit",
] as const;

export type AccentId = (typeof ACCENT_IDS)[number];

export const ACCENT_LABEL: Record<AccentId, string> = {
  gruen: "Grün",
  petrol: "Petrol",
  blau: "Blau",
  indigo: "Indigo",
  violett: "Violett",
  pink: "Pink",
  rot: "Rot",
  orange: "Orange",
  gold: "Gold",
  graphit: "Graphit",
};

/** Die Farbe, in der die App erschienen ist. */
export const DEFAULT_ACCENT: AccentId = "gruen";

export function isAccent(value: unknown): value is AccentId {
  return typeof value === "string" && (ACCENT_IDS as readonly string[]).includes(value);
}

/**
 * Die neue Marke (Beta): Schwarz, Koenigsblau, Mandarinenorange - mit
 * eigenem Zeichen. Steht als data-brand="neu" am <html> und geht jeder
 * Akzentfarbe vor (themes.css). Wie sie aussieht: theme-palette.ts.
 */
export const BRAND_ID = "neu";
export const BRAND_LABEL = "Neue Marke";
/** Ihre drei Farben, genau wie auf den Farbkarten. */
export const BRAND_COLORS = { ink: "#21232e", blue: "#105bff", orange: "#fe8500" } as const;
/** Wie die Farbkarten sie nennen. */
export const BRAND_COLOR_LABEL: Record<keyof typeof BRAND_COLORS, string> = {
  ink: "Schwarz",
  blue: "Königsblau",
  orange: "Mandarinenorange",
};
