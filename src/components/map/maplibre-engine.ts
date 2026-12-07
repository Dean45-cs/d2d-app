import type {
  GeoJSONSource,
  Map as MlMap,
  MapGeoJSONFeature,
  MapMouseEvent,
  Marker,
} from "maplibre-gl";
import type {
  DotOptions,
  HouseHandlers,
  HouseShape,
  LatLng,
  MapAction,
  MapEngine,
  MapLayer,
  MapStart,
  MarkerHandle,
  MarkerOptions,
  ShapeOptions,
} from "./types";
import { ringsOf } from "./types";
import { centerOf, inflateRings, joinLabels, matchHouses, roofAnchor, type BuildingPiece } from "./house-match";
import { BADGE_GAP, BADGE_HEIGHT, BADGE_TEXT, badgeImageId, CAPTION_IMAGE, drawHouseImage } from "./house-badge";
import { poiBadge } from "./poi";
import { appMapStyle, FLAT_ONLY_LAYERS, TILE_SOURCE, TILT_ONLY_LAYERS, type StyleSpecification } from "./style";

/*
 * OpenFreeMap ueber MapLibre GL: Vektorkarten, kostenlos, ohne Schluessel
 * und ohne Limit. Gebiete, Linien und Punkte werden direkt auf der
 * Grafikkarte gezeichnet - auch Tausende Hausnummern bleiben fluessig.
 * Wie die Karte aussieht, steht in style.ts (eigener Stil der App); eine
 * Adresse in NEXT_PUBLIC_MAP_STYLE_URL nimmt stattdessen einen fremden Stil.
 *
 * MapLibre rechnet mit 512-Pixel-Kacheln, die Seiten mit den gewohnten
 * Zoomstufen der 256-Pixel-Kachelkarten ("15 = Strasse"). Die Engine
 * verschiebt deshalb um eine Stufe.
 */

export type MapLibre = typeof import("maplibre-gl");

export function loadMapLibre(): Promise<MapLibre> {
  return import("maplibre-gl").then((ml) => {
    /*
     * MapLibre sucht seinen Web-Worker neben der eigenen Datei. Nach dem
     * Buendeln liegt er aber unter einem anderen Namen - ohne ausdruecklichen
     * Pfad zeichnet die Karte keine Gebiete und keine Hausnummern.
     */
    ml.setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).href);
    return ml;
  });
}

const LOAD_TIMEOUT_MS = 15_000;
const ZOOM_OFFSET = 1;

interface Handler {
  onClick?: () => void;
  title?: string;
  subtitle?: string;
  actions?: MapAction[];
  /** Punkte gewinnen gegen Flaechen, wenn beides unter dem Finger liegt. */
  kind: "shape" | "dot";
}

interface LayerImpl extends MapLayer {
  id: string;
  install(): void;
  /** Nach einem Stilwechsel: Quelle und Ebenen neu anlegen, Daten wieder rein. */
  refresh(): void;
}

