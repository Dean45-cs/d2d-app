import { useId } from "react";
import { BRAND_COLORS } from "@/lib/accents";

/*
 * CarlssonSales - Bildmarke und Schriftzug.
 *
 * Es gibt zwei Zeichen. Welches zu sehen ist, entscheidet data-brand am
 * <html> (globals.css, .mark-classic / .mark-neu) - so stimmt es schon vor
 * dem ersten Bild, ohne dass React die Einstellung kennen muss.
 *
 * Das bisherige: ein offener Ring - ein "C", das zugleich ein
 * Fortschrittsring ist, und in seiner Oeffnung der Punkt, der ihn gleich
 * schliesst. Der Ring waechst von 3 Uhr bis 12 Uhr von schmal zu breit und
 * laeuft so auf den Punkt zu. Dieselbe Geometrie steckt in public/icon.svg,
 * public/logo.svg, public/logo-mark.svg und den PNGs daraus
 * (scripts/build-icons.mjs).
 *
 * Das der neuen Marke (Beta): die offene Tuer. Das Blatt in Schwarz ist nach
 * innen aufgeschwungen - rechts angeschlagen, die freie Kante steht hinten
 * und wirkt darum kuerzer. Durch den Spalt faellt Licht in Mandarine, und
 * was vom Tuerrahmen frei bleibt, formt ein "C". Das ist die Arbeit an der
 * Tuer: sie geht auf, und dahinter liegt der Abschluss - Mandarine ist in
 * der App die Farbe des Abschlusses. Der Knauf ist die Stelle, an der man
 * anfasst. Dieselbe Geometrie steckt in public/marke-neu/.
 */

/** Ring als Flaeche (Mitte 50/50, Radius 29, Strich 7 -> 14.5) auf 100er-Raster. */
export const MARK_RING =
  "M82.5 50C82.54 54.25 81.74 58.52 80.17 62.5C78.6 66.47 76.24 70.15 73.26 73.26C70.28 76.37 66.68 78.91 62.71 80.68C58.74 82.45 54.39 83.44 50 83.57C45.61 83.7 41.16 82.95 37 81.38C32.84 79.8 28.97 77.39 25.69 74.31C22.41 71.22 19.73 67.47 17.86 63.31C15.99 59.16 14.95 54.61 14.82 50C14.69 45.39 15.49 40.74 17.16 36.4C18.84 32.06 21.4 28.03 24.65 24.65C27.9 21.27 31.85 18.53 36.19 16.65C40.53 14.78 45.25 13.79 50 13.75A7.25 7.25 0 0 1 50 28.25C47.15 28.21 44.29 28.73 41.62 29.76C38.94 30.8 36.45 32.35 34.34 34.34C32.22 36.32 30.48 38.73 29.25 41.41C28.02 44.08 27.31 47.01 27.18 50C27.05 52.99 27.52 56.02 28.55 58.88C29.59 61.74 31.21 64.42 33.29 66.71C35.38 68.99 37.95 70.88 40.8 72.21C43.66 73.54 46.8 74.3 50 74.43C53.2 74.56 56.45 74.04 59.49 72.9C62.53 71.77 65.36 70.01 67.75 67.75C70.14 65.49 72.08 62.74 73.41 59.7C74.75 56.66 75.46 53.34 75.5 50A3.5 3.5 0 0 1 82.5 50Z";
export const MARK_DOT = { cx: 71.2, cy: 28.8, r: 6.75 };

/**
 * Die offene Tuer auf 100er-Raster. Rahmen x 31..69, y 18..82, links stark
 * gerundet (9), rechts am Anschlag knapp (4,5); die freie Kante steht bei
 * x 47,5 und ist oben und unten um 13 kuerzer.
 *   way    der ganze Tuerrahmen - fuer den Schatten
 *   light  Rahmen ohne Blatt: das Licht, das "C"
 *   leaf   das Blatt
 *   edge   die Lichtkante an der freien Kante des Blatts
 * Einfarbig (glyph) liegt zwischen Licht und Blatt eine Fuge, der Knauf ist
 * ein Loch.
 */
