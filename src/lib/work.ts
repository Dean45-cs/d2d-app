import { getDb } from "./db";
import { ValidationError } from "./api";
import { activeDays, teamTotals } from "./community";
import { berlinMidnight } from "./format";
import { berlinDayOf } from "./visit-stats";
import { chaseLine, firstName, hasPlaces, metricByKey, rank } from "./ranking";
import { totals, type Totals } from "./queries";
import {
  CHEER_GAP_MS,
  STALE_MS,
  cleanMessage,
  msSql,
  personState,
  sqlMs,
  type PersonState,
} from "./work-model";
import type { User } from "./types";

/*
 * Arbeitsmodus auf dem Server: Schichten, das Team im Einsatz und der Funk.
 * Die Rechnerei (Dauer, Tempo, Status) steht in work-model.ts.
 */

export interface WorkShift {
  id: number;
  user_id: number;
  started_at: string;
  ended_at: string | null;
  paused_at: string | null;
  paused_ms: number;
  last_seen_at: string;
}

export interface LivePerson {
  id: number;
  name: string;
  avatar: string;
  state: PersonState;
  /** Beginn der offenen Schicht. */
  since: string | null;
  /** Letzte Tuer heute. */
  last_visit_at: string | null;
  /**
   * Wo die letzte Tuer heute war - nur waehrend der Schicht, fuer die Karte
   * der Kollegen. Keine Ortung: die zuletzt erfasste Adresse.
   */
  last_door: { street_id: number; house_number: string } | null;
  doors: number;
  met: number;
  appointments: number;
  sales: number;
  /** Platz nach Abschluessen heute; null ohne Wertung. */
  rank: number | null;
}

export interface LiveEvent {
  visit_id: number;
  post_id: number | null;
  user_id: number;
  name: string;
  avatar: string;
  outcome: "SALE" | "APPOINTMENT";
  energy_type: string;
  territory: string;
  at: string;
  likes: number;
  liked: boolean;
}

export interface WorkMessage {
  id: number;
  user_id: number;
  name: string;
  avatar: string;
  to_user_id: number | null;
  to_name: string | null;
  kind: "TEXT" | "CHEER";
  body: string;
  at: string;
}

export interface MyStand {
  today: Totals;
  shift: Totals | null;
  place: number | null;
  of: number;
  chase: string | null;
  /** Durchschnitt je Arbeitstag der letzten 30 Tage mit Tueren (ohne heute). */
  average: { doors: number; sales: number } | null;
  /** Gearbeitete Zeit aller Schichten heute, ohne die offene. */
  earlierMs: number;
}

export interface WorkLive {
  shift: WorkShift | null;
  me: MyStand;
  people: LivePerson[];
  events: LiveEvent[];
  messages: WorkMessage[];
  serverNow: string;
}

const SHIFT_COLUMNS = "id, user_id, started_at, ended_at, paused_at, paused_ms, last_seen_at";

/**
 * Offene Schichten ohne Lebenszeichen schliessen - beim letzten Abgleich
 * oder der letzten Tuer, was spaeter war. Laeuft vor jedem Lesen.
 */
export function closeStaleShifts(teamId: number, now = Date.now()): void {
  const db = getDb();
  const open = db
    .prepare(`SELECT ${SHIFT_COLUMNS} FROM work_sessions WHERE team_id = ? AND ended_at IS NULL`)
    .all(teamId) as WorkShift[];
  for (const shift of open) {
    const lastVisit = db
      .prepare("SELECT MAX(created_at) AS at FROM visits WHERE user_id = ? AND created_at >= ?")
      .get(shift.user_id, shift.started_at) as { at: string | null };
    const seen = Math.max(sqlMs(shift.last_seen_at), lastVisit.at ? sqlMs(lastVisit.at) : 0);
    if (now - seen <= STALE_MS) continue;
    const end = msSql(seen);
    // Eine Pause, die bis zum Ende lief, zaehlt als Pause.
    const pause = shift.paused_at ? Math.max(0, seen - sqlMs(shift.paused_at)) : 0;
    db.prepare("UPDATE work_sessions SET ended_at = ?, paused_at = NULL, paused_ms = paused_ms + ? WHERE id = ?").run(
      end,
      pause,
      shift.id,
    );
  }
}

export function openShift(user: Pick<User, "id" | "team_id">, now = Date.now()): WorkShift | null {
  closeStaleShifts(user.team_id, now);
  return (
    (getDb()
      .prepare(`SELECT ${SHIFT_COLUMNS} FROM work_sessions WHERE user_id = ? AND ended_at IS NULL`)
      .get(user.id) as WorkShift | undefined) ?? null
  );
}

