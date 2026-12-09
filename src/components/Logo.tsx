import { useId } from "react";
import { WORD_QUER, WORD_STACKED } from "./logo-paths";

/*
 * Carlsson Energie - Zeichen und Schriftzug.
 *
 * Das Zeichen: zwei Boegen, die zusammen einen Kreis schliessen - links
 * dunkel, rechts gruen, leicht gedreht. Die Original-Dateien der Marke
 * liegen in public/marke/ (quer, gestapelt, nur das Zeichen - je fuer hellen
 * und dunklen Grund). Dieselbe Geometrie steckt in public/icon.svg,
 * public/icon-maskable.svg, public/logo.svg, public/logo-mark.svg und den
 * PNGs daraus (scripts/build-icons.mjs).
 *
 * Farben der Marke:
 *   auf hellem Grund   Dunkel #0E1713, Gruen #3D8A6A
 *   auf dunklem Grund  Weiss  #FFFFFF, Mint  #5DD39E
 */

export const LOGO_COLORS = {
  dark: "#0E1713",
  green: "#3D8A6A",
  white: "#FFFFFF",
  mint: "#5DD39E",
} as const;

type Tone = "light" | "dark";

/** Farben je Grund: "light" - fuer hellen Grund, "dark" - fuer dunklen Grund. */
const TONES: Record<Tone, { a: string; b: string }> = {
  light: { a: LOGO_COLORS.dark, b: LOGO_COLORS.green },
  dark: { a: LOGO_COLORS.white, b: LOGO_COLORS.mint },
};

/**
 * Das Zeichen auf 100er-Raster. Masken statt Pfaden, wie in den
 * Original-Dateien - mit eigenen Ids je Bild, damit mehrere Logos auf
 * einer Seite sich nicht gegenseitig die Maske nehmen.
 */
function Mark({ a, b }: { a: string; b: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <g transform="rotate(-10 50 50)">
      <defs>
        <mask id={`${id}-a`} maskUnits="userSpaceOnUse" x="-20" y="-20" width="140" height="140">
          <rect x="-20" y="-20" width="140" height="140" fill="white" />
          <circle cx="61" cy="50" r="41" fill="black" />
          <circle cx="50" cy="55" r="25" fill="white" />
          <circle cx="50" cy="45" r="29" fill="black" />
        </mask>
        <mask id={`${id}-b`} maskUnits="userSpaceOnUse" x="-20" y="-20" width="140" height="140">
          <rect x="-20" y="-20" width="140" height="140" fill="white" />
          <circle cx="50" cy="55" r="29" fill="black" />
        </mask>
      </defs>
      <g mask={`url(#${id}-a)`}>
        <circle cx="39" cy="50" r="37" fill={a} />
      </g>
      <g mask={`url(#${id}-b)`}>
        <circle cx="61" cy="50" r="37" fill={b} />
      </g>
    </g>
  );
}

interface MarkProps {
  size?: number;
  className?: string;
}

/**
 * Das App-Symbol: dunkles, gerundetes Quadrat, darin das Zeichen in Weiss
 * und Mint - wie auf dem Home-Bildschirm (public/icon.svg).
 */
export function LogoMark({ size = 32, className = "" }: MarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={`shrink-0 ${className}`}
      role="img"
      aria-label="Carlsson Energie"
    >
      <rect width="100" height="100" rx="22.4" fill={LOGO_COLORS.dark} />
      <g transform="translate(18 18) scale(0.64)">
        <Mark a={LOGO_COLORS.white} b={LOGO_COLORS.mint} />
      </g>
    </svg>
  );
}

/** Nur das Zeichen, ohne Quadrat - fuer hellen (Standard) oder dunklen Grund. */
export function LogoSymbol({ size = 32, className = "", tone = "light" }: MarkProps & { tone?: Tone }) {
  const { a, b } = TONES[tone];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={`shrink-0 ${className}`}
      role="img"
      aria-label="Carlsson Energie"
    >
      <Mark a={a} b={b} />
    </svg>
  );
}

/**
 * Zeichen und Schriftzug nebeneinander ("quer") - Kopfzeile, Seitenleiste.
 * size ist die Hoehe des Zeichens; der Schriftzug steht zweizeilig daneben.
 */
export function Logo({ size = 32, className = "", tone = "light" }: MarkProps & { tone?: Tone }) {
  const { a, b } = TONES[tone];
  // viewBox -2 -4 272 114: das Zeichen ist 100 hoch.
  const height = (size * 114) / 100;
  return (
    <svg
      height={height}
      width={(height * 272) / 114}
      viewBox="-2 -4 272 114"
      className={`shrink-0 ${className}`}
      role="img"
      aria-label="Carlsson Energie"
    >
      <Mark a={a} b={b} />
      <path transform="translate(110,12) scale(0.37)" fill={a} d={WORD_QUER.carlsson} />
      <path transform="translate(110,56) scale(0.37)" fill={b} d={WORD_QUER.energie} />
    </svg>
  );
}

/**
 * Zeichen ueber "CARLSSON ENERGIE" ("gestapelt") - Anmeldung, Startseiten.
 * width ist die Breite des ganzen Logos.
 */
export function LogoStacked({ width = 200, className = "", tone = "light" }: { width?: number; className?: string; tone?: Tone }) {
  const { a, b } = TONES[tone];
  return (
    <svg
      width={width}
      height={(width * 196) / 320}
      viewBox="-10 -4 320 196"
      className={`shrink-0 ${className}`}
      role="img"
      aria-label="Carlsson Energie"
    >
      <g transform="translate(85,0) scale(1.3)">
        <Mark a={a} b={b} />
      </g>
      <g transform="translate(0,158) scale(0.2094)">
        <path fill={a} d={WORD_STACKED.carlsson} />
        <path fill={b} d={WORD_STACKED.energie} />
      </g>
    </svg>
  );
}
