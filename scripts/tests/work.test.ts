import assert from "node:assert/strict";
import { after, test } from "node:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { getDb } from "../../src/lib/db";
import { ValidationError } from "../../src/lib/api";
import { autoStartShift, endShift, messagePush, openShift, sendMessage, setPaused, startShift, workLive } from "../../src/lib/work";
import { clock, durationText, msSql, pace, personState, verdict, workedMs } from "../../src/lib/work-model";
import type { User } from "../../src/lib/types";

/* Arbeitsmodus: Schicht, Pause, vergessene Schichten, das Team heute und der Funk - gegen eine echte Datenbank. */

const directory = mkdtempSync(path.join(tmpdir(), "d2d-work-"));
const previous = process.env.DATABASE_PATH;
process.env.DATABASE_PATH = path.join(directory, "test.db");
const db = getDb();
after(() => {
  db.close();
  global.__d2dDb = undefined;
  if (previous === undefined) delete process.env.DATABASE_PATH;
  else process.env.DATABASE_PATH = previous;
  rmSync(directory, { recursive: true, force: true });
});

const MIN = 60_000;
let sequence = 0;

/**
 * "Jetzt" fuer Tests, die "heute" pruefen: 11:00 UTC, also Mittag in Berlin,
 * des juengsten Tages. Mit der echten Uhr schluegen sie kurz vor oder nach
 * Mitternacht fehl, weil ein Teil der Daten auf den Vortag faellt.
 */
function middayNow(): number {
  const DAY = 86_400_000;
  const NOON_UTC = 11 * 3_600_000;
  return Math.floor((Date.now() - NOON_UTC) / DAY) * DAY + NOON_UTC;
}

function team(name: string): number {
  return Number(db.prepare("INSERT INTO teams(name) VALUES (?)").run(name).lastInsertRowid);
}

function person(teamId: number, name: string, role = "MEMBER"): User {
  sequence += 1;
  const id = Number(
    db
      .prepare("INSERT INTO users(team_id, name, email, password_hash, role) VALUES (?, ?, ?, '', ?)")
      .run(teamId, name, `work-${sequence}@example.test`, role).lastInsertRowid,
  );
  return db.prepare("SELECT * FROM users WHERE id = ?").get(id) as User;
}

function visit(user: User, outcome: string, at: number): number {
  const id = Number(
    db
      .prepare("INSERT INTO visits(team_id, user_id, outcome, house_number, created_at) VALUES (?, ?, ?, '1', ?)")
      .run(user.team_id, user.id, outcome, msSql(at)).lastInsertRowid,
  );
  if (outcome === "SALE") {
    db.prepare("INSERT INTO posts(team_id, user_id, kind, visit_id, created_at) VALUES (?, ?, 'SALE', ?, ?)").run(
      user.team_id,
      user.id,
      id,
      msSql(at),
    );
  }
  return id;
}

const invalid = (fn: () => unknown, pattern: RegExp) =>
  assert.throws(fn, (error: unknown) => error instanceof ValidationError && pattern.test(error.message));

test("Uhr, Dauer und Tempo rechnen ohne Pausen und ohne Zufallszahlen", () => {
  const start = Date.parse("2026-12-04T08:00:00Z");
  const shift = { started_at: msSql(start), ended_at: null, paused_at: msSql(start + 60 * MIN), paused_ms: 10 * MIN };
  // 90 Minuten seit Beginn, 10 Minuten alte Pause, 30 Minuten laufende Pause.
  assert.equal(workedMs(shift, start + 90 * MIN), 50 * MIN);
  assert.equal(clock(50 * MIN), "0:50");
  assert.equal(clock(125 * MIN), "2:05");
  assert.equal(durationText(42 * MIN), "42 Min.");
  assert.equal(durationText(185 * MIN), "3 Std. 5 Min.");
  assert.equal(pace(3, 10 * MIN), null, "unter 15 Minuten gibt es kein Tempo");
  assert.equal(pace(30, 90 * MIN), 20);
  assert.equal(personState(null), "off");
  assert.equal(personState({ ended_at: null, paused_at: null }), "live");
  assert.equal(personState({ ended_at: null, paused_at: "2026-12-04 09:00:00" }), "pause");
});

test("der Satz am Ende misst am eigenen Schnitt, sonst an den Tageszielen", () => {
  const goals = { doors: 20, met: 5, sales: 1 };
  assert.equal(verdict({ doors: 0, met: 0, appointments: 0, sales: 0 }, null, goals), "Heute noch keine Tür erfasst.");
  assert.match(verdict({ doors: 30, met: 8, appointments: 1, sales: 3 }, { doors: 40, sales: 1.5 }, goals), /Mehr Abschlüsse/);
  assert.equal(verdict({ doors: 25, met: 6, appointments: 0, sales: 1 }, null, goals), "Alle drei Tagesziele erreicht.");
  assert.equal(verdict({ doors: 25, met: 2, appointments: 0, sales: 0 }, null, goals), "1 von 3 Tageszielen erreicht.");
});

