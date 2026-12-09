import { berlinParts, berlinWallToSql } from "./format";
import { berlinDaySql, DAY_COLUMNS, dayContribution } from "./stats-schema";

/*
 * Lesen aus den Tagessummen (stats-schema.ts).
 *
 * Ein Zeitraum [since, until) besteht aus ganzen Berliner Tagen - die
 * kommen fertig aus visit_days/team_days, eine Zeile je Tag - und hoechstens
 * zwei angebrochenen Tagen an den Raendern (etwa "seit Schichtbeginn"), die
 * direkt aus visits gezaehlt werden. Beides zusammen ergibt exakt dieselben
 * Zahlen wie eine Zaehlung ueber alle Besuche, nur ohne mit der Historie
 * langsamer zu werden.
 */

export type DayColumn = (typeof DAY_COLUMNS)[number];

/** Ein angebrochener Tag: Besuche in [since, until), alle am Berliner Tag `day`. */
interface PartialDay {
  since: string | null;
  until: string | null;
  /** null: Tag je Besuch in SQL bestimmen (nur bei unbekanntem Zeitformat). */
  day: string | null;
}

export interface RangeSplit {
  /** Ganze Tage von/bis einschliesslich (null = offen); null: keine ganzen Tage. */
  days: { from: string | null; to: string | null } | null;
  partial: PartialDay[];
}

// "2026-12-09 14:05:00" wie in der Datenbank; ein blosses Datum zaehlt wie in SQLite als 00:00 UTC.
const SQL_TIME = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?/;

