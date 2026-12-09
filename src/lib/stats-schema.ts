import type Database from "better-sqlite3";

/*
 * Kennzahlen, die mit der Zeit nicht langsamer werden.
 *
 * Jede Seite zaehlt Besuche: Tueren, Gespraeche, Abschluesse, Gruende - je
 * Person, Team, Tag, Gebiet, Strasse. Direkt aus `visits` gezaehlt, waechst
 * jede dieser Abfragen mit jedem Besuch, und weil SQLite synchron im
 * Node-Prozess laeuft, wartet waehrenddessen jede andere Anfrage mit.
 *
 * Deshalb gibt es zwei Arten von Zwischenstaenden:
 *
 * 1. Tagessummen (visit_days, team_days, reason_days, team_reason_days,
 *    territory_hours). Trigger auf `visits` zaehlen jede Aenderung sofort
 *    mit - Anlegen, Rueckgaengig, nachtraegliche Korrektur. Ein Zeitraum
 *    kostet damit "Anzahl Tage" statt "Anzahl Besuche". Der Tag ist der
 *    Berliner Kalendertag: das Team arbeitet in Deutschland, und ein Besuch
 *    um 0:30 Uhr gehoert zum neuen Tag, nicht (wie in UTC) zum alten.
 *
 *    Ebenso je Tuer: house_counts (Strasse + Hausnummer) und bell_counts
 *    (Klingel) - die Hausliste an der Tuer kostet damit "Anzahl Haeuser"
 *    statt "Anzahl Besuche", egal wie oft dort schon geklingelt wurde.
 *
 * 2. Zwischenspeicher je Gebiet und Strasse (territory_stats, street_stats).
 *    Der Fortschritt eines Gebiets haengt an Hausnummern, Klingeln, Sperren
 *    und Besuchen. Statt jede Aenderung nachzurechnen, loeschen die Trigger
 *    nur die betroffene Zeile; wer liest, rechnet fehlende Zeilen mit der
 *    bisherigen Abfrage neu (queries.ts). Eine Zeile, die da ist, stimmt.
 *
 * Aendert sich etwas an Tabellen oder Triggern, STATS_VERSION erhoehen:
 * dann wird beim naechsten Start alles verworfen und neu aufgebaut.
 */

const STATS_VERSION = "2";

/**
 * Berliner Ortszeit eines UTC-Zeitstempels - in reinem SQL, denn SQLite
 * kennt keine Zeitzonen. Sommerzeit (UTC+2) gilt in der EU vom letzten
 * Sonntag im Maerz bis zum letzten Sonntag im Oktober, jeweils ab 01:00 UTC;
 * "weekday 0" springt vom 25. auf den naechsten Sonntag, also den letzten des
 * Monats. Geprueft gegen die Zeitzonenlogik von JavaScript (scripts/tests).
 */
export function berlinLocalSql(x: string): string {
  const at = `datetime(${x})`;
  const year = `substr(${at}, 1, 4)`;
  return `datetime(${at}, CASE WHEN ${at} >= date(${year} || '-03-25', 'weekday 0') || ' 01:00:00'
    AND ${at} < date(${year} || '-10-25', 'weekday 0') || ' 01:00:00' THEN '+2 hours' ELSE '+1 hours' END)`;
}

/** Berliner Kalendertag eines UTC-Zeitstempels: "2026-12-09". */
export function berlinDaySql(x: string): string {
  return `date(${berlinLocalSql(x)})`;
}

/** Berliner Stunde eines UTC-Zeitstempels: 0 bis 23. */
export function berlinHourSql(x: string): string {
  return `CAST(strftime('%H', ${berlinLocalSql(x)}) AS INTEGER)`;
}

/**
 * Schluessel einer Hausnummer: "12 A" und "12a" sind dieselbe Tuer. Muss exakt
 * dem Ausdruck im Index idx_visits_house (db.ts) entsprechen, sonst liest
 * SQLite beim Nachrechnen die ganze Tabelle.
 */
export function numberKeySql(x: string): string {
  return `lower(replace(${x}, ' ', ''))`;
}

