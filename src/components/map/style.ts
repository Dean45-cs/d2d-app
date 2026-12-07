import type { Map as MlMap } from "maplibre-gl";
import { POI_CLASSES, POI_FALLBACK_ICON, POI_GROUPS, poiIconId } from "./poi";

/*
 * Der eigene Kartenstil der App - fuer OpenFreeMap (MapLibre).
 *
 * Ruhig wie eine moderne Karten-App: heller, leicht warmer Grund, weisse
 * Strassen mit feinem Rand, sanftes Gruen und Blau, Schnellstrassen in
 * hellem Gelb. Keine Strassenschilder (B 54, K 16), keine Schraffuren.
 * Orte als farbige Knoepfe mit Zeichen (poi.ts), ab Strassenzoom die
 * Hausnummern. Namen auf Deutsch, wo die Daten sie kennen.
 *
 * Gebaeude stehen flach da; die gekippte Karte im Arbeitsmodus schaltet
 * sie in 3D auf (maplibre-engine.ts, setTilt). Daten, Schrift und
 * Kacheln kommen von OpenFreeMap - es braucht weiter kein Konto.
 *
 * Zoomstufen hier sind die von MapLibre (512er-Kacheln): eine weniger als
 * die gewohnten der Seiten ("15 = Strasse" ist hier 14).
 */

export type StyleSpecification = Exclude<Parameters<MlMap["setStyle"]>[0], string | null | undefined>;
type Layer = StyleSpecification["layers"][number];
/* Ausdruecke als einfache Listen - geprueft wird der fertige Stil (scripts/tests/map-style.test.ts). */
type Expr = [string, ...unknown[]];

/** Quelle aller Ebenen - derselbe Name wie bei OpenFreeMap, maplibre-engine.ts liest ihn. */
export const TILE_SOURCE = "openmaptiles";
/** Ebenen, die nur die gekippte Karte zeigt, und die, die sie dann ausblendet. */
export const TILT_ONLY_LAYERS = ["building-shadow", "building-3d"];
/* Gekippt ist Arbeit an der Tuer: kleine Orte und Haltestellen treten zurueck, Wichtiges bleibt. */
export const FLAT_ONLY_LAYERS = ["building", "housenumber", "poi-2", "poi-3"];

const TILEJSON = "https://tiles.openfreemap.org/planet";
const GLYPHS = "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf";

const REGULAR = ["Noto Sans Regular"];
const BOLD = ["Noto Sans Bold"];
const ITALIC = ["Noto Sans Italic"];

/** Deutscher Name, sonst der Name vor Ort. */
const NAME: Expr = ["coalesce", ["get", "name:de"], ["get", "name_de"], ["get", "name"]];

interface Palette {
  land: string;
  residential: string;
  commercial: string;
  industrial: string;
  hospital: string;
  school: string;
  cemetery: string;
  green: string;
  wood: string;
  sport: string;
  wetland: string;
  sand: string;
  water: string;
  building: string;
  buildingEdge: string;
  building3d: string;
  /** Weicher Schatten am Fuss der 3D-Gebaeude. */
  buildingShadow: string;
  road: string;
  roadCasing: string;
  majorCasing: string;
  motorway: string;
  motorwayCasing: string;
  trunk: string;
  trunkCasing: string;
  path: string;
  rail: string;
  runway: string;
  boundary: string;
  label: string;
  labelMuted: string;
  labelSoft: string;
  halo: string;
  roadLabel: string;
  roadLabelMinor: string;
  waterLabel: string;
  houseNumber: string;
  /** Namen der Orte (Laeden, Cafes ...): dunkle Stufe der Gruppe oder - im Dunkeln - die Gruppe selbst. */
  poiInk: "ink" | "color";
}

