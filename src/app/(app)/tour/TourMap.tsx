"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { MapView } from "@/components/map/MapView";
import { doorMarker } from "@/components/map/markers";
import type { LatLng, MapEngine, MapLayer } from "@/components/map/types";
import { cssColor, doorStyle, progressColor, type DoorState } from "@/components/map-colors";
import { meters } from "@/lib/geo/route";

/** Eine Tuer auf der Karte - nur mit eigener Lage, geschaetzte Punkte laegen aufeinander. */
export interface MapDoor {
  id: number;
  point: LatLng;
  state: DoorState;
  /** Hausnummer, steht im Kreis. */
  label: string;
  /** In der gewaehlten Strasse - nur sie traegt Nummern, die anderen sind kleine Punkte. */
  inStreet: boolean;
}

/** Eine Strasse ohne Hausnummern mit Lage: ein Punkt, der die Strasse waehlt. */
export interface MapStreet {
  id: number;
  point: LatLng;
  state: "open" | "active" | "done";
}

/** Wie stark die Karte kippt: genug fuer Gebaeude, nicht so viel, dass man sich verliert. */
const TILT = 45;
/** So nah faehrt die Karte an ein Haus heran, bevor es sich oeffnet. */
const ENTER_ZOOM = 19;
const ENTER_MS = 420;
/** Tipp auf ein Gebaeude statt auf die Nummer: die naechste Tuer bis hierhin. */
const BUILDING_REACH_M = 25;

/**
 * Die 3D-Karte im Arbeitsmodus auf dem iPad: das Gebiet, leicht gekippt, die
 * Gebaeude stehen auf. Jede Tuer der Strasse traegt ihre Nummer im Kreis, in
 * Form und Farbe ihres Stands. Antippen - auf die Nummer oder das Gebaeude -
 * faehrt heran und oeffnet das Haus. Beim Zurueckkommen steht die Karte noch
 * dort, das zuletzt betretene Haus mit Ring.
 */