/** Spalten der Tagessummen - in dieser Reihenfolge in Tabellen, Triggern und Abfragen. */
export const DAY_COLUMNS = [
  "doors",
  "met",
  "appointments",
  "sales",
  "not_home",
  "strom_sales",
  "gas_sales",
  "dual_sales",
  "known_sales",
] as const;

/** Was ein Besuch zu jeder Spalte beitraegt (0 oder 1); `v` ist NEW, OLD oder ein Tabellenalias. */
export function dayContribution(v: string): string[] {
  const sale = `${v}.outcome = 'SALE'`;
  return [
    "1",
    `(${v}.outcome IN ('MET_NO_SALE','APPOINTMENT','SALE'))`,
    `(${v}.outcome = 'APPOINTMENT')`,
    `(${sale})`,
    `(${v}.outcome = 'NOT_HOME')`,
    `(${sale} AND ${v}.energy_type IN ('STROM','BEIDES'))`,
    `(${sale} AND ${v}.energy_type IN ('GAS','BEIDES'))`,
    `(${sale} AND ${v}.energy_type = 'BEIDES')`,
    `(${sale} AND ${v}.energy_type <> '')`,
  ];
}

const COUNT_DEFS = DAY_COLUMNS.map((column) => `${column} INTEGER NOT NULL DEFAULT 0`).join(",\n      ");

const TABLES = `
  /* Tagessummen je Person. */
  CREATE TABLE visit_days (
      team_id INTEGER NOT NULL,
      day     TEXT NOT NULL,
      user_id INTEGER NOT NULL,
      ${COUNT_DEFS},
      PRIMARY KEY (team_id, day, user_id)
  ) WITHOUT ROWID;
  -- Je Person ueber alle Tage (Profil, Abzeichen, Karriereziele), abdeckend.
  CREATE INDEX idx_visit_days_user ON visit_days (team_id, user_id, day, ${DAY_COLUMNS.join(", ")});

  /* Tagessummen des ganzen Teams - eine Zeile je Tag, egal wie gross das Team ist. */
  CREATE TABLE team_days (
      team_id INTEGER NOT NULL,
      day     TEXT NOT NULL,
      ${COUNT_DEFS},
      PRIMARY KEY (team_id, day)
  ) WITHOUT ROWID;

  /* Ablehnungsgruende je Person und Tag. */
  CREATE TABLE reason_days (
      team_id   INTEGER NOT NULL,
      user_id   INTEGER NOT NULL,
      day       TEXT NOT NULL,
      reason_id INTEGER NOT NULL,
      count     INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (team_id, user_id, day, reason_id)
  ) WITHOUT ROWID;

  /* Ablehnungsgruende des ganzen Teams je Tag. */
  CREATE TABLE team_reason_days (
      team_id   INTEGER NOT NULL,
      day       TEXT NOT NULL,
      reason_id INTEGER NOT NULL,
      count     INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (team_id, day, reason_id)
  ) WITHOUT ROWID;

  /* Besuche je Gebiet und Berliner Stunde - "wann trifft man hier jemanden an". */
  CREATE TABLE territory_hours (
      territory_id INTEGER NOT NULL,
      hour         INTEGER NOT NULL,
      visits       INTEGER NOT NULL DEFAULT 0,
      met          INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (territory_id, hour)
  ) WITHOUT ROWID;

  /* Besuche je Tuer ohne Klingel bzw. je Haus: Strasse + Hausnummer (numberKeySql). */
  CREATE TABLE house_counts (
      street_id    INTEGER NOT NULL,
      number_key   TEXT NOT NULL,
      visits       INTEGER NOT NULL DEFAULT 0,
      sales        INTEGER NOT NULL DEFAULT 0,
      -- nur Besuche ohne Klingel (Einfamilienhaus): nicht da / angetroffen
      not_home     INTEGER NOT NULL DEFAULT 0,
      met          INTEGER NOT NULL DEFAULT 0,
      last_sale_at TEXT,
      PRIMARY KEY (street_id, number_key)
  ) WITHOUT ROWID;

  /* Besuche je Klingel. */
  CREATE TABLE bell_counts (
      doorbell_id  INTEGER PRIMARY KEY,
      visits       INTEGER NOT NULL DEFAULT 0,
      sales        INTEGER NOT NULL DEFAULT 0,
      not_home     INTEGER NOT NULL DEFAULT 0,
      met          INTEGER NOT NULL DEFAULT 0,
      last_sale_at TEXT
  );

  /* Zwischenspeicher: Kennzahlen eines Gebiets (Spalten wie TerritoryWithStats). */
  CREATE TABLE territory_stats (
      territory_id        INTEGER PRIMARY KEY,
      street_count        INTEGER NOT NULL,
      unit_count          INTEGER NOT NULL,
      visit_count         INTEGER NOT NULL,
      met_count           INTEGER NOT NULL,
      sale_count          INTEGER NOT NULL,
      house_count         INTEGER NOT NULL,
      house_touched_count INTEGER NOT NULL,
      list_house_count    INTEGER NOT NULL,
      list_house_touched  INTEGER NOT NULL,
      list_door_total     INTEGER NOT NULL,
      list_door_done      INTEGER NOT NULL,
      -- Wer hier am meisten geklingelt hat (Gleichstand: zuletzt) - fuer Gebiete ohne Zuteilung.
      top_user_id         INTEGER
  );

  /* Zwischenspeicher: Kennzahlen einer Strasse (Spalten wie StreetWithStats). */
  CREATE TABLE street_stats (
      street_id     INTEGER PRIMARY KEY,
      visit_count   INTEGER NOT NULL,
      met_count     INTEGER NOT NULL,
      sale_count    INTEGER NOT NULL,
      last_visit_at TEXT
  );
`;