const LIGHT: Palette = {
  land: "#f4f3ef",
  residential: "#efeee9",
  commercial: "#f4eee7",
  industrial: "#eeedf0",
  hospital: "#fae6e9",
  school: "#f7efdd",
  cemetery: "#dcebd4",
  green: "#d5ebc9",
  wood: "#c8e3bc",
  sport: "#cde8c1",
  wetland: "#d3e9d6",
  sand: "#f3ebcf",
  water: "#a7d3f5",
  building: "#e8e6e1",
  buildingEdge: "#dcd9d2",
  building3d: "#fdfcfa",
  buildingShadow: "#5a5446",
  road: "#ffffff",
  roadCasing: "#dfddd7",
  majorCasing: "#d5d2ca",
  motorway: "#ffd48c",
  motorwayCasing: "#ebb45f",
  trunk: "#ffe5aa",
  trunkCasing: "#ecca8a",
  path: "#cbc8bf",
  rail: "#c3c2c8",
  runway: "#e2e0da",
  boundary: "#b6b0c6",
  label: "#1d1d1f",
  labelMuted: "#5f5f64",
  labelSoft: "#8a8a90",
  halo: "#ffffff",
  roadLabel: "#58585d",
  roadLabelMinor: "#76767c",
  waterLabel: "#3a7ab3",
  houseNumber: "#97969c",
  poiInk: "ink",
};

const DARK: Palette = {
  land: "#1c1c1e",
  residential: "#1f1f21",
  commercial: "#232224",
  industrial: "#212124",
  hospital: "#2b2124",
  school: "#29261f",
  cemetery: "#1f2922",
  green: "#1e2b21",
  wood: "#1c2a1f",
  sport: "#1f2c22",
  wetland: "#1d2924",
  sand: "#2a2822",
  water: "#15293b",
  building: "#2a2a2d",
  buildingEdge: "#323236",
  building3d: "#3a3a3f",
  buildingShadow: "#000000",
  road: "#3b3b3f",
  roadCasing: "#2a2a2d",
  majorCasing: "#2a2a2d",
  motorway: "#6a5935",
  motorwayCasing: "#4b4029",
  trunk: "#5a4e36",
  trunkCasing: "#433b2b",
  path: "#4a4a4f",
  rail: "#4a4a4f",
  runway: "#333336",
  boundary: "#5c5668",
  label: "#f2f2f7",
  labelMuted: "#b4b4b9",
  labelSoft: "#8e8e93",
  halo: "#1c1c1e",
  roadLabel: "#c2c2c7",
  roadLabelMinor: "#9d9da2",
  waterLabel: "#74a9d8",
  houseNumber: "#7c7c82",
  poiInk: "color",
};

/* ------------------------------- Strassen ------------------------------- */

type RoadKind =
  | "motorway"
  | "trunk"
  | "primary"
  | "secondary"
  | "tertiary"
  | "minor"
  | "pedestrian"
  | "service"
  | "track";

/** Zoomstufen, an denen die Strassenbreiten festgelegt sind. */
const ROAD_STOPS = [4, 8, 11, 13, 15, 17, 19] as const;

/** Breite der Fahrbahn in Pixeln je Zoomstufe (0 = noch nicht zu sehen). */
const ROAD_WIDTH: Record<RoadKind, number[]> = {
  motorway: [0.6, 1.2, 2.2, 3.6, 7, 14, 30],
  trunk: [0.4, 1, 1.8, 3.2, 6.5, 13, 28],
  primary: [0, 0.6, 1.4, 2.8, 6, 12, 26],
  secondary: [0, 0.3, 1.1, 2.2, 5, 10, 22],
  tertiary: [0, 0, 0.8, 1.8, 4.5, 9, 20],
  minor: [0, 0, 0, 0.9, 3, 7, 16],
  pedestrian: [0, 0, 0, 0.6, 2.4, 6, 14],
  service: [0, 0, 0, 0, 1.5, 3.5, 9],
  track: [0, 0, 0, 0, 1, 2.5, 6],
};

