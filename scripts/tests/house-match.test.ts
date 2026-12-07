import assert from "node:assert/strict";
import { test } from "node:test";
import { centerOf, joinLabels, matchHouses, type BuildingPiece } from "../../src/components/map/house-match";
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