const STATS_TABLES = [
  "visit_days",
  "team_days",
  "reason_days",
  "team_reason_days",
  "territory_hours",
  "house_counts",
  "bell_counts",
  "territory_stats",
  "street_stats",
];

/* ------------------------------- Trigger ------------------------------- */

/** Tagessummen eines Besuchs (NEW) dazuzaehlen. */
function addVisit(v: "NEW"): string {
  const day = berlinDaySql(`${v}.created_at`);
  const values = dayContribution(v).join(", ");
  const sum = DAY_COLUMNS.map((column) => `${column} = ${column} + excluded.${column}`).join(", ");
  return `
    INSERT INTO visit_days (team_id, day, user_id, ${DAY_COLUMNS.join(", ")})
    VALUES (${v}.team_id, ${day}, ${v}.user_id, ${values})
    ON CONFLICT (team_id, day, user_id) DO UPDATE SET ${sum};
    INSERT INTO team_days (team_id, day, ${DAY_COLUMNS.join(", ")})
    VALUES (${v}.team_id, ${day}, ${values})
    ON CONFLICT (team_id, day) DO UPDATE SET ${sum};
    INSERT INTO reason_days (team_id, user_id, day, reason_id, count)
    SELECT ${v}.team_id, ${v}.user_id, ${day}, ${v}.reason_id, 1 WHERE ${v}.reason_id IS NOT NULL
    ON CONFLICT (team_id, user_id, day, reason_id) DO UPDATE SET count = count + 1;
    INSERT INTO team_reason_days (team_id, day, reason_id, count)
    SELECT ${v}.team_id, ${day}, ${v}.reason_id, 1 WHERE ${v}.reason_id IS NOT NULL
    ON CONFLICT (team_id, day, reason_id) DO UPDATE SET count = count + 1;`;
}

