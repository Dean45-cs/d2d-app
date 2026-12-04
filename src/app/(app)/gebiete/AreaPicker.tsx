"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { circleToArea, type LatLng } from "@/lib/geo/area";
import {
  boundsOverlap,
  intersect,
  labelPoint,
  normalize,
  resolveOverlaps,
  shapeBounds,
  shapeSqm,
  subtract,
  toShape,
  type Shape,
} from "@/lib/geo/shape";
import { cssColor } from "@/components/map-colors";
import { MapView } from "@/components/map/MapView";
import { declutter, type Placeable } from "@/components/map/declutter";
import { badgeMarker, handleMarker, labelMarker } from "@/components/map/markers";
import type { MapEngine, MapLayer } from "@/components/map/types";
import { InlineError, plural, Segmented } from "@/components/ui";
import { IconCircleArea, IconCrosshair, IconPin, IconPolygonArea, IconSearch } from "@/components/icons";
import { locator } from "@/lib/geolocation";

export interface ExistingArea {
  id: number;
  name: string;
  area: Shape;
}

/** Eine gefundene Strasse, wie sie in der Vorschau erscheint. */
export interface OverlayStreet {
  name: string;
  points: LatLng[];
  center: LatLng | null;
  /** Farbe des Pakets; null = nicht ausgewaehlt und deshalb blass. */
  color: string | null;
}

/** Umriss eines Teilgebiets mit seiner Nummer. */
export interface OverlayPlot {
  label: string;
  area: Shape;
  color: string;
}

interface Props {
  /**
   * Meldet die Flaeche nach oben - schon ohne die vergebenen Gebiete.
   * null, solange nichts markiert ist (oder alles schon vergeben ist).
   */
  onAreaChange: (area: Shape | null) => void;
  /** Schon vergebene Gebiete: werden gezeigt und aus der Auswahl ausgespart. */
  existing?: ExistingArea[];
  /** Bisherige Flaeche beim Neuzeichnen - nur zur Orientierung, wird nicht ausgespart. */
  previous?: Shape | null;
  /** Gefundene Strassen samt Hausnummern als Vorschau. */
  overlay?: OverlayStreet[];
  /** Umrisse der Teilgebiete beim Aufteilen. */
  plots?: OverlayPlot[];
  /** Strasse, auf die die Karte springt (Name aus overlay). */
  focus?: string | null;
  /** Startausschnitt der Karte. */
  start?: { lat: number; lng: number; zoom: number };
}

type Mode = "circle" | "polygon";

const DEFAULT_START = { lat: 51.2, lng: 10.4, zoom: 6 };
const RADIUS_STEPS = [150, 250, 400, 600, 800, 1200, 1600, 2000];
/** Ecken des Umkreises - rund genug fuers Auge, wenige genug fuer die Strassenabfrage. */
const CIRCLE_STEPS = 48;

/**
 * Karte zum Abstecken eines Gebiets.
 *
 * Zwei Wege, beide mit dem Daumen bedienbar:
 *  - Umkreis: einmal auf die Karte tippen, Groesse ueber den Regler
 *  - Fläche: Ecke fuer Ecke antippen, Punkte lassen sich nachziehen
 *
 * Sind die Strassen geladen, liegen die gefundenen Hausnummern als Punkte auf
 * der Karte - man sieht also vor dem Speichern, wie viel Substanz das Gebiet hat.
 *
 * Schon vergebene Gebiete werden aus der Auswahl ausgespart: Man darf grosszuegig
 * ueber sie hinweg zeichnen, das neue Gebiet endet trotzdem an ihrer Grenze.
 */