test("Schicht starten, pausieren, beenden - eine offene Schicht je Person", () => {
  const t = team("Schicht");
  const anna = person(t, "Anna Schicht");
  const start = Date.parse("2026-12-04T08:00:00Z");

  const shift = startShift(anna, start);
  assert.equal(startShift(anna, start + MIN).id, shift.id, "ein zweiter Start setzt die laufende fort");

  setPaused(anna, true, start + 60 * MIN);
  assert.ok(openShift(anna, start + 61 * MIN)?.paused_at);
  // Doppelt pausieren aendert nichts.
  setPaused(anna, true, start + 70 * MIN);
  const resumed = setPaused(anna, false, start + 80 * MIN);
  assert.equal(resumed.paused_at, null);
  assert.equal(resumed.paused_ms, 20 * MIN);

  const ended = endShift(anna, start + 120 * MIN)!;
  assert.equal(ended.ended_at, msSql(start + 120 * MIN));
  assert.equal(workedMs(ended), 100 * MIN);
  assert.equal(openShift(anna, start + 121 * MIN), null);
  assert.equal(endShift(anna, start + 122 * MIN), null);
  invalid(() => setPaused(anna, true, start + 123 * MIN), /keine Schicht/);
});

test("die erste Tuer startet die Schicht von selbst - ein alter Offline-Eintrag nicht", () => {
  const t = team("Automatisch");
  const ben = person(t, "Ben Auto");
  const now = Date.parse("2026-12-04T09:00:00Z");

  // Nachgereicht von vor zwei Stunden: keine Schicht "jetzt".
  assert.equal(autoStartShift(ben, new Date(now - 120 * MIN).toISOString(), now), null);
  assert.equal(openShift(ben, now), null);

  // Frisch an der Tuer (mit oder ohne Zeitstempel): die Schicht laeuft.
  const shift = autoStartShift(ben, new Date(now - MIN).toISOString(), now)!;
  assert.ok(shift);
  assert.equal(shift.started_at, msSql(now));
  // Jede weitere Tuer setzt dieselbe Schicht fort.
  assert.equal(autoStartShift(ben, undefined, now + 10 * MIN)?.id, shift.id);
  // Pause bleibt moeglich - und eine Tuer in der Pause beendet sie nicht still.
  setPaused(ben, true, now + 20 * MIN);
  assert.ok(autoStartShift(ben, undefined, now + 25 * MIN)?.paused_at);
});

test("Beenden mitten in der Pause zaehlt die Pause nicht als Arbeit", () => {
  const t = team("Pause");
  const ben = person(t, "Ben Pause");
  const start = Date.parse("2026-12-04T08:00:00Z");
  startShift(ben, start);
  setPaused(ben, true, start + 30 * MIN);
  const ended = endShift(ben, start + 45 * MIN)!;
  assert.equal(workedMs(ended), 30 * MIN);
});

test("eine vergessene Schicht endet beim letzten Lebenszeichen - auch einer Tuer", () => {
  const t = team("Vergessen");
  const cem = person(t, "Cem Vergessen");
  const start = Date.parse("2026-12-03T08:00:00Z");
  startShift(cem, start);
  visit(cem, "NOT_HOME", start + 50 * MIN);
  // Vier Stunden spaeter ohne Abgleich: die Schicht endet bei der letzten Tuer.
  assert.equal(openShift(cem, start + 50 * MIN + 4 * 60 * MIN), null);
  const row = db.prepare("SELECT ended_at FROM work_sessions WHERE user_id = ?").get(cem.id) as { ended_at: string };
  assert.equal(row.ended_at, msSql(start + 50 * MIN));
});

test("Team heute: wer draussen ist, Platz nach Abschluessen, Abschluesse mit Glueckwuenschen", () => {
  const t = team("Live");
  const dora = person(t, "Dora Live");
  const emil = person(t, "Emil Live");
  const fritz = person(t, "Fritz Live");
  person(t, "Gina Daheim");
  const now = middayNow();

  startShift(dora, now - 3 * MIN);
  startShift(emil, now - 3 * MIN);
  setPaused(emil, true, now - 2 * MIN);
  visit(dora, "SALE", now - 2 * MIN);
  visit(dora, "NOT_HOME", now - 2 * MIN);
  const emilSale = visit(emil, "SALE", now - MIN);
  visit(emil, "SALE", now - MIN);
  visit(fritz, "APPOINTMENT", now - MIN);
  const post = db.prepare("SELECT id FROM posts WHERE visit_id = ?").get(emilSale) as { id: number };
  db.prepare("INSERT INTO post_likes(post_id, user_id) VALUES (?, ?)").run(post.id, dora.id);

  const live = workLive(dora, now);
  assert.ok(live.shift, "Dora hat eine offene Schicht");
  assert.equal(live.me.today.doors, 2);
  assert.equal(live.me.shift?.sales, 1);
  assert.equal(live.me.place, 2, "Emil hat zwei Abschluesse, Dora einen");
  assert.equal(live.people.find((p) => p.name === "Fritz Live")?.rank, null, "ohne Abschluss kein Platz");
  assert.match(live.me.chase ?? "", /Emil/);

  const states = Object.fromEntries(live.people.map((p) => [p.name, p.state]));
  assert.deepEqual(states, { "Dora Live": "live", "Emil Live": "pause", "Fritz Live": "off" });
  assert.ok(!live.people.some((p) => p.name === "Gina Daheim"), "wer heute nicht draussen war, steht nicht in der Liste");
  assert.equal(live.people[0].name, "Dora Live", "erst wer draussen ist, dann die Pause");

  assert.equal(live.events.length, 4);
  const liked = live.events.find((e) => e.visit_id === emilSale)!;
  assert.equal(liked.likes, 1);
  assert.equal(liked.liked, true);
  assert.ok(live.events.some((e) => e.outcome === "APPOINTMENT" && e.post_id === null));
});