/** Tagessummen eines Besuchs (OLD) wieder abziehen; leere Zeilen verschwinden. */
function removeVisit(v: "OLD"): string {
  const day = berlinDaySql(`${v}.created_at`);
  const minus = DAY_COLUMNS.map((column, index) => `${column} = ${column} - ${dayContribution(v)[index]}`).join(", ");
  const user = `team_id = ${v}.team_id AND day = ${day} AND user_id = ${v}.user_id`;
  const team = `team_id = ${v}.team_id AND day = ${day}`;
  const reason = `team_id = ${v}.team_id AND user_id = ${v}.user_id AND day = ${day} AND reason_id = ${v}.reason_id`;
  const teamReason = `team_id = ${v}.team_id AND day = ${day} AND reason_id = ${v}.reason_id`;
  return `
    UPDATE visit_days SET ${minus} WHERE ${user};
    DELETE FROM visit_days WHERE ${user} AND doors <= 0;
    UPDATE team_days SET ${minus} WHERE ${team};
    DELETE FROM team_days WHERE ${team} AND doors <= 0;
    UPDATE reason_days SET count = count - 1 WHERE ${reason};
    DELETE FROM reason_days WHERE ${reason} AND count <= 0;
    UPDATE team_reason_days SET count = count - 1 WHERE ${teamReason};
    DELETE FROM team_reason_days WHERE ${teamReason} AND count <= 0;`;
}

function addHour(v: "NEW"): string {
  return `
    INSERT INTO territory_hours (territory_id, hour, visits, met)
    SELECT ${v}.territory_id, ${berlinHourSql(`${v}.created_at`)}, 1, ${v}.outcome <> 'NOT_HOME'
     WHERE ${v}.territory_id IS NOT NULL
    ON CONFLICT (territory_id, hour) DO UPDATE SET visits = visits + 1, met = met + excluded.met;`;
}

function removeHour(v: "OLD"): string {
  const key = `territory_id = ${v}.territory_id AND hour = ${berlinHourSql(`${v}.created_at`)}`;
  return `
    UPDATE territory_hours SET visits = visits - 1, met = met - (${v}.outcome <> 'NOT_HOME') WHERE ${key};
    DELETE FROM territory_hours WHERE ${key} AND visits <= 0;`;
}

/** Was ein Besuch zu den Tuerzaehlern beitraegt: Haus (ohne Klingel: not_home/met) und Klingel. */
function doorValues(v: "NEW" | "OLD") {
  return {
    key: numberKeySql(`${v}.house_number`),
    sale: `(${v}.outcome = 'SALE')`,
    houseNotHome: `(${v}.doorbell_id IS NULL AND ${v}.outcome = 'NOT_HOME')`,
    houseMet: `(${v}.doorbell_id IS NULL AND ${v}.outcome <> 'NOT_HOME')`,
    notHome: `(${v}.outcome = 'NOT_HOME')`,
    met: `(${v}.outcome <> 'NOT_HOME')`,
    saleAt: `CASE WHEN ${v}.outcome = 'SALE' THEN ${v}.created_at END`,
  };
}

/** Spaeterer Abschluss gewinnt - wie MAX(), NULL zaehlt nicht. */
const LATER_SALE = `CASE WHEN excluded.last_sale_at > last_sale_at OR last_sale_at IS NULL
                    THEN excluded.last_sale_at ELSE last_sale_at END`;

function addDoor(v: "NEW"): string {
  const x = doorValues(v);
  return `
    INSERT INTO house_counts (street_id, number_key, visits, sales, not_home, met, last_sale_at)
    SELECT ${v}.street_id, ${x.key}, 1, ${x.sale}, ${x.houseNotHome}, ${x.houseMet}, ${x.saleAt}
     WHERE ${v}.street_id IS NOT NULL
    ON CONFLICT (street_id, number_key) DO UPDATE SET visits = visits + 1, sales = sales + excluded.sales,
      not_home = not_home + excluded.not_home, met = met + excluded.met, last_sale_at = ${LATER_SALE};
    INSERT INTO bell_counts (doorbell_id, visits, sales, not_home, met, last_sale_at)
    SELECT ${v}.doorbell_id, 1, ${x.sale}, ${x.notHome}, ${x.met}, ${x.saleAt}
     WHERE ${v}.doorbell_id IS NOT NULL
    ON CONFLICT (doorbell_id) DO UPDATE SET visits = visits + 1, sales = sales + excluded.sales,
      not_home = not_home + excluded.not_home, met = met + excluded.met, last_sale_at = ${LATER_SALE};`;
}