export const DOOR = {
  way: "M40 18L64.5 18A4.5 4.5 0 0 1 69 22.5L69 77.5A4.5 4.5 0 0 1 64.5 82L40 82A9 9 0 0 1 31 73L31 27A9 9 0 0 1 40 18Z",
  light:
    "M40 18L64.5 18A4.5 4.5 0 0 1 67.34 19.01L47.89 30.77A0.8 0.8 0 0 0 47.5 31.45L47.5 68.55A0.8 0.8 0 0 0 47.89 69.23L67.34 80.99A4.5 4.5 0 0 1 64.5 82L40 82A9 9 0 0 1 31 73L31 27A9 9 0 0 1 40 18Z",
  leaf: "M47.5 31.45L47.5 68.55A0.8 0.8 0 0 0 47.89 69.23L67.34 80.99A4.5 4.5 0 0 0 69 77.5L69 22.5A4.5 4.5 0 0 0 67.34 19.01L47.89 30.77A0.8 0.8 0 0 0 47.5 31.45Z",
  edge: "M47.9 32V68",
  knob: { cx: 52.5, cy: 50, r: 2.3 },
  glyph: {
    light:
      "M40 18L64.5 18A4.5 4.5 0 0 1 65.66 18.15L46.29 29.86A0.8 0.8 0 0 0 45.9 30.55L45.9 69.45A0.8 0.8 0 0 0 46.29 70.14L65.66 81.85A4.5 4.5 0 0 1 64.5 82L40 82A9 9 0 0 1 31 73L31 27A9 9 0 0 1 40 18Z",
    leaf: "M49.1 32.35L49.1 67.65A0.8 0.8 0 0 0 49.49 68.33L68.39 79.76A4.5 4.5 0 0 0 69 77.5L69 22.5A4.5 4.5 0 0 0 68.39 20.24L49.49 31.67A0.8 0.8 0 0 0 49.1 32.35ZM54.8 50A2.3 2.3 0 0 0 50.2 50A2.3 2.3 0 0 0 54.8 50Z",
  },
} as const;

/**
 * Die Toene des Tuer-Symbols. Der Grund ist Koenigsblau mit Licht von oben
 * (heller oben, satter unten - in der Mitte genau #105BFF), das Licht im
 * Rahmen gluet zur Mitte hin auf, das Blatt wird zum Anschlag hin heller.
 */
export const DOOR_TONES = {
  bgTop: "#2b70ff",
  bgBottom: "#0a4ae0",
  shadow: "#06205e",
  lightHi: "#ff9e2c",
  light: BRAND_COLORS.orange,
  leafFree: "#191b24",
  leafHinge: "#2a2d3b",
  edge: "#4a4f66",
  knob: BRAND_COLORS.orange,
} as const;

type MarkVariant = "auto" | "classic" | "neu";

interface MarkProps {
  size?: number;
  className?: string;
  /** auto: je nach Einstellung (data-brand). Sonst fest - etwa als Vorschau. */
  variant?: MarkVariant;
}

/**
 * Bildmarke im App-Symbol-Format: gerundetes Quadrat mit Licht von oben
 * links, feiner Lichtkante und einem Zeichen, das einen weichen Schatten
 * wirft. Das bisherige Symbol nimmt seine Farben aus den --logo-Tokens
 * (brand.css) - in jeder Akzentfarbe ihr eigenes; das der neuen Marke hat
 * feste Farben.
 */
