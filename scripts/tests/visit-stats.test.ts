import assert from "node:assert/strict";
import { after, test } from "node:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { getDb } from "../../src/lib/db";
import { listDoorbells, listHouseNumbers, listStreets, listTerritories, totals } from "../../src/lib/queries";
import {
  berlinDaySql,
  berlinHourSql,
  berlinLocalSql,
  DAY_COLUMNS,
  dayContribution,
  deleteTeamVisits,
} from "../../src/lib/stats-schema";
import { addDays, berlinDayOf, berlinMidnightOf, splitRange } from "../../src/lib/visit-stats";

/*
 * Tagessummen, Tuerzaehler und Zwischenspeicher (stats-schema.ts): Trigger
 * fuehren sie bei jeder Aenderung mit. Hier wird nach vielen zufaelligen
 * Aenderungen gegen eine frische Zaehlung aus `visits` geprueft - jede
 * Abweichung waere eine falsche Zahl auf irgendeiner Seite.
 */

const directory = mkdtempSync(path.join(tmpdir(), "d2d-visit-stats-"));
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

const insert = (sql: string, ...params: unknown[]) => Number(db.prepare(sql).run(...params).lastInsertRowid);

// Zufall mit festem Startwert: jeder Lauf prueft dieselbe Folge.
let seed = 20261209;
const random = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const pick = <T>(list: readonly T[]): T => list[Math.floor(random() * list.length)];

let people = 0;
function makeTeam(name: string) {
  const teamId = insert("INSERT INTO teams(name) VALUES (?)", name);
  const users = [0, 1, 2].map(() => {
    const label = `stats-${++people}`;
    return insert("INSERT INTO users(team_id, name, email, password_hash, role) VALUES (?, ?, ?, '', 'MEMBER')",
      teamId, label, `${label}@example.test`);
  });
  const reasons = ["Kein Interesse", "Schon gewechselt"].map((label, index) =>
    insert("INSERT INTO rejection_reasons(team_id, code, label) VALUES (?, ?, ?)", teamId, `R${index}`, label));
  const territories = ["Nord", "Sued"].map((label) =>
    insert("INSERT INTO territories(team_id, name) VALUES (?, ?)", teamId, `${name} ${label}`));
  const streets = [
    insert("INSERT INTO streets(territory_id, name) VALUES (?, 'Hauptstraße')", territories[0]),
    insert("INSERT INTO streets(territory_id, name) VALUES (?, 'Ringstraße')", territories[0]),
    insert("INSERT INTO streets(territory_id, name) VALUES (?, 'Bahnhofstraße')", territories[1]),
  ];
  const houses: Array<{ id: number; street: number; number: string }> = [];
  for (const street of streets) {
    for (const number of ["1", "2", "12a", "14 B"]) {
      houses.push({ id: insert("INSERT INTO house_numbers(street_id, number) VALUES (?, ?)", street, number), street, number });
    }
  }
  const bells: Array<{ id: number; house: number }> = [];
  for (const house of houses.slice(0, 6)) {
    for (const label of ["Meyer", "Schulz"]) {
      bells.push({ id: insert("INSERT INTO doorbells(house_number_id, label) VALUES (?, ?)", house.id, label), house: house.id });
    }
  }
  return { teamId, users, reasons, territories, streets, houses, bells };
}

/** Zeitpunkte gern um Mitternacht und um die Zeitumstellung - dort liegen die Fehler. */
function randomTime(): string {
  const r = random();
  let ms: number;
  if (r < 0.3) ms = Date.UTC(2026, 2, 28, 22, 0) + Math.floor(random() * 6 * 3_600_000); // Sommerzeit beginnt
  else if (r < 0.5) ms = Date.UTC(2026, 9, 24, 22, 0) + Math.floor(random() * 6 * 3_600_000); // Sommerzeit endet
  else if (r < 0.7) ms = Date.UTC(2026, 11, 8, 22, 30) + Math.floor(random() * 3_600_000); // um Mitternacht
  else ms = Date.UTC(2026, 0, 1) + Math.floor(random() * 360 * 86_400_000);
  return new Date(ms).toISOString().slice(0, 19).replace("T", " ");
}

type Team = ReturnType<typeof makeTeam>;

