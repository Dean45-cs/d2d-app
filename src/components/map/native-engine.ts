/**
 * Die echte Apple-Karte (MapKit) in der iPad-/iPhone-App.
 *
 * Die Karte ist kein Teil der Webseite: Sie liegt nativ HINTER der
 * Web-Ansicht, genau unter dem Container dieser Karte. Damit man sie sieht,
 * werden der Container und alles darueber durchsichtig (holeFor); die
 * Bedienelemente der Seite (Knoepfe, Filter, Blaetter) bleiben darueber und
 * bedienbar. Wo nichts von der Seite liegt, gehen Finger direkt an die Karte -
 * welche Stellen das sind, misst touchMap() und meldet es der App.
 *
 * Gegenueber den Web-Karten: von iOS selbst gezeichnet (fluessig, sparsam,
 * echtes 3D mit Gebaeuden), braucht keinen Schluessel und kein Netz fuer
 * bereits geladene Gegenden. Gegenstueck: ios/App/App/Native/AppMapPlugin.swift.
 */

import { nativePlugin, type PluginListenerHandle } from "@/lib/native-bridge";
import { ACTIVITY_EVENT } from "@/lib/power";
import type {
  DotOptions,
  FitOptions,
  LatLng,
  MapEngine,
  MapLayer,
  MapStart,
  MapType,
  MarkerHandle,
  MarkerOptions,
  NativeMarkerSpec,
  PolygonPoints,
  ShapeOptions,
} from "./types";
import { ringsOf } from "./types";

/* ============================== Bruecke =================================== */

type Rect = [number, number, number, number];

interface MapEvent {
  id: string;
  type: "ready" | "view" | "tap" | "shape" | "marker" | "action" | "drag";
  key?: string;
  index?: number;
  point?: LatLng;
  center?: LatLng;
  zoom?: number;
  /** Bei "view": ein Finger hat die Karte bewegt */
  user?: boolean;
}

interface AppMapPlugin {
  create(options: Record<string, unknown>): Promise<{ zoom: number }>;
  update(options: Record<string, unknown>): Promise<void>;
  apply(options: { id: string; ops: Op[] }): Promise<void>;
  destroy(options: { id: string }): Promise<void>;
  reset(): Promise<void>;
  addListener(event: "map", listener: (event: MapEvent) => void): Promise<PluginListenerHandle>;
}

type Op = Record<string, unknown> & { op: string };

export function nativeMapAvailable(): boolean {
  return mapPlugin() !== null;
}

function mapPlugin(): AppMapPlugin | null {
  return nativePlugin<AppMapPlugin>("AppMap");
}

/*
 * Ein Abnehmer fuer alle Karten: die Ereignisse tragen die Kennung der Karte.
 * Beim ersten Laden der Seite raeumt die App Karten einer vorigen Seite weg
 * (nach einem Neuladen wuesste niemand mehr von ihnen).
 */
const handlers = new Map<string, (event: MapEvent) => void>();
let listening: Promise<unknown> | null = null;

function listen(plugin: AppMapPlugin): Promise<unknown> {
  listening ??= plugin
    .reset()
    .catch(() => undefined)
    .then(() => plugin.addListener("map", (event) => handlers.get(event.id)?.(event)));
  return listening;
}

/* ============================== Farben ==================================== */

let probe: HTMLElement | null = null;
const colorCache = new Map<string, string>();
let cacheLook = "";

/** Was neben Hell/Dunkel die Farben der Seite bestimmt: Akzentfarbe, neue Marke, Toenung, Kontrast. */
function look(): string {
  const { accent = "", brand = "", tint = "", contrast = "" } = document.documentElement.dataset;
  return `${accent}|${brand}|${tint}|${contrast}`;
}

/**
 * Jede CSS-Farbe (auch var(--accent), color-mix) als #RRGGBBAA - so liest sie
 * die App ohne eigenen CSS-Parser. Beim Wechsel Hell/Dunkel leert setDark den
 * Speicher, bei neuer Farbe oder Marke (Einstellungen) leert er sich selbst.
 */