export function LogoMark({ size = 32, className = "", variant = "auto" }: MarkProps) {
  const id = useId().replace(/:/g, "");
  const ref = (name: string) => `url(#${id}-${name})`;
  const auto = variant === "auto";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={`shrink-0 ${className}`}
      role="img"
      aria-label="CarlssonSales"
    >
      <defs>
        <radialGradient id={`${id}-sheen`} cx=".2" cy=".08" r=".9">
          <stop offset="0" stopColor="#fff" stopOpacity=".3" />
          <stop offset=".55" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".45" />
          <stop offset=".3" stopColor="#fff" stopOpacity="0" />
          <stop offset=".75" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".16" />
        </linearGradient>
        <filter id={`${id}-shadow`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
        {variant !== "neu" && (
          <>
            <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" style={{ stopColor: "var(--logo-1, #46e38e)" }} />
              <stop offset=".52" style={{ stopColor: "var(--logo-2, #17a852)" }} />
              <stop offset="1" style={{ stopColor: "var(--logo-3, #06612f)" }} />
            </linearGradient>
            <linearGradient id={`${id}-ring`} x1=".1" y1=".1" x2=".9" y2=".9">
              <stop offset="0" stopColor="#fff" />
              <stop offset="1" style={{ stopColor: "var(--logo-ring, #cff7de)" }} />
            </linearGradient>
            <radialGradient id={`${id}-dot`} cx=".36" cy=".3" r=".8">
              <stop offset="0" stopColor="#fff" />
              <stop offset="1" style={{ stopColor: "var(--logo-dot, #d4f9e1)" }} />
            </radialGradient>
          </>
        )}
        {variant !== "classic" && (
          <>
            <linearGradient id={`${id}-door-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={DOOR_TONES.bgTop} />
              <stop offset="1" stopColor={DOOR_TONES.bgBottom} />
            </linearGradient>
            <radialGradient id={`${id}-door-light`} cx="47.5" cy="50" r="34" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor={DOOR_TONES.lightHi} />
              <stop offset="1" stopColor={DOOR_TONES.light} />
            </radialGradient>
            <linearGradient id={`${id}-door-leaf`} x1="47.5" y1="0" x2="69" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor={DOOR_TONES.leafFree} />
              <stop offset="1" stopColor={DOOR_TONES.leafHinge} />
            </linearGradient>
          </>
        )}
      </defs>
      {variant !== "neu" && (
        <g className={auto ? "mark-classic" : undefined}>
          <rect width="100" height="100" rx="22.4" fill={ref("bg")} />
          <rect width="100" height="100" rx="22.4" fill={ref("sheen")} />
          <rect x=".5" y=".5" width="99" height="99" rx="21.9" fill="none" stroke={ref("rim")} />
          <g style={{ fill: "var(--logo-shadow, #00361a)" }} opacity=".3" filter={ref("shadow")} transform="translate(0 2.2)">
            <path d={MARK_RING} />
            <circle {...MARK_DOT} />
          </g>
          <path d={MARK_RING} fill={ref("ring")} />
          <circle {...MARK_DOT} fill={ref("dot")} />
        </g>
      )}
      {variant !== "classic" && (
        <g className={auto ? "mark-neu" : undefined}>
          <rect width="100" height="100" rx="22.4" fill={ref("door-bg")} />
          <rect width="100" height="100" rx="22.4" fill={ref("sheen")} opacity=".67" />
          <rect x=".5" y=".5" width="99" height="99" rx="21.9" fill="none" stroke={ref("rim")} />
          <path d={DOOR.way} fill={DOOR_TONES.shadow} opacity=".35" filter={ref("shadow")} transform="translate(0 2.2)" />
          <path d={DOOR.light} fill={ref("door-light")} />
          <path d={DOOR.leaf} fill={ref("door-leaf")} />
          <path d={DOOR.edge} stroke={DOOR_TONES.edge} strokeWidth="1.2" strokeLinecap="round" />
          <circle {...DOOR.knob} fill={DOOR_TONES.knob} />
        </g>
      )}
    </svg>
  );
}

/** Nur die Form, einfarbig in der Schriftfarbe - etwa auf Glas. */
export function LogoGlyph({ size = 24, className = "", variant = "auto" }: MarkProps) {
  const auto = variant === "auto";
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={`shrink-0 ${className}`} aria-hidden="true">
      {variant !== "neu" && (
        <g className={auto ? "mark-classic" : undefined} fill="currentColor">
          <path d={MARK_RING} />
          <circle {...MARK_DOT} />
        </g>
      )}
      {variant !== "classic" && (
        // Etwas groesser, damit die Tuer so hoch steht wie der Ring.
        <g className={auto ? "mark-neu" : undefined} fill="currentColor" transform="matrix(1.08 0 0 1.08 -4 -4)">
          <path d={DOOR.glyph.light} />
          <path d={DOOR.glyph.leaf} fillRule="evenodd" />
        </g>
      )}
    </svg>
  );
}

/**
 * Bildmarke mit Schriftzug in der Systemschrift. "Sales" steht leiser
 * daneben - in der neuen Marke in Koenigsblau (.logo-word-2, globals.css).
 */
export function Logo({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <LogoMark size={size} />
      <span className="whitespace-nowrap text-headline">
        Carlsson<span className="logo-word-2 font-normal text-ink-2">Sales</span>
      </span>
    </span>
  );
}
