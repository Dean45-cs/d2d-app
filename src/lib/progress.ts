/**
 * Wie weit ein Gebiet ist - ueberall gleich gerechnet. Mit Hausnummern
 * zaehlen die Haeuser, an denen schon jemand war (oder die gesperrt sind);
 * Besuche allein koennen mehr sein als Tueren (Wiederholungen, Klingeln).
 */
export interface Progress {
  done: number;
  total: number;
  /** "12 von 30 Häusern" */
  label: string;
}

export function territoryProgress(t: {
  house_count: number;
  house_touched_count: number;
  visit_count: number;
  unit_count: number;
  list_house_count?: number;
  list_house_touched?: number;
  list_door_total?: number;
  list_door_done?: number;
}): Progress {
  const listDoors = t.list_door_total ?? 0;
  if (t.house_count > 0 && listDoors === 0) {
    return { done: t.house_touched_count, total: t.house_count, label: `${t.house_touched_count} von ${t.house_count} Häusern` };
  }
  if (t.house_count > 0) {
    // Strassen aus einer Liste zaehlen Tueren (im Mehrfamilienhaus jede Klingel), Kartenstrassen Haeuser.
    const mapHouses = t.house_count - (t.list_house_count ?? 0);
    const mapDone = t.house_touched_count - (t.list_house_touched ?? 0);
    const total = mapHouses + listDoors;
    const done = Math.min(mapDone + (t.list_door_done ?? 0), total);
    return { done, total, label: `${done} von ${total} Türen` };
  }
  if (t.unit_count > 0) {
    const done = Math.min(t.visit_count, t.unit_count);
    return { done, total: t.unit_count, label: `${done} von ${t.unit_count} Türen` };
  }
  return { done: 0, total: 0, label: `${t.visit_count.toLocaleString("de-DE")} ${t.visit_count === 1 ? "Tür" : "Türen"}` };
}

/** Anteil in ganzen Prozent, ohne Gesamtzahl null. */
export function progressShare(p: Progress): number | null {
  return p.total > 0 ? Math.min(100, Math.round((p.done / p.total) * 100)) : null;
}

/** Was die Fortschrittsrechnung von einer Hausnummer braucht (HouseNumberWithStats). */
export interface HouseFacts {
  lat: number | null;
  blocked_at: string | null;
  visit_count: number;
  bell_count: number;
  bell_done_count: number;
}

/**
 * Erfasst ist ein Haus, sobald jemand dort war oder es gesperrt ist - ein
 * Mehrfamilienhaus erst, wenn jede Klingel durch ist. Wie beim Gebiet.
 */
export function houseTouched(house: HouseFacts): boolean {
  if (house.blocked_at) return true;
  if (house.bell_count > 0) return house.bell_done_count >= house.bell_count;
  return house.visit_count > 0;
}

/**
 * Wie weit eine Strasse ist - in der Strassenliste des Gebiets und in der
 * geteilten Uebersicht (/g/...) gleich gerechnet.
 */
export function streetProgress(
  street: { units: number; visit_count: number },
  houses: HouseFacts[],
): Progress {
  // Ohne Kartenimport sind die Hausnummern nur die schon getippten - dann zaehlen Tueren:
  // die Wohneinheiten, im Mehrfamilienhaus jede Klingel (wie auf der Gebietsseite).
  const fromList = houses.length > 0 && street.units > 0 && !houses.some((h) => h.lat !== null);
  if (houses.length > 0 && !fromList) {
    const done = houses.filter(houseTouched).length;
    return { done, total: houses.length, label: `${done} von ${houses.length} Häusern` };
  }
  if (fromList) {
    const doors = houses.reduce((sum, h) => sum + Math.max(1, h.bell_count), 0);
    const total = Math.max(street.units, doors);
    const done = Math.min(
      total,
      houses.reduce(
        (sum, h) =>
          sum + (h.blocked_at ? Math.max(1, h.bell_count) : h.bell_count > 0 ? h.bell_done_count : houseTouched(h) ? 1 : 0),
        0,
      ),
    );
    return { done, total, label: `${done} von ${total} Türen` };
  }
  if (street.units > 0) {
    const done = Math.min(street.visit_count, street.units);
    return { done, total: street.units, label: `${done} von ${street.units} Türen` };
  }
  const count = street.visit_count;
  return { done: 0, total: 0, label: `${count.toLocaleString("de-DE")} ${count === 1 ? "Tür" : "Türen"}` };
}