export async function createMapLibreEngine(
  ml: MapLibre,
  element: HTMLElement,
  start: MapStart,
  styles: { light: string; dark: string },
  dark: boolean,
  /** Super-Energiesparmodus (src/lib/power.ts) */
  saving = false,
  /** Karte in einer Seite, die rollt: verschoben wird mit zwei Fingern (am Rechner Strg + Mausrad). */
  cooperative = false,
): Promise<MapEngine> {
  /** Leer = der eigene Stil der App. */
  const styleFor = (isDark: boolean): string | StyleSpecification =>
    (isDark ? styles.dark : styles.light) || appMapStyle(isDark ? "dark" : "light");
  const ownStyle = (isDark: boolean) => !(isDark ? styles.dark : styles.light);
  const pixelRatio = Math.min(window.devicePixelRatio || 1, saving ? 1 : 2);

  const map: MlMap = new ml.Map({
    container: element,
    style: styleFor(dark),
    center: [start.center[1], start.center[0]],
    zoom: start.zoom - ZOOM_OFFSET,
    attributionControl: { compact: true },
    // Drehen und Kippen stoeren beim Gebietsplanen nur.
    dragRotate: false,
    pitchWithRotate: false,
    touchPitch: false,
    maxZoom: 19,
    /*
     * Akku: hoechstens doppelte Aufloesung. Auf 3x-Displays ist der
     * Unterschied kaum zu sehen, die Grafik zeichnet aber nicht einmal die
     * Haelfte der Pixel. Im Energiesparmodus einfache Aufloesung, Schrift
     * ohne Ueberblenden und abgelaufene Kacheln nicht neu laden.
     */
    pixelRatio,
    fadeDuration: saving ? 0 : 300,
    refreshExpiredTiles: !saving,
    cooperativeGestures: cooperative,
    locale: {
      "CooperativeGesturesHandler.WindowsHelpText": "Strg + Mausrad zum Zoomen",
      "CooperativeGesturesHandler.MacHelpText": "⌘ + Mausrad zum Zoomen",
      "CooperativeGesturesHandler.MobileHelpText": "Mit zwei Fingern verschieben",
    },
  });
  map.touchZoomRotate.disableRotation();
  map.keyboard.disableRotation();

  // Die Knoepfe der Orte (Laeden, Cafes ...) und die Nummernschilder der Haeuser zeichnet die Karte erst, wenn sie einen braucht.
  map.setMissingStyleImageResolver((id) => {
    if (map.hasImage(id)) return;
    const house = drawHouseImage(id, pixelRatio);
    if (house) {
      const { stretchX, content, ...image } = house;
      map.addImage(id, image, { pixelRatio, stretchX, content });
      return;
    }
    const image = poiBadge(id, pixelRatio);
    if (image) map.addImage(id, image, { pixelRatio });
  });

  // Erst weitermachen, wenn der Kartenstil geladen ist - sonst lassen sich
  // keine Ebenen anlegen. Laedt er nicht, springt MapView auf OSM zurueck.
  await new Promise<void>((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error("Die Karte lädt nicht")), LOAD_TIMEOUT_MS);
    map.once("load", () => {
      window.clearTimeout(timer);
      resolve();
    });
    map.once("error", (event) => {
      if (map.loaded()) return;
      window.clearTimeout(timer);
      reject(new Error(event.error?.message || "Die Karte lädt nicht"));
    });
  }).catch((error) => {
    map.remove();
    throw error;
  });

  let destroyed = false;
  let counter = 0;
  const layers: LayerImpl[] = [];
  const handlers = new Map<string, Handler>();
  let tapHandler: ((point: LatLng) => void) | null = null;
  let popup: InstanceType<MapLibre["Popup"]> | null = null;
  let currentDark = dark;

  /**
   * Eigene Flaechen und Linien liegen unter der Beschriftung der Karte -
   * Strassennamen bleiben auf Gebieten lesbar. Punkte und Marker liegen oben.
   */
  function labelLayerId(): string | undefined {
    return map.getStyle().layers.find((entry) => entry.type === "symbol" && !entry.id.startsWith("d2d-"))?.id;
  }

  /* ------------------------------ Sprechblase ----------------------------- */

  function showPopup(point: [number, number], handler: Handler) {
    popup?.remove();
    const body = document.createElement("div");
    body.className = "map-popup-body";
    const title = document.createElement("strong");
    title.textContent = handler.title ?? "";
    body.appendChild(title);
    if (handler.subtitle) {
      for (const line of handler.subtitle.split("\n")) {
        const text = document.createElement("span");
        text.textContent = line;
        body.appendChild(text);
      }
    }
    if (handler.actions?.length) {
      const row = document.createElement("div");
      row.className = "map-popup-actions";
      for (const action of handler.actions) {
        const link = document.createElement("a");
        link.href = action.href;
        link.textContent = action.label;
        link.className = action.primary ? "is-primary" : "";
        if (action.external) {
          link.target = "_blank";
          link.rel = "noreferrer";
        }
        row.appendChild(link);
      }
      body.appendChild(row);
    }
    popup = new ml.Popup({ closeButton: false, offset: 12, maxWidth: "260px", className: "map-popup" })
      .setLngLat(point)
      .setDOMContent(body)
      .addTo(map);
  }

  /* -------------------------------- Tippen -------------------------------- */

  function interactiveLayerIds(): string[] {
    return layers.flatMap((layer) => {
      return [`${layer.id}-dot`, `${layer.id}-fill`].filter((layerId) => map.getLayer(layerId));
    });
  }

  /** Das oberste antippbare Objekt unter dem Finger (mit etwas Spielraum). */
  function hit(event: MapMouseEvent): { feature: MapGeoJSONFeature; handler: Handler } | null {
    const pad = 10;
    const { x, y } = event.point;
    const found = map.queryRenderedFeatures(
      [
        [x - pad, y - pad],
        [x + pad, y + pad],
      ],
      { layers: interactiveLayerIds() },
    );
    let best: { feature: MapGeoJSONFeature; handler: Handler } | null = null;
    for (const feature of found) {
      const key = feature.properties?.key as string | undefined;
      const handler = key ? handlers.get(key) : undefined;
      if (!handler) continue;
      // Beim Zeichnen gehoeren Tipps auf blosse Flaechen der Karte.
      const clickable = handler.onClick || ((handler.title || handler.actions) && (handler.kind === "dot" || !tapHandler));
      if (!clickable) continue;
      if (handler.kind === "shape" && feature.geometry.type === "Polygon") {
        // Flaechen nur, wenn der Finger wirklich darin liegt.
        const exact = map.queryRenderedFeatures(event.point, { layers: [feature.layer.id] });
        if (!exact.some((f) => f.properties?.key === key)) continue;
      }
      if (!best || (best.handler.kind === "shape" && handler.kind === "dot")) best = { feature, handler };
    }
    return best;
  }

  map.on("click", (event) => {
    const house = houseAt(event);
    if (house !== null) {
      popup?.remove();
      houseHandlers?.onTap(house);
      return;
    }
    const target = hit(event);
    if (target) {
      target.handler.onClick?.();
      if (target.handler.title || target.handler.actions) {
        // Bei Punkten sitzt die Sprechblase auf dem Punkt, nicht auf dem Finger.
        const geometry = target.feature.geometry;
        const anchor: [number, number] =
          geometry.type === "Point"
            ? (geometry.coordinates as [number, number])
            : [event.lngLat.lng, event.lngLat.lat];
        showPopup(anchor, target.handler);
      }
      return;
    }
    popup?.remove();
    tapHandler?.([event.lngLat.lat, event.lngLat.lng]);
  });

  map.on("mousemove", (event) => {
    map.getCanvas().style.cursor = houseAt(event) !== null || hit(event) ? "pointer" : "";
  });

  /* -------------------------------- Ebenen -------------------------------- */

  function layer(): MapLayer {
    const id = `d2d-${++counter}`;
    let features: GeoJSON.Feature[] = [];
    let markers: Marker[] = [];
    let keys: string[] = [];
    let scheduled = false;

    function flush() {
      scheduled = false;
      if (destroyed) return;
      const source = map.getSource(id) as GeoJSONSource | undefined;
      source?.setData({ type: "FeatureCollection", features });
    }
    function schedule() {
      if (scheduled) return;
      scheduled = true;
      queueMicrotask(flush);
    }
    function register(handler: Handler | null): string {
      const key = `${id}:${features.length}`;
      if (handler) {
        handlers.set(key, handler);
        keys.push(key);
      }
      return key;
    }

    const impl: LayerImpl = {
      id,

      refresh() {
        impl.install();
        flush();
      },

      install() {
        if (map.getSource(id)) return;
        map.addSource(id, { type: "geojson", data: { type: "FeatureCollection", features } });
        const polygon = ["==", ["geometry-type"], "Polygon"];
        const notPoint = ["!=", ["geometry-type"], "Point"];
        const below = labelLayerId();
        map.addLayer(
          {
            id: `${id}-fill`,
            type: "fill",
            source: id,
            filter: polygon as never,
            paint: { "fill-color": ["get", "color"], "fill-opacity": ["get", "fillOpacity"] },
          },
          below,
        );
        // Heller Saum unter jedem Rand: Gebiete heben sich von Strassen und Flaechen ab.
        map.addLayer(
          {
            id: `${id}-halo`,
            type: "line",
            source: id,
            filter: ["all", notPoint, ["!", ["get", "dashed"]], [">=", ["get", "weight"], 1.5]] as never,
            layout: { "line-join": "round", "line-cap": "round" },
            paint: {
              "line-color": "#ffffff",
              "line-opacity": 0.85,
              "line-width": ["+", ["get", "weight"], 3],
              "line-offset": ["get", "offset"],
            },
          },
          below,
        );
        map.addLayer(
          {
            id: `${id}-line`,
            type: "line",
            source: id,
            filter: ["all", notPoint, ["!", ["get", "dashed"]]] as never,
            layout: { "line-join": "round", "line-cap": "round" },
            paint: {
              "line-color": ["get", "color"],
              "line-width": ["get", "weight"],
              "line-offset": ["get", "offset"],
            },
          },
          below,
        );
        map.addLayer(
          {
            id: `${id}-dash`,
            type: "line",
            source: id,
            filter: ["all", notPoint, ["get", "dashed"]] as never,
            layout: { "line-join": "round" },
            paint: {
              "line-color": ["get", "color"],
              "line-width": ["get", "weight"],
              "line-dasharray": [3, 2.5],
            },
          },
          below,
        );
        map.addLayer({
          id: `${id}-dot`,
          type: "circle",
          source: id,
          filter: ["==", ["geometry-type"], "Point"] as never,
          paint: {
            "circle-color": ["get", "color"],
            "circle-radius": ["get", "radius"],
            "circle-opacity": ["get", "opacity"],
            "circle-stroke-color": ["get", "strokeColor"],
            "circle-stroke-width": ["get", "stroke"],
            "circle-stroke-opacity": ["get", "opacity"],
          },
        });
      },

      clear() {
        features = [];
        markers.forEach((marker) => marker.remove());
        markers = [];
        keys.forEach((key) => handlers.delete(key));
        keys = [];
        schedule();
      },

      polygon(points, options) {
        const rings = ringsOf(points).filter((ring) => ring.length >= 3);
        if (rings.length === 0) return;
        const key = register(shapeHandler(options));
        features.push({
          type: "Feature",
          properties: shapeProps(options, key, options.fillOpacity ?? 0.16),
          geometry: {
            type: "Polygon",
            coordinates: rings.map((ring, index) => closeRing(orient(ring.map(toLngLat), index === 0))),
          },
        });
        schedule();
      },

      line(points, options) {
        const key = register(null);
        features.push({
          type: "Feature",
          properties: shapeProps(options, key, 0),
          geometry: { type: "LineString", coordinates: points.map(toLngLat) },
        });
        schedule();
      },

      dot(point, options) {
        const interactive = options.onClick || options.title || options.actions;
        const key = register(
          interactive
            ? {
                kind: "dot",
                onClick: options.onClick,
                title: options.title,
                subtitle: options.subtitle,
                actions: options.actions,
              }
            : null,
        );
        features.push({
          type: "Feature",
          properties: dotProps(options, key),
          geometry: { type: "Point", coordinates: toLngLat(point) },
        });
        schedule();
      },

      marker(point, options): MarkerHandle {
        const marker = createMarker(point, options);
        markers.push(marker);
        return {
          setVisible(visible) {
            marker.getElement().style.visibility = visible ? "" : "hidden";
          },
        };
      },
    };

    layers.push(impl);
    impl.install();
    return impl;
  }

  function createMarker(point: LatLng, options: MarkerOptions): Marker {
    const element = options.element();
    element.style.zIndex = String(options.priority ?? 0);
    const marker = new ml.Marker({ element, anchor: "center", draggable: Boolean(options.draggable) })
      .setLngLat(toLngLat(point))
      .addTo(map);
    if (options.onClick || options.title) {
      element.style.cursor = "pointer";
      element.addEventListener("click", (event) => {
        event.stopPropagation();
        options.onClick?.();
        if (options.title) {
          showPopup(toLngLat(point), { kind: "dot", title: options.title, subtitle: options.subtitle });
        }
      });
    }
    if (options.onDragEnd) {
      const onDragEnd = options.onDragEnd;
      marker.on("dragend", () => {
        const p = marker.getLngLat();
        onDragEnd([p.lat, p.lng]);
      });
    }
    return marker;
  }

  /* --------------------------------- 3D ---------------------------------- */

  let tilt = 0;
  const BUILDINGS = "d2d-buildings-3d";

  /*
   * Gebaeude in 3D. Der eigene Stil bringt sie mit (style.ts) - gekippt
   * gehen sie an, die flachen Grundrisse und Hausnummern aus. Fremden Stilen
   * ohne 3D zeichnet die Karte sie selbst aus denselben Kacheln, unter allen
   * eigenen Ebenen: eine Farbe, leicht durchscheinend.
   */
  function ensureBuildings() {
    if (destroyed) return;
    if (ownStyle(currentDark)) {
      const set = (ids: string[], visible: boolean) => {
        for (const layerId of ids) {
          if (map.getLayer(layerId)) map.setLayoutProperty(layerId, "visibility", visible ? "visible" : "none");
        }
      };
      set(TILT_ONLY_LAYERS, tilt > 0);
      set(FLAT_ONLY_LAYERS, tilt === 0);
      return;
    }
    if (tilt === 0) return;
    const style = map.getStyle();
    const own = style.layers.filter((entry) => entry.type === "fill-extrusion" && !entry.id.startsWith("d2d-houses"));
    if (own.length > 0) {
      // Die Nachbarn treten zurueck: hell und leicht durchscheinend - Farbe tragen nur die eigenen Haeuser.
      for (const entry of own) {
        map.setPaintProperty(entry.id, "fill-extrusion-color", "#e9e9ee");
        map.setPaintProperty(entry.id, "fill-extrusion-opacity", 0.75);
      }
      return;
    }
    if (!map.getSource(TILE_SOURCE)) return;
    const below = layers.length > 0 ? `${layers[0].id}-fill` : undefined;
    map.addLayer(
      {
        id: BUILDINGS,
        type: "fill-extrusion",
        source: TILE_SOURCE,
        "source-layer": "building",
        minzoom: 14,
        filter: ["!", ["has", "hide_3d"]],
        paint: {
          "fill-extrusion-color": currentDark ? "#3a3a40" : "#e9e9ee",
          "fill-extrusion-height": ["coalesce", ["get", "render_height"], 8],
          "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0],
          "fill-extrusion-opacity": 0.75,
        },
      },
      below && map.getLayer(below) ? below : undefined,
    );
  }

  // Ein neuer Kartenstil (hell/dunkel) verwirft alle eigenen Ebenen -
  // danach werden sie in derselben Reihenfolge wieder angelegt.
  map.on("style.load", () => {
    if (destroyed) return;
    drawnData = "";
    layers.forEach((l) => l.refresh());
    ensureBuildings();
    installHouses();
    drawHouses();
  });

  /* ------------------------- Eingefaerbte Haeuser ------------------------- */

  /*
   * Die Haeuser der Strasse, in der man arbeitet: das Gebaeude selbst steht in
   * der Farbe seines Stands auf, ein Stueck hoeher als die Nachbarn, der
   * Grundriss am Boden in der Randfarbe, die Nummer darauf. Grundrisse kommen
   * aus den Kacheln - sobald neue geladen sind, wird neu zugeordnet.
   *
   * Das farbige Haus steht ueber dem grauen derselben Kacheln. Damit die
   * beiden nicht Wand an Wand um dieselben Pixel ringen (Flackern beim
   * Zoomen), ist es ringsum ein kleines Stueck groesser (HOUSE_MARGIN_M),
   * voll deckend und ohne Vereinfachung der Umrisse.
   */
  const HOUSES = "d2d-houses";
  /** So weit steht das farbige Haus ueber die Waende des grauen hinaus, in Metern. */
  const HOUSE_MARGIN_M = 0.3;
  /** So viel hoeher als die Nachbarn steht ein eingefaerbtes Haus, in Metern. */
  const HOUSE_RAISE_M = 1.5;
  let houseList: HouseShape[] = [];
  let houseHandlers: HouseHandlers | null = null;
  let houseTimer: number | undefined;
  /** Grundriss je Tuer beim letzten Zeichnen - haelt, solange Kacheln nachladen. */
  let placed = new Map<string, BuildingPiece>();
  /** Was zuletzt gezeichnet und gemeldet wurde - Gleiches nicht noch einmal. */
  let drawnData = "";
  let matchedIds: string | null = null;

  function installHouses() {
    if (destroyed || map.getSource(HOUSES)) return;
    map.addSource(HOUSES, { type: "geojson", data: { type: "FeatureCollection", features: [] }, tolerance: 0 });
    const polygon = ["==", ["geometry-type"], "Polygon"];
    const point = ["==", ["geometry-type"], "Point"];
    // Ein weicher Schein in der Farbe des Stands am Boden: die Haeuser der Strasse heben sich ab, ohne zu schreien.
    map.addLayer({
      id: `${HOUSES}-glow`,
      type: "line",
      source: HOUSES,
      filter: polygon as never,
      layout: { "line-join": "round" },
      paint: {
        "line-color": ["get", "edge"],
        "line-width": ["interpolate", ["exponential", 2], ["zoom"], 15, 3, 19, 22],
        "line-blur": ["interpolate", ["exponential", 2], ["zoom"], 15, 3, 19, 20],
        "line-opacity": 0.45,
      },
    });
    map.addLayer({
      id: `${HOUSES}-edge`,
      type: "line",
      source: HOUSES,
      filter: polygon as never,
      layout: { "line-join": "round" },
      paint: {
        "line-color": ["get", "edge"],
        "line-width": ["interpolate", ["linear"], ["zoom"], 15, 1, 18, 2, 20, 3],
      },
    });
    map.addLayer({
      id: `${HOUSES}-3d`,
      type: "fill-extrusion",
      source: HOUSES,
      filter: polygon as never,
      paint: {
        "fill-extrusion-color": ["get", "fill"],
        "fill-extrusion-height": ["get", "height"],
        "fill-extrusion-base": ["get", "base"],
        "fill-extrusion-opacity": 1,
        // Unten eine Spur dunkler: das Haus steht auf dem Boden.
        "fill-extrusion-vertical-gradient": true,
      },
    });
    // Unter dem Schild, ab Nahzoom: was man vor dem Klingeln wissen will.
    map.addLayer({
      id: `${HOUSES}-info`,
      type: "symbol",
      source: HOUSES,
      minzoom: 16.4,
      filter: ["all", point, ["!=", ["get", "info"], ""]] as never,
      layout: {
        "icon-image": CAPTION_IMAGE,
        "icon-text-fit": "width",
        "icon-text-fit-padding": [0, 4, 0, 4],
        "text-field": ["get", "info"],
        "text-font": ["Noto Sans Bold"],
        "text-size": BADGE_TEXT.caption,
        "text-offset": ["array", "number", 2, ["get", "below"]],
        "text-max-width": 40,
        // Ohne Polster: der Abstand zum Schild ist schon eingerechnet (BADGE_GAP).
        "text-padding": 0,
        "icon-padding": 0,
        "symbol-sort-key": ["get", "rank"],
      },
      paint: {
        "text-color": "#48484d",
        "text-opacity": ["interpolate", ["linear"], ["zoom"], 16.4, 0, 16.9, 1],
        "icon-opacity": ["interpolate", ["linear"], ["zoom"], 16.4, 0, 16.9, 1],
      },
    });
    // Die Nummer auf dem Dach - im Schild wie der Kreis der Tuer, sonst als Schrift mit Saum.
    map.addLayer({
      id: `${HOUSES}-label`,
      type: "symbol",
      source: HOUSES,
      filter: point as never,
      layout: {
        "icon-image": ["coalesce", ["get", "icon"], ""],
        "icon-text-fit": "width",
        "icon-text-fit-padding": [0, 3, 0, 3],
        // Immer sichtbar - aber die Zeilen darunter weichen ihnen aus.
        "icon-allow-overlap": true,
        "icon-padding": 0,
        "text-field": ["get", "label"],
        "text-font": ["Noto Sans Bold"],
        "text-size": ["get", "size"],
        "text-max-width": 40,
        "text-allow-overlap": true,
        // Spaeter gezeichnet liegt oben: Offenes und das zuletzt betretene Haus.
        "symbol-sort-key": ["-", 0, ["get", "rank"]],
      },
      paint: {
        "text-color": ["get", "ink"],
        "text-halo-color": "#ffffff",
        "text-halo-width": ["case", ["has", "icon"], 0, 2.2],
      },
    });
  }

  function houseAt(event: MapMouseEvent): number | null {
    if (!houseHandlers || !map.getLayer(`${HOUSES}-3d`)) return null;
    const found = map.queryRenderedFeatures(event.point, {
      layers: [`${HOUSES}-label`, `${HOUSES}-info`, `${HOUSES}-3d`].filter((id) => map.getLayer(id)),
    });
    const id = found[0]?.properties?.house;
    return typeof id === "number" ? id : null;
  }

  function buildingPieces(): BuildingPiece[] {
    if (!map.getSource(TILE_SOURCE)) return [];
    const pieces: BuildingPiece[] = [];
    const seen = new Set<string>();
    for (const feature of map.querySourceFeatures(TILE_SOURCE, { sourceLayer: "building" })) {
      const props = feature.properties ?? {};
      // Umrisse, deren Teile einzeln in 3D stehen, zeigt die Karte nicht - die Teile zaehlen.
      if (props.hide_3d) continue;
      const geometry = feature.geometry;
      const polygons =
        geometry.type === "Polygon"
          ? [geometry.coordinates]
          : geometry.type === "MultiPolygon"
            ? geometry.coordinates
            : [];
      const height = Number(props.render_height) || 8;
      const base = Number(props.render_min_height) || 0;
      polygons.forEach((rings, index) => {
        const first = rings[0]?.[0];
        if (!first) return;
        // Dieselbe Flaeche steht in mehreren Kacheln - einmal reicht.
        const key = `${feature.id ?? ""}:${first[0].toFixed(7)},${first[1].toFixed(7)}:${index}`;
        if (seen.has(key)) return;
        seen.add(key);
        pieces.push({ key, rings: rings as Array<Array<[number, number]>>, height, base });
      });
    }
    return pieces;
  }

  const houseKey = (house: HouseShape) => `${house.id}:${house.point[0]},${house.point[1]}`;

  function drawHouses() {
    houseTimer = undefined;
    if (destroyed) return;
    const source = map.getSource(HOUSES) as GeoJSONSource | undefined;
    if (!source) return;

    // Grundriss je Tuer. Waehrend beim Zoomen Kacheln nachladen, fehlen kurz
    // Gebaeude, die eben noch da waren - die bleiben stehen, bis alles da ist.
    const now = new Map<string, BuildingPiece>();
    if (houseList.length > 0 && tilt > 0) {
      for (const { piece, houses } of matchHouses(houseList, buildingPieces()).values()) {
        for (const house of houses) now.set(houseKey(house), piece);
      }
      if (map.getSource(TILE_SOURCE) && !map.isSourceLoaded(TILE_SOURCE)) {
        for (const house of houseList) {
          const key = houseKey(house);
          const before = placed.get(key);
          if (before && !now.has(key)) now.set(key, before);
        }
      }
    }
    placed = now;

    // Je Grundriss, die Tueren in der Reihenfolge der Liste: die erste bestimmt die Farbe.
    const groups = new Map<string, { piece: BuildingPiece; houses: HouseShape[] }>();
    for (const house of houseList) {
      const piece = now.get(houseKey(house));
      if (!piece) continue;
      const group = groups.get(piece.key);
      if (group) group.houses.push(house);
      else groups.set(piece.key, { piece, houses: [house] });
    }

    const features: GeoJSON.Feature[] = [];
    const ids = new Set<number>();
    const bearing = map.getBearing();
    let rank = 0;
    for (const { piece, houses } of groups.values()) {
      const lead = houses[0];
      houses.forEach((house) => ids.add(house.id));
      const strong = houses.some((house) => house.strong);
      const roof = piece.height + HOUSE_RAISE_M;
      features.push({
        type: "Feature",
        properties: { house: lead.id, fill: lead.fill, edge: lead.edge, height: roof, base: piece.base },
        geometry: { type: "Polygon", coordinates: inflateRings(piece.rings, HOUSE_MARGIN_M) },
      });
      // Liste ist nach Wichtigkeit sortiert: Offenes zuerst, das zuletzt betretene Haus vor allem.
      rank += 1;
      const badge = lead.badge;
      const size = badge ? (strong ? BADGE_TEXT.last : badge.small ? BADGE_TEXT.small : BADGE_TEXT.normal) : strong ? 17 : 14;
      const height = badge ? (badge.small ? BADGE_HEIGHT.small : BADGE_HEIGHT.normal) : size;
      // Die Zeile sitzt mit etwas Luft unter dem Schild (in Schriftgroessen der Zeile).
      const below = (height / 2 + BADGE_HEIGHT.caption / 2 + BADGE_GAP) / BADGE_TEXT.caption;
      // Mehrere Tueren an einem Haus: die Zeile der wichtigsten.
      const info = houses.find((house) => house.info)?.info ?? "";
      features.push({
        type: "Feature",
        properties: {
          house: lead.id,
          label: joinLabels(houses.map((house) => house.label)),
          size,
          ink: badge ? badge.ink : strong ? "#0043dd" : "#21232e",
          ...(badge ? { icon: badgeImageId(badge) } : {}),
          info,
          below: [0, below],
          rank: strong ? 0 : rank,
        },
        geometry: { type: "Point", coordinates: roofAnchor(centerOf(piece), roof, tilt, bearing) },
      });
    }

    // Neue Kacheln aendern oft nichts an den Haeusern - dann bleibt alles, wie es ist.
    const data = JSON.stringify(features);
    if (data !== drawnData) {
      drawnData = data;
      source.setData({ type: "FeatureCollection", features });
    }
    const signature = [...ids].sort((a, b) => a - b).join(",");
    if (signature !== matchedIds) {
      matchedIds = signature;
      houseHandlers?.onMatch(ids);
    }
  }

  function scheduleHouses(delay = 0) {
    if (houseTimer !== undefined) return;
    houseTimer = window.setTimeout(drawHouses, delay);
  }

  // Neue Kacheln: es kann Grundrisse geben, die vorher fehlten.
  map.on("sourcedata", (event) => {
    if (houseList.length === 0 || event.sourceId !== TILE_SOURCE || !event.isSourceLoaded) return;
    scheduleHouses(150);
  });

  function setView(center: LatLng, zoom: number, animate = true) {
    const target = { center: toLngLat(center), zoom: zoom - ZOOM_OFFSET };
    if (animate) map.flyTo({ ...target, duration: 700, essential: true });
    else map.jumpTo(target);
  }

  return {
    provider: "openfreemap",
    canSwitchType: false,
    layer,
    setView,
    fit(points, options = {}) {
      if (points.length === 0) return;
      let south = 90;
      let north = -90;
      let west = 180;
      let east = -180;
      for (const [lat, lng] of points) {
        south = Math.min(south, lat);
        north = Math.max(north, lat);
        west = Math.min(west, lng);
        east = Math.max(east, lng);
      }
      map.fitBounds(
        [
          [west, south],
          [east, north],
        ],
        {
          padding: options.padding ?? 28,
          maxZoom: (options.maxZoom ?? 17) - ZOOM_OFFSET,
          animate: options.animate ?? false,
          duration: 600,
        },
      );
    },
    zoom: () => map.getZoom() + ZOOM_OFFSET,
    zoomBy: (delta) => map.easeTo({ zoom: map.getZoom() + delta, duration: 250 }),
    onTap(handler) {
      tapHandler = handler;
    },
    project(point) {
      const { x, y } = map.project(toLngLat(point));
      return [x, y];
    },
    onViewChange(handler) {
      map.on("moveend", handler);
      return () => {
        if (!destroyed) map.off("moveend", handler);
      };
    },
    setMapType() {
      // OpenFreeMap hat keine Satellitenbilder.
    },
    setTilt(degrees) {
      tilt = Math.max(0, Math.min(degrees, 60));
      ensureBuildings();
      if (houseList.length > 0) scheduleHouses();
      map.jumpTo({ pitch: tilt });
    },
    houses(list, handlers) {
      houseList = list;
      // Neue Empfaenger hoeren den Stand einmal, auch wenn er gleich geblieben ist.
      if (handlers !== houseHandlers) matchedIds = null;
      houseHandlers = handlers;
      installHouses();
      scheduleHouses();
    },
    setDark(isDark) {
      if (isDark === currentDark) return;
      currentDark = isDark;
      map.setStyle(styleFor(isDark));
    },
    resize: () => map.resize(),
    destroy() {
      destroyed = true;
      window.clearTimeout(houseTimer);
      popup?.remove();
      map.remove();
    },
  };
}

