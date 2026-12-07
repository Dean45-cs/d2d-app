import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { contrast, hexToRgb, over } from "../../src/lib/color";
import {
  ACCENTS,
  BRAND,
  BRAND_MODE_VARS,
  BRAND_VARS,
  THEME_VARS,
  buildBrandPalette,
  buildPalette,
  themeCss,
} from "../../src/lib/theme-palette";

/*
 * Akzentfarben (src/lib/theme-palette.ts): jede Farbe haelt dieselben
 * Kontrastregeln wie das Gruen (docs/DESIGN.md), und das Gruen bleibt genau
 * so, wie es in brand.css und globals.css gestaltet ist.
 */

const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
const WHITE = "#ffffff";
const rgbHex = (rgb: [number, number, number]) =>
  `#${rgb.map((part) => Math.round(part).toString(16).padStart(2, "0")).join("")}`;

test("themes.css ist aus dem Code erzeugt (npm run themes)", () => {
  assert.equal(read("src/app/themes.css"), themeCss());
});

test("das Gruen steht in den Tokens genau so, wie die Palette es kennt", () => {
  const css = read("src/app/brand.css") + read("src/app/globals.css");
  const green = buildPalette("gruen");
  // Schatten tragen je Stelle ihren eigenen gruenen Wert - sie werden nur im Thema vereinheitlicht.
  const shared = new Set(["shade", "deep-shadow", "glow-shadow"]);
  for (const [mode, suffix] of [["light", ""], ["dark", "-d"]] as const) {
    for (const [name, role, kind] of THEME_VARS[mode]) {
      if (shared.has(name)) continue;
      const fallbacks = [...css.matchAll(new RegExp(`var\\(--t-${name}${suffix}, ([^)]+)\\)`, "g"))].map((m) => m[1]);
      assert.ok(fallbacks.length > 0, `--t-${name}${suffix} wird nirgends gelesen`);
      const expected = kind === "rgb" ? hexToRgb(green[mode][role]).join(" ") : green[mode][role];
      for (const fallback of fallbacks) assert.equal(fallback, expected, `--t-${name}${suffix}`);
    }
  }
});

for (const accent of ACCENTS) {
  test(`${accent.label}: Kontraste hell und dunkel`, () => {
    const { light, dark } = buildPalette(accent.id);
    const bg = light.bg;
    // Hell
    assert.ok(contrast(light.accent, WHITE) >= 3, "Akzent auf Weiss");
    assert.ok(contrast(light.accent, bg) >= 3, "Akzent auf Grund");
    for (const ground of [WHITE, bg, rgbHex(over(light.accentVivid, 0.16, WHITE)), rgbHex(over(light.accentVivid, 0.26, WHITE))]) {
      assert.ok(contrast(light.accentInk, ground) >= 4.5, `Akzentschrift auf ${ground}`);
    }
    assert.ok(contrast(WHITE, light.primaryTop) >= 4.5, "weisse Schrift auf der Hauptaktion (oben)");
    assert.ok(contrast(WHITE, light.primaryBottom) >= contrast(WHITE, light.primaryTop), "unten dunkler als oben");
    assert.ok(contrast(WHITE, light.deep) >= 9, "weisse Schrift auf der Markenflaeche");
    assert.ok(contrast(WHITE, light.price4) >= 3, "tiefste Preisstufe");
    assert.ok(contrast(light.muted, WHITE) >= 4.5 && contrast(light.muted, bg) >= 4.5, "leise Schrift");
    assert.ok(contrast(light.ink, WHITE) >= 15, "Schrift");
    // Dunkel
    const surface = dark.surface;
    assert.ok(contrast(dark.accent, surface) >= 3, "Akzent auf dunkler Flaeche");
    assert.ok(contrast(dark.accentInk, surface) >= 4.5 && contrast(dark.accentInk, dark.surface2) >= 4.5, "Akzentschrift dunkel");
    assert.ok(contrast(dark.onAccent, dark.accent) >= 4.5, "Zeichen auf dem Akzent");
    assert.ok(contrast(WHITE, dark.primaryTop) >= 4.5, "weisse Schrift auf der Hauptaktion (dunkel)");
    assert.ok(contrast(WHITE, dark.deep) >= 9, "weisse Schrift auf der Markenflaeche (dunkel)");
    assert.ok(contrast(dark.muted, surface) >= 4.5, "leise Schrift dunkel");
  });
}

test("jede Farbe sieht anders aus - und jede Preisstufe wird stetig dunkler", () => {
  const accents = ACCENTS.map((accent) => buildPalette(accent.id).light.accent);
  assert.equal(new Set(accents).size, ACCENTS.length);
  for (const accent of ACCENTS) {
    const { light } = buildPalette(accent.id);
    const steps = [0, 1, 2, 3, 4].map((step) => contrast(light[`price${step}`], WHITE));
    for (let step = 1; step < steps.length; step += 1) assert.ok(steps[step] > steps[step - 1], `${accent.label} Stufe ${step}`);
  }
});

test("ohne Toenung sind Grund und Linien grau, die Marke bleibt", () => {
  const plain = buildPalette("blau", { tint: false });
  const tinted = buildPalette("blau");
  const [r, g, b] = hexToRgb(plain.light.bg);
  assert.ok(r === g && g === b, plain.light.bg);
  assert.equal(plain.light.accent, tinted.light.accent);
});

/* ------------------------- Neue Marke (Beta) ---------------------------- */

