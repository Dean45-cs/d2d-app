"use client";

import { useMemo } from "react";
import { AreaMap, type AreaTone, type MapArea } from "@/components/AreaMap";
import { MapConfigProvider } from "@/components/map/MapConfig";
import { personTone } from "@/components/ui";
import type { Shape } from "@/lib/geo/shape";
import type { MapConfig } from "@/lib/map";

export interface ShareMapPart {
  id: number;
  name: string;
  area: Shape;
  status: string;
  /** Kurzname der zustaendigen Person, "" ohne Zuteilung. */
  person: string;
  hint: string;
}

const TONES: Record<string, AreaTone> = { ACTIVE: "active", DONE: "done", PAUSED: "paused", OPEN: "open" };

/**
 * Die Flaeche(n) des geteilten Gebiets - bei aufgeteilten jeder Teil mit dem
 * Kuerzel der Person darauf, so sieht jeder auf einen Blick, wo seiner liegt.
 */
export function ShareMap({ parts, config }: { parts: ShareMapPart[]; config: MapConfig }) {
  // Stabil halten: die Karte loest bei neuen Daten Ueberschneidungen neu auf.
  const areas: MapArea[] = useMemo(
    () =>
      parts.map((part) => ({
        id: part.id,
        name: part.name,
        area: part.area,
        // Ein frisch geplantes Gebiet ist "offen" - auf der geteilten Karte soll es trotzdem kraeftig stehen.
        tone: part.status === "OPEN" ? "active" : (TONES[part.status] ?? "active"),
        person: part.person ? { name: part.person, avatar: "", tone: personTone(part.person) } : null,
        badge: parts.length > 1 ? "–" : undefined,
        hint: part.hint,
      })),
    [parts],
  );
  return (
    <MapConfigProvider value={config}>
      <AreaMap areas={areas} className="h-[48vh] min-h-72 w-full" />
    </MapConfigProvider>
  );
}