export function nativeColor(css: string | undefined, fallback = "#00000000"): string {
  if (!css) return fallback;
  const current = look();
  if (current !== cacheLook) {
    colorCache.clear();
    cacheLook = current;
  }
  const cached = colorCache.get(css);
  if (cached) return cached;
  probe ??= Object.assign(document.createElement("span"), { hidden: true });
  if (!probe.isConnected) document.body.appendChild(probe);
  probe.style.color = "";
  probe.style.color = css;
  const resolved = getComputedStyle(probe).color;
  const match = resolved.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)/);
  let result = fallback;
  if (match) {
    const alphaText = match[4];
    const alpha =
      alphaText === undefined ? 1 : alphaText.endsWith("%") ? parseFloat(alphaText) / 100 : parseFloat(alphaText);
    const hex = (value: number) =>
      Math.max(0, Math.min(255, Math.round(value)))
        .toString(16)
        .padStart(2, "0");
    result = `#${hex(+match[1])}${hex(+match[2])}${hex(+match[3])}${hex(alpha * 255)}`;
  } else if (/^#[0-9a-f]{6}$/i.test(resolved)) {
    result = `${resolved}ff`;
  }
  colorCache.set(css, result);
  return result;
}

/** Farbe mit eigener Deckkraft (Flaechen, halbdurchsichtige Punkte). */
function withAlpha(hex: string, alpha: number): string {
  const base = parseInt(hex.slice(7, 9) || "ff", 16) / 255;
  const value = Math.max(0, Math.min(255, Math.round(base * alpha * 255)));
  return `${hex.slice(0, 7)}${value.toString(16).padStart(2, "0")}`;
}

/* ============================== Aussehen ================================== */

const imageCache = new Map<string, Promise<string | null>>();

/** Profilbild als Daten fuer die App - geladen mit der Anmeldung der Seite. */
function imageData(url: string): Promise<string | null> {
  let pending = imageCache.get(url);
  if (!pending) {
    pending = fetch(url, { credentials: "same-origin" })
      .then((response) => (response.ok ? response.blob() : null))
      .then(
        (blob) =>
          blob &&
          new Promise<string | null>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(typeof reader.result === "string" ? reader.result.split(",")[1] ?? null : null);
            reader.onerror = () => resolve(null);
            reader.readAsDataURL(blob);
          }),
      )
      .catch(() => null);
    imageCache.set(url, pending);
  }
  return pending;
}

function resolveSpec(spec: NativeMarkerSpec): Record<string, unknown> {
  return {
    ...spec,
    image: undefined,
    fill: nativeColor(spec.fill),
    stroke: spec.stroke ? nativeColor(spec.stroke) : undefined,
    ring: spec.ring ? nativeColor(spec.ring) : undefined,
    halo: spec.halo ? nativeColor(spec.halo) : undefined,
    textColor: spec.textColor ? nativeColor(spec.textColor) : undefined,
  };
}

function dotSpec(options: DotOptions): NativeMarkerSpec {
  const size = options.radius * 2;
  const ringWidth = options.ring || options.ringColor ? (options.ringWidth ?? 2) : 0;
  return {
    shape: "circle",
    size: [size, size],
    fill: options.color,
    stroke: ringWidth ? (options.ringColor ?? "#ffffff") : undefined,
    strokeWidth: ringWidth || undefined,
    shadow: Boolean(options.ring),
  };
}

/* ======================= Loch in die Seite schneiden ====================== */

/*
 * Damit die Karte unter der Seite zu sehen ist, darf zwischen ihr und dem
 * Betrachter nichts Deckendes liegen: der Container und jeder Vorfahre bis
 * <html> verlieren ihren Hintergrund, solange eine Karte offen ist. Die Farbe
 * dahinter malt die App nach (backdrops) - die Seite sieht aus wie vorher.
 */