test("Funk: Nachricht an alle in der Schicht, Anfeuern mit Pause dazwischen, nur im eigenen Team", () => {
  const t = team("Funk");
  const hans = person(t, "Hans Funk");
  const ida = person(t, "Ida Funk");
  const jan = person(t, "Jan Funk");
  const fremd = person(team("Anderes Team"), "Fremd Funk");
  const now = middayNow();
  startShift(ida, now - 5 * MIN);
  startShift(hans, now - 5 * MIN);

  const sent = sendMessage(hans, { body: "  Straße   fertig  " }, now);
  assert.equal(sent.message.body, "Straße fertig");
  assert.equal(sent.message.kind, "TEXT");
  assert.deepEqual(sent.notify, [ida.id], "Push nur an andere mit offener Schicht");
  invalid(() => sendMessage(hans, { body: "   " }, now), /leer/);

  const cheer = sendMessage(hans, { kind: "CHEER", toUserId: jan.id }, now);
  assert.equal(cheer.message.body, "Weiter so!");
  assert.equal(cheer.message.to_name, "Jan Funk");
  assert.deepEqual(cheer.notify, [jan.id]);
  invalid(() => sendMessage(hans, { kind: "CHEER", toUserId: jan.id }, now + 5 * MIN), /Gerade erst/);
  assert.doesNotThrow(() => sendMessage(hans, { kind: "CHEER", toUserId: jan.id }, now + 11 * MIN));
  invalid(() => sendMessage(hans, { kind: "CHEER", toUserId: hans.id }, now), /selbst/);
  invalid(() => sendMessage(hans, { kind: "CHEER", toUserId: fremd.id }, now), /gibt es im Team nicht/);
  invalid(() => sendMessage(hans, { kind: "CHEER" }, now), /Wen/);

  const messages = workLive(ida, now + 12 * MIN).messages;
  assert.equal(messages.length, 3);
  assert.equal(messages[0].kind, "CHEER", "das Neueste zuerst");
  assert.deepEqual(messagePush(hans, cheer.message), { title: "Hans feuert dich an", body: "Weiter so!" });
  assert.deepEqual(messagePush(hans, sent.message), { title: "Funk · Hans", body: "Straße fertig" });
  assert.equal(workLive(fremd, now).messages.length, 0, "andere Teams hoeren nichts");
});

test("Karte der Kollegen: die zuletzt erfasste Tuer - nur waehrend der Schicht", () => {
  const t = team("Karte");
  const hanna = person(t, "Hanna Karte");
  const ida = person(t, "Ida Karte");
  const now = middayNow();
  const territory = db.prepare("INSERT INTO territories(team_id, name) VALUES (?, 'Nord')").run(t).lastInsertRowid;
  const street = Number(
    db.prepare("INSERT INTO streets(territory_id, name) VALUES (?, 'Ringstraße')").run(territory).lastInsertRowid,
  );
  const stamp = (ms: number) => new Date(ms).toISOString().slice(0, 19).replace("T", " ");
  const door = (user: User, number: string, at: number) =>
    db
      .prepare("INSERT INTO visits(team_id, user_id, street_id, outcome, house_number, created_at) VALUES (?, ?, ?, 'NOT_HOME', ?, ?)")
      .run(t, user.id, street, number, stamp(at));

  startShift(hanna, now - 5 * MIN);
  door(hanna, "3", now - 4 * MIN);
  door(hanna, "7", now - 2 * MIN);
  door(ida, "9", now - 3 * MIN); // Ida ohne Schicht

  const live = workLive(hanna, now);
  assert.deepEqual(live.people.find((p) => p.id === hanna.id)?.last_door, { street_id: street, house_number: "7" });
  assert.equal(live.people.find((p) => p.id === ida.id)?.last_door, null, "ohne Schicht nicht auf der Karte");
});