/**
 * Tuerzaehler eines Besuchs (OLD) abziehen. War er der letzte Abschluss, wird
 * der vorige aus dem Index geholt (nur die Besuche dieser einen Tuer).
 */
function removeDoor(v: "OLD"): string {
  const x = doorValues(v);
  const house = `street_id = ${v}.street_id AND number_key = ${x.key}`;
  const bell = `doorbell_id = ${v}.doorbell_id`;
  const previous = (match: string) => `CASE WHEN ${v}.outcome = 'SALE' AND ${v}.created_at >= last_sale_at
      THEN (SELECT MAX(p.created_at) FROM visits p WHERE ${match} AND p.outcome = 'SALE')
      ELSE last_sale_at END`;
  return `
    UPDATE house_counts SET visits = visits - 1, sales = sales - ${x.sale},
      not_home = not_home - ${x.houseNotHome}, met = met - ${x.houseMet},
      last_sale_at = ${previous(`p.street_id = ${v}.street_id AND ${numberKeySql("p.house_number")} = ${x.key}`)}
     WHERE ${house};
    DELETE FROM house_counts WHERE ${house} AND visits <= 0;
    UPDATE bell_counts SET visits = visits - 1, sales = sales - ${x.sale},
      not_home = not_home - ${x.notHome}, met = met - ${x.met},
      last_sale_at = ${previous(`p.doorbell_id = ${v}.doorbell_id`)}
     WHERE ${bell};
    DELETE FROM bell_counts WHERE ${bell} AND visits <= 0;`;
}

/** Gebiet einer Strasse bzw. einer Klingel - fuer die Zwischenspeicher. */
const territoryOfStreet = (streetId: string) => `(SELECT territory_id FROM streets WHERE id = ${streetId})`;
const territoryOfHouse = (houseId: string) =>
  `(SELECT s.territory_id FROM house_numbers h JOIN streets s ON s.id = h.street_id WHERE h.id = ${houseId})`;
const territoryOfBell = (bellId: string) =>
  `(SELECT s.territory_id FROM doorbells d JOIN house_numbers h ON h.id = d.house_number_id
     JOIN streets s ON s.id = h.street_id WHERE d.id = ${bellId})`;

/** Zwischenspeicher, die ein Besuch beruehrt: sein Gebiet, das Gebiet seiner Strasse und Klingel, seine Strasse. */
function forgetVisit(v: "NEW" | "OLD"): string {
  return `
    DELETE FROM territory_stats WHERE territory_id IN
      (${v}.territory_id, ${territoryOfStreet(`${v}.street_id`)}, ${territoryOfBell(`${v}.doorbell_id`)});
    DELETE FROM street_stats WHERE street_id = ${v}.street_id;`;
}

/** Hat sich eine der Spalten geaendert? (IS NOT vergleicht auch NULL richtig.) */
const changed = (columns: string[]) => columns.map((column) => `OLD.${column} IS NOT NEW.${column}`).join(" OR ");

const DAY_SOURCE = ["team_id", "user_id", "created_at", "outcome", "energy_type", "reason_id"];
const HOUR_SOURCE = ["territory_id", "created_at", "outcome"];
const DOOR_SOURCE = ["street_id", "house_number", "doorbell_id", "outcome", "created_at"];
const CACHE_SOURCE = ["territory_id", "street_id", "house_number", "doorbell_id", "outcome", "user_id", "created_at"];

