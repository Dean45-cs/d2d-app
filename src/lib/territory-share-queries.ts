import crypto from "node:crypto";
import { getDb } from "./db";
import { AuthError } from "./auth";
import { readShape, type LatLng } from "./geo/area";
import { labelPoint, type Shape } from "./geo/shape";
import { assertPermission, assertTerritoryAccess, permissionsFor, canAccessTerritory } from "./permissions";
import { houseTouched, streetProgress, territoryProgress } from "./progress";
import {
  getTerritory,
  listHouseNumbers,
  listStreets,
  TERRITORY_STATS_SQL,
  type HouseNumberWithStats,
  type StreetWithStats,
  type TerritoryWithStats,
} from "./queries";
import { getGroup, partTitle, type TerritoryGroup } from "./territory-groups";
import {
  SHARE_TOKEN_LENGTH,
  isShareToken,
  shortName,
  type SharePart,
  type ShareScope,
  type ShareSummary,
} from "./territory-share";
import type { User } from "./types";

/*
 * Teilen-Links der Gebiete (src/lib/territory-share.ts): einer je Gebiet,
 * bei aufgeteilten Gebieten einer fuer die ganze Gruppe.
 */

interface ShareRow {
  token: string;
  team_id: number;
  territory_id: number | null;
  group_id: number | null;
}

/** Was geteilt wird - ein Gebiet oder alle Teile einer Gruppe, mit Name des Ganzen. */
interface Target {
  scope: ShareScope;
  territoryId: number | null;
  group: TerritoryGroup | null;
  parts: TerritoryWithStats[];
}

function newToken(): string {
  // 9 Bytes ergeben genau SHARE_TOKEN_LENGTH Zeichen base64url.
  return crypto.randomBytes((SHARE_TOKEN_LENGTH * 3) / 4).toString("base64url");
}

/** Alle Teile einer Gruppe in der Reihenfolge ihrer Nummern. */
function groupParts(teamId: number, groupId: number): TerritoryWithStats[] {
  return getDb()
    .prepare(`${TERRITORY_STATS_SQL} WHERE t.team_id = ? AND t.group_id = ? ORDER BY t.id`)
    .all(teamId, groupId) as TerritoryWithStats[];
}

/**
 * Gebiet bzw. Gruppe, die diese Person teilen darf. Eine Gruppe nur, wenn sie
 * jeden Teil sehen darf - sonst ginge ueber den Link raus, was ihr selbst
 * verborgen ist. Ist das Gebiet (inzwischen) nicht mehr aufgeteilt, wird es
 * einfach als Ganzes geteilt.
 */
function shareTarget(actor: User, territoryId: number, scope: ShareScope): Target {
  assertPermission(actor, "territories.share");
  const territory = Number.isSafeInteger(territoryId) ? getTerritory(territoryId, actor.team_id) : null;
  if (!territory) throw new Error("Gebiet nicht gefunden.");
  assertTerritoryAccess(actor, territory);

  const group = scope === "group" ? getGroup(actor.team_id, territory.group_id) : null;
  if (!group) return { scope: "territory", territoryId: territory.id, group: null, parts: [territory] };

  const parts = groupParts(actor.team_id, group.id);
  const rights = permissionsFor(actor);
  if (!parts.every((part) => canAccessTerritory(actor, part, rights))) {
    throw new AuthError("Du siehst nicht alle Teile dieses Gebiets – teile nur diesen Teil.", 403);
  }
  return { scope: "group", territoryId: null, group, parts };
}

/** Strassen und Hausnummern eines Gebiets, je Strasse gerechnet wie in der Strassenliste. */
function streetsOf(territoryId: number): Array<{ street: StreetWithStats; houses: HouseNumberWithStats[]; done: boolean }> {
  const streets = listStreets(territoryId);
  const byStreet = new Map<number, HouseNumberWithStats[]>();
  for (const house of listHouseNumbers(streets.map((street) => street.id))) {
    const list = byStreet.get(house.street_id) ?? [];
    list.push(house);
    byStreet.set(house.street_id, list);
  }
  return streets.map((street) => {
    const houses = byStreet.get(street.id) ?? [];
    const progress = streetProgress(street, houses);
    const done = street.status === "DONE" || (progress.total > 0 && progress.done >= progress.total);
    return { street, houses, done };
  });
}

