import assert from "node:assert/strict";
import { test } from "node:test";
import { validateStyleMin } from "@maplibre/maplibre-gl-style-spec";
import { POI_CLASSES, POI_FALLBACK_ICON, POI_GLYPHS, POI_GROUPS } from "../../src/components/map/poi";
import { appMapStyle, FLAT_ONLY_LAYERS, TILE_SOURCE, TILT_ONLY_LAYERS } from "../../src/components/map/style";

type AnyLayer = { id: string; type: string; source?: string; layout?: Record<string, unknown> };

const MODES = ["light", "dark"] as const;

function layersOf(mode: (typeof MODES)[number]): AnyLayer[] {
  return appMapStyle(mode).layers as AnyLayer[];
}

test("der eigene Kartenstil ist gueltig (hell und dunkel)", () => {
  for (const mode of MODES) {
    const errors = validateStyleMin(appMapStyle(mode) as never);
    assert.deepEqual(
      errors.map((error) => error.message),
      [],
      `Stil "${mode}" hat Fehler`,
    );
  }
});

test("alle Ebenen lesen die OpenFreeMap-Kacheln, jede Ebene gibt es nur einmal", () => {
  for (const mode of MODES) {
    const layers = layersOf(mode);
    assert.equal(new Set(layers.map((layer) => layer.id)).size, layers.length);
    for (const layer of layers) {
      if (layer.type === "background") continue;
      assert.equal(layer.source, TILE_SOURCE, layer.id);
    }
    // Kein Konto, kein Schluessel: Kacheln und Schrift kommen von OpenFreeMap.
    const style = appMapStyle(mode);
    assert.match(JSON.stringify(style.sources), /tiles\.openfreemap\.org/);
    assert.match(String(style.glyphs), /^https:\/\/tiles\.openfreemap\.org\//);
  }
});

test("Namen auf Deutsch, wo die Daten sie kennen - keine Strassenschilder", () => {
  for (const layer of layersOf("light")) {
    const field = layer.layout?.["text-field"];
    if (field === undefined) continue;
    const text = JSON.stringify(field);
    if (text.includes('"name')) assert.match(text, /name:de/, `${layer.id} zeigt keine deutschen Namen`);
    assert.doesNotMatch(text, /"ref"/, `${layer.id} zeigt Strassennummern`);
    assert.equal(layer.layout?.["icon-image"] === undefined || layer.id.startsWith("poi-"), true);
  }
});

test("3D-Gebaeude nur gekippt: im Stil aus, flache Grundrisse an", () => {
  const layers = layersOf("light");
  for (const id of TILT_ONLY_LAYERS) {
    const layer = layers.find((entry) => entry.id === id);
    assert.ok(layer, id);
    assert.equal(layer.layout?.visibility, "none");
  }
  for (const id of FLAT_ONLY_LAYERS) {
    const layer = layers.find((entry) => entry.id === id);
    assert.ok(layer, id);
    assert.notEqual(layer.layout?.visibility, "none");
  }
});

test("jeder Ort hat einen Knopf, den die Karte zeichnen kann", () => {
  const icons = new Set<string>([POI_FALLBACK_ICON]);
  for (const layer of layersOf("light")) {
    const image = layer.layout?.["icon-image"];
    if (!Array.isArray(image)) continue;
    for (const part of image.flat()) {
      if (typeof part === "string" && part.startsWith("poi-")) icons.add(part);
    }
  }
  assert.ok(icons.size > 10);
  for (const icon of icons) {
    const [, group, glyph] = /^poi-([a-z]+)-([a-z]+)$/.exec(icon) ?? [];
    assert.ok(group in POI_GROUPS, `${icon}: unbekannte Gruppe`);
    assert.ok(POI_GLYPHS.includes(glyph as never), `${icon}: unbekanntes Zeichen`);
  }
  // Laeden, Essen, Aerzte und Haltestellen sind dabei.
  for (const name of ["shop", "restaurant", "doctors", "bus", "school"]) assert.ok(POI_CLASSES[name], name);
});

test("Gebiete liegen unter der Beschriftung: der Stil hat Schrift-Ebenen", () => {
  // maplibre-engine.ts legt Flaechen vor die erste Schrift-Ebene - die muss es geben.
  const layers = layersOf("light");
  const first = layers.findIndex((layer) => layer.type === "symbol");
  assert.ok(first > 0);
  assert.ok(layers.slice(first).every((layer) => layer.type === "symbol"), "nach der ersten Schrift kommt nur Schrift");
});