/** Rand um die Fahrbahn, je Zoomstufe. */
const CASING = [0.5, 0.8, 1, 1.2, 1.6, 2, 2.5];

const ROAD_KINDS = Object.keys(ROAD_WIDTH) as RoadKind[];

/** Fussgaengerzonen fahren als Strasse mit, alle anderen Wege sind gestrichelt. */
const KIND: Expr = [
  "case",
  ["all", ["==", ["get", "class"], "path"], ["==", ["get", "subclass"], "pedestrian"]],
  "pedestrian",
  ["get", "class"],
];

function byKind(values: Record<RoadKind, unknown>, fallback: unknown): Expr {
  const pairs = ROAD_KINDS.flatMap((kind) => [kind, values[kind]]);
  return ["match", KIND, ...pairs, fallback];
}

function roadWidth(casing: boolean): Expr {
  const stops = ROAD_STOPS.flatMap((zoom, index) => {
    const values = Object.fromEntries(
      ROAD_KINDS.map((kind) => {
        const width = ROAD_WIDTH[kind][index];
        return [kind, width > 0 && casing ? width + CASING[index] * 2 : width];
      }),
    ) as Record<RoadKind, number>;
    return [zoom, byKind(values, 0)];
  });
  return ["interpolate", ["exponential", 1.5], ["zoom"], ...stops];
}

const ROAD_SORT: Record<RoadKind, number> = {
  motorway: 9,
  trunk: 8,
  primary: 7,
  secondary: 6,
  tertiary: 5,
  minor: 4,
  pedestrian: 3,
  service: 2,
  track: 1,
};

function roadFilter(brunnel: "tunnel" | "bridge" | null): Expr {
  const lines = ["match", ["geometry-type"], ["LineString", "MultiLineString"], true, false];
  const kind = ["match", KIND, ROAD_KINDS, true, false];
  const where =
    brunnel === null
      ? ["!", ["match", ["get", "brunnel"], ["tunnel", "bridge"], true, false]]
      : ["==", ["get", "brunnel"], brunnel];
  return ["all", lines, kind, where];
}

function roadLayers(p: Palette, brunnel: "tunnel" | "bridge" | null): Layer[] {
  const id = brunnel ?? "road";
  const fill = byKind(
    {
      motorway: p.motorway,
      trunk: p.trunk,
      primary: p.road,
      secondary: p.road,
      tertiary: p.road,
      minor: p.road,
      pedestrian: p.road,
      service: p.road,
      track: p.road,
    },
    p.road,
  );
  const edge = byKind(
    {
      motorway: p.motorwayCasing,
      trunk: p.trunkCasing,
      primary: p.majorCasing,
      secondary: p.majorCasing,
      tertiary: p.majorCasing,
      minor: p.roadCasing,
      pedestrian: p.roadCasing,
      service: p.roadCasing,
      track: p.roadCasing,
    },
    p.roadCasing,
  );
  const sort = byKind(ROAD_SORT, 0);
  const opacity = brunnel === "tunnel" ? 0.5 : 1;
  return [
    {
      id: `${id}-casing`,
      type: "line",
      source: TILE_SOURCE,
      "source-layer": "transportation",
      minzoom: 4,
      filter: roadFilter(brunnel),
      layout: { "line-cap": brunnel === "tunnel" ? "butt" : "round", "line-join": "round", "line-sort-key": sort },
      paint: {
        "line-color": brunnel === "bridge" ? darken(edge) : edge,
        "line-width": roadWidth(true),
        "line-opacity": opacity,
        ...(brunnel === "tunnel" ? { "line-dasharray": [1.5, 1] } : {}),
      },
    },
    {
      id: `${id}-fill`,
      type: "line",
      source: TILE_SOURCE,
      "source-layer": "transportation",
      minzoom: 4,
      filter: roadFilter(brunnel),
      layout: { "line-cap": "round", "line-join": "round", "line-sort-key": sort },
      paint: { "line-color": fill, "line-width": roadWidth(false), "line-opacity": opacity },
    },
  ] as Layer[];
}

