import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { DOOR, DOOR_TONES, MARK_RING } from "../../src/components/Logo";
import { BRAND_COLORS } from "../../src/lib/accents";
import { contrast } from "../../src/lib/color";

/*
 * Das Zeichen der neuen Marke (Beta): Logo.tsx und die Vorlagen in
 * public/marke-neu/ muessen dieselbe Tuer zeigen - aus den Vorlagen werden
 * die PNGs fuer den Home-Bildschirm (npm run icons -- neu).
 */

const read = (name: string) => readFileSync(new URL(`../../public/${name}`, import.meta.url), "utf8");
const paths = (svg: string) => [...svg.matchAll(/\sd="([^"]+)"/g)].map((match) => match[1]);

test("die Vorlagen zeigen dieselbe Tuer wie die App", () => {
  for (const name of ["icon.svg", "icon-maskable.svg", "logo.svg"]) {
    const svg = read(`marke-neu/${name}`);
    const found = paths(svg);
    for (const part of ["way", "light", "leaf", "edge"] as const) {
      assert.ok(found.includes(DOOR[part]), `${name}: ${part}`);
    }
    const { cx, cy, r } = DOOR.knob;
    assert.ok(svg.includes(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${BRAND_COLORS.orange}"/>`), `${name}: Knauf`);
    assert.ok(!found.includes(MARK_RING), `${name}: nicht der alte Ring`);
  }
  const glyph = paths(read("marke-neu/logo-mark.svg"));
  assert.deepEqual(glyph, [DOOR.glyph.light, DOOR.glyph.leaf]);
});

test("die Vorlagen nehmen die Toene des Symbols in der App", () => {
  const svg = read("marke-neu/icon.svg");
  for (const tone of Object.values(DOOR_TONES)) assert.ok(svg.includes(tone), tone);
});

test("der Schriftzug der neuen Marke: Carlsson in Schwarz, Sales in Koenigsblau - lesbar hell und dunkel", () => {
  const svg = read("marke-neu/logo.svg");
  const fill = (rule: string) => new RegExp(`${rule.replace(".", "\\.")}\\s*\\{\\s*fill:\\s*(#[0-9a-f]{6})`, "g");
  const [inkLight, inkDark] = [...svg.matchAll(fill(".ink"))].map((match) => match[1]);
  const [salesLight, salesDark] = [...svg.matchAll(fill(".ink-2"))].map((match) => match[1]);
  assert.equal(inkLight, BRAND_COLORS.ink);
  assert.equal(salesLight, BRAND_COLORS.blue);
  assert.ok(contrast(salesLight, "#ffffff") >= 4.5, "Sales auf Weiss");
  assert.ok(contrast(inkDark, "#000000") >= 15, "Carlsson auf Schwarz");
  assert.ok(contrast(salesDark, "#000000") >= 4.5, "Sales auf Schwarz");
  // Der Schriftzug selbst ist derselbe wie bisher - nur die Farben sind neu.
  const word = (file: string) => paths(read(file)).slice(-2);
  assert.deepEqual(word("marke-neu/logo.svg"), word("logo.svg"));
});

test("das Zeichen ist auch klein eindeutig: Licht, Blatt und Grund trennen sich", () => {
  // Das Licht (Mandarine) gegen den Grund (Koenigsblau) und gegen das Blatt (Schwarz).
  assert.ok(contrast(DOOR_TONES.light, DOOR_TONES.bgBottom) >= 2, "Licht gegen Grund");
  assert.ok(contrast(DOOR_TONES.light, DOOR_TONES.leafFree) >= 6, "Licht gegen Blatt");
  assert.ok(contrast(DOOR_TONES.leafHinge, DOOR_TONES.bgTop) >= 2.5, "Blatt gegen Grund");
});
