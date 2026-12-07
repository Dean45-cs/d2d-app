import assert from "node:assert/strict";
import { test } from "node:test";
import { centerOf, inflateRings, joinLabels, matchHouses, type BuildingPiece } from "../../src/components/map/house-match";
import type { HouseShape } from "../../src/components/map/types";

// Zwei Haeuser nebeneinander, je ca. 15 x 11 m, in Dortmund ([lng, lat]).
const A: BuildingPiece = {
  key: "a",
  rings: [[[7.4600, 51.5200], [7.4602, 51.5200], [7.4602, 51.5201], [7.4600, 51.5201], [7.4600, 51.5200]]],
  height: 12,
  base: 0,
};
const B: BuildingPiece = {
  key: "b",
  rings: [[[7.4604, 51.5200], [7.4606, 51.5200], [7.4606, 51.5201], [7.4604, 51.5201], [7.4604, 51.5200]]],
  height: 15,
  base: 0,
};

function house(id: number, lat: number, lng: number, label = String(id)): HouseShape {
  return { id, point: [lat, lng], label, fill: "#fff", edge: "#105bff" };
}

test("eine Tuer im Grundriss gehoert zu diesem Gebaeude", () => {
  const out = matchHouses([house(1, 51.52005, 7.4601), house(2, 51.52005, 7.4605)], [A, B]);
  assert.deepEqual([...out.keys()].sort(), ["a", "b"]);
  assert.equal(out.get("a")?.houses[0].id, 1);
  assert.equal(out.get("b")?.houses[0].id, 2);
});

test("ein Punkt knapp vor dem Haus (Gehweg) findet es, weit weg nicht", () => {
  // ca. 5 m suedlich von A
  const near = matchHouses([house(1, 51.51995, 7.4601)], [A, B]);
  assert.equal(near.get("a")?.houses.length, 1);
  // ca. 55 m suedlich - kein Gebaeude, die Seite zeichnet den Kreis selbst
  const far = matchHouses([house(1, 51.5195, 7.4601)], [A, B]);
  assert.equal(far.size, 0);
});

test("mehrere Tueren an einem Haus landen zusammen, die Nummern werden verbunden", () => {
  const out = matchHouses([house(1, 51.52003, 7.46005, "12"), house(2, 51.52007, 7.46015, "14")], [A]);
  assert.equal(out.get("a")?.houses.length, 2);
  assert.equal(joinLabels(["14", "12"]), "12, 14");
  assert.equal(joinLabels(["12", "16", "14", "12"]), "12–16");
  assert.equal(joinLabels(["2a", "10"]), "2a, 10");
});

test("die Nummer steht in der Mitte des Grundrisses", () => {
  const [lng, lat] = centerOf(A);
  assert.ok(Math.abs(lng - 7.4601) < 1e-9);
  assert.ok(Math.abs(lat - 51.52005) < 1e-9);
});

test("ohne Grundrisse wird nichts zugeordnet", () => {
  assert.equal(matchHouses([house(1, 51.52, 7.46)], []).size, 0);
});

// Abstand in Metern zwischen zwei Punkten ([lng, lat]) - fuer die Tests genau genug.
function meters(a: [number, number], b: [number, number]): number {
  const cos = Math.cos((a[1] * Math.PI) / 180);
  return Math.hypot((a[0] - b[0]) * cos * 111_320, (a[1] - b[1]) * 111_320);
}

test("das farbige Haus steht ringsum knapp ausserhalb der Waende", () => {
  const [ring] = inflateRings(A.rings, 0.3);
  assert.equal(ring.length, A.rings[0].length);
  assert.deepEqual(ring[0], ring[ring.length - 1]);
  // Jede Ecke rueckt diagonal nach aussen: 0,3 m je Wand, an der Ecke also ~0,42 m.
  for (let i = 0; i < 4; i += 1) {
    assert.ok(Math.abs(meters(ring[i], A.rings[0][i]) - 0.3 * Math.SQRT2) < 0.01, `Ecke ${i}`);
  }
  const [west, south] = ring[0];
  assert.ok(west < A.rings[0][0][0] && south < A.rings[0][0][1], "Suedwestecke liegt weiter aussen");
  // Gleich, in welcher Richtung der Ring laeuft: dieselbe Flaeche.
  const [back] = inflateRings([[...A.rings[0]].reverse()], 0.3);
  const box = (r: Array<[number, number]>) => {
    const xs = r.map((p) => p[0]);
    const ys = r.map((p) => p[1]);
    return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)].map((v) => v.toFixed(9));
  };
  assert.deepEqual(box(back), box(ring));
});

test("Innenhoefe werden enger, nicht weiter", () => {
  const outer = A.rings[0];
  // Hof in der Mitte von A, ca. 4 x 3 m
  const hole: Array<[number, number]> = [
    [7.46007, 51.52004],
    [7.46007, 51.52006],
    [7.46013, 51.52006],
    [7.46013, 51.52004],
    [7.46007, 51.52004],
  ];
  const [, inner] = inflateRings([outer, hole], 0.3);
  assert.ok(inner[0][0] > hole[0][0] && inner[0][1] > hole[0][1], "Hofecke rueckt nach innen");
  assert.ok(Math.abs(meters(inner[0], hole[0]) - 0.3 * Math.SQRT2) < 0.01);
});

test("spitze Ecken ragen nicht weit hinaus, Unbrauchbares bleibt, wie es ist", () => {
  // Schmales Dreieck: die Spitze darf hoechstens doppelt so weit wandern.
  const sliver: Array<[number, number]> = [
    [7.46, 51.52],
    [7.4602, 51.52],
    [7.46, 51.520005],
    [7.46, 51.52],
  ];
  const [ring] = inflateRings([sliver], 0.3);
  for (let i = 0; i < 3; i += 1) assert.ok(meters(ring[i], sliver[i]) <= 0.6 + 1e-6, `Ecke ${i}`);
  const line: Array<[number, number]> = [
    [7.46, 51.52],
    [7.4601, 51.52],
    [7.46, 51.52],
  ];
  assert.deepEqual(inflateRings([line], 0.3), [line]);
  assert.deepEqual(inflateRings(A.rings, 0), A.rings);
});