/** Bruecken: der Rand eine Spur dunkler, damit sie ueber der Strasse darunter liegen. */
function darken(color: Expr): Expr {
  return color.map((part) => (typeof part === "string" && part.startsWith("#") ? shade(part, 0.88) : part)) as Expr;
}

function shade(hex: string, factor: number): string {
  const value = Number.parseInt(hex.slice(1), 16);
  const channel = (shift: number) => Math.round(((value >> shift) & 255) * factor);
  return `#${[16, 8, 0].map((shift) => channel(shift).toString(16).padStart(2, "0")).join("")}`;
}

/* --------------------------------- Orte --------------------------------- */

const POI_ICON: Expr = [
  "match",
  ["get", "class"],
  ...Object.entries(POI_CLASSES).flatMap(([name, [group, glyph]]) => [name, poiIconId(group, glyph)]),
  POI_FALLBACK_ICON,
];

function poiInk(p: Palette): Expr {
  return [
    "match",
    ["get", "class"],
    ...Object.entries(POI_CLASSES).flatMap(([name, [group]]) => [name, POI_GROUPS[group][p.poiInk]]),
    POI_GROUPS.service[p.poiInk],
  ];
}

/**
 * Orte nach Rang: die wichtigen zuerst, der Rest erst nah dran.
 * Bushaltestellen stehen an jeder Ecke (oft mehrfach je Richtung) - sie
 * kommen erst mit der letzten Stufe (`stops`).
 */
function poiLayer(p: Palette, id: string, minzoom: number, ranks: [number, number], stops = false): Layer {
  const rank: Expr = ["coalesce", ["get", "rank"], 99];
  const inRank: Expr = ["all", [">=", rank, ranks[0]], ["<", rank, ranks[1]]];
  const bus: Expr = ["==", ["get", "class"], "bus"];
  return {
    id,
    type: "symbol",
    source: TILE_SOURCE,
    "source-layer": "poi",
    minzoom,
    filter: [
      "all",
      ["match", ["geometry-type"], ["Point", "MultiPoint"], true, false],
      stops ? ["any", inRank, bus] : ["all", inRank, ["!", bus]],
      // Eingaenge, Muelleimer, Brunnen und Toiletten machen die Karte nur unruhig.
      ["!", ["match", ["get", "class"], ["entrance", "waste_basket", "drinking_water", "toilets"], true, false]],
    ],
    layout: {
      "icon-image": POI_ICON,
      "icon-size": ["interpolate", ["linear"], ["zoom"], 15, 0.8, 18, 1],
      "icon-padding": 3,
      "text-field": NAME,
      "text-font": REGULAR,
      "text-size": ["interpolate", ["linear"], ["zoom"], 15, 10.5, 18, 12],
      "text-variable-anchor": ["left", "right"],
      "text-radial-offset": 0.95,
      "text-justify": "auto",
      "text-max-width": 9,
      "text-line-height": 1.15,
      "text-optional": true,
      "symbol-sort-key": ["coalesce", ["get", "rank"], 99],
    },
    paint: {
      "text-color": poiInk(p),
      "text-halo-color": p.halo,
      "text-halo-width": 1.4,
      "text-halo-blur": 0.4,
    },
  } as Layer;
}

/* ------------------------------ Ortsnamen ------------------------------- */

function placeLayer(
  p: Palette,
  id: string,
  classes: string[],
  zoom: [number, number],
  text: Record<string, unknown>,
  color: string,
): Layer {
  return {
    id,
    type: "symbol",
    source: TILE_SOURCE,
    "source-layer": "place",
    minzoom: zoom[0],
    maxzoom: zoom[1],
    filter: ["match", ["get", "class"], classes, true, false],
    layout: {
      "text-field": NAME,
      "text-max-width": 8,
      "symbol-sort-key": ["coalesce", ["get", "rank"], 99],
      ...text,
    },
    paint: { "text-color": color, "text-halo-color": p.halo, "text-halo-width": 1.6, "text-halo-blur": 0.4 },
  } as Layer;
}