/** Schicht starten - laeuft schon eine, bleibt es diese. */
export function startShift(user: Pick<User, "id" | "team_id">, now = Date.now()): WorkShift {
  const running = openShift(user, now);
  if (running) return running;
  const stamp = msSql(now);
  const id = Number(
    getDb()
      .prepare("INSERT INTO work_sessions (team_id, user_id, started_at, last_seen_at) VALUES (?, ?, ?, ?)")
      .run(user.team_id, user.id, stamp, stamp).lastInsertRowid,
  );
  return getDb().prepare(`SELECT ${SHIFT_COLUMNS} FROM work_sessions WHERE id = ?`).get(id) as WorkShift;
}

/** Eine Tuer, die laenger her ist, startet keine Schicht mehr (nachgereichte Offline-Eintraege). */
export const AUTO_START_MAX_AGE_MS = 15 * 60 * 1000;

/**
 * Die Schicht beginnt von selbst mit der ersten Tuer - niemand muss an der
 * Tuer an einen Knopf denken. Laeuft schon eine, bleibt es diese. Ein
 * nachgereichter Eintrag von vor Stunden startet keine Schicht "jetzt".
 */
export function autoStartShift(
  user: Pick<User, "id" | "team_id">,
  recordedAt: unknown,
  now = Date.now(),
): WorkShift | null {
  const at = typeof recordedAt === "string" ? Date.parse(recordedAt) : Number.NaN;
  if (Number.isFinite(at) && now - at > AUTO_START_MAX_AGE_MS) return openShift(user, now);
  return startShift(user, now);
}

/** Schicht beenden; eine laufende Pause endet mit. Ohne offene Schicht: null. */
export function endShift(user: Pick<User, "id" | "team_id">, now = Date.now()): WorkShift | null {
  const shift = openShift(user, now);
  if (!shift) return null;
  const pause = shift.paused_at ? Math.max(0, now - sqlMs(shift.paused_at)) : 0;
  getDb()
    .prepare(
      "UPDATE work_sessions SET ended_at = ?, paused_at = NULL, paused_ms = paused_ms + ?, last_seen_at = ? WHERE id = ?",
    )
    .run(msSql(now), pause, msSql(now), shift.id);
  return getDb().prepare(`SELECT ${SHIFT_COLUMNS} FROM work_sessions WHERE id = ?`).get(shift.id) as WorkShift;
}

/** Pause an oder aus. Ohne offene Schicht gibt es nichts zu pausieren. */
export function setPaused(user: Pick<User, "id" | "team_id">, paused: boolean, now = Date.now()): WorkShift {
  const shift = openShift(user, now);
  if (!shift) throw new ValidationError("Es läuft keine Schicht.");
  const db = getDb();
  if (paused && !shift.paused_at) {
    db.prepare("UPDATE work_sessions SET paused_at = ?, last_seen_at = ? WHERE id = ?").run(msSql(now), msSql(now), shift.id);
  } else if (!paused && shift.paused_at) {
    const pause = Math.max(0, now - sqlMs(shift.paused_at));
    db.prepare("UPDATE work_sessions SET paused_at = NULL, paused_ms = paused_ms + ?, last_seen_at = ? WHERE id = ?").run(
      pause,
      msSql(now),
      shift.id,
    );
  }
  return db.prepare(`SELECT ${SHIFT_COLUMNS} FROM work_sessions WHERE id = ?`).get(shift.id) as WorkShift;
}

/** Lebenszeichen der offenen Schicht. */
export function touchShift(shift: WorkShift | null, now = Date.now()): void {
  if (!shift) return;
  getDb().prepare("UPDATE work_sessions SET last_seen_at = ? WHERE id = ?").run(msSql(now), shift.id);
}

/** Gearbeitete Zeit der heute beendeten Schichten - fuer "heute insgesamt". */
function earlierToday(userId: number, since: string): number {
  const rows = getDb()
    .prepare(
      "SELECT started_at, ended_at, paused_ms FROM work_sessions WHERE user_id = ? AND ended_at IS NOT NULL AND ended_at >= ?",
    )
    .all(userId, since) as Array<{ started_at: string; ended_at: string; paused_ms: number }>;
  return rows.reduce(
    (sum, row) => sum + Math.max(0, sqlMs(row.ended_at) - Math.max(sqlMs(row.started_at), sqlMs(since)) - row.paused_ms),
    0,
  );
}

/** Durchschnittlicher Arbeitstag der letzten 30 Tage mit Tueren - ohne heute (Berliner Tage). */
function averageDay(teamId: number, userId: number, today: string): { doors: number; sales: number } | null {
  const days = activeDays(teamId, userId, 31).filter((day) => day.day < today).slice(0, 30);
  if (days.length < 3) return null;
  const sum = days.reduce((acc, day) => ({ doors: acc.doors + day.doors, sales: acc.sales + (day.sales ?? 0) }), {
    doors: 0,
    sales: 0,
  });
  return { doors: sum.doors / days.length, sales: sum.sales / days.length };
}

