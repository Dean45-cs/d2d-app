import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { LOGO_COLORS } from "../../src/components/Logo";
import { WORD_QUER, WORD_STACKED } from "../../src/components/logo-paths";
import { contrast } from "../../src/lib/color";

/*
 * Das Logo von Carlsson Energie: Logo.tsx, die Vorlagen der App-Symbole und
 * die Original-Dateien in public/marke/ muessen dasselbe Zeichen und
 * denselben Schriftzug zeigen.
 */

const read = (name: string) => readFileSync(new URL(`../../public/${name}`, import.meta.url), "utf8");
const paths = (svg: string) => [...svg.matchAll(/\sd="([^"]+)"/g)].map((match) => match[1]);

/** Die Kreise des Zeichens - in jeder Datei dieselben. */
const MARK_CIRCLES = [/cx="39(\.00)?" cy="50(\.00)?" r="37(\.00)?"/, /cx="61(\.00)?" cy="50(\.00)?" r="37(\.00)?"/, /cx="61(\.00)?" cy="50(\.00)?" r="41(\.00)?"/];

test("alle Vorlagen zeigen das Zeichen von Carlsson Energie", () => {
  for (const name of ["icon.svg", "icon-maskable.svg", "logo-mark.svg", "logo.svg", "marke/carlsson-energie-quer-hell.svg"]) {
    const svg = read(name);
    for (const circle of MARK_CIRCLES) assert.match(svg, circle, `${name}: ${circle}`);
    assert.match(svg, /rotate\(-10 50 50\)/, `${name}: gedreht`);
  }
});

test("die App-Symbole stehen dunkel, das Zeichen in Weiss und Mint", () => {
  for (const name of ["icon.svg", "icon-maskable.svg"]) {
    const svg = read(name);
    assert.ok(svg.includes(LOGO_COLORS.dark), `${name}: Grund`);
    assert.ok(svg.includes(LOGO_COLORS.white) && svg.includes(LOGO_COLORS.mint), `${name}: Zeichen`);
  }
});

test("der Schriftzug in der App ist der aus den Original-Dateien", () => {
  assert.deepEqual(paths(read("marke/carlsson-energie-quer-hell.svg")), [WORD_QUER.carlsson, WORD_QUER.energie]);
  assert.deepEqual(paths(read("marke/carlsson-energie-gestapelt-hell.svg")), [WORD_STACKED.carlsson, WORD_STACKED.energie]);
  // public/logo.svg (Video-Abspann): Schriftzug mit .ink / .ink-2, das Zeichen ohne.
  const logo = read("logo.svg");
  assert.deepEqual(paths(logo), [WORD_QUER.carlsson, WORD_QUER.energie]);
  assert.match(logo, /<g class="ink">/);
  assert.match(logo, /<g class="ink-2">/);
});

test("die Farben der Marke sind auf ihrem Grund gut zu sehen", () => {
  assert.ok(contrast(LOGO_COLORS.dark, "#ffffff") >= 15, "Dunkel auf Weiss");
  assert.ok(contrast(LOGO_COLORS.green, "#ffffff") >= 3, "Gruen auf Weiss");
  assert.ok(contrast(LOGO_COLORS.mint, LOGO_COLORS.dark) >= 7, "Mint auf Dunkel");
  assert.ok(contrast(LOGO_COLORS.white, LOGO_COLORS.dark) >= 15, "Weiss auf Dunkel");
});
