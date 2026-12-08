"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { MapConfigProvider } from "@/components/map/MapConfig";
import { MapView } from "@/components/map/MapView";
import { badgeMarker, labelMarker } from "@/components/map/markers";
import type { MapEngine } from "@/components/map/types";
import { cssColor, plotColor } from "@/components/map-colors";
import type { LatLng } from "@/lib/geo/area";
import { labelPoint, shapePoints, type Shape } from "@/lib/geo/shape";
import type { MapConfig } from "@/lib/map";

export interface ShareMapHouse {
  point: LatLng;
  /** "Bahnhofstraße 5" */
  title: string;
}

export interface ShareMapPart {
  id: number;
  /** Nummer des Teils ab 0 - bestimmt die Farbe wie beim Aufteilen. */
  index: number;
  name: string;
  area: Shape | null;
  houses: ShareMapHouse[];
}

/** Mehr Punkte zeichnet die Karte nicht - ein Gebiet hat selten mehr als ein paar Hundert. */
const MAX_DOTS = 4000;

/**
 * Die Flaeche(n) des geteilten Gebiets mit jedem Haus als Punkt - eine
 * Vorschau, was auf einen zukommt. Aufgeteilt hat jeder
 * Teil seine Farbe und Nummer; ist einer gewaehlt, stehen die anderen nur
 * noch blass daneben und die Karte zeigt ihn gross.
 */
export function ShareMap({
  parts,
  focus,
  group,
  start,
  config,
  cooperative,
  className,
  onSelect,
  children,
}: {
  parts: ShareMapPart[];
  /** Gewaehlter Teil - null: alle. */
  focus: number | null;
  group: boolean;
  /** Wo es losgeht - als Schild auf der Karte. */
  start: LatLng | null;
  config: MapConfig;
  /** In der rollenden Seite: verschieben mit zwei Fingern. Im Vollbild: mit einem. */
  cooperative: boolean;
  className: string;
  onSelect?: (id: number) => void;
  children?: ReactNode;
}) {
  return (
    <MapConfigProvider value={config}>
      <Drawing
        parts={parts}
        focus={focus}
        group={group}
        start={start}
        cooperative={cooperative}
        className={className}
        onSelect={onSelect}
      >
        {children}
      </Drawing>
    </MapConfigProvider>
  );
}

function Drawing({
  parts,
  focus,
  group,
  start,
  cooperative,
  className,
  onSelect,
  children,
}: Omit<Parameters<typeof ShareMap>[0], "config">) {
  const [engine, setEngine] = useState<MapEngine | null>(null);
  const selectRef = useRef(onSelect);
  selectRef.current = onSelect;
  const fitted = useRef(false);

  const shown = useMemo(() => parts.filter((part) => focus === null || part.id === focus), [parts, focus]);
  const fitPoints = useMemo<LatLng[]>(
    () => shown.flatMap((part) => [...(part.area ? shapePoints(part.area) : []), ...part.houses.map((house) => house.point)]),
    [shown],
  );

  useEffect(() => {
    if (!engine) return;
    const areas = engine.layer();
    const dots = engine.layer();
    const marks = engine.layer();
    const accent = cssColor("--accent", "#105bff");
    let drawn = 0;

    for (const part of parts) {
      const color = group ? plotColor(part.index) : accent;
      const inFocus = focus === null || focus === part.id;
      const select = group && selectRef.current ? () => selectRef.current?.(part.id) : undefined;
      if (part.area) {
        for (const polygon of part.area) {
          areas.polygon(polygon, {
            color,
            weight: inFocus ? 2.5 : 1.5,
            fillOpacity: inFocus ? 0.14 : 0.04,
            dashed: !inFocus,
            inset: true,
            title: part.name,
            onClick: select,
          });
        }
        const label = group ? labelPoint(part.area) : null;
        if (label) {
          marks.marker(label.point, {
            ...badgeMarker(color, String(part.index + 1), inFocus ? 30 : 24),
            title: part.name,
            onClick: select,
            priority: 2,
          });
        }
      }
      if (!inFocus) continue;
      for (const house of part.houses) {
        if (drawn++ >= MAX_DOTS) break;
        dots.dot(house.point, {
          color: cssColor("--surface", "#ffffff"),
          ringColor: color,
          ringWidth: 2,
          radius: 5,
          ring: true,
          title: house.title,
        });
      }
    }
    if (start) marks.marker(start, { ...labelMarker("Start", 56), title: "Hier geht es los", priority: 3 });

    if (fitPoints.length > 0) {
      engine.fit(fitPoints, { padding: 28, maxZoom: 17, animate: fitted.current });
      fitted.current = true;
    }
    return () => {
      areas.clear();
      dots.clear();
      marks.clear();
    };
  }, [engine, parts, focus, group, start, fitPoints]);

  return (
    <MapView
      className={className}
      onEngine={setEngine}
      cooperative={cooperative}
      onFit={fitPoints.length > 0 ? () => engine?.fit(fitPoints, { padding: 28, maxZoom: 17, animate: true }) : undefined}
    >
      {children}
    </MapView>
  );
}