/**
 * Alles, was der Arbeitsmodus beim Abgleich braucht: die eigene Schicht,
 * der eigene Stand samt Platz, das Team heute, Abschluesse und Termine des
 * Tages und der Funk. Schreibt nebenbei das Lebenszeichen.
 */
export function workLive(user: User, now = Date.now()): WorkLive {
  const db = getDb();
  const shift = openShift(user, now);
  touchShift(shift, now);
  const midnight = berlinMidnight(0, new Date(now));

  const today = totals(user.team_id, { userId: user.id, since: midnight });
  const shiftTotals = shift ? totals(user.team_id, { userId: user.id, since: shift.started_at }) : null;

  const board = teamTotals(user.team_id, { since: midnight });
  const metric = metricByKey("sales");
  const ranked = rank(metric, board);
  const places = hasPlaces(metric, ranked);
  // Einen Platz hat, wer heute schon abgeschlossen hat - "Platz 2" mit null Abschluessen waere geschoent.
  const placed = (entry: (typeof ranked)[number] | undefined) =>
    entry && places && (entry.value ?? 0) > 0 ? entry.rank : null;
  const placeOf = new Map(ranked.map((entry) => [entry.user_id, placed(entry)]));
  const mine = ranked.find((entry) => entry.user_id === user.id);

  const shifts = new Map(
    (
      db
        .prepare(`SELECT ${SHIFT_COLUMNS} FROM work_sessions WHERE team_id = ? AND ended_at IS NULL`)
        .all(user.team_id) as WorkShift[]
    ).map((s) => [s.user_id, s]),
  );
  const lastVisit = new Map(
    (
      db
        .prepare(
          // Ueber den Index (Team, Zeit): nur die Besuche von heute, nie die ganze Tabelle.
          "SELECT user_id, MAX(created_at) AS at FROM visits WHERE team_id = ? AND created_at >= ? GROUP BY user_id",
        )
        .all(user.team_id, midnight) as Array<{ user_id: number; at: string }>
    ).map((row) => [row.user_id, row.at]),
  );

  // Die letzte erfasste Tuer heute je Person (hoechste id = zuletzt erfasst).
  const lastDoor = new Map(
    (
      db
        .prepare(
          `SELECT v.user_id, v.street_id, v.house_number FROM visits v
            WHERE v.id IN (SELECT MAX(id) FROM visits WHERE team_id = ? AND created_at >= ? GROUP BY user_id)
              AND v.street_id IS NOT NULL`,
        )
        .all(user.team_id, midnight) as Array<{ user_id: number; street_id: number; house_number: string }>
    ).map((row) => [row.user_id, { street_id: row.street_id, house_number: row.house_number }]),
  );

  const order: Record<PersonState, number> = { live: 0, pause: 1, off: 2 };
  const people: LivePerson[] = board
    // Wer heute weder draussen war noch eine Schicht hat, gehoert nicht in "heute" - ausser er ist man selbst.
    .filter((p) => p.user_id === user.id || shifts.has(p.user_id) || p.doors > 0)
    .map((p) => {
      const open = shifts.get(p.user_id) ?? null;
      return {
        id: p.user_id,
        name: p.user_name,
        avatar: p.avatar,
        state: personState(open),
        since: open?.started_at ?? null,
        last_visit_at: lastVisit.get(p.user_id) ?? null,
        last_door: open ? (lastDoor.get(p.user_id) ?? null) : null,
        doors: p.doors,
        met: p.met,
        appointments: p.appointments,
        sales: p.sales,
        rank: placeOf.get(p.user_id) ?? null,
      };
    })
    .sort(
      (a, b) =>
        order[a.state] - order[b.state] ||
        b.sales - a.sales ||
        b.doors - a.doors ||
        a.name.localeCompare(b.name, "de"),
    );

  const events = db
    .prepare(
      `SELECT v.id AS visit_id, p.id AS post_id, v.user_id, u.name, avatar_src(u.id, u.avatar) AS avatar,
              v.outcome, v.energy_type, COALESCE(t.name, '') AS territory, v.created_at AS at,
              (SELECT COUNT(*) FROM post_likes l WHERE l.post_id = p.id) AS likes,
              EXISTS (SELECT 1 FROM post_likes l WHERE l.post_id = p.id AND l.user_id = ?) AS liked
         FROM visits v
         JOIN users u ON u.id = v.user_id
         LEFT JOIN posts p ON p.visit_id = v.id
         LEFT JOIN territories t ON t.id = v.territory_id
        WHERE v.team_id = ? AND v.created_at >= ? AND v.outcome IN ('SALE','APPOINTMENT')
        ORDER BY v.created_at DESC, v.id DESC
        LIMIT 40`,
    )
    .all(user.id, user.team_id, midnight)
    .map((row) => ({ ...(row as LiveEvent), liked: Boolean((row as { liked: number }).liked) })) as LiveEvent[];

  return {
    shift,
    me: {
      today,
      shift: shiftTotals,
      place: placed(mine),
      of: ranked.filter((entry) => placed(entry) !== null).length,
      chase: chaseLine(metric, ranked, user.id),
      average: averageDay(user.team_id, user.id, berlinDayOf(now)),
      earlierMs: earlierToday(user.id, midnight),
    },
    people,
    events,
    messages: listMessages(user, midnight),
    serverNow: msSql(now),
  };
}

