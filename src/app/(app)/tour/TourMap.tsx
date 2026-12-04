"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MapView } from "@/components/map/MapView";
import type { LatLng, MapEngine, MapLayer } from "@/components/map/types";
import { cssColor, doorStyle, progressColor, type DoorState } from "@/components/map-colors";

/** Eine Tuer auf der Karte - nur mit eigener Lage, geschaetzte Punkte laegen aufeinander. */
export interface MapDoor {
  id: number;
  point: LatLng;
  state: DoorState;
  /** In der gewaehlten Strasse - die anderen stehen kleiner und blasser. */
  inStreet: boolean;
}

/** Eine Strasse ohne Hausnummern mit Lage: ein Punkt, der die Strasse waehlt. */
export interface MapStreet {
  id: number;
  point: LatLng;
  state: "open" | "active" | "done";
}

/*
 * Legende: dieselbe Form wie auf der Karte, damit "hohl" ohne Farbe lesbar
 * bleibt. Erledigt und gesperrt fehlen - klein und blass erklaeren sie sich.
 */
const LEGEND: Array<{ label: string; swatch: string }> = [
  { label: "Offen", swatch: "bg-surface ring-2 ring-inset ring-[var(--ink)]" },
  { label: "Nochmal", swatch: "bg-[#8e8e93]" },
  { label: "Termin", swatch: "bg-ink" },
  { label: "Abschluss", swatch: "bg-accent" },
];

/**
 * Die Karte im Arbeitsmodus auf dem iPad: das Gebiet, jede Tuer in ihrem
 * Stand, der eigene Standort. Antippen waehlt die Tuer - die Leiste daneben
 * steht dann sofort auf ihr. Beim Wechsel der Strasse holt die Karte deren
 * Haeuser ins Bild; sonst bleibt sie, wo der Finger sie hingeschoben hat.
 */
export function TourMap({
  area,
  doors,
  streets,
  selected,
  focus,
  onPickDoor,
  onPickStreet,
}: {
  area: LatLng[] | null;
  doors: MapDoor[];
  streets: MapStreet[];
  selected: number | null;
  /** Was ins Bild gehoert, wenn sich `key` aendert (Gebiet oder Strasse). */
  focus: { key: string; points: LatLng[] };
  onPickDoor: (id: number) => void;
  onPickStreet: (id: number) => void;
}) {
  const [engine, setEngine] = useState<MapEngine | null>(null);
  const [layers, setLayers] = useState<{ area: MapLayer; doors: MapLayer; pick: MapLayer } | null>(null);

  // Die Rueckrufe aendern sich bei jedem Zeichnen - die Punkte sollen deshalb nicht neu entstehen.
  const pickDoor = useRef(onPickDoor);
  const pickStreet = useRef(onPickStreet);
  useEffect(() => {
    pickDoor.current = onPickDoor;
    pickStreet.current = onPickStreet;
  });

  useEffect(() => {
    if (!engine) {
      setLayers(null);
      return;
    }
    setLayers({ area: engine.layer(), doors: engine.layer(), pick: engine.layer() });
  }, [engine]);

  const fit = useCallback(
    (points: LatLng[], animate: boolean) => {
      if (!engine || points.length === 0) return;
      if (points.length === 1) engine.setView(points[0], 18, animate);
      else engine.fit(points, { padding: 48, maxZoom: 18, animate });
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

  useEffect(() => {
    const layer = layers?.area;
    if (!layer || !area) return;
    layer.polygon(area, { color: cssColor("--accent", "#1f9d4c"), weight: 2.5, fillOpacity: 0.05 });
    return () => layer.clear();
  }, [layers, area]);

  useEffect(() => {
    const layer = layers?.doors;
    if (!layer) return;
    for (const street of streets) {
      layer.dot(street.point, {
        color: progressColor(street.state),
        radius: 8,
        ring: true,
        onClick: () => pickStreet.current(street.id),
      });
    }
    // Erst die anderen Strassen, dann die eigene - sie liegt oben.
    const ordered = [...doors].sort((a, b) => Number(a.inStreet) - Number(b.inStreet));
    for (const door of ordered) {
      const style = doorStyle(door.state);
      layer.dot(door.point, {
        color: style.color,
        // Etwas groesser als im Gebiet: im Gehen trifft der Finger sonst daneben.
        radius: door.inStreet ? style.radius + 3 : style.radius,
        opacity: door.inStreet ? 1 : 0.55,
        ring: true,
        ringColor: style.ringColor,
        ringWidth: style.ringWidth,
        onClick: () => pickDoor.current(door.id),
      });
    }
    return () => layer.clear();
  }, [layers, doors, streets]);

  // Die gewaehlte Tuer: ein Ring in Tintenfarbe darum - Form, nicht nur Farbe.
  const current = useMemo(() => doors.find((door) => door.id === selected) ?? null, [doors, selected]);
  useEffect(() => {
    const layer = layers?.pick;
    if (!layer || !current) return;
    const style = doorStyle(current.state);
    layer.dot(current.point, {
      color: style.color,
      radius: style.radius + 6,
      ring: true,
      ringColor: cssColor("--ink", "#0b0b0d"),
      ringWidth: 4,
      onClick: () => pickDoor.current(current.id),
    });
    return () => layer.clear();
  }, [layers, current]);

  const all = useMemo(() => [...(area ?? []), ...doors.map((door) => door.point), ...streets.map((s) => s.point)], [area, doors, streets]);

  return (
    <div className="tour-map">
      <MapView
        className="h-full w-full"
        onEngine={setEngine}
        onFit={all.length > 0 ? () => fit(focus.points.length > 0 ? focus.points : all, true) : undefined}
        autoLocate
      >
        <ul className="tour-map-legend" aria-label="Legende">
          {LEGEND.map((item) => (
            <li key={item.label} className="flex items-center gap-1.5">
              <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${item.swatch}`} aria-hidden="true" />
              {item.label}
            </li>
          ))}
        </ul>
      </MapView>
    </div>
  );
}