/**
 * Ort fuer die Kopfzeile: "50667 Köln" - liegen Teile in verschiedenen
 * Postleitzahlen, nur die Stadt, die alle teilen (sonst nichts).
 */
function placeOf(parts: TerritoryWithStats[]): string {
  const places = new Set(parts.map((part) => [part.postal_code, part.city].filter(Boolean).join(" ")));
  if (places.size === 1) return [...places][0];
  const cities = new Set(parts.map((part) => part.city.trim()));
  return cities.size === 1 ? [...cities][0] : "";
}

/** Haeuser (Kartengebiet) oder Tueren (Strassenliste) - wie territoryProgress zaehlt. */
function unitOf(part: TerritoryWithStats): SharePart["unit"] {
  return part.house_count > 0 && (part.list_door_total ?? 0) === 0 ? "houses" : "doors";
}

/** Ein Teil, wie Nachricht und Uebersicht ihn nennen - ohne Notiz, die kommt nur in die Nachricht. */
function sharePart(
  part: TerritoryWithStats,
  group: TerritoryGroup | null,
  streets = streetsOf(part.id),
): Omit<SharePart, "note"> {
  const progress = territoryProgress(part);
  const start = streets.find((entry) => !entry.done)?.street.name ?? "";
  return {
    id: part.id,
    title: group ? partTitle(part.name, group.name) : "",
    person: shortName(part.assignee_name),
    status: part.status,
    streets: part.street_count,
    total: progress.total,
    open: Math.max(0, progress.total - progress.done),
    unit: unitOf(part),
    start,
    dueDate: part.due_date,
  };
}

function summaryOf(target: Target): ShareSummary {
  const first = target.parts[0];
  return {
    scope: target.scope,
    name: target.group?.name ?? first?.name ?? "",
    place: placeOf(target.parts),
    parts: target.parts.map((part) => ({ ...sharePart(part, target.group), note: part.note ?? "" })),
  };
}

/**
 * Link zum Teilen holen - der vorhandene, sonst ein neuer. Mit `renew` wird
 * der bisherige ungueltig (etwa wenn er in den falschen Chat ging).
 */
export function shareTerritory(
  actor: User,
  territoryId: number,
  scope: ShareScope,
  renew = false,
): { token: string; summary: ShareSummary } {
  const db = getDb();
  return db
    .transaction(() => {
      const target = shareTarget(actor, territoryId, scope);
      const column = target.group ? "group_id" : "territory_id";
      const key = target.group ? target.group.id : target.territoryId;
      if (renew) db.prepare(`DELETE FROM territory_shares WHERE ${column} = ?`).run(key);
      const existing = db.prepare(`SELECT token FROM territory_shares WHERE ${column} = ?`).get(key) as
        | { token: string }
        | undefined;
      let token = existing?.token ?? "";
      // Zwei gleiche Zufallswerte sind praktisch ausgeschlossen - der Schluessel faengt den Rest ab.
      for (let attempt = 0; !token; attempt++) {
        const candidate = newToken();
        try {
          db.prepare(
            `INSERT INTO territory_shares (token, team_id, ${column}, created_by) VALUES (?, ?, ?, ?)`,
          ).run(candidate, actor.team_id, key, actor.id);
          token = candidate;
        } catch (error) {
          const code = (error as { code?: string }).code;
          if (code !== "SQLITE_CONSTRAINT_PRIMARYKEY" || attempt >= 4) throw error;
        }
      }
      return { token, summary: summaryOf(target) };
    })
    .immediate();
}

/* ------------------------- Oeffentliche Uebersicht ------------------------ */

/** Eine Hausnummer auf der Uebersicht - nur offen oder erledigt, ohne Ergebnis, Namen oder Sperrgrund. */
export interface PublicShareHouse {
  number: string;
  open: boolean;
  point: LatLng | null;
}