test("neue Marke: die drei Farben stehen genau so da", () => {
  const { light, dark } = buildBrandPalette();
  assert.equal(light.accent, BRAND.blue, "Koenigsblau ist der Akzent");
  assert.equal(light.ink, BRAND.ink, "Schwarz ist die Schrift");
  assert.equal(light.deep, BRAND.ink, "Schwarz ist die Markenflaeche");
  assert.equal(dark.surface, BRAND.ink, "im Dunkeln tragen die Flaechen das Schwarz");
  for (const mode of [light, dark]) {
    assert.equal(mode.primaryTop, BRAND.orange, "Mandarine ist die Hauptaktion");
    assert.equal(mode.result, BRAND.orange, "Mandarine ist der Abschluss");
  }
});

test("neue Marke: Kontraste hell und dunkel", () => {
  const { light, dark } = buildBrandPalette();
  const bg = light.bg;
  // Hell
  assert.ok(contrast(light.accent, WHITE) >= 3 && contrast(light.accent, bg) >= 3, "Akzent");
  for (const ground of [WHITE, bg, rgbHex(over(light.accentVivid, 0.16, WHITE)), rgbHex(over(light.accentVivid, 0.26, WHITE))]) {
    assert.ok(contrast(light.accentInk, ground) >= 4.5, `Akzentschrift auf ${ground}`);
  }
  // Auf Mandarine steht Schwarz - Weiss haette dort keine 3 : 1.
  assert.ok(contrast(WHITE, BRAND.orange) < 3, "Weiss auf Mandarine reicht nicht");
  assert.ok(contrast(light.onPrimary, light.primaryTop) >= 4.5, "Schrift auf der Hauptaktion");
  assert.ok(contrast(light.onPrimary, light.primaryBottom) >= 4.5, "Schrift auf der Hauptaktion (gedrueckt)");
  assert.ok(contrast(light.onResult, light.result) >= 4.5, "Haken auf dem Abschluss");
  assert.ok(contrast(light.resultLabel, light.result) >= 4.5, "Nummer auf der Abschluss-Tuer");
  assert.ok(contrast(light.chartSales, WHITE) >= 3, "Abschluesse im Diagramm");
  assert.ok(contrast(WHITE, light.deep) >= 9, "weisse Schrift auf der Markenflaeche");
  assert.ok(contrast(light.muted, WHITE) >= 4.5 && contrast(light.muted, bg) >= 4.5, "leise Schrift");
  assert.ok(contrast(light.ink, WHITE) >= 15, "Schrift");
  // Dunkel
  for (const surface of [dark.surface, dark.surface2]) {
    assert.ok(contrast(dark.accent, surface) >= 3, "Akzent auf dunkler Flaeche");
    assert.ok(contrast(dark.accentInk, surface) >= 4.5, "Akzentschrift dunkel");
    assert.ok(contrast(dark.muted, surface) >= 4.5, "leise Schrift dunkel");
    assert.ok(contrast(dark.chartSales, surface) >= 3, "Abschluesse im Diagramm dunkel");
    assert.ok(contrast(dark.result, surface) >= 3, "Abschluss auf dunkler Flaeche");
  }
  assert.ok(contrast(dark.onAccent, dark.accent) >= 4.5, "Zeichen auf dem Akzent");
  assert.ok(contrast(dark.onPrimary, dark.primaryTop) >= 4.5, "Schrift auf der Hauptaktion (dunkel)");
  assert.ok(contrast(dark.ink, dark.surface) >= 12, "Schrift dunkel");
  const steps = [0, 1, 2, 3, 4].map((step) => contrast(light[`price${step}`], WHITE));
  for (let step = 1; step < steps.length; step += 1) assert.ok(steps[step] > steps[step - 1], `Preisstufe ${step}`);
});

test("neue Marke: ein Block nach allen Themen, mit allen Tokens", () => {
  const css = themeCss();
  const at = css.indexOf(':root[data-brand="neu"]');
  assert.ok(at > css.indexOf(':root[data-tint="off"]'), "nach den Akzentfarben und ohne Toenung - sie geht vor");
  const block = css.slice(at);
  for (const [name] of THEME_VARS.light) assert.ok(block.includes(`--t-${name}:`), `--t-${name}`);
  for (const [name] of THEME_VARS.dark) assert.ok(block.includes(`--t-${name}-d:`), `--t-${name}-d`);
  for (const [name] of BRAND_VARS) assert.ok(block.includes(`--t-${name}:`), `--t-${name}`);
  for (const [name] of BRAND_MODE_VARS) assert.ok(block.includes(`--t-${name}:`) && block.includes(`--t-${name}-d:`), name);
});

test("ohne neue Marke bleibt alles, wie es war: jedes eigene Token faellt auf den alten Wert", () => {
  const css = read("src/app/brand.css");
  const fallbacks: Record<string, string> = {
    "on-primary": "#ffffff",
    result: "var(--accent)",
    "on-result": "var(--on-accent)",
    "result-label": "#ffffff",
    "result-tint": "var(--accent-tint)",
    "result-ink": "var(--accent-ink)",
    "result-edge": "var(--accent-edge)",
  };
  for (const [name] of BRAND_VARS) {
    assert.ok(css.includes(`var(--t-${name}, ${fallbacks[name]})`), `--t-${name} mit Rueckfall ${fallbacks[name]}`);
  }
  assert.ok(css.includes("var(--t-chart-sales, var(--accent))"), "Diagramm hell");
  assert.equal(css.split("var(--t-chart-sales-d, var(--accent))").length - 1, 2, "Diagramm dunkel (System und erzwungen)");
});
