/**
 * Orte auf der Karte (Laeden, Cafes, Aerzte, Haltestellen ...): ein runder
 * Knopf in der Farbe der Gruppe, darin ein Zeichen in der Strichsprache der
 * App (24er-Raster, runde Enden - wie icons.tsx). Der Name steht daneben in
 * derselben Farbe, nur dunkler.
 *
 * Die Farben meiden Koenigsblau und Mandarine: die gehoeren auf der Karte den
 * Tueren (offen, Abschluss). Die Knoepfe zeichnet die Karte erst, wenn sie
 * einen braucht (maplibre-engine.ts, setMissingStyleImageResolver).
 */

export interface PoiGroup {
  /** Fuellung des Knopfs */
  color: string;
  /** Schrift des Namens - dunkler, damit sie auf hellem Grund lesbar bleibt */
  ink: string;
  /** Zeichen, wenn die Klasse kein eigenes hat */
  glyph: Glyph;
}

export type Glyph =
  | "fork"
  | "cup"
  | "glass"
  | "bag"
  | "cart"
  | "cross"
  | "cap"
  | "book"
  | "bus"
  | "train"
  | "parking"
  | "tree"
  | "ball"
  | "star"
  | "bed"
  | "euro"
  | "mail"
  | "shield"
  | "columns"
  | "fuel"
  | "church"
  | "flame"
  | "dot";

export const POI_GROUPS = {
  food: { color: "#e0674c", ink: "#b2442c", glyph: "fork" },
  shop: { color: "#9a6bd6", ink: "#6f44ad", glyph: "bag" },
  health: { color: "#dc4f86", ink: "#b3305f", glyph: "cross" },
  education: { color: "#a47a58", ink: "#7a5536", glyph: "cap" },
  transit: { color: "#5a80b2", ink: "#3d5f8c", glyph: "bus" },
  nature: { color: "#3e9e5e", ink: "#2a7543", glyph: "tree" },
  culture: { color: "#2a9a9c", ink: "#1b7072", glyph: "star" },
  lodging: { color: "#7069d4", ink: "#4f48ad", glyph: "bed" },
  service: { color: "#7d8596", ink: "#5a6170", glyph: "dot" },
} satisfies Record<string, PoiGroup>;

export type PoiGroupKey = keyof typeof POI_GROUPS;

/**
 * Klasse der Kartendaten (OpenMapTiles, Ebene "poi") -> Gruppe und Zeichen.
 * Was hier fehlt, steht als grauer Punkt da.
 */
export const POI_CLASSES: Record<string, [PoiGroupKey, Glyph?]> = {
  restaurant: ["food"],
  fast_food: ["food"],
  cafe: ["food", "cup"],
  bakery: ["food", "cup"],
  ice_cream: ["food", "cup"],
  bar: ["food", "glass"],
  beer: ["food", "glass"],

  shop: ["shop"],
  clothing_store: ["shop"],
  gift: ["shop"],
  florist: ["shop"],
  furniture: ["shop"],
  jewelry: ["shop"],
  hairdresser: ["shop"],
  alcohol_shop: ["shop"],
  butcher: ["shop", "cart"],
  grocery: ["shop", "cart"],

  hospital: ["health"],
  doctors: ["health"],
  dentist: ["health"],
  pharmacy: ["health"],
  veterinary: ["health"],

  school: ["education"],
  college: ["education"],
  kindergarten: ["education"],
  library: ["culture", "book"],

  bus: ["transit"],
  railway: ["transit", "train"],
  aerialway: ["transit", "train"],
  parking: ["transit", "parking"],
  bicycle_rental: ["transit", "dot"],

  park: ["nature"],
  garden: ["nature"],
  dog_park: ["nature"],
  picnic_site: ["nature"],
  playground: ["nature", "ball"],
  pitch: ["nature", "ball"],
  stadium: ["nature", "ball"],
  swimming: ["nature", "ball"],
  golf: ["nature", "ball"],
  zoo: ["nature"],

  museum: ["culture"],
  theatre: ["culture"],
  cinema: ["culture"],
  art_gallery: ["culture"],
  attraction: ["culture"],
  monument: ["culture"],
  castle: ["culture"],
  music: ["culture"],

  lodging: ["lodging"],
  campsite: ["lodging"],

  bank: ["service", "euro"],
  atm: ["service", "euro"],
  post: ["service", "mail"],
  police: ["service", "shield"],
  fire_station: ["service", "flame"],
  town_hall: ["service", "columns"],
  fuel: ["service", "fuel"],
  place_of_worship: ["service", "church"],
};

/** Name des Bilds, wie es im Kartenstil steht: "poi-food-fork". */
export function poiIconId(group: PoiGroupKey, glyph?: Glyph): string {
  return `poi-${group}-${glyph ?? POI_GROUPS[group].glyph}`;
}

/** Fuer Klassen ohne Eintrag. */
export const POI_FALLBACK_ICON = poiIconId("service", "dot");

/*
 * Die Zeichen: Pfade im 24er-Raster, nur Striche (Breite und Enden setzt
 * poiBadge). Punkte sind Striche der Laenge null - das runde Ende macht sie rund.
 */