/** SQLite-Zeitstempel (UTC) als Millisekunden; null, wenn das Format unbekannt ist. */
function sqlMs(value: string): number | null {
  const match = SQL_TIME.exec(value);
  if (!match) return null;
  const [, y, mo, d, h, mi, s] = match;
  const ms = Date.UTC(Number(y), Number(mo) - 1, Number(d), Number(h ?? 0), Number(mi ?? 0), Number(s ?? 0));
  return Number.isFinite(ms) ? ms : null;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Berliner Kalendertag eines Zeitpunkts: "2026-12-09". */
export function berlinDayOf(ms: number): string {
  const { year, month, day } = berlinParts(new Date(ms));
  return `${year}-${pad(month)}-${pad(day)}`;
}

/** Kalendertag plus/minus n Tage - im Kalender gerechnet, nicht in 24 Stunden. */
export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

/** Mitternacht eines Berliner Tags als SQLite-Zeitstempel in UTC. */
export function berlinMidnightOf(day: string): string {
  const [y, m, d] = day.split("-").map(Number);
  return berlinWallToSql(Date.UTC(y, m - 1, d));
}

/** Zerlegt [since, until) in ganze Berliner Tage und angebrochene Randtage. */
export function splitRange(since?: string, until?: string): RangeSplit {
  const sinceMs = since === undefined ? null : sqlMs(since);
  const untilMs = until === undefined ? null : sqlMs(until);
  if ((since !== undefined && sinceMs === null) || (until !== undefined && untilMs === null)) {
    // Unbekanntes Format: lieber langsam und richtig - alles aus den Besuchen.
    return { days: null, partial: [{ since: since ?? null, until: until ?? null, day: null }] };
  }
  if (since !== undefined && until !== undefined && since >= until) return { days: null, partial: [] };

  const partial: PartialDay[] = [];
  let from: string | null = null;
  let to: string | null = null;
  const sinceDay = sinceMs === null ? null : berlinDayOf(sinceMs);
  const untilDay = untilMs === null ? null : berlinDayOf(untilMs);

  if (since !== undefined && until !== undefined && sinceDay === untilDay) {
    // Beide Grenzen im selben Tag: nur dieser Ausschnitt.
    return { days: null, partial: [{ since, until, day: sinceDay }] };
  }
  if (since !== undefined && sinceDay !== null) {
    if (since === berlinMidnightOf(sinceDay)) {
      from = sinceDay;
    } else {
      from = addDays(sinceDay, 1);
      partial.push({ since, until: berlinMidnightOf(from), day: sinceDay });
    }
  }
  if (until !== undefined && untilDay !== null) {
    to = addDays(untilDay, -1);
    const midnight = berlinMidnightOf(untilDay);
    if (until !== midnight) partial.push({ since: midnight, until, day: untilDay });
  }
  const days = from !== null && to !== null && from > to ? null : { from, to };
  return { days, partial };
}

export interface DayScope {
  teamId: number;
  /** Eine Person oder mehrere; ohne: das ganze Team. */
  userId?: number;
  userIds?: number[];
  /** Je Person (visit_days) oder Team gesamt (team_days). Mit userId/userIds immer je Person. */
  level?: "user" | "team";
}

/** Spalten, die nur vom Ergebnis abhaengen - fuer Randtage reicht dann der Index (Team, Zeit, Ergebnis, Person). */
export const OUTCOME_COLUMNS: readonly DayColumn[] = ["doors", "met", "appointments", "sales", "not_home"];

interface Source {
  sql: string;
  params: Record<string, unknown>;
}

/**
 * Tagessummen eines Zeitraums als Zeilen (team_id, [user_id,] day, doors, met, ...):
 * ganze Tage aus den Tagessummen, Randtage aus den Besuchen. null: der Zeitraum ist leer.
 */
export function daySource(
  scope: DayScope,
  split: RangeSplit,
  columns: readonly DayColumn[] = DAY_COLUMNS,
): Source | null {
  const perUser = scope.level !== "team" || scope.userId !== undefined || scope.userIds !== undefined;
  const params: Record<string, unknown> = { team: scope.teamId };
  let userFilter = "";
  if (scope.userId !== undefined) {
    userFilter = " AND user_id = @user";
    params.user = scope.userId;
  } else if (scope.userIds !== undefined) {
    userFilter = " AND user_id IN (SELECT value FROM json_each(@users))";
    params.users = JSON.stringify(scope.userIds);
  }
  const keys = perUser ? "team_id, user_id" : "team_id";
  const parts: string[] = [];

  if (split.days) {
    const where = [`team_id = @team${userFilter}`];
    if (split.days.from !== null) where.push("day >= @from");
    if (split.days.to !== null) where.push("day <= @to");
    params.from = split.days.from;
    params.to = split.days.to;
    parts.push(
      `SELECT ${keys}, day, ${columns.join(", ")} FROM ${perUser ? "visit_days" : "team_days"} WHERE ${where.join(" AND ")}`,
    );
  }
  // Nur die gefragten Spalten zaehlen: ohne Produktspalten braucht SQLite die Tabelle nicht.
  const contribution = dayContribution("visits");
  const sums = columns.map((column) => `SUM(${contribution[DAY_COLUMNS.indexOf(column)]}) AS ${column}`).join(", ");
  split.partial.forEach((part, index) => {
    const where = [`team_id = @team${userFilter}`];
    if (part.since !== null) {
      where.push(`created_at >= @since${index}`);
      params[`since${index}`] = part.since;
    }
    if (part.until !== null) {
      where.push(`created_at < @until${index}`);
      params[`until${index}`] = part.until;
    }
    const day = part.day === null ? berlinDaySql("created_at") : `@day${index}`;
    if (part.day !== null) params[`day${index}`] = part.day;
    parts.push(
      `SELECT ${keys}, ${day} AS day, ${sums} FROM visits WHERE ${where.join(" AND ")}
        GROUP BY ${keys}${part.day === null ? ", day" : ""}`,
    );
  });
  if (parts.length === 0) return null;
  return { sql: parts.join("\nUNION ALL\n"), params };
}

/** Ablehnungsgruende eines Zeitraums als Zeilen (reason_id, count). null: der Zeitraum ist leer. */
export function reasonSource(scope: { teamId: number; userId?: number }, split: RangeSplit): Source | null {
  const params: Record<string, unknown> = { team: scope.teamId };
  const userFilter = scope.userId === undefined ? "" : " AND user_id = @user";
  if (scope.userId !== undefined) params.user = scope.userId;
  const parts: string[] = [];
  if (split.days) {
    const where = [`team_id = @team${userFilter}`];
    if (split.days.from !== null) where.push("day >= @from");
    if (split.days.to !== null) where.push("day <= @to");
    params.from = split.days.from;
    params.to = split.days.to;
    parts.push(
      `SELECT reason_id, count FROM ${scope.userId === undefined ? "team_reason_days" : "reason_days"} WHERE ${where.join(" AND ")}`,
    );
  }
  split.partial.forEach((part, index) => {
    const where = [`team_id = @team${userFilter}`, "reason_id IS NOT NULL"];
    if (part.since !== null) {
      where.push(`created_at >= @since${index}`);
      params[`since${index}`] = part.since;
    }
    if (part.until !== null) {
      where.push(`created_at < @until${index}`);
      params[`until${index}`] = part.until;
    }
    parts.push(`SELECT reason_id, COUNT(*) AS count FROM visits WHERE ${where.join(" AND ")} GROUP BY reason_id`);
  });
  if (parts.length === 0) return null;
  return { sql: parts.join("\nUNION ALL\n"), params };
}

/** SQLite-Zeitstempel in UTC fuer "jetzt minus ms" - wie datetime('now', '-30 days'). */
export function sqlAgo(ms: number, now = Date.now()): string {
  return new Date(now - ms).toISOString().slice(0, 19).replace("T", " ");
}