function addVisit(team: Team): number {
  const house = pick(team.houses);
  const territory = db.prepare("SELECT territory_id FROM streets WHERE id = ?").get(house.street) as { territory_id: number } | undefined;
  const bell = random() < 0.4 ? team.bells.find((b) => b.house === house.id) : undefined;
  const outcome = pick(["NOT_HOME", "MET_NO_SALE", "APPOINTMENT", "SALE"] as const);
  // Hausnummer mal anders geschrieben: "12 A" und "12a" sind dieselbe Tuer.
  const number = random() < 0.2 ? ` ${house.number.toUpperCase().replace(" ", "")} ` : house.number;
  return insert(
    `INSERT INTO visits(team_id, user_id, territory_id, street_id, house_number, doorbell_id, outcome, reason_id, energy_type, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    team.teamId, pick(team.users), territory?.territory_id ?? null, territory ? house.street : null, number, bell?.id ?? null,
    outcome, outcome === "MET_NO_SALE" ? pick(team.reasons) : null,
    outcome === "SALE" ? pick(["", "STROM", "GAS", "BEIDES"] as const) : "", randomTime(),
  );
}

function mutate(team: Team, steps: number): void {
  const anyVisit = () =>
    db.prepare("SELECT id FROM visits WHERE team_id = ? ORDER BY random() LIMIT 1").get(team.teamId) as { id: number } | undefined;
  for (let i = 0; i < steps; i++) {
    const r = random();
    const visit = anyVisit();
    if (r < 0.45 || !visit) {
      addVisit(team);
    } else if (r < 0.6) {
      db.prepare("DELETE FROM visits WHERE id = ?").run(visit.id);
    } else if (r < 0.95) {
      const change = pick([
        ["created_at = ?", randomTime()],
        ["outcome = 'SALE', energy_type = ?", pick(["", "STROM", "GAS", "BEIDES"])],
        ["outcome = ?, energy_type = ''", pick(["NOT_HOME", "MET_NO_SALE", "APPOINTMENT"])],
        ["reason_id = ?", pick([...team.reasons, null])],
        ["user_id = ?", pick(team.users)],
        ["house_number = ?", pick(["1", "2", " 12 A", "14b", "99"])],
        ["doorbell_id = ?", pick([...team.bells.map((b) => b.id), null])],
        ["street_id = ?", pick([...team.streets, null])],
        ["territory_id = ?", pick([...team.territories, null])],
      ] as const);
      db.prepare(`UPDATE visits SET ${change[0]} WHERE id = ?`).run(change[1], visit.id);
    } else {
      // Loeschen setzt Besuche per ON DELETE SET NULL um - auch das muessen die Trigger mitzaehlen.
      const bell = team.bells.pop();
      if (bell) db.prepare("DELETE FROM doorbells WHERE id = ?").run(bell.id);
    }
  }
}

/** Summen gegen eine frische Zaehlung aus visits: beide Richtungen muessen leer sein. */
function assertSumsMatch(label: string): void {
  const sums = dayContribution("v").map((value, index) => `SUM(${value}) AS ${DAY_COLUMNS[index]}`).join(", ");
  const local = berlinLocalSql("v.created_at");
  const columns = DAY_COLUMNS.join(", ");
  const pairs: Array<[string, string, string]> = [
    ["visit_days", `SELECT team_id, day, user_id, ${columns} FROM visit_days`,
      `SELECT v.team_id, date(${local}), v.user_id, ${sums} FROM visits v GROUP BY 1, 2, 3`],
    ["team_days", `SELECT team_id, day, ${columns} FROM team_days`,
      `SELECT v.team_id, date(${local}), ${sums} FROM visits v GROUP BY 1, 2`],
    ["reason_days", "SELECT team_id, user_id, day, reason_id, count FROM reason_days",
      `SELECT v.team_id, v.user_id, date(${local}), v.reason_id, COUNT(*) FROM visits v WHERE v.reason_id IS NOT NULL GROUP BY 1, 2, 3, 4`],
    ["team_reason_days", "SELECT team_id, day, reason_id, count FROM team_reason_days",
      `SELECT v.team_id, date(${local}), v.reason_id, COUNT(*) FROM visits v WHERE v.reason_id IS NOT NULL GROUP BY 1, 2, 3`],
    ["territory_hours", "SELECT territory_id, hour, visits, met FROM territory_hours",
      `SELECT v.territory_id, CAST(strftime('%H', ${local}) AS INTEGER), COUNT(*), SUM(v.outcome <> 'NOT_HOME')
         FROM visits v WHERE v.territory_id IS NOT NULL GROUP BY 1, 2`],
    // Bewusst ohne die Hilfsfunktionen aus stats-schema.ts ausgeschrieben.
    ["house_counts", "SELECT street_id, number_key, visits, sales, not_home, met, last_sale_at FROM house_counts",
      `SELECT v.street_id, lower(replace(v.house_number, ' ', '')), COUNT(*), SUM(v.outcome = 'SALE'),
              SUM(v.doorbell_id IS NULL AND v.outcome = 'NOT_HOME'), SUM(v.doorbell_id IS NULL AND v.outcome <> 'NOT_HOME'),
              MAX(CASE WHEN v.outcome = 'SALE' THEN v.created_at END)
         FROM visits v WHERE v.street_id IS NOT NULL GROUP BY 1, 2`],
    ["bell_counts", "SELECT doorbell_id, visits, sales, not_home, met, last_sale_at FROM bell_counts",
      `SELECT v.doorbell_id, COUNT(*), SUM(v.outcome = 'SALE'), SUM(v.outcome = 'NOT_HOME'), SUM(v.outcome <> 'NOT_HOME'),
              MAX(CASE WHEN v.outcome = 'SALE' THEN v.created_at END)
         FROM visits v WHERE v.doorbell_id IS NOT NULL GROUP BY 1`],
  ];
  for (const [table, have, want] of pairs) {
    const extra = (db.prepare(`SELECT COUNT(*) AS n FROM (${have} EXCEPT ${want})`).get() as { n: number }).n;
    const missing = (db.prepare(`SELECT COUNT(*) AS n FROM (${want} EXCEPT ${have})`).get() as { n: number }).n;
    assert.deepEqual({ extra, missing }, { extra: 0, missing: 0 }, `${label}: ${table} weicht von der Zaehlung ab`);
  }
}

test("Berliner Tag und Stunde in SQL wie in JavaScript - auch an beiden Zeitumstellungen", () => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23",
  });
  const lastSunday = (year: number, month: number) => {
    const last = new Date(Date.UTC(year, month + 1, 0));
    return last.getUTCDate() - last.getUTCDay();
  };
  const stamps: number[] = [];
  for (let year = 2024; year <= 2032; year++) {
    for (const month of [2, 9]) {
      const base = Date.UTC(year, month, lastSunday(year, month));
      for (let minutes = -3 * 60; minutes <= 4 * 60; minutes += 10) stamps.push(base + minutes * 60_000);
    }
    for (let i = 0; i < 40; i++) stamps.push(Date.UTC(year, 0, 1) + Math.floor(random() * 366 * 86_400_000));
  }
  const statement = db.prepare(`SELECT ${berlinDaySql("@at")} AS day, ${berlinHourSql("@at")} AS hour`);
  for (const ms of stamps) {
    const at = new Date(ms).toISOString().slice(0, 19).replace("T", " ");
    const p = Object.fromEntries(parts.formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
    assert.deepEqual(statement.get({ at }), { day: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) }, at);
    assert.equal(berlinDayOf(ms), `${p.year}-${p.month}-${p.day}`, at);
  }
});

test("Kalendertage und Berliner Mitternacht", () => {
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(addDays("2028-03-01", -1), "2028-02-29");
  assert.equal(addDays("2026-03-28", 1), "2026-03-29");
  // Winterzeit UTC+1, Sommerzeit UTC+2 - am Umstellungstag selbst gilt noch die alte Zeit.
  assert.equal(berlinMidnightOf("2026-12-09"), "2026-12-08 23:00:00");
  assert.equal(berlinMidnightOf("2026-03-29"), "2026-03-28 23:00:00");
  assert.equal(berlinMidnightOf("2026-03-30"), "2026-03-29 22:00:00");
  assert.equal(berlinMidnightOf("2026-10-25"), "2026-10-24 22:00:00");
  assert.equal(berlinMidnightOf("2026-10-26"), "2026-10-25 23:00:00");
});

test("Zeitraum zerfaellt in ganze Tage und hoechstens zwei angebrochene Randtage", () => {
  assert.deepEqual(splitRange(), { days: { from: null, to: null }, partial: [] });
  // Ab Mitternacht: nur ganze Tage.
  assert.deepEqual(splitRange("2026-12-08 23:00:00"), { days: { from: "2026-12-09", to: null }, partial: [] });
  // Mitten am Tag: der Rest dieses Tages aus den Besuchen, ab morgen ganze Tage.
  assert.deepEqual(splitRange("2026-12-01 10:00:00"), {
    days: { from: "2026-12-02", to: null },
    partial: [{ since: "2026-12-01 10:00:00", until: "2026-12-01 23:00:00", day: "2026-12-01" }],
  });
  // Bis mitten am Tag: der Anfang dieses Tages aus den Besuchen.
  assert.deepEqual(splitRange("2026-12-01 23:00:00", "2026-12-05 12:00:00"), {
    days: { from: "2026-12-02", to: "2026-12-04" },
    partial: [{ since: "2026-12-04 23:00:00", until: "2026-12-05 12:00:00", day: "2026-12-05" }],
  });
  // Beide Grenzen im selben Berliner Tag (00:30 Uhr Berlin ist noch der 9.).
  assert.deepEqual(splitRange("2026-12-08 23:30:00", "2026-12-09 08:00:00"), {
    days: null,
    partial: [{ since: "2026-12-08 23:30:00", until: "2026-12-09 08:00:00", day: "2026-12-09" }],
  });
  assert.deepEqual(splitRange("2026-12-09 08:00:00", "2026-12-09 08:00:00"), { days: null, partial: [] });
  // Zwei Randtage nebeneinander: keine ganzen Tage dazwischen.
  assert.deepEqual(splitRange("2026-12-01 10:00:00", "2026-12-02 10:00:00").days, null);
  // Unbekanntes Format: alles aus den Besuchen statt falsch zu runden.
  assert.deepEqual(splitRange("gestern"), { days: null, partial: [{ since: "gestern", until: null, day: null }] });
});

test("Trigger halten alle Summen nach Anlegen, Aendern und Loeschen exakt", () => {
  const team = makeTeam("Summen");
  for (let i = 0; i < 150; i++) addVisit(team);
  assertSumsMatch("nach dem Anlegen");
  mutate(team, 500);
  assertSumsMatch("nach zufaelligen Aenderungen");
  // Strasse loeschen: Besuche verlieren Strasse und Klingel (SET NULL), Haeuser gehen mit.
  db.prepare("DELETE FROM streets WHERE id = ?").run(team.streets[1]);
  team.streets.splice(1, 1);
  team.houses = team.houses.filter((house) => team.streets.includes(house.street));
  team.bells = team.bells.filter((bell) => team.houses.some((house) => house.id === bell.house));
  assertSumsMatch("nach dem Loeschen einer Strasse");
  db.prepare("DELETE FROM territories WHERE id = ?").run(team.territories[1]);
  assertSumsMatch("nach dem Loeschen eines Gebiets");
});

test("Letzter Abschluss an der Tuer faellt beim Zuruecknehmen auf den vorigen zurueck", () => {
  const team = makeTeam("Abschluss");
  const house = team.houses[0];
  const bell = team.bells[0];
  const sale = (at: string, doorbell: number | null) => insert(
    `INSERT INTO visits(team_id, user_id, territory_id, street_id, house_number, doorbell_id, outcome, created_at)
     VALUES (?, ?, ?, ?, ?, ?, 'SALE', ?)`, team.teamId, team.users[0], team.territories[0], house.street, house.number, doorbell, at);
  sale("2026-05-01 10:00:00", null);
  const later = sale("2026-06-01 10:00:00", null);
  sale("2026-05-01 10:00:00", bell.id);
  const laterBell = sale("2026-07-01 10:00:00", bell.id);
  const houseRow = () => listHouseNumbers([house.street]).find((row) => row.id === house.id);
  const bellRow = () => listDoorbells([house.id]).find((row) => row.id === bell.id);
  assert.equal(houseRow()?.last_sale_at, "2026-07-01 10:00:00");
  assert.equal(bellRow()?.last_sale_at, "2026-07-01 10:00:00");
  db.prepare("DELETE FROM visits WHERE id = ?").run(laterBell);
  assert.equal(houseRow()?.last_sale_at, "2026-06-01 10:00:00");
  assert.equal(bellRow()?.last_sale_at, "2026-05-01 10:00:00");
  db.prepare("UPDATE visits SET outcome = 'MET_NO_SALE' WHERE id = ?").run(later);
  assert.equal(houseRow()?.last_sale_at, "2026-05-01 10:00:00");
  assert.equal(houseRow()?.visit_count, 3);
  assert.equal(houseRow()?.sale_count, 2);
  assert.equal(bellRow()?.visit_count, 1);
  assertSumsMatch("Abschluesse");
});

test("Gebiets- und Strassenzahlen: Trigger verwerfen genau die betroffenen Zeilen, Lesen rechnet neu", () => {
  const team = makeTeam("Speicher");
  const [north, south] = team.territories;
  const cached = () => new Set((db.prepare("SELECT territory_id FROM territory_stats").all() as Array<{ territory_id: number }>)
    .map((row) => row.territory_id));
  const visitsIn = (id: number) => listTerritories(team.teamId).find((territory) => territory.id === id)?.visit_count;

  assert.equal(visitsIn(north), 0);
  assert.ok(cached().has(north) && cached().has(south));
  insert(`INSERT INTO visits(team_id, user_id, territory_id, street_id, house_number, outcome)
    VALUES (?, ?, ?, ?, '1', 'NOT_HOME')`, team.teamId, team.users[0], north, team.streets[0]);
  assert.ok(!cached().has(north), "neuer Besuch verwirft das Gebiet");
  assert.ok(cached().has(south), "das andere Gebiet bleibt");
  assert.equal(visitsIn(north), 1);
  assert.ok(cached().has(north), "Lesen legt die Zeile wieder an");

  // Neue Hausnummer im Sueden aendert dessen Hauszahl.
  const before = listTerritories(team.teamId).find((territory) => territory.id === south)?.house_count;
  insert("INSERT INTO house_numbers(street_id, number) VALUES (?, '40')", team.streets[2]);
  assert.ok(!cached().has(south));
  assert.equal(listTerritories(team.teamId).find((territory) => territory.id === south)?.house_count, (before ?? 0) + 1);

  // Klingel gesperrt: Fortschritt des Gebiets aendert sich.
  listTerritories(team.teamId);
  db.prepare("UPDATE doorbells SET blocked_at = datetime('now') WHERE id = ?").run(team.bells[0].id);
  assert.ok(!cached().has(north));

  // Strassen: nur die Strasse mit dem neuen Besuch wird neu gezaehlt.
  const street = team.streets[0];
  assert.equal(listStreets(north).find((row) => row.id === street)?.visit_count, 1);
  insert(`INSERT INTO visits(team_id, user_id, territory_id, street_id, house_number, outcome)
    VALUES (?, ?, ?, ?, '2', 'SALE')`, team.teamId, team.users[1], north, street);
  const row = listStreets(north).find((item) => item.id === street);
  assert.equal(row?.visit_count, 2);
  assert.equal(row?.sale_count, 1);
});

test("Alle Besuche eines Teams loeschen: Summen bereinigt, anderes Team unberuehrt, Trigger wieder da", () => {
  const gone = makeTeam("Neustart");
  const stays = makeTeam("Bleibt");
  for (let i = 0; i < 120; i++) addVisit(gone);
  for (let i = 0; i < 80; i++) addVisit(stays);
  assert.throws(() => deleteTeamVisits(db, gone.teamId), /Transaktion/);

  const deleted = db.transaction(() => deleteTeamVisits(db, gone.teamId))();
  assert.equal(deleted, 120);
  for (const table of ["visit_days", "team_days", "reason_days", "team_reason_days"]) {
    assert.equal((db.prepare(`SELECT COUNT(*) AS n FROM ${table} WHERE team_id = ?`).get(gone.teamId) as { n: number }).n, 0, table);
  }
  assertSumsMatch("nach dem Neustart");
  assert.equal(totals(gone.teamId).doors, 0);
  assert.ok(totals(stays.teamId).doors > 0);

  // Die Trigger zaehlen danach wieder mit.
  addVisit(gone);
  assert.equal(totals(gone.teamId).doors, 1);
  assertSumsMatch("nach dem ersten Besuch danach");
});

test("Ein Tag mit jeder Art Besuch ergibt genau die erwarteten Spalten", () => {
  const team = makeTeam("Spalten");
  const user = team.users[0];
  const visit = (outcome: string, energy = "", at = "2026-04-14 09:00:00") => insert(
    `INSERT INTO visits(team_id, user_id, outcome, energy_type, created_at) VALUES (?, ?, ?, ?, ?)`,
    team.teamId, user, outcome, energy, at);
  visit("SALE", "BEIDES");
  visit("SALE", "STROM");
  visit("SALE", "GAS");
  visit("SALE", "");
  visit("NOT_HOME");
  visit("APPOINTMENT");
  visit("MET_NO_SALE");
  // 22:30 UTC ist in Berlin (Sommerzeit) schon 0:30 Uhr am naechsten Tag.
  visit("SALE", "STROM", "2026-04-14 22:30:00");
  const row = db.prepare(`SELECT ${DAY_COLUMNS.join(", ")} FROM visit_days WHERE team_id = ? AND user_id = ? AND day = ?`);
  assert.deepEqual({ ...(row.get(team.teamId, user, "2026-04-14") as object) }, {
    doors: 7, met: 6, appointments: 1, sales: 4, not_home: 1,
    strom_sales: 2, gas_sales: 2, dual_sales: 1, known_sales: 3,
  });
  assert.deepEqual({ ...(row.get(team.teamId, user, "2026-04-15") as object) }, {
    doors: 1, met: 1, appointments: 0, sales: 1, not_home: 0,
    strom_sales: 1, gas_sales: 0, dual_sales: 0, known_sales: 1,
  });
});