/* -------------------------------- Flaechen ------------------------------ */

function area(id: string, sourceLayer: string, classes: string[] | null, color: string, extra: Record<string, unknown> = {}): Layer {
  return {
    id,
    type: "fill",
    source: TILE_SOURCE,
    "source-layer": sourceLayer,
    ...(classes ? { filter: ["match", ["get", "class"], classes, true, false] } : {}),
    paint: { "fill-color": color, "fill-antialias": true, ...extra },
  } as Layer;
}

/* ------------------------------- Der Stil -------------------------------- */

/** Der helle oder dunkle Stil der App, fertig fuer MapLibre. */
export function appMapStyle(mode: "light" | "dark" = "light"): StyleSpecification {
  const p = mode === "dark" ? DARK : LIGHT;

  const layers: Layer[] = [
    { id: "background", type: "background", paint: { "background-color": p.land } },

    // Flaechen: erst die Nutzung, darueber Gruen und Wasser.
    area("landuse-residential", "landuse", ["residential", "suburb", "quarter", "neighbourhood"], p.residential, {
      "fill-opacity": ["interpolate", ["linear"], ["zoom"], 9, 0.6, 13, 1],
    }),
    area("landuse-commercial", "landuse", ["commercial", "retail"], p.commercial),
    area("landuse-industrial", "landuse", ["industrial", "railway", "garages", "quarry", "military"], p.industrial),
    area("landcover-sand", "landcover", ["sand", "beach"], p.sand),
    area("landcover-wetland", "landcover", ["wetland"], p.wetland),
    area("landcover-grass", "landcover", ["grass"], p.green, {
      "fill-opacity": ["interpolate", ["linear"], ["zoom"], 8, 0.5, 12, 1],
    }),
    area("landcover-wood", "landcover", ["wood", "forest"], p.wood, {
      "fill-opacity": ["interpolate", ["linear"], ["zoom"], 6, 0.6, 12, 1],
    }),
    area("park", "park", null, p.green, { "fill-opacity": 0.9 }),
    area("landuse-cemetery", "landuse", ["cemetery"], p.cemetery),
    area("landuse-sport", "landuse", ["pitch", "stadium", "playground", "track", "zoo", "theme_park"], p.sport),
    area("landuse-hospital", "landuse", ["hospital"], p.hospital),
    area("landuse-school", "landuse", ["school", "university", "college", "kindergarten"], p.school),

    area("water", "water", null, p.water, {
      "fill-antialias": true,
    }),
    {
      id: "waterway",
      type: "line",
      source: TILE_SOURCE,
      "source-layer": "waterway",
      minzoom: 8,
      filter: ["!=", ["get", "brunnel"], "tunnel"],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": p.water,
        "line-width": [
          "interpolate",
          ["exponential", 1.4],
          ["zoom"],
          8,
          ["match", ["get", "class"], "river", 1, 0.3],
          14,
          ["match", ["get", "class"], "river", 4, 1.2],
          18,
          ["match", ["get", "class"], "river", 14, 4],
        ],
      },
    } as Layer,

    {
      id: "aeroway",
      type: "line",
      source: TILE_SOURCE,
      "source-layer": "aeroway",
      minzoom: 10,
      filter: ["match", ["get", "class"], ["runway", "taxiway"], true, false],
      paint: {
        "line-color": p.runway,
        "line-width": [
          "interpolate",
          ["exponential", 1.5],
          ["zoom"],
          10,
          ["match", ["get", "class"], "runway", 1, 0.5],
          16,
          ["match", ["get", "class"], "runway", 24, 8],
        ],
      },
    } as Layer,

    // Gebaeude flach: Grundriss mit feiner Kante.
    {
      id: "building",
      type: "fill",
      source: TILE_SOURCE,
      "source-layer": "building",
      minzoom: 13,
      paint: {
        "fill-color": p.building,
        "fill-outline-color": p.buildingEdge,
        "fill-opacity": ["interpolate", ["linear"], ["zoom"], 13, 0, 14, 1],
      },
    } as Layer,

    // Strassen: Tunnel, Wege, Strassen, Gleise, Bruecken - von unten nach oben.
    ...roadLayers(p, "tunnel"),
    {
      id: "path",
      type: "line",
      source: TILE_SOURCE,
      "source-layer": "transportation",
      minzoom: 14,
      filter: [
        "all",
        ["==", ["get", "class"], "path"],
        ["!=", ["get", "subclass"], "pedestrian"],
        ["!=", ["get", "brunnel"], "tunnel"],
      ],
      layout: { "line-join": "round" },
      paint: {
        "line-color": p.path,
        "line-width": ["interpolate", ["linear"], ["zoom"], 14, 0.6, 16, 1.1, 18, 1.8],
        "line-dasharray": [2, 1.6],
      },
    } as Layer,
    ...roadLayers(p, null),
    {
      id: "rail",
      type: "line",
      source: TILE_SOURCE,
      "source-layer": "transportation",
      minzoom: 9,
      filter: [
        "all",
        ["match", ["get", "class"], ["rail", "transit"], true, false],
        ["!=", ["get", "brunnel"], "tunnel"],
      ],
      paint: {
        "line-color": p.rail,
        "line-width": ["interpolate", ["linear"], ["zoom"], 9, 0.5, 14, 1.2, 18, 2.4],
      },
    } as Layer,
    ...roadLayers(p, "bridge"),

    /*
     * Gekippt: ein weicher Schatten rings um den Fuss jedes Gebaeudes (wie
     * Umgebungslicht, das an Waenden fehlt). Die Haeuser stehen damit auf dem
     * Boden, statt auf ihm zu kleben.
     */
    {
      id: "building-shadow",
      type: "line",
      source: TILE_SOURCE,
      "source-layer": "building",
      minzoom: 14.5,
      filter: ["!", ["has", "hide_3d"]],
      layout: { visibility: "none", "line-join": "round" },
      paint: {
        "line-color": p.buildingShadow,
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 14.5, 0, 15.5, mode === "dark" ? 0.36 : 0.2],
        "line-width": ["interpolate", ["exponential", 2], ["zoom"], 15, 2.5, 19, 30],
        "line-blur": ["interpolate", ["exponential", 2], ["zoom"], 15, 2.5, 19, 28],
      },
    } as Layer,

    // Gebaeude in 3D - nur gekippt sichtbar (setTilt). Dach fast weiss, Waende weich schattiert.
    {
      id: "building-3d",
      type: "fill-extrusion",
      source: TILE_SOURCE,
      "source-layer": "building",
      minzoom: 13.5,
      filter: ["!", ["has", "hide_3d"]],
      layout: { visibility: "none" },
      paint: {
        "fill-extrusion-color": p.building3d,
        "fill-extrusion-height": [
          "interpolate",
          ["linear"],
          ["zoom"],
          13.5,
          0,
          14.5,
          ["coalesce", ["get", "render_height"], 8],
        ],
        "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0],
        "fill-extrusion-opacity": 1,
        "fill-extrusion-vertical-gradient": true,
      },
    } as Layer,

    {
      id: "boundary-state",
      type: "line",
      source: TILE_SOURCE,
      "source-layer": "boundary",
      minzoom: 4,
      filter: ["all", ["==", ["get", "admin_level"], 4], ["!=", ["get", "maritime"], 1]],
      paint: {
        "line-color": p.boundary,
        "line-width": ["interpolate", ["linear"], ["zoom"], 4, 0.5, 10, 1.2],
        "line-dasharray": [3, 2],
        "line-opacity": 0.6,
      },
    } as Layer,
    {
      id: "boundary-country",
      type: "line",
      source: TILE_SOURCE,
      "source-layer": "boundary",
      filter: ["all", ["==", ["get", "admin_level"], 2], ["!=", ["get", "maritime"], 1]],
      paint: {
        "line-color": p.boundary,
        "line-width": ["interpolate", ["linear"], ["zoom"], 2, 0.8, 10, 2],
      },
    } as Layer,

    // Beschriftung - spaeter angelegte Ebenen gewinnen, wenn sich Schrift ueberdeckt.
    {
      id: "housenumber",
      type: "symbol",
      source: TILE_SOURCE,
      "source-layer": "housenumber",
      minzoom: 17,
      layout: {
        "text-field": ["get", "housenumber"],
        "text-font": REGULAR,
        "text-size": ["interpolate", ["linear"], ["zoom"], 17, 9.5, 19, 11],
        "text-padding": 1,
      },
      paint: { "text-color": p.houseNumber, "text-halo-color": p.building, "text-halo-width": 1 },
    } as Layer,
    {
      id: "waterway-label",
      type: "symbol",
      source: TILE_SOURCE,
      "source-layer": "waterway",
      minzoom: 13,
      filter: ["has", "name"],
      layout: {
        "symbol-placement": "line",
        "text-field": NAME,
        "text-font": ITALIC,
        "text-size": 12,
        "text-letter-spacing": 0.05,
        "symbol-spacing": 400,
      },
      paint: { "text-color": p.waterLabel, "text-halo-color": p.halo, "text-halo-width": 1.2 },
    } as Layer,
    {
      id: "water-label",
      type: "symbol",
      source: TILE_SOURCE,
      "source-layer": "water_name",
      minzoom: 8,
      filter: ["all", ["has", "name"], ["match", ["geometry-type"], ["Point", "MultiPoint"], true, false]],
      layout: {
        "text-field": NAME,
        "text-font": ITALIC,
        "text-size": ["interpolate", ["linear"], ["zoom"], 8, 11, 14, 14],
        "text-letter-spacing": 0.05,
        "text-max-width": 7,
      },
      paint: { "text-color": p.waterLabel, "text-halo-color": p.halo, "text-halo-width": 1.2 },
    } as Layer,
    {
      id: "water-label-line",
      type: "symbol",
      source: TILE_SOURCE,
      "source-layer": "water_name",
      minzoom: 8,
      filter: ["all", ["has", "name"], ["match", ["geometry-type"], ["LineString", "MultiLineString"], true, false]],
      layout: {
        "symbol-placement": "line-center",
        "text-field": NAME,
        "text-font": ITALIC,
        "text-size": ["interpolate", ["linear"], ["zoom"], 8, 11, 14, 14],
        "text-letter-spacing": 0.05,
      },
      paint: { "text-color": p.waterLabel, "text-halo-color": p.halo, "text-halo-width": 1.2 },
    } as Layer,
    {
      id: "road-label-minor",
      type: "symbol",
      source: TILE_SOURCE,
      "source-layer": "transportation_name",
      minzoom: 14.5,
      filter: ["match", ["get", "class"], ["minor", "service", "track", "path"], true, false],
      layout: {
        "symbol-placement": "line",
        "text-field": NAME,
        "text-font": REGULAR,
        "text-size": ["interpolate", ["linear"], ["zoom"], 14.5, 10.5, 17, 12.5, 19, 14],
        "text-letter-spacing": 0.02,
        "text-max-angle": 30,
        "symbol-spacing": 300,
        "text-padding": 2,
      },
      paint: { "text-color": p.roadLabelMinor, "text-halo-color": p.halo, "text-halo-width": 1.6 },
    } as Layer,
    {
      id: "road-label",
      type: "symbol",
      source: TILE_SOURCE,
      "source-layer": "transportation_name",
      minzoom: 12,
      filter: ["match", ["get", "class"], ["motorway", "trunk", "primary", "secondary", "tertiary"], true, false],
      layout: {
        "symbol-placement": "line",
        "text-field": NAME,
        "text-font": REGULAR,
        "text-size": ["interpolate", ["linear"], ["zoom"], 12, 10.5, 16, 13, 19, 15],
        "text-letter-spacing": 0.02,
        "text-max-angle": 30,
        "symbol-spacing": 320,
        "text-padding": 2,
      },
      paint: { "text-color": p.roadLabel, "text-halo-color": p.halo, "text-halo-width": 1.6 },
    } as Layer,

    poiLayer(p, "poi-3", 17.5, [20, 1000], true),
    poiLayer(p, "poi-2", 16.5, [7, 20]),
    poiLayer(p, "poi-1", 15, [0, 7]),

    placeLayer(p, "place-neighbourhood", ["quarter", "neighbourhood"], [13, 17], {
      "text-font": REGULAR,
      "text-size": ["interpolate", ["linear"], ["zoom"], 13, 9.5, 16, 11],
      "text-transform": "uppercase",
      "text-letter-spacing": 0.12,
    }, p.labelSoft),
    placeLayer(p, "place-hamlet", ["hamlet", "isolated_dwelling", "locality"], [12, 17], {
      "text-font": REGULAR,
      "text-size": ["interpolate", ["linear"], ["zoom"], 12, 10.5, 16, 12.5],
    }, p.labelMuted),
    placeLayer(p, "place-suburb", ["suburb"], [11, 15.5], {
      "text-font": REGULAR,
      "text-size": ["interpolate", ["linear"], ["zoom"], 11, 10, 15, 12],
      "text-transform": "uppercase",
      "text-letter-spacing": 0.1,
    }, p.labelMuted),
    placeLayer(p, "place-village", ["village"], [9.5, 16], {
      "text-font": REGULAR,
      "text-size": ["interpolate", ["linear"], ["zoom"], 9.5, 11, 14, 14.5],
    }, p.label),
    placeLayer(p, "place-town", ["town"], [6.5, 15], {
      "text-font": BOLD,
      "text-size": ["interpolate", ["linear"], ["zoom"], 6.5, 10.5, 12, 16],
    }, p.label),
    placeLayer(p, "place-city", ["city"], [3.5, 14], {
      "text-font": BOLD,
      "text-size": ["interpolate", ["linear"], ["zoom"], 3.5, 11, 8, 15, 12, 20],
    }, p.label),
    placeLayer(p, "place-state", ["state"], [4.5, 8], {
      "text-font": REGULAR,
      "text-size": ["interpolate", ["linear"], ["zoom"], 4.5, 9.5, 7, 11.5],
      "text-transform": "uppercase",
      "text-letter-spacing": 0.15,
    }, p.labelSoft),
    placeLayer(p, "place-country", ["country"], [1, 6.5], {
      "text-font": BOLD,
      "text-size": ["interpolate", ["linear"], ["zoom"], 1, 10, 5, 13],
      "text-transform": "uppercase",
      "text-letter-spacing": 0.1,
    }, p.labelMuted),
  ];

  return {
    version: 8,
    name: mode === "dark" ? "CarlssonSales Dunkel" : "CarlssonSales Hell",
    sources: {
      [TILE_SOURCE]: { type: "vector", url: TILEJSON },
    },
    glyphs: GLYPHS,
    /*
     * Weiches Licht von links unten, eher von oben als von der Seite: Daecher
     * bleiben fast weiss und heller als der Boden, die Waende zum Licht hell,
     * die abgewandten eine Stufe dunkler - Form ohne harte Kanten.
     */
    light: {
      anchor: "viewport",
      color: "#ffffff",
      intensity: mode === "dark" ? 0.2 : 0.13,
      position: [1.15, 210, 40],
    },
    layers,
  } as StyleSpecification;
}
