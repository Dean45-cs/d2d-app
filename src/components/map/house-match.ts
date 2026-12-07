import type { HouseShape } from "./types";

/*
 * Welches Gebaeude gehoert zu welcher Tuer? Die Karte kennt Grundrisse
 * (Kacheln von OpenFreeMap), die App kennt Punkte je Hausnummer. Eine Tuer
 * gehoert zu dem Grundriss, in dem ihr Punkt liegt - oder, wenn der Punkt
 * knapp davor auf dem Gehweg sitzt, zum naechsten bis REACH_M.
 *
 * Reine Rechnung ohne Karte, damit sie sich testen laesst.
 */

/** Ein Grundriss aus den Kacheln, in [lng, lat] wie GeoJSON. */
export interface BuildingPiece {
  key: string;
  /** Aussenring zuerst, dann Loecher. */
  rings: Array<Array<[number, number]>>;
  height: number;
  base: number;
}

export interface MatchedBuilding {
  piece: BuildingPiece;
  houses: HouseShape[];
}

/** So weit darf ein Punkt vor dem Haus liegen (Adresspunkt auf dem Gehweg). */
export const REACH_M = 12;

const M_PER_DEG = 111_320;

export function matchHouses(
  houses: readonly HouseShape[],
  pieces: readonly BuildingPiece[],
  reach = REACH_M,
): Map<string, MatchedBuilding> {
  const out = new Map<string, MatchedBuilding>();
  if (pieces.length === 0) return out;
  const boxes = pieces.map(box);

  for (const house of houses) {
    const [lat, lng] = house.point;
    const cos = Math.cos((lat * Math.PI) / 180);
    const padLat = reach / M_PER_DEG;
    const padLng = reach / (M_PER_DEG * cos);
    let best: BuildingPiece | null = null;
    let bestDistance = reach;

    for (let i = 0; i < pieces.length; i += 1) {
      const b = boxes[i];
      if (lng < b.west - padLng || lng > b.east + padLng || lat < b.south - padLat || lat > b.north + padLat) continue;
      const piece = pieces[i];
      if (inside(piece.rings, lng, lat)) {
        best = piece;
        bestDistance = 0;
        break;
      }
      const d = distanceToRing(piece.rings[0], lng, lat, cos);
      if (d < bestDistance) {
        best = piece;
        bestDistance = d;
      }
    }

    if (!best) continue;
    const entry = out.get(best.key);
    if (entry) entry.houses.push(house);
    else out.set(best.key, { piece: best, houses: [house] });
  }
  return out;
}

/** Mitte eines Grundrisses fuer die Nummer: Mittel der Ecken des Aussenrings. */
export function centerOf(piece: BuildingPiece): [number, number] {
  const ring = piece.rings[0];
  const n = ring.length > 1 && same(ring[0], ring[ring.length - 1]) ? ring.length - 1 : ring.length;
  let x = 0;
  let y = 0;
  for (let i = 0; i < n; i += 1) {
    x += ring[i][0];
    y += ring[i][1];
  }
  return [x / n, y / n];
}

/**
 * Grundriss um `meters` nach aussen versetzt: Aussenring weiter, Loecher
 * enger. Das eingefaerbte Haus steht so knapp ausserhalb der Waende des
 * Gebaeudes darunter - stuenden beide Wand an Wand auf derselben Linie,
 * rangen sie um jedes Pixel und flackerten beim Zoomen.
 */
export function inflateRings(rings: BuildingPiece["rings"], meters: number): BuildingPiece["rings"] {
  const origin = rings[0]?.[0];
  if (!origin || meters === 0) return rings;
  const cos = Math.cos((origin[1] * Math.PI) / 180);
  const toLocal = ([x, y]: [number, number]): [number, number] => [
    (x - origin[0]) * cos * M_PER_DEG,
    (y - origin[1]) * M_PER_DEG,
  ];
  const toLngLat = ([x, y]: [number, number]): [number, number] => [
    origin[0] + x / (cos * M_PER_DEG),
    origin[1] + y / M_PER_DEG,
  ];
  return rings.map((ring, index) => {
    // Ohne doppelte Punkte und ohne den schliessenden.
    const apart = (a: [number, number], b: [number, number]) => Math.hypot(a[0] - b[0], a[1] - b[1]) > 1e-6;
    const points: Array<[number, number]> = [];
    for (const point of ring.map(toLocal)) {
      const last = points[points.length - 1];
      if (!last || apart(point, last)) points.push(point);
    }
    while (points.length > 1 && !apart(points[0], points[points.length - 1])) points.pop();
    if (points.length < 3) return ring;
    // Rechts der Kante liegt bei einem Ring gegen den Uhrzeigersinn aussen; Loecher wachsen nach innen.
    const sign = (signedArea(points) > 0 ? 1 : -1) * (index === 0 ? 1 : -1);
    const n = points.length;
    const normals = points.map((point, i) => {
      const next = points[(i + 1) % n];
      const dx = next[0] - point[0];
      const dy = next[1] - point[1];
      const length = Math.hypot(dx, dy);
      return [(sign * dy) / length, (-sign * dx) / length] as [number, number];
    });
    const out = points.map((point, i) => {
      const a = normals[(i + n - 1) % n];
      const b = normals[i];
      let mx = a[0] + b[0];
      let my = a[1] + b[1];
      const length = Math.hypot(mx, my);
      if (length < 1e-9) return toLngLat([point[0] + a[0] * meters, point[1] + a[1] * meters]);
      mx /= length;
      my /= length;
      // Spitze Ecken nicht ins Weite ziehen: hoechstens das Doppelte.
      const reach = meters / Math.max(mx * a[0] + my * a[1], 0.5);
      return toLngLat([point[0] + mx * reach, point[1] + my * reach]);
    });
    out.push(out[0]);
    return out;
  });
}

