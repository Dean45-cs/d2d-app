import assert from "node:assert/strict";
import { test } from "node:test";
import postcss from "postcss";
import legacy, { HAS, MIX_BASES as PLUGIN_BASES } from "../../postcss-legacy.mjs";
import { HAS_PAIRS, LEGACY_SCRIPT, MIX_BASES } from "../../src/lib/legacy";
import { LITE_SCRIPT, weakDevice } from "../../src/lib/lite";

/*
 * Aeltere Geraete (Samsung Galaxy Tab A & Co.): leichte Darstellung
 * (src/lib/lite.ts), Hilfe fuer alte Browser (src/lib/legacy.ts) und das
 * PostCSS-Plugin, das Tailwinds Stylesheet fuer Chrome ab 90 lesbar macht.
 */

const TAB_A_2016 = "Mozilla/5.0 (Linux; Android 8.1.0; SM-T580) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36";
const TAB_A_REDUCED = "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36";
const SAMSUNG_DESKTOP = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/17.0 Chrome/96.0.4664.104 Safari/537.36";
const IPAD = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15";
const PIXEL = "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36";

test("Galaxy Tab A gilt als schwach - auch mit gekuerzter Kennung", () => {
  assert.equal(weakDevice({ userAgent: TAB_A_2016, deviceMemory: 2, hardwareConcurrency: 8, devicePixelRatio: 1.5 }), true);
  // Tab A mit 3 GB (meldet 4), Kennung seit Chrome 110 ohne Modell: die grobe Aufloesung verraet es.
  assert.equal(weakDevice({ userAgent: TAB_A_REDUCED, deviceMemory: 4, hardwareConcurrency: 8, devicePixelRatio: 1.33 }), true);
  // Samsung Internet gibt sich auf Tablets als Linux-Rechner aus - alt ist es trotzdem.
  assert.equal(weakDevice({ userAgent: SAMSUNG_DESKTOP, maxTouchPoints: 10, deviceMemory: 4, hardwareConcurrency: 8, devicePixelRatio: 1.5 }), true);
});

test("Neue Geraete bleiben bei der vollen Darstellung", () => {
  assert.equal(weakDevice({ userAgent: IPAD, hardwareConcurrency: 8, maxTouchPoints: 5, devicePixelRatio: 2 }), false);
  assert.equal(weakDevice({ userAgent: PIXEL, deviceMemory: 8, hardwareConcurrency: 8, devicePixelRatio: 2.625 }), false);
});

/** Fuehrt LITE_SCRIPT mit nachgebautem Browser aus und liefert die gesetzten Merkmale. */
function runLiteScript(stored: string | null, nav: Record<string, unknown>, ratio: number) {
  const attributes: Record<string, string> = {};
  const documentElement = { setAttribute: (key: string, value: string) => (attributes[key] = value) };
  const run = new Function("document", "navigator", "localStorage", "window", LITE_SCRIPT);
  run({ documentElement }, nav, { getItem: () => stored }, { devicePixelRatio: ratio });
  return attributes;
}

test("LITE_SCRIPT entscheidet wie weakDevice und achtet auf die eigene Wahl", () => {
  const tabA = { userAgent: TAB_A_2016, deviceMemory: 2, hardwareConcurrency: 8, maxTouchPoints: 10 };
  assert.deepEqual(runLiteScript(null, tabA, 1.5), { "data-weak": "1", "data-lite": "on" });
  assert.deepEqual(runLiteScript("off", tabA, 1.5), { "data-weak": "1" });
  const ipad = { userAgent: IPAD, hardwareConcurrency: 8, maxTouchPoints: 5 };
  assert.deepEqual(runLiteScript(null, ipad, 2), {});
  assert.deepEqual(runLiteScript("on", ipad, 2), { "data-lite": "on" });
});

test("LEGACY_SCRIPT ist gueltiges ES5-nahes Skript und wirft in neuen Browsern nichts", () => {
  // Alles unterstuetzt: das Skript tut nichts.
  const run = new Function("window", "document", LEGACY_SCRIPT);
  run({ CSS: { supports: () => true } }, { documentElement: {} });
  assert.doesNotMatch(LEGACY_SCRIPT, /=>|\blet\b|\bconst\b|`/);
});

test("Plugin und Browser-Skript kennen dieselben Farben und :has()-Faelle", () => {
  assert.deepEqual(PLUGIN_BASES, MIX_BASES);
  const fromPairs = Object.fromEntries(HAS_PAIRS.map(([, inner, attr]) => [inner.replace(/["']/g, ""), attr]));
  assert.deepEqual(fromPairs, HAS);
});

async function build(css: string) {
  const result = await postcss([legacy()]).process(css, { from: undefined });
  return { css: result.css.replace(/\s+/g, " ").trim(), warnings: result.warnings() };
}

test("@layer wird aufgeloest: Ebenen in Reihenfolge, Regeln ohne Ebene zuletzt", async () => {
  const { css } = await build(`
    @layer base, utilities;
    .own { color: red; }
    @layer utilities { .u { color: blue; } }
    @layer base { .b { color: green; } }
  `);
  assert.doesNotMatch(css, /@layer/);
  assert.ok(css.indexOf(".b") < css.indexOf(".u"), "base vor utilities");
  assert.ok(css.indexOf(".u") < css.indexOf(".own"), "ohne Ebene gewinnt - steht zuletzt");
});

test("dvh bekommt vh davor, translate eine transform-Kopie fuer alte Browser", async () => {
  const { css } = await build(`.a { min-height: calc(100dvh - 24px); } .b { translate: -50% 0; scale: .8; }`);
  assert.match(css, /min-height: calc\(100vh - 24px\); min-height: calc\(100dvh - 24px\)/);
  assert.match(css, /@supports not \(translate: 0\) \{ ?\.b \{ transform: translate\(-50%, 0\) scale\(\.8\);? \} \}/);
});

test("color-mix-Ersatz: dieselbe Farbe mit Deckkraft statt voll deckend", async () => {
  const { css } = await build(`
    :root { --accent-tint: var(--accent-vivid); }
    @supports (color:color-mix(in lab, red, red)) { :root { --accent-tint: color-mix(in srgb, var(--accent-vivid) 16%, transparent); } }
  `);
  assert.match(css, /:root \{ --accent-tint: rgb\(var\(--accent-vivid-rgb\) \/ 0\.16\); \}/);
});

test(":has() bekommt eine Kopie mit Merkmal, unbekannte werden gemeldet", async () => {
  const { css } = await build(`.work-main:has(.tour[data-map=map]) { padding: 0; }`);
  assert.match(css, /@supports not selector\(:has\(\*\)\) \{ ?\.work-main\[data-has-map-view\] \{ padding: 0; \} \}/);
  const unknown = await build(`.x:has(.y) { color: red; }`);
  assert.equal(unknown.warnings.length, 1);
});