const MESSAGE_SELECT = `SELECT m.id, m.user_id, u.name, avatar_src(u.id, u.avatar) AS avatar, m.to_user_id, r.name AS to_name,
              m.kind, m.body, m.created_at AS at
         FROM work_messages m
         JOIN users u ON u.id = m.user_id
         LEFT JOIN users r ON r.id = m.to_user_id`;

/** Funk des Tages, das Neueste zuerst - fuer das ganze Team sichtbar, auch das "Weiter so". */
export function listMessages(user: Pick<User, "team_id">, since: string): WorkMessage[] {
  return getDb()
    .prepare(`${MESSAGE_SELECT} WHERE m.team_id = ? AND m.created_at >= ? ORDER BY m.id DESC LIMIT 60`)
    .all(user.team_id, since) as WorkMessage[];
}

export interface SentMessage {
  message: WorkMessage;
  /** Wer per Push Bescheid bekommt. */
  notify: number[];
}

/**
 * Nachricht in den Funk. Ohne Empfaenger an alle; mit Empfaenger und
 * kind "CHEER" ein "Weiter so" an eine Person - hoechstens alle zehn Minuten,
 * damit niemand mit Daumen zugeschuettet wird.
 */
export function sendMessage(
  user: User,
  input: { body?: unknown; toUserId?: unknown; kind?: unknown },
  now = Date.now(),
): SentMessage {
  const db = getDb();
  const kind = input.kind === "CHEER" ? "CHEER" : "TEXT";
  const toUserId = input.toUserId === undefined || input.toUserId === null ? null : Number(input.toUserId);
  if (toUserId !== null) {
    const target = db.prepare("SELECT id FROM users WHERE id = ? AND team_id = ? AND active = 1").get(toUserId, user.team_id);
    if (!target) throw new ValidationError("Diese Person gibt es im Team nicht.");
    if (toUserId === user.id) throw new ValidationError("Sich selbst anfeuern geht nicht.");
  }
  if (kind === "CHEER" && toUserId === null) throw new ValidationError("Wen möchtest du anfeuern?");

  let body = cleanMessage(input.body);
  if (kind === "TEXT" && !body) throw new ValidationError("Die Nachricht ist leer.");
  if (kind === "CHEER") {
    body = body || "Weiter so!";
    const recent = db
      .prepare(
        "SELECT 1 FROM work_messages WHERE user_id = ? AND to_user_id = ? AND kind = 'CHEER' AND created_at >= ?",
      )
      .get(user.id, toUserId, msSql(now - CHEER_GAP_MS));
    if (recent) throw new ValidationError("Gerade erst angefeuert – gleich wieder.");
  }

  const id = Number(
    db
      .prepare("INSERT INTO work_messages (team_id, user_id, to_user_id, kind, body, created_at) VALUES (?, ?, ?, ?, ?, ?)")
      .run(user.team_id, user.id, toUserId, kind, body, msSql(now)).lastInsertRowid,
  );
  const message = db.prepare(`${MESSAGE_SELECT} WHERE m.id = ?`).get(id) as WorkMessage;

  // Push: das "Weiter so" an die Person; Nachrichten an alle, die gerade eine Schicht haben.
  const notify =
    toUserId !== null
      ? [toUserId]
      : (
          db
            .prepare("SELECT user_id FROM work_sessions WHERE team_id = ? AND ended_at IS NULL AND user_id <> ?")
            .all(user.team_id, user.id) as Array<{ user_id: number }>
        ).map((row) => row.user_id);
  return { message, notify };
}

/** Text der Push-Nachricht zum Funk. */
export function messagePush(sender: Pick<User, "name">, message: WorkMessage): { title: string; body: string } {
  if (message.kind === "CHEER") return { title: `${firstName(sender.name)} feuert dich an`, body: message.body };
  return { title: `Funk · ${firstName(sender.name)}`, body: message.body };
}