/** Trigger auf `visits` - fuer das Loeschen eines ganzen Teams kurz abgeschaltet (deleteTeamVisits). */
function visitTriggers(): string {
  return `
  CREATE TRIGGER trg_visits_stats_insert AFTER INSERT ON visits BEGIN
    ${addVisit("NEW")}
    ${addHour("NEW")}
    ${addDoor("NEW")}
    ${forgetVisit("NEW")}
  END;

  CREATE TRIGGER trg_visits_stats_delete AFTER DELETE ON visits BEGIN
    ${removeVisit("OLD")}
    ${removeHour("OLD")}
    ${removeDoor("OLD")}
    ${forgetVisit("OLD")}
  END;

  CREATE TRIGGER trg_visits_stats_days AFTER UPDATE OF ${DAY_SOURCE.join(", ")} ON visits
  WHEN ${changed(DAY_SOURCE)} BEGIN
    ${removeVisit("OLD")}
    ${addVisit("NEW")}
  END;

  CREATE TRIGGER trg_visits_stats_hours AFTER UPDATE OF ${HOUR_SOURCE.join(", ")} ON visits
  WHEN ${changed(HOUR_SOURCE)} BEGIN
    ${removeHour("OLD")}
    ${addHour("NEW")}
  END;

  CREATE TRIGGER trg_visits_stats_doors AFTER UPDATE OF ${DOOR_SOURCE.join(", ")} ON visits
  WHEN ${changed(DOOR_SOURCE)} BEGIN
    ${removeDoor("OLD")}
    ${addDoor("NEW")}
  END;

  CREATE TRIGGER trg_visits_stats_cache AFTER UPDATE OF ${CACHE_SOURCE.join(", ")} ON visits
  WHEN ${changed(CACHE_SOURCE)} BEGIN
    ${forgetVisit("OLD")}
    ${forgetVisit("NEW")}
  END;
  `;
}

function triggers(): string {
  return `
  ${visitTriggers()}

  /* Gebiete: Strassen, Hausnummern und Klingeln aendern Fortschritt und Tuerzahl. */
  CREATE TRIGGER trg_territories_stats_delete AFTER DELETE ON territories BEGIN
    DELETE FROM territory_stats WHERE territory_id = OLD.id;
    DELETE FROM territory_hours WHERE territory_id = OLD.id;
  END;

  CREATE TRIGGER trg_streets_stats_insert AFTER INSERT ON streets BEGIN
    DELETE FROM territory_stats WHERE territory_id = NEW.territory_id;
  END;
  CREATE TRIGGER trg_streets_stats_delete AFTER DELETE ON streets BEGIN
    DELETE FROM territory_stats WHERE territory_id = OLD.territory_id;
    DELETE FROM street_stats WHERE street_id = OLD.id;
  END;
  CREATE TRIGGER trg_streets_stats_update AFTER UPDATE OF territory_id, units ON streets
  WHEN ${changed(["territory_id", "units"])} BEGIN
    DELETE FROM territory_stats WHERE territory_id IN (OLD.territory_id, NEW.territory_id);
  END;

  CREATE TRIGGER trg_houses_stats_insert AFTER INSERT ON house_numbers BEGIN
    DELETE FROM territory_stats WHERE territory_id = ${territoryOfStreet("NEW.street_id")};
  END;
  CREATE TRIGGER trg_houses_stats_delete AFTER DELETE ON house_numbers BEGIN
    DELETE FROM territory_stats WHERE territory_id = ${territoryOfStreet("OLD.street_id")};
  END;
  CREATE TRIGGER trg_houses_stats_update AFTER UPDATE OF street_id, number, lat, blocked_at ON house_numbers
  WHEN ${changed(["street_id", "number", "lat", "blocked_at"])} BEGIN
    DELETE FROM territory_stats WHERE territory_id IN
      (${territoryOfStreet("OLD.street_id")}, ${territoryOfStreet("NEW.street_id")});
  END;

  CREATE TRIGGER trg_bells_stats_insert AFTER INSERT ON doorbells BEGIN
    DELETE FROM territory_stats WHERE territory_id = ${territoryOfHouse("NEW.house_number_id")};
  END;
  CREATE TRIGGER trg_bells_stats_delete AFTER DELETE ON doorbells BEGIN
    DELETE FROM territory_stats WHERE territory_id = ${territoryOfHouse("OLD.house_number_id")};
  END;
  CREATE TRIGGER trg_bells_stats_update AFTER UPDATE OF house_number_id, blocked_at ON doorbells
  WHEN ${changed(["house_number_id", "blocked_at"])} BEGIN
    DELETE FROM territory_stats WHERE territory_id IN
      (${territoryOfHouse("OLD.house_number_id")}, ${territoryOfHouse("NEW.house_number_id")});
  END;
  `;
}