export function AreaPicker({
  onAreaChange,
  existing = [],
  previous = null,
  overlay = [],
  plots = [],
  focus = null,
  start,
}: Props) {
  const [engine, setEngine] = useState<MapEngine | null>(null);
  // Drei Ebenen uebereinander: vergebene Gebiete, Vorschau, eigene Auswahl.
  const [layers, setLayers] = useState<{
    existing: MapLayer;
    overlay: MapLayer;
    draw: MapLayer;
  } | null>(null);

  const [mode, setMode] = useState<Mode>("circle");
  const [center, setCenter] = useState<LatLng | null>(null);
  const [radius, setRadius] = useState(600);
  const [points, setPoints] = useState<LatLng[]>([]);

  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<Array<{ label: string; lat: number; lng: number }>>([]);
  const [searching, setSearching] = useState(false);
  const [hint, setHint] = useState<string | null>(null);

  // Klick-Handler laufen ausserhalb von React - der aktuelle Modus kommt aus Refs.
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const changeRef = useRef(onAreaChange);
  changeRef.current = onAreaChange;

  /* ------------------------------ Karte bauen ----------------------------- */

  const mapStart = useMemo(
    () => ({
      center: [start?.lat ?? DEFAULT_START.lat, start?.lng ?? DEFAULT_START.lng] as LatLng,
      zoom: start?.zoom ?? DEFAULT_START.zoom,
    }),
    // Nur der erste Ausschnitt zaehlt - danach bewegt sich die Karte selbst.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => {
    if (!engine) {
      setLayers(null);
      return;
    }
    setLayers({ existing: engine.layer(), overlay: engine.layer(), draw: engine.layer() });
    engine.onTap((point) => {
      if (modeRef.current === "circle") {
        setCenter(point);
        // Aus der Uebersichtshoehe heraus waere der Umkreis reine Glueckssache.
        if (engine.zoom() < 13) engine.setView(point, 15);
      } else {
        setPoints((prev) => (prev.length >= 60 ? prev : [...prev, point]));
      }
    });
    return () => engine.onTap(null);
  }, [engine]);

  /* -------------------- Flaeche aus der Eingabe ableiten ------------------- */

  /** So wie gezeichnet - Ueberkreuzungen schon aufgeloest. */
  const drawn = useMemo<Shape | null>(() => {
    if (mode === "circle") return center ? toShape(circleToArea(center, radius, CIRCLE_STEPS)) : null;
    const shape = points.length >= 3 ? normalize(toShape(points)) : [];
    return shape.length > 0 ? shape : null;
  }, [mode, center, radius, points]);

  const taken = useMemo(() => existing.map((item) => item.area), [existing]);

  /** Was davon frei ist - das wird das Gebiet. */
  const area = useMemo<Shape | null>(() => {
    if (!drawn) return null;
    const free = subtract(drawn, taken);
    return free.length > 0 ? free : null;
  }, [drawn, taken]);

  /** Wie viele vergebene Gebiete die Zeichnung beruehrt. */
  const spared = useMemo(() => {
    if (!drawn) return 0;
    const bounds = shapeBounds(drawn);
    return taken.filter(
      (other) => boundsOverlap(bounds, shapeBounds(other)) && intersect(drawn, other).length > 0,
    ).length;
  }, [drawn, taken]);

  useEffect(() => {
    changeRef.current(area);
  }, [area]);

  /* ------------------------------- Zeichnen ------------------------------- */

  // Bereits vergebene Gebiete als Hintergrund - mit Namen, damit klar ist, wem
  // sie gehoeren. Ueberschneiden sie sich (aeltere Daten), zeigt jede Stelle
  // nur eines davon.
  const existingPieces = useMemo(() => resolveOverlaps(taken), [taken]);

  useEffect(() => {
    const layer = layers?.existing;
    if (!engine || !layer) return;
    const muted = cssColor("--ink-muted", "#5b6b82");
    const labels: Placeable[] = [];

    existing.forEach((item, index) => {
      const piece = existingPieces[index].length > 0 ? existingPieces[index] : item.area;
      for (const polygon of piece) {
        layer.polygon(polygon, {
          color: muted,
          weight: 1.5,
          dashed: true,
          fillOpacity: 0.1,
          title: `Schon vergeben: ${item.name}`,
        });
      }
      const label = labelPoint(piece);
      if (label) {
        const marker = labelMarker(item.name);
        labels.push({
          point: label.point,
          size: marker.size,
          rank: label.room,
          handle: layer.marker(label.point, marker),
        });
      }
    });

    if (previous) {
      const brand = cssColor("--ink-2", "#3c3c43");
      for (const polygon of previous) {
        layer.polygon(polygon, { color: brand, weight: 1.5, dashed: true, fillOpacity: 0 });
      }
    }

    const stopDeclutter = declutter(engine, labels);
    return () => {
      stopDeclutter();
      layer.clear();
    };
  }, [engine, layers, existing, existingPieces, previous]);

  // Gefundene Hausnummern und Teilgebiete
  useEffect(() => {
    const layer = layers?.overlay;
    if (!layer) return;
    const muted = cssColor("--ink-muted", "#5b6b82");

    // Die Teilflaechen stossen lueckenlos aneinander. Welche Strassen zu welchem
    // Paket gehoeren, sagen die farbigen Punkte - der Umriss bleibt zurueckhaltend.
    for (const plot of plots) {
      for (const polygon of plot.area) {
        layer.polygon(polygon, {
          color: plot.color,
          weight: 2,
          inset: true,
          fillOpacity: 0.08,
        });
      }
    }

    for (const street of overlay) {
      const chosen = street.color !== null;
      for (const point of street.points) {
        layer.dot(point, {
          color: chosen ? street.color! : muted,
          radius: chosen ? 3.5 : 2.5,
          opacity: chosen ? 0.9 : 0.3,
        });
      }
    }

    // Die Zahl im Kreis ist die eigentliche Kennzeichnung - Farbe allein
    // reicht nicht, wenn jemand Farben schlecht unterscheidet.
    for (const plot of plots) {
      const label = labelPoint(plot.area);
      if (label) layer.marker(label.point, { ...badgeMarker(plot.color, plot.label), priority: 2 });
    }
    return () => layer.clear();
  }, [layers, overlay, plots]);

  // Auf eine Strasse springen, wenn sie in der Liste angetippt wird. Nur beim
  // Antippen - nicht bei jeder neuen Aufteilung, waehrend die Karte verborgen ist.
  const overlayRef = useRef(overlay);
  overlayRef.current = overlay;
  useEffect(() => {
    if (!engine || !focus) return;
    const street = overlayRef.current.find((s) => s.name === focus);
    const target = street?.center ?? street?.points[0] ?? null;
    if (!target) return;
    // Die Karte kann gerade erst wieder sichtbar geworden sein (Schritt zurueck):
    // erst neu vermessen, sonst rechnet sie mit der Groesse 0.
    engine.resize();
    engine.setView(target, Math.max(engine.zoom(), 16));
  }, [engine, focus]);

  // Aktuelle Auswahl samt Eckpunkten
  useEffect(() => {
    const layer = layers?.draw;
    if (!layer) return;

    const brand = cssColor("--accent", "#1f9d4c");
    // Beim Aufteilen zeigen die Teilflaechen selbst, was dazugehoert.
    const filled = plots.length === 0;

    // Beruehrt die Zeichnung vergebene Gebiete, liegt sie nur noch als feine
    // Linie da - gefuellt ist, was wirklich zum neuen Gebiet wird.
    if (drawn && spared > 0) {
      for (const polygon of drawn) {
        layer.polygon(polygon, { color: brand, weight: 1.5, dashed: true, fillOpacity: 0 });
      }
    }
    for (const polygon of area ?? []) {
      layer.polygon(polygon, {
        color: brand,
        weight: filled ? 2.5 : 1.5,
        fillOpacity: filled ? 0.14 : 0,
      });
    }

    if (mode === "circle" && center) {
      layer.marker(center, {
        ...handleMarker(brand, 18),
        draggable: true,
        priority: 3,
        onDragEnd: (point) => setCenter(point),
      });
    } else if (mode === "polygon" && points.length > 0) {
      // Noch keine Flaeche (zu wenige Ecken): die bisherigen Ecken verbinden.
      if (!drawn && points.length >= 2) {
        layer.line(points, { color: brand, weight: 2.5, dashed: true });
      }
      points.forEach((point, index) => {
        layer.marker(point, {
          ...handleMarker(brand, 14),
          draggable: true,
          priority: 3,
          onDragEnd: (moved) =>
            setPoints((prev) => prev.map((old, i) => (i === index ? moved : old))),
        });
      });
    }
    return () => layer.clear();
  }, [layers, mode, center, points, drawn, area, spared, plots.length]);

  /* ------------------------------- Aktionen ------------------------------- */

  const flyTo = useCallback(
    (lat: number, lng: number, zoom: number) => engine?.setView([lat, lng], zoom),
    [engine],
  );

  async function search() {
    if (query.trim().length < 3) {
      setHint("Bitte mindestens drei Zeichen eingeben.");
      return;
    }
    setSearching(true);
    setHint(null);
    setHits([]);
    try {
      const response = await fetch("/api/geo/search", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ query }),
      });
      const data = await response.json();
      if (!response.ok) {
        setHint(data.error ?? "Die Ortssuche hat nicht geklappt.");
        return;
      }
      if (data.results.length === 0) {
        setHint("Nichts gefunden. Versuch es mit PLZ und Ort, z. B. „44135 Dortmund“.");
        return;
      }
      setHits(data.results);
      const first = data.results[0];
      flyTo(first.lat, first.lng, 15);
    } catch {
      setHint("Die Ortssuche ist nicht erreichbar.");
    } finally {
      setSearching(false);
    }
  }

  function locate() {
    const geo = locator();
    if (!geo) {
      setHint("Dieses Gerät gibt den Standort nicht frei.");
      return;
    }
    setHint(null);
    geo.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        flyTo(latitude, longitude, 16);
        if (modeRef.current === "circle") setCenter([latitude, longitude]);
      },
      () => setHint("Standort nicht verfügbar – bitte die Freigabe im Browser erlauben."),
      { enableHighAccuracy: true, timeout: 8000 },
    );
  }

  function reset() {
    setCenter(null);
    setPoints([]);
    setHint(null);
  }

  const size = area ? shapeSqm(area) / 1_000_000 : 0;
  const sizeLabel = `${size.toFixed(2).replace(".", ",")} km²`;

  return (
    <div className="space-y-4">
      {/* ------------------------------ Ortssuche ----------------------------- */}
      <div className="flex gap-2">
        <label className="relative min-w-0 flex-1">
          <IconSearch className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
          <input
            className="field field-search pl-12"
            placeholder="Ort oder PLZ"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              // Enter sucht - und darf auf keinen Fall das Gebiet anlegen.
              if (e.key === "Enter") {
                e.preventDefault();
                void search();
              }
            }}
            enterKeyHint="search"
            aria-label="Ort oder PLZ suchen"
          />
        </label>
        <button
          type="button"
          className="icon-btn icon-btn-fill h-12 w-12"
          onClick={locate}
          aria-label="Karte auf meinen Standort setzen"
        >
          <IconCrosshair className="h-5 w-5" />
        </button>
      </div>
      {searching && <p className="px-1 text-footnote text-muted">Suche …</p>}

      {hits.length > 1 && (
        <ul className="list max-h-48 overflow-y-auto">
          {hits.map((hit, index) => (
            <li key={`${hit.lat}-${hit.lng}-${index}`}>
              <button
                type="button"
                className="cell cell-tap"
                onClick={() => {
                  flyTo(hit.lat, hit.lng, 15);
                  if (modeRef.current === "circle") setCenter([hit.lat, hit.lng]);
                  setHits([]);
                }}
              >
                <IconPin className="h-5 w-5 shrink-0 text-muted" />
                <span className="min-w-0 flex-1 truncate text-subhead">{hit.label}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* ---------------------------- Art der Auswahl ------------------------- */}
      <Segmented
        options={[
          { value: "circle", label: "Umkreis", icon: <IconCircleArea className="h-4 w-4" /> },
          { value: "polygon", label: "Fläche", icon: <IconPolygonArea className="h-4 w-4" /> },
        ]}
        value={mode}
        onChange={(next: Mode) => {
          setMode(next);
          setHint(null);
        }}
        ariaLabel="Wie soll das Gebiet abgesteckt werden?"
      />

      {mode === "circle" && (
        <div className="flex items-center gap-4 px-1">
          <label className="sr-only" htmlFor="radius">
            Umkreis
          </label>
          <input
            id="radius"
            type="range"
            className="slider flex-1"
            min={0}
            max={RADIUS_STEPS.length - 1}
            step={1}
            value={Math.max(0, RADIUS_STEPS.indexOf(radius))}
            onChange={(e) => setRadius(RADIUS_STEPS[Number(e.target.value)])}
          />
          <span className="badge badge-accent min-w-16 justify-center">
            {radius < 1000 ? `${radius} m` : `${(radius / 1000).toLocaleString("de-DE")} km`}
          </span>
        </div>
      )}

      {/* -------------------------------- Karte ------------------------------- */}
      <div className="relative overflow-hidden rounded-xl">
        <MapView start={mapStart} className="h-[46vh] min-h-72 w-full" onEngine={setEngine} native={false}>
          {/* Die Kennzahl der Auswahl liegt auf der Karte - dort schaut man hin. */}
          <div className="pointer-events-none absolute inset-x-2 top-2 z-[500] flex items-start justify-between gap-2">
            <span className="map-chip pointer-events-auto">
              {area ? (
                <>
                  <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
                  {sizeLabel}
                  {mode === "polygon" && ` · ${plural(points.length, "Ecke", "Ecken")}`}
                  {spared > 0 && ` · ${plural(spared, "Gebiet", "Gebiete")} ausgespart`}
                </>
              ) : drawn ? (
                "Liegt ganz in vergebenen Gebieten"
              ) : mode === "circle" ? (
                "Auf die Karte tippen"
              ) : (
                "Ecken antippen"
              )}
            </span>
            <span className="pointer-events-auto flex gap-2">
              {mode === "polygon" && points.length > 0 && (
                <button type="button" className="map-chip" onClick={() => setPoints((prev) => prev.slice(0, -1))}>
                  Zurück
                </button>
              )}
              {(center || points.length > 0) && (
                <button type="button" className="map-chip" onClick={reset}>
                  Neu
                </button>
              )}
            </span>
          </div>
        </MapView>
      </div>

      {hint && <InlineError>{hint}</InlineError>}
    </div>
  );
}