const cleared = new Map<HTMLElement, { count: number; value: string; priority: string }>();

interface Backdrop {
  rect: Rect;
  color: string;
  radius: number;
}

function opaqueBackground(element: HTMLElement): string | null {
  const color = getComputedStyle(element).backgroundColor;
  if (!color || color === "transparent" || /rgba\([^)]*,\s*0\)$/.test(color) || /\/\s*0\)$/.test(color)) return null;
  return color;
}

/** Hintergruende wegnehmen; liefert, was die App dahinter malen soll (von aussen nach innen). */
function holeFor(container: HTMLElement): { backdrops: Backdrop[]; root: string; release: () => void } {
  const chain: HTMLElement[] = [];
  for (let node: HTMLElement | null = container; node; node = node.parentElement) chain.push(node);

  const backdrops: Backdrop[] = [];
  let root = "";
  for (const element of chain) {
    const color = opaqueBackground(element);
    if (color && (element === document.documentElement || element === document.body)) {
      root ||= nativeColor(color);
    } else if (color && element !== container) {
      const box = element.getBoundingClientRect();
      backdrops.unshift({
        rect: [box.left, box.top, box.width, box.height],
        color: nativeColor(color),
        radius: parseFloat(getComputedStyle(element).borderTopLeftRadius) || 0,
      });
    }
    const entry = cleared.get(element);
    if (entry) entry.count += 1;
    else {
      cleared.set(element, {
        count: 1,
        value: element.style.getPropertyValue("background-color"),
        priority: element.style.getPropertyPriority("background-color"),
      });
      element.style.setProperty("background-color", "transparent", "important");
    }
  }
  root ||= nativeColor(getComputedStyle(document.body).backgroundColor, "#f2f2f7ff");

  return {
    backdrops,
    root,
    release() {
      for (const element of chain) {
        const entry = cleared.get(element);
        if (!entry) continue;
        entry.count -= 1;
        if (entry.count > 0) continue;
        cleared.delete(element);
        if (entry.value) element.style.setProperty("background-color", entry.value, entry.priority);
        else element.style.removeProperty("background-color");
      }
    },
  };
}

/** Abgerundete Ecken: vom Container selbst oder vom Rahmen, der ihn beschneidet. */
function cornerRadius(container: HTMLElement): number {
  const box = container.getBoundingClientRect();
  for (let node: HTMLElement | null = container; node; node = node.parentElement) {
    const style = getComputedStyle(node);
    const radius = parseFloat(style.borderTopLeftRadius) || 0;
    if (node !== container && style.overflow === "visible") continue;
    const rect = node.getBoundingClientRect();
    const same =
      Math.abs(rect.left - box.left) < 1.5 &&
      Math.abs(rect.top - box.top) < 1.5 &&
      Math.abs(rect.width - box.width) < 1.5 &&
      Math.abs(rect.height - box.height) < 1.5;
    if (!same) break;
    if (radius > 0) return radius;
  }
  return 0;
}

/** Steht die Karte fest im Fenster (position: fixed)? Dann rollt sie nicht mit der Seite. */
function pinned(container: HTMLElement): boolean {
  for (let node: HTMLElement | null = container; node; node = node.parentElement) {
    if (getComputedStyle(node).position === "fixed") return true;
  }
  return false;
}

/* ======================== Wo Finger an die Karte duerfen ================== */

/**
 * Welche Teile der Karte die Seite verdeckt (Knoepfe, Filter, Blaetter,
 * Kopfzeile) - als Rechtecke relativ zur Karte. Gemessen wird mit
 * elementFromPoint im Raster: das beruecksichtigt Ebenen, Durchsichtigkeit und
 * pointer-events genau wie der Browser selbst.
 */