const VISIT_TRIGGERS = [
  "trg_visits_stats_insert",
  "trg_visits_stats_delete",
  "trg_visits_stats_days",
  "trg_visits_stats_hours",
  "trg_visits_stats_doors",
  "trg_visits_stats_cache",
];

const TRIGGERS = [
  ...VISIT_TRIGGERS,
  "trg_territories_stats_delete",
  "trg_streets_stats_insert",
  "trg_streets_stats_delete",
  "trg_streets_stats_update",
  "trg_houses_stats_insert",
  "trg_houses_stats_delete",
  "trg_houses_stats_update",
  "trg_bells_stats_insert",
  "trg_bells_stats_delete",
  "trg_bells_stats_update",
];

/* ------------------------------- Aufbau ------------------------------- */

/**
 * Tagessummen aus allen vorhandenen Besuchen. Der Berliner Tag wird je
 * Besuch nur einmal gerechnet (Hilfstabelle), dann je Tabelle gebuendelt.
 */
function backfill(db: Database.Database): void {
  db.exec(`
    CREATE TEMP TABLE stats_source AS
      SELECT team_id, user_id, territory_id, reason_id, outcome, energy_type,
             ${berlinLocalSql("created_at")} AS local
        FROM visits;
  `);
  const sums = dayContribution("v")
    .map((value, index) => `SUM(${value}) AS ${DAY_COLUMNS[index]}`)
    .join(", ");
  const columns = DAY_COLUMNS.join(", ");
  db.exec(`
    INSERT INTO visit_days (team_id, day, user_id, ${columns})
      SELECT v.team_id, date(v.local) AS day, v.user_id, ${sums}
        FROM temp.stats_source v GROUP BY v.team_id, day, v.user_id;
    INSERT INTO team_days (team_id, day, ${columns})
      SELECT v.team_id, date(v.local) AS day, ${sums}
        FROM temp.stats_source v GROUP BY v.team_id, day;
    INSERT INTO reason_days (team_id, user_id, day, reason_id, count)
      SELECT v.team_id, v.user_id, date(v.local) AS day, v.reason_id, COUNT(*)
        FROM temp.stats_source v WHERE v.reason_id IS NOT NULL
       GROUP BY v.team_id, v.user_id, day, v.reason_id;
    INSERT INTO team_reason_days (team_id, day, reason_id, count)
      SELECT v.team_id, date(v.local) AS day, v.reason_id, COUNT(*)
        FROM temp.stats_source v WHERE v.reason_id IS NOT NULL
       GROUP BY v.team_id, day, v.reason_id;
    INSERT INTO territory_hours (territory_id, hour, visits, met)
      SELECT v.territory_id, CAST(strftime('%H', v.local) AS INTEGER) AS hour, COUNT(*), SUM(v.outcome <> 'NOT_HOME')
        FROM temp.stats_source v WHERE v.territory_id IS NOT NULL
       GROUP BY v.territory_id, hour;
    DROP TABLE temp.stats_source;
    ${doorCountsSql("v.street_id IS NOT NULL", "v.doorbell_id IS NOT NULL")}
  `);
}

/** house_counts und bell_counts aus den Besuchen, die die Bedingungen erfuellen (Alias v). */
function doorCountsSql(houses: string, bells: string): string {
  return `
    INSERT INTO house_counts (street_id, number_key, visits, sales, not_home, met, last_sale_at)
      SELECT v.street_id, ${numberKeySql("v.house_number")} AS number_key, COUNT(*), SUM(v.outcome = 'SALE'),
             SUM(v.doorbell_id IS NULL AND v.outcome = 'NOT_HOME'), SUM(v.doorbell_id IS NULL AND v.outcome <> 'NOT_HOME'),
             MAX(CASE WHEN v.outcome = 'SALE' THEN v.created_at END)
        FROM visits v WHERE ${houses}
       GROUP BY v.street_id, number_key;
    INSERT INTO bell_counts (doorbell_id, visits, sales, not_home, met, last_sale_at)
      SELECT v.doorbell_id, COUNT(*), SUM(v.outcome = 'SALE'), SUM(v.outcome = 'NOT_HOME'), SUM(v.outcome <> 'NOT_HOME'),
             MAX(CASE WHEN v.outcome = 'SALE' THEN v.created_at END)
        FROM visits v WHERE ${bells}
       GROUP BY v.doorbell_id;`;
}