export function TourMap({
  area,
  doors,
  streets,
  focus,
  hidden,
  lastId,
  onEnter,
  onPickStreet,
  children,
}: {
  area: LatLng[] | null;
  doors: MapDoor[];
  streets: MapStreet[];
  /** Was ins Bild gehoert, wenn sich `key` aendert (Gebiet oder Strasse). */
  focus: { key: string; points: LatLng[] };
  /** Im Haus: die Karte bleibt im Hintergrund stehen, samt Ausschnitt. */
  hidden: boolean;
  /** Das zuletzt betretene Haus. */
  lastId: number | null;
  onEnter: (id: number) => void;
  onPickStreet: (id: number) => void;
  /** Bedienelemente ueber der Karte. */
  children?: ReactNode;
}) {
  const [engine, setEngine] = useState<MapEngine | null>(null);
  const [layers, setLayers] = useState<{ area: MapLayer; dots: MapLayer; doors: MapLayer } | null>(null);

  // Die Rueckrufe aendern sich bei jedem Zeichnen - die Tueren sollen deshalb nicht neu entstehen.
  const enterRef = useRef(onEnter);
  const streetRef = useRef(onPickStreet);
  useEffect(() => {
    enterRef.current = onEnter;
    streetRef.current = onPickStreet;
  });

  useEffect(() => {
    if (!engine) {
      setLayers(null);
      return;
    }
    setLayers({ area: engine.layer(), dots: engine.layer(), doors: engine.layer() });
  }, [engine]);

  /** Heranfahren, dann oeffnen - ohne Bewegung (Einstellung) sofort. */
  const entering = useRef(false);
  const enter = useCallback(
    (door: MapDoor) => {
      if (entering.current) return;
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!engine || still) {
        enterRef.current(door.id);
        return;
      }
      entering.current = true;
      engine.setView(door.point, Math.max(engine.zoom(), ENTER_ZOOM), true);
      window.setTimeout(() => {
        entering.current = false;
        enterRef.current(door.id);
      }, ENTER_MS);
    },
    [engine],
  );

  // Tipp auf ein Gebaeude: die naechste Tuer daran.
  useEffect(() => {
    if (!engine) return;
    engine.onTap((point) => {
      let best: MapDoor | null = null;
      let distance = BUILDING_REACH_M;
      for (const door of doors) {
        const d = meters(point, door.point);
        if (d < distance) {
          best = door;
          distance = d;
        }
      }
      if (best) enter(best);
    });
    return () => engine.onTap(null);
  }, [engine, doors, enter]);

  const fit = useCallback(
    (points: LatLng[], animate: boolean) => {
      if (!engine || points.length === 0) return;
      if (points.length === 1) engine.setView(points[0], 18, animate);
      else engine.fit(points, { padding: 64, maxZoom: 19, animate });
    },
    [engine],
  );

  // Neue Strasse oder neues Gebiet: deren Tueren ins Bild - nicht bei jedem Eintrag.
  const focused = useRef<string | null>(null);
  useEffect(() => {
    if (!layers || focused.current === focus.key) return;
    const first = focused.current === null;
    focused.current = focus.key;
    fit(focus.points, !first);
  }, [layers, focus, fit]);

  // Aus dem Haus zurueck: die Karte war versteckt und muss ihre Groesse neu messen.
  useEffect(() => {
    if (!hidden) engine?.resize();
  }, [hidden, engine]);

  useEffect(() => {
    const layer = layers?.area;
    if (!layer || !area) return;
    layer.polygon(area, { color: cssColor("--accent", "#1f9d4c"), weight: 2.5, fillOpacity: 0.04 });
    return () => layer.clear();
  }, [layers, area]);

  // Andere Strassen des Gebiets: kleine Punkte - zum Orientieren und Hinuebergehen.
  useEffect(() => {
    const layer = layers?.dots;
    if (!layer) return;
    for (const street of streets) {
      layer.dot(street.point, {
        color: progressColor(street.state),
        radius: 9,
        ring: true,
        onClick: () => streetRef.current(street.id),
      });
    }
    for (const door of doors) {
      if (door.inStreet) continue;
      const style = doorStyle(door.state);
      layer.dot(door.point, {
        color: style.color,
        radius: Math.max(4, style.radius - 1),
        opacity: 0.7,
        ring: true,
        ringColor: style.ringColor,
        ringWidth: Math.min(style.ringWidth, 2),
        onClick: () => enter(door),
      });
    }
    return () => layer.clear();
  }, [layers, doors, streets, enter]);

  // Die Strasse, in der man arbeitet: jede Tuer mit Nummer.
  useEffect(() => {
    const layer = layers?.doors;
    if (!layer) return;
    for (const door of doors) {
      if (!door.inStreet) continue;
      const marker = doorMarker(door.state, door.label);
      layer.marker(door.point, {
        size: marker.size,
        element: () => {
          const node = marker.element();
          const circle = node.firstElementChild as HTMLElement | null;
          if (circle && door.id === lastId) circle.dataset.last = "";
          node.setAttribute("role", "button");
          node.setAttribute("aria-label", `Haus ${door.label} öffnen`);
          return node;
        },
        // Offene Tueren liegen oben, wenn sich Nummern ueberdecken.
        priority: door.state === "open" ? 3 : door.state === "retry" ? 2 : 1,
        onClick: () => enter(door),
      });
    }
    return () => layer.clear();
  }, [layers, doors, lastId, enter]);

  const all = useMemo(
    () => [...(area ?? []), ...doors.map((door) => door.point), ...streets.map((s) => s.point)],
    [area, doors, streets],
  );

  return (
    <div className="tour-map" hidden={hidden}>
      <MapView
        className="h-full w-full"
        onEngine={setEngine}
        onFit={all.length > 0 ? () => fit(focus.points.length > 0 ? focus.points : all, true) : undefined}
        autoLocate
        tilt={TILT}
      >
        {children}
      </MapView>
    </div>
  );
}