export interface PublicShareStreet {
  name: string;
  /** "1–45" - Hausnummern der Strasse, "" ohne. */
  numbers: string;
  open: number;
  total: number;
  done: boolean;
  /** Ziel fuer "Route": erste offene Tuer, sonst der Punkt der Strasse - null ohne Lage. */
  point: LatLng | null;
  houses: PublicShareHouse[];
}

export interface PublicSharePart extends Omit<SharePart, "note"> {
  area: Shape | null;
  /** Wo es losgeht: erste offene Tuer der Startstrasse, sonst die Mitte der Flaeche. */
  startPoint: LatLng | null;
  streetList: PublicShareStreet[];
}

export interface PublicShare {
  scope: ShareScope;
  name: string;
  place: string;
  teamName: string;
  parts: PublicSharePart[];
}

/** "1–45" aus den Hausnummern in ihrer Reihenfolge - oder was in der Strassenliste stand. */
function numbersOf(street: StreetWithStats, houses: HouseNumberWithStats[]): string {
  if (street.house_numbers.trim()) return street.house_numbers.trim().replace(/\s*-\s*/g, "–");
  if (houses.length === 0) return "";
  const first = houses[0].number;
  const last = houses[houses.length - 1].number;
  return first === last ? first : `${first}–${last}`;
}

function publicPart(part: TerritoryWithStats, group: TerritoryGroup | null): PublicSharePart {
  const streets = streetsOf(part.id);
  // Die Notiz ist fuer das Team - sie steht in der Nachricht, nicht auf der offenen Seite.
  const base = sharePart(part, group, streets);
  const area = readShape(part.area_json);
  const streetList = streets.map(({ street, houses, done }): PublicShareStreet => {
    const progress = streetProgress(street, houses);
    const list = houses.map((house) => ({
      number: house.number,
      // Gesperrt zaehlt wie erledigt - warum, steht nur in der App.
      open: !houseTouched(house),
      point: house.lat !== null && house.lng !== null ? ([house.lat, house.lng] as LatLng) : null,
    }));
    const target = list.find((house) => house.open && house.point)?.point ?? null;
    return {
      name: street.name,
      numbers: numbersOf(street, houses),
      open: Math.max(0, progress.total - progress.done),
      total: progress.total,
      done,
      point: target ?? (street.lat !== null && street.lng !== null ? [street.lat, street.lng] : null),
      houses: list,
    };
  });
  const start = streetList.find((street) => !street.done);
  const startPoint: LatLng | null = start?.point ?? (area ? (labelPoint(area)?.point ?? null) : null);
  return { ...base, area, startPoint, streetList };
}

/**
 * Die Uebersicht zu einem Link - live, so wie das Gebiet gerade steht. Ein
 * aufgeteiltes Gebiet zeigt alle Teile, die es noch gibt. Null, wenn der Link
 * ersetzt wurde oder das Gebiet weg ist.
 */
export function publicShare(token: unknown): PublicShare | null {
  if (!isShareToken(token)) return null;
  const db = getDb();
  const row = db.prepare("SELECT token, team_id, territory_id, group_id FROM territory_shares WHERE token = ?").get(token) as
    | ShareRow
    | undefined;
  if (!row) return null;
  const team = db.prepare("SELECT name FROM teams WHERE id = ?").get(row.team_id) as { name: string } | undefined;

  let group: TerritoryGroup | null = null;
  let parts: TerritoryWithStats[] = [];
  if (row.group_id) {
    group = getGroup(row.team_id, row.group_id);
    parts = group ? groupParts(row.team_id, group.id) : [];
  } else if (row.territory_id) {
    const territory = getTerritory(row.territory_id, row.team_id);
    parts = territory ? [territory] : [];
  }
  if (parts.length === 0) return null;

  const first = parts[0];
  return {
    scope: group ? "group" : "territory",
    name: group?.name ?? first.name,
    place: placeOf(parts),
    teamName: team?.name ?? "",
    parts: parts.map((part) => publicPart(part, group)),
  };
}