function coveredRects(container: HTMLElement, box: DOMRect, step = 14): Rect[] {
  const found = new Map<Element, Rect>();
  const left = Math.max(0, box.left);
  const top = Math.max(0, box.top);
  const right = Math.min(window.innerWidth, box.right);
  const bottom = Math.min(window.innerHeight, box.bottom);
  for (let y = top + step / 2; y < bottom; y += step) {
    for (let x = left + step / 2; x < right; x += step) {
      const hit = document.elementFromPoint(x, y);
      if (!hit || hit === container || found.has(hit)) continue;
      // Liegt der Treffer ueber der Karte - oder ist es etwas, das die Karte umgibt?
      if (hit.contains(container)) continue;
      const rect = hit.getBoundingClientRect();
      found.set(hit, [rect.left - box.left, rect.top - box.top, rect.width, rect.height]);
    }
  }
  return [...found.values()];
}

/* ============================== Motor ===================================== */

let nextId = 0;

interface MarkerEntry {
  options: MarkerOptions | DotOptions;
  dot: boolean;
}

export async function createNativeMapEngine(
  container: HTMLElement,
  start: MapStart,
  options: { dark: boolean; tilt: number; saving: boolean; type: MapType },
): Promise<MapEngine> {
  const plugin = mapPlugin();
  if (!plugin) throw new Error("Die App bringt keine Apple-Karte mit");
  await listen(plugin);

  const id = `map-${++nextId}`;
  let destroyed = false;
  let zoom = start.zoom;
  let tapHandler: ((point: LatLng) => void) | null = null;
  const viewHandlers = new Set<() => void>();
  const shapes = new Map<string, ShapeOptions>();
  const markers = new Map<string, MarkerEntry>();
  let keySeq = 0;
  let layerSeq = 0;

  /* ---------- Auftraege sammeln: eine Bruecken-Nachricht je Durchlauf ---------- */
  let queue: Op[] = [];
  let scheduled = false;
  const send = (op: Op) => {
    if (destroyed) return;
    queue.push(op);
    if (scheduled) return;
    scheduled = true;
    queueMicrotask(() => {
      scheduled = false;
      const ops = queue;
      queue = [];
      if (ops.length > 0 && !destroyed) void plugin.apply({ id, ops }).catch((error) => console.error("[karte]", error));
    });
  };

  /* ---------- Lage auf dem Bildschirm, Loch, verdeckte Stellen ---------- */
  container.dataset.nativeMap = "";
  container.closest(".map-view")?.setAttribute("data-native", "");
  let hole = holeFor(container);

  /*
   * Die Lage ist billig und geht beim Rollen jedes Bild an die App. Die
   * verdeckten Stellen kosten ein paar Tausend Abfragen - die nur, wenn sich
   * an der Seite etwas getan hat (gebuendelt, siehe later).
   */
  const measure = (full: boolean) => {
    const box = container.getBoundingClientRect();
    const visible = box.width > 0 && box.height > 0 && container.offsetParent !== null;
    return {
      id,
      frame: [box.left, box.top, box.width, box.height] as Rect,
      scrollY: window.scrollY,
      radius: cornerRadius(container),
      visible,
      ...(full
        ? {
            blockers: visible ? coveredRects(container, box) : [],
            backdrops: hole.backdrops,
            root: hole.root,
            fixed: pinned(container),
          }
        : {}),
    };
  };

  const first = measure(true);
  const created = await plugin.create({
    ...first,
    center: start.center,
    zoom: start.zoom,
    dark: options.dark,
    tilt: options.saving ? 0 : options.tilt,
    flat: options.saving,
    type: options.saving ? "standard" : options.type,
  });
  zoom = created.zoom ?? zoom;

  // Lage nachfuehren: beim Rollen jedes Bild, alles andere gebuendelt nach Aenderungen.
  let frame = 0;
  let slow: ReturnType<typeof setTimeout> | undefined;
  const push = () => {
    frame = 0;
    if (!destroyed) void plugin.update(measure(false)).catch(() => undefined);
  };
  const soon = () => {
    if (!frame) frame = requestAnimationFrame(push);
  };
  const full = () => {
    if (!destroyed) void plugin.update(measure(true)).catch(() => undefined);
  };
  const later = () => {
    clearTimeout(slow);
    slow = setTimeout(full, 120);
  };
  const onScroll = () => {
    soon();
    later();
  };
  const onResize = () => {
    soon();
    later();
  };
  const resizeObserver = new ResizeObserver(onResize);
  resizeObserver.observe(container);
  const mutations = new MutationObserver(later);
  mutations.observe(document.body, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ["class", "style", "hidden", "open", "data-state"],
  });
  window.addEventListener("scroll", onScroll, { capture: true, passive: true });
  window.addEventListener("resize", onResize);
  document.addEventListener("transitionend", later, true);
  document.addEventListener("animationend", later, true);

  /* ---------- Ereignisse aus der App ---------- */
  handlers.set(id, (event) => {
    // Finger auf der Karte sind Bedienung - die Seite sieht sie sonst nicht (whileActive).
    if (event.type !== "ready" && (event.type !== "view" || event.user)) window.dispatchEvent(new Event(ACTIVITY_EVENT));
    switch (event.type) {
      case "view":
        if (event.zoom !== undefined) zoom = event.zoom;
        viewHandlers.forEach((handler) => handler());
        break;
      case "tap":
        if (event.point) tapHandler?.(event.point);
        break;
      case "shape":
        if (event.key) shapes.get(event.key)?.onClick?.();
        break;
      case "marker":
        if (event.key) markers.get(event.key)?.options.onClick?.();
        break;
      case "drag": {
        const entry = event.key ? markers.get(event.key) : undefined;
        if (entry && !entry.dot && event.point) (entry.options as MarkerOptions).onDragEnd?.(event.point);
        break;
      }
      case "action": {
        const entry = event.key ? markers.get(event.key) : undefined;
        const action = entry?.dot ? (entry.options as DotOptions).actions?.[event.index ?? -1] : undefined;
        if (!action) break;
        // Fremde Adressen gibt die App an Safari bzw. Karten weiter.
        if (action.external) window.open(action.href, "_blank");
        else window.location.assign(action.href);
        break;
      }
    }
  });

  /* ---------- Ebenen ---------- */
  const layer = (): MapLayer => {
    const name = `l${++layerSeq}`;
    send({ op: "layer", layer: name });
    const owned = new Set<string>();
    const key = () => {
      const value = `${name}.${++keySeq}`;
      owned.add(value);
      return value;
    };

    const shape = (kind: "polygon" | "line", rings: LatLng[][], shapeOptions: ShapeOptions) => {
      const k = key();
      if (shapeOptions.onClick) shapes.set(k, shapeOptions);
      const stroke = nativeColor(shapeOptions.color);
      send({
        op: kind,
        layer: name,
        key: k,
        rings,
        stroke,
        fill: withAlpha(stroke, shapeOptions.fillOpacity ?? 0.12),
        width: shapeOptions.weight ?? 2,
        dashed: Boolean(shapeOptions.dashed),
        tap: Boolean(shapeOptions.onClick),
      });
    };

    const place = (point: LatLng, spec: NativeMarkerSpec, entry: MarkerEntry, priority: number) => {
      const k = key();
      markers.set(k, entry);
      const o = entry.options;
      const actions = entry.dot ? (o as DotOptions).actions : undefined;
      send({
        op: "marker",
        layer: name,
        key: k,
        point,
        spec: resolveSpec(spec),
        title: o.title,
        subtitle: o.subtitle,
        actions: actions?.map((action) => ({ label: action.label, primary: Boolean(action.primary) })),
        tap: Boolean(o.onClick),
        draggable: !entry.dot && Boolean((o as MarkerOptions).draggable),
        priority,
      });
      if (spec.image) {
        void imageData(spec.image).then((data) => {
          if (data && markers.has(k)) send({ op: "image", key: k, data });
        });
      }
      return k;
    };

    return {
      clear() {
        send({ op: "clear", layer: name });
        for (const k of owned) {
          shapes.delete(k);
          markers.delete(k);
        }
        owned.clear();
      },
      polygon(points: PolygonPoints, shapeOptions: ShapeOptions) {
        shape("polygon", ringsOf(points), shapeOptions);
      },
      line(points: LatLng[], shapeOptions: ShapeOptions) {
        shape("line", [points], { ...shapeOptions, fillOpacity: 0 });
      },
      dot(point: LatLng, dotOptions: DotOptions) {
        const spec = dotSpec(dotOptions);
        if (dotOptions.opacity !== undefined && dotOptions.opacity < 1) {
          spec.fill = withAlpha(nativeColor(dotOptions.color), dotOptions.opacity);
        }
        place(point, spec, { options: dotOptions, dot: true }, 0);
      },
      marker(point: LatLng, markerOptions: MarkerOptions): MarkerHandle {
        const [w, h] = markerOptions.size;
        const spec: NativeMarkerSpec = markerOptions.native ?? {
          shape: "circle",
          size: [Math.min(w, h, 16), Math.min(w, h, 16)],
          fill: "var(--accent)",
          stroke: "#ffffff",
          strokeWidth: 2,
        };
        const k = place(point, spec, { options: markerOptions, dot: false }, markerOptions.priority ?? 0);
        return {
          setVisible(visible: boolean) {
            send({ op: "visible", key: k, visible });
          },
          declutter(rank: number) {
            send({ op: "declutter", key: k, rank });
          },
        };
      },
    };
  };

  /* ---------- Schnittstelle ---------- */
  const engine: MapEngine = {
    provider: "apple-native",
    canSwitchType: true,
    declutters: true,
    layer,
    setView(point, nextZoom, animate = false) {
      zoom = nextZoom;
      send({ op: "view", center: point, zoom: nextZoom, animate });
    },
    fit(points: LatLng[], fitOptions: FitOptions = {}) {
      if (points.length === 0) return;
      send({
        op: "fit",
        points,
        padding: fitOptions.padding ?? 32,
        maxZoom: fitOptions.maxZoom ?? 18,
        animate: fitOptions.animate ?? false,
      });
    },
    zoom: () => zoom,
    zoomBy(delta) {
      zoom += delta;
      send({ op: "zoomBy", delta });
    },
    onTap(handler) {
      tapHandler = handler;
      send({ op: "tapping", on: Boolean(handler) });
    },
    // Nur fuer Abstaende (declutter.ts macht die Karte selbst): flache Mercator-Rechnung.
    project(point) {
      const scale = 256 * 2 ** zoom;
      const x = ((point[1] + 180) / 360) * scale;
      const sin = Math.sin((point[0] * Math.PI) / 180);
      const y = (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * scale;
      return [x, y];
    },
    onViewChange(handler) {
      viewHandlers.add(handler);
      return () => viewHandlers.delete(handler);
    },
    setMapType(type) {
      send({ op: "type", type });
    },
    setTilt(degrees) {
      send({ op: "tilt", degrees: Math.max(0, Math.min(degrees, 70)) });
    },
    setDark(dark) {
      colorCache.clear();
      send({ op: "dark", dark });
      // Die Seite hat jetzt andere Farben: das Nachgemalte dahinter auch.
      hole.release();
      hole = holeFor(container);
      later();
    },
    resize: onResize,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      handlers.delete(id);
      resizeObserver.disconnect();
      mutations.disconnect();
      clearTimeout(slow);
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("resize", onResize);
      document.removeEventListener("transitionend", later, true);
      document.removeEventListener("animationend", later, true);
      hole.release();
      delete container.dataset.nativeMap;
      container.closest(".map-view")?.removeAttribute("data-native");
      void plugin.destroy({ id }).catch(() => undefined);
    },
  };
  return engine;
}