/* ------------------------------- Hilfen -------------------------------- */

function toLngLat([lat, lng]: LatLng): [number, number] {
  return [lng, lat];
}

/**
 * Aussenringe gegen den Uhrzeigersinn, Loecher mit ihm (wie GeoJSON es will).
 * Erst dann zeigt ein positiver line-offset verlaesslich ins Innere.
 */
function orient(ring: [number, number][], outer: boolean): [number, number][] {
  let sum = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    sum += (ring[j][0] - ring[i][0]) * (ring[j][1] + ring[i][1]);
  }
  const counterClockwise = sum > 0;
  return counterClockwise === outer ? ring : [...ring].reverse();
}

function closeRing(ring: [number, number][]): [number, number][] {
  if (ring.length === 0) return ring;
  const [first, last] = [ring[0], ring[ring.length - 1]];
  return first[0] === last[0] && first[1] === last[1] ? ring : [...ring, first];
}

function shapeHandler(options: ShapeOptions): Handler | null {
  if (!options.onClick && !options.title) return null;
  return { kind: "shape", onClick: options.onClick, title: options.title, subtitle: options.subtitle };
}

function shapeProps(options: ShapeOptions, key: string, fillOpacity: number) {
  const weight = options.weight ?? 2;
  return {
    key,
    color: options.color,
    weight,
    fillOpacity,
    dashed: Boolean(options.dashed),
    offset: options.inset ? weight / 2 : 0,
  };
}

function dotProps(options: DotOptions, key: string) {
  return {
    key,
    color: options.color,
    radius: options.radius,
    opacity: options.opacity ?? 0.95,
    stroke: options.ring ? (options.ringWidth ?? 1.5) : 0,
    strokeColor: options.ringColor ?? "#ffffff",
  };
}
