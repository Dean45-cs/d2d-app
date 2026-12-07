"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { MapView } from "@/components/map/MapView";
import { avatarMarker, doorMarker } from "@/components/map/markers";
import type { HouseBadge, HouseShape, LatLng, MapEngine, MapLayer } from "@/components/map/types";
import { cssColor, doorStyle, progressColor, type DoorState } from "@/components/map-colors";
import { personTone } from "@/components/ui";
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
  /** Was man vor dem Klingeln wissen will, in wenigen Worten (door-info.ts) - steht ab Nahzoom darunter. */
  info?: string;
}

/** Eine Strasse ohne Hausnummern mit Lage: ein Punkt, der die Strasse waehlt. */
export interface MapStreet {
  id: number;
  point: LatLng;
  state: "open" | "active" | "done";
}

/** Ein Kollege in der Schicht - an seiner zuletzt erfassten Tuer, keine Ortung. */
export interface MapPerson {
  id: number;
  name: string;
  avatar: string;
  point: LatLng;
  paused: boolean;
}

/** Reihenfolge, wenn mehrere Tueren an einem Gebaeude liegen: was noch Arbeit ist, faerbt. */
const STATE_RANK: Record<DoorState, number> = { open: 0, retry: 1, appointment: 2, sale: 3, done: 4, blocked: 5 };

/**
 * Farbe eines eingefaerbten Gebaeudes - dieselbe Sprache wie die Kreise und
 * die Legende, fuer grosse Flaechen eine Stufe weicher: Termin ein tiefes
 * Schiefer statt Schwarz, Offen ein klares Hellblau. Die Kante am Boden
 * traegt die volle Farbe.
 */
function houseColors(state: DoorState): { fill: string; edge: string } {
  const ink = cssColor("--ink", "#21232e");
  switch (state) {
    case "open":
      return { fill: "#8fb1ff", edge: cssColor("--accent", "#105bff") };
    case "retry":
      return { fill: "#babcc6", edge: "#8e8e93" };
    case "appointment":
      return { fill: "#3c3f52", edge: ink };
    case "sale":
      return { fill: cssColor("--result", "#fe8500"), edge: cssColor("--result-edge", "#e06a00") };
    case "blocked":
      return { fill: "#f4b8bf", edge: cssColor("--danger", "#c9182a") };
    case "done":
      return { fill: "#dddee4", edge: "#aeaeb2" };
  }
}

/** Nummernschild auf dem Dach - genau wie der Kreis der Tuer (globals.css, ".map-door"). */
function houseBadge(state: DoorState, last: boolean): HouseBadge {
  const surface = cssColor("--surface", "#ffffff");
  const ink = cssColor("--ink", "#21232e");
  const outline = last ? cssColor("--accent", "#105bff") : undefined;
  switch (state) {
    case "open":
      return { fill: surface, ink, ring: cssColor("--accent", "#105bff"), ringWidth: 2.5, outline };
    case "retry":
      return { fill: "#8e8e93", ink: "#ffffff", ring: "#ffffff", ringWidth: 2, outline };
    case "appointment":
      return { fill: ink, ink: surface, ring: surface, ringWidth: 2, outline };
    case "sale":
      return {
        fill: cssColor("--result", "#fe8500"),
        ink: cssColor("--result-label", "#21232e"),
        ring: "#ffffff",
        ringWidth: 2,
        outline,
      };
    case "done":
      return { fill: "#aeaeb2", ink: "#ffffff", ring: "#ffffff", ringWidth: 1.5, small: true, outline };
    case "blocked":
      return { fill: cssColor("--danger", "#c9182a"), ink: "#ffffff", ring: "#ffffff", ringWidth: 1.5, small: true, outline };
  }
}

/** Ab hier (Zoom der Seiten) stehen die Zeilen unter den Nummern - weiter weg waere es nur Gewimmel. */
const NEAR_ZOOM = 17.4;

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
  people = [],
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
  /** Kollegen in der Schicht, an ihrer letzten Tuer. */
  people?: MapPerson[];
  onEnter: (id: number) => void;
  onPickStreet: (id: number) => void;
  /** Bedienelemente ueber der Karte. */
  children?: ReactNode;
}) {
  const [engine, setEngine] = useState<MapEngine | null>(null);
  const [layers, setLayers] = useState<{ area: MapLayer; dots: MapLayer; doors: MapLayer; people: MapLayer } | null>(
    null,
  );
  /** Tueren, deren Gebaeude die Karte selbst einfaerbt - sie brauchen keinen Kreis. */
  const [colored, setColored] = useState<ReadonlySet<number>>(() => new Set());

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
    setLayers({ area: engine.layer(), dots: engine.layer(), doors: engine.layer(), people: engine.layer() });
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
      if (!door.inStreet || colored.has(door.id)) continue;
      const marker = doorMarker(door.state, door.label, 34, door.id === lastId, door.info);
      layer.marker(door.point, {
        size: marker.size,
        element: () => {
          const node = marker.element();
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
  }, [layers, doors, lastId, enter, colored]);

  // Die Strasse, in der man arbeitet: jedes Gebaeude in der Farbe seines Stands, die Nummer darauf.
  const houseList = useMemo<HouseShape[]>(
    () =>
      doors
        .filter((door) => door.inStreet)
        .sort((a, b) => STATE_RANK[a.state] - STATE_RANK[b.state])
        .map((door) => ({
          id: door.id,
          point: door.point,
          label: door.label,
          strong: door.id === lastId,
          ...houseColors(door.state),
          badge: houseBadge(door.state, door.id === lastId),
          info: door.info,
        })),
    [doors, lastId],
  );
  useEffect(() => {
    if (!engine?.houses) return;
    const byId = new Map(doors.map((door) => [door.id, door]));
    engine.houses(houseList, {
      onTap: (id) => {
        const door = byId.get(id);
        if (door) enter(door);
      },
      onMatch: (ids) =>
        setColored((before) => (before.size === ids.size && [...ids].every((id) => before.has(id)) ? before : ids)),
    });
  }, [engine, houseList, doors, enter]);
  useEffect(() => () => engine?.houses?.([], { onTap: () => {}, onMatch: () => {} }), [engine]);

  // Kollegen in der Schicht: ihr Bild an der zuletzt erfassten Tuer.
  useEffect(() => {
    const layer = layers?.people;
    if (!layer) return;
    for (const person of people) {
      const marker = avatarMarker(
        person.paused ? cssColor("--muted", "#8e8e93") : cssColor("--accent", "#105bff"),
        { name: person.name, avatar: person.avatar, tone: personTone(person.name) },
        30,
      );
      layer.marker(person.point, {
        size: marker.size,
        title: person.name,
        subtitle: person.paused ? "Pause · zuletzt hier" : "Zuletzt hier",
        priority: 4,
        element: () => {
          const node = marker.element();
          node.classList.add("map-colleague");
          node.setAttribute("aria-label", `${person.name}${person.paused ? " (Pause)" : ""} – zuletzt hier`);
          return node;
        },
      });
    }
    return () => layer.clear();
  }, [layers, people]);

  const all = useMemo(
    () => [...(area ?? []), ...doors.map((door) => door.point), ...streets.map((s) => s.point)],
    [area, doors, streets],
  );

  // Nah dran: die Tuerkreise zeigen ihre Zeile (globals.css, ".map-door-info").
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!engine) return;
    const update = () => setNear(engine.zoom() >= NEAR_ZOOM);
    update();
    return engine.onViewChange(update);
  }, [engine]);

  return (
    <div className="tour-map" hidden={hidden} data-near={near ? "" : undefined}>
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