/**
 * Alle Besuche eines Teams loeschen (Neustart, fresh-start.ts). Trigger je
 * Zeile wuerden hier jede Summe einzeln herunterzaehlen - bei 300.000
 * Besuchen eine Viertelminute, in der die App steht. Deshalb: Trigger aus,
 * loeschen, die Summen des Teams als Ganzes entfernen, die nach Gebiet,
 * Strasse und Klingel gefuehrten fuer die betroffenen Schluessel neu zaehlen,
 * Trigger wieder an. Muss in einer Transaktion laufen - sonst koennte ein
 * Besuch ohne Trigger dazwischenkommen.
 */
export function deleteTeamVisits(db: Database.Database, teamId: number): number {
  if (!db.inTransaction) throw new Error("deleteTeamVisits braucht eine Transaktion.");
  db.prepare(
    `CREATE TEMP TABLE wiped_keys AS
       SELECT DISTINCT territory_id, street_id, doorbell_id FROM visits WHERE team_id = ?`,
  ).run(teamId);
  for (const name of VISIT_TRIGGERS) db.exec(`DROP TRIGGER IF EXISTS ${name}`);
  const deleted = db.prepare("DELETE FROM visits WHERE team_id = ?").run(teamId).changes;
  for (const table of ["visit_days", "team_days", "reason_days", "team_reason_days"]) {
    db.prepare(`DELETE FROM ${table} WHERE team_id = ?`).run(teamId);
  }
  const territories = "SELECT territory_id FROM temp.wiped_keys WHERE territory_id IS NOT NULL";
  const streets = "SELECT street_id FROM temp.wiped_keys WHERE street_id IS NOT NULL";
  const bells = "SELECT doorbell_id FROM temp.wiped_keys WHERE doorbell_id IS NOT NULL";
  db.exec(`
    DELETE FROM territory_hours WHERE territory_id IN (${territories});
    INSERT INTO territory_hours (territory_id, hour, visits, met)
      SELECT v.territory_id, ${berlinHourSql("v.created_at")} AS hour, COUNT(*), SUM(v.outcome <> 'NOT_HOME')
        FROM visits v WHERE v.territory_id IN (${territories})
       GROUP BY v.territory_id, hour;
    DELETE FROM house_counts WHERE street_id IN (${streets});
    DELETE FROM bell_counts WHERE doorbell_id IN (${bells});
    ${doorCountsSql(`v.street_id IN (${streets})`, `v.doorbell_id IN (${bells})`)}
    -- Zwischenspeicher: einfach alles verwerfen, wer liest, rechnet neu.
    DELETE FROM territory_stats;
    DELETE FROM street_stats;
    DROP TABLE temp.wiped_keys;
  `);
  db.exec(visitTriggers());
  return deleted;
}

export function migrateVisitStats(db: Database.Database): void {
  const version = db.prepare("SELECT value FROM settings WHERE key = 'visit_stats_version'").get() as
    | { value: string }
    | undefined;
  if (version?.value === STATS_VERSION) return;

  // Alles in einer Transaktion: kein Besuch darf zwischen Aufbau und Triggern verloren gehen.
  db.transaction(() => {
    for (const name of TRIGGERS) db.exec(`DROP TRIGGER IF EXISTS ${name}`);
    for (const name of STATS_TABLES) db.exec(`DROP TABLE IF EXISTS ${name}`);
    db.exec(TABLES);
    backfill(db);
    db.exec(triggers());
    db.prepare(
      `INSERT INTO settings (key, value) VALUES ('visit_stats_version', ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    ).run(STATS_VERSION);
  }).immediate();
}