const GLYPHS: Record<Glyph, string> = {
  fork: "M6.5 3v5.5a2.5 2.5 0 0 0 5 0V3M9 3v18M17.5 21V3c-2 1.2-3 3.8-3 6.8 0 1.6.9 2.7 3 2.7",
  cup: "M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M8.5 3.5V6M12.5 3.5V6",
  glass: "M7 3.5h10l-.6 4.6a4.4 4.4 0 0 1-8.8 0zM12 12.5v7.5M8.5 20.5h7",
  bag: "M5.5 8h13l-1 12.5h-11zM9 8V6.5a3 3 0 0 1 6 0V8",
  cart: "M3 4h2.5l2.2 10.5h9.8l2-7.5H6.6M9.5 19.5h.01M17 19.5h.01",
  cross: "M12 5.5v13M5.5 12h13",
  cap: "M2.5 9.5 12 5l9.5 4.5L12 14zM6.5 11.5V16c1.5 1.5 3.5 2.2 5.5 2.2s4-.7 5.5-2.2v-4.5",
  book: "M4 5.5c2.7-.9 5.4-.6 8 1.2v13c-2.6-1.8-5.3-2.1-8-1.2zM20 5.5c-2.7-.9-5.4-.6-8 1.2v13c2.6-1.8 5.3-2.1 8-1.2z",
  bus: "M7 3.5h10a2 2 0 0 1 2 2V17H5V5.5a2 2 0 0 1 2-2zM5 11h14M8 17v2.5M16 17v2.5M8.5 14h.01M15.5 14h.01",
  train: "M8 3.5h8a3 3 0 0 1 3 3V14a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V6.5a3 3 0 0 1 3-3zM5 10h14M9.5 13.5h.01M14.5 13.5h.01M9 17l-2 3.5M15 17l2 3.5",
  parking: "M8.5 19.5v-15H13a4.25 4.25 0 0 1 0 8.5H8.5",
  tree: "M12 21v-5.5M12 3.5a6 6 0 1 0 0 12 6 6 0 1 0 0-12z",
  ball: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 1 0 0-17zM5.6 6.4c2.9 2.2 2.9 9 0 11.2M18.4 6.4c-2.9 2.2-2.9 9 0 11.2",
  star: "M12 3.8l2.5 5.1 5.6.8-4.05 3.95.95 5.6L12 16.6l-5 2.65.95-5.6L3.9 9.7l5.6-.8z",
  bed: "M3 18.5v-12M3 14h18v4.5M21 14v-1.5a3 3 0 0 0-3-3h-7.5V14M6.75 11.25h.01",
  euro: "M17 6.5a6 6 0 1 0 0 11M5 10.5h8M5 13.5h8",
  mail: "M4 6.5h16v11H4zM4.5 7l7.5 6 7.5-6",
  shield: "M12 3.5 19 6v5.5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z",
  columns: "M3.5 9.5 12 4.5l8.5 5M5.5 10v7.5M10 10v7.5M14 10v7.5M18.5 10v7.5M3.5 20h17",
  fuel: "M5 20.5v-15a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v15M3.5 20.5h12M5 10h9M14 9l3.5 3.5v5a1.5 1.5 0 0 0 3 0V9l-3-3",
  church: "M12 3.5v17M7 8.5h10",
  flame: "M12 21c3.6 0 6-2.4 6-5.8 0-3.6-2.6-5.5-3.5-9.2-1.8 1.2-2.6 3-2.6 4.6-1.1-.7-1.8-2-1.9-3.3C7.8 9.2 6 11.6 6 15.2 6 18.6 8.4 21 12 21z",
  dot: "M12 12h.01",
};

/** Alle Zeichen, die poiBadge zeichnen kann. */
export const POI_GLYPHS = Object.keys(GLYPHS) as Glyph[];

/** Groesse des Bilds in Punkten (Knopf samt Platz fuer den Schatten). */
const BOX = 24;
/** Durchmesser des Knopfs in Punkten. */
const BADGE = 19;
/** Zeichen im Knopf in Punkten. */
const GLYPH_BOX = 11;

/**
 * Zeichnet den Knopf zu "poi-<gruppe>-<zeichen>" - null fuer fremde Namen
 * oder ohne Zeichenflaeche (Server, Tests).
 */
export function poiBadge(
  id: string,
  pixelRatio: number,
): { width: number; height: number; data: Uint8ClampedArray } | null {
  const match = /^poi-([a-z]+)-([a-z]+)$/.exec(id);
  if (!match) return null;
  const group = POI_GROUPS[match[1] as PoiGroupKey];
  const path = GLYPHS[match[2] as Glyph];
  if (!group || !path || typeof document === "undefined" || typeof Path2D === "undefined") return null;

  const size = Math.round(BOX * pixelRatio);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.scale(pixelRatio, pixelRatio);

  const cx = BOX / 2;
  const cy = BOX / 2 - 0.5;

  // Weisser Rand mit weichem Schatten - der Knopf liegt auf der Karte, nicht in ihr.
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.28)";
  ctx.shadowBlur = 2.5 * pixelRatio;
  ctx.shadowOffsetY = 0.75 * pixelRatio;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(cx, cy, BADGE / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = group.color;
  ctx.beginPath();
  ctx.arc(cx, cy, BADGE / 2 - 1.25, 0, Math.PI * 2);
  ctx.fill();

  const scale = GLYPH_BOX / 24;
  ctx.translate(cx - GLYPH_BOX / 2, cy - GLYPH_BOX / 2);
  ctx.scale(scale, scale);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = match[2] === "dot" ? 9 : 2.6;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke(new Path2D(path));

  return { width: size, height: size, data: ctx.getImageData(0, 0, size, size).data };
}