/**
 * Wo die Nummer am Boden stehen muss, damit sie auf der gekippten Karte auf
 * dem Dach erscheint: so weit in Blickrichtung nach hinten, wie das Dach
 * hoch ist, mal tan(Kippung). Genau fuer die Bildmitte, oben und unten im
 * Bild etwas daneben - aber in jeder Zoomstufe am selben Fleck.
 */
export function roofAnchor(
  center: [number, number],
  meters: number,
  tilt: number,
  bearing = 0,
): [number, number] {
  const shift = meters * Math.tan((Math.min(Math.max(tilt, 0), 75) * Math.PI) / 180);
  if (shift === 0) return center;
  const angle = (bearing * Math.PI) / 180;
  const cos = Math.cos((center[1] * Math.PI) / 180);
  return [
    center[0] + (shift * Math.sin(angle)) / (M_PER_DEG * cos),
    center[1] + (shift * Math.cos(angle)) / M_PER_DEG,
  ];
}

/** Mehrere Nummern an einem Haus: "12", "12, 14", "12–16". */
export function joinLabels(labels: string[]): string {
  const unique = [...new Set(labels)].sort((a, b) => a.localeCompare(b, "de", { numeric: true }));
  if (unique.length <= 2) return unique.join(", ");
  return `${unique[0]}–${unique[unique.length - 1]}`;
}

function signedArea(points: Array<[number, number]>): number {
  let area = 0;
  for (let i = 0, j = points.length - 1; i < points.length; j = i, i += 1) {
    area += (points[j][0] - points[i][0]) * (points[j][1] + points[i][1]);
  }
  return area / 2;
}

function same(a: [number, number], b: [number, number]): boolean {
  return a[0] === b[0] && a[1] === b[1];
}

function box(piece: BuildingPiece) {
  let west = Infinity;
  let east = -Infinity;
  let south = Infinity;
  let north = -Infinity;
  for (const [x, y] of piece.rings[0] ?? []) {
    west = Math.min(west, x);
    east = Math.max(east, x);
    south = Math.min(south, y);
    north = Math.max(north, y);
  }
  return { west, east, south, north };
}

/** Gerade-Ungerade-Regel: im Aussenring und in keinem Loch. */
function inside(rings: BuildingPiece["rings"], x: number, y: number): boolean {
  let within = false;
  for (const ring of rings) {
    let crossing = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
      const [xi, yi] = ring[i];
      const [xj, yj] = ring[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) crossing = !crossing;
    }
    if (crossing) within = !within;
  }
  return within;
}

/** Kleinster Abstand in Metern vom Punkt zur Kante des Rings. */
function distanceToRing(ring: Array<[number, number]>, x: number, y: number, cos: number): number {
  let best = Infinity;
  for (let i = 0; i + 1 < ring.length; i += 1) {
    const ax = (ring[i][0] - x) * cos * M_PER_DEG;
    const ay = (ring[i][1] - y) * M_PER_DEG;
    const bx = (ring[i + 1][0] - x) * cos * M_PER_DEG;
    const by = (ring[i + 1][1] - y) * M_PER_DEG;
    const dx = bx - ax;
    const dy = by - ay;
    const length = dx * dx + dy * dy;
    const t = length === 0 ? 0 : Math.max(0, Math.min(1, -(ax * dx + ay * dy) / length));
    best = Math.min(best, Math.hypot(ax + t * dx, ay + t * dy));
  }
  return best;
}
