import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { avatarSrc } from "./avatar-src";
import { reasonIconFor } from "./reason-icons";
import { migrateVisitStats } from "./stats-schema";

/**
 * Zentrale SQLite-Verbindung.
 *
 * SQLite laeuft ohne eigenen Datenbankserver und ist fuer ein Vertriebsteam
 * (einige Dutzend Nutzer, ein paar hunderttausend Besuche) mehr als ausreichend.
 * Der Pfad laesst sich ueber DATABASE_PATH umstellen.
 */

declare global {
  var __d2dDb: Database.Database | undefined;
}

function resolveDbPath(): string {
  const configured = process.env.DATABASE_PATH ?? "./data/d2d.db";
  // Der Pfad kommt bewusst aus der Konfiguration; der Hinweis unterbindet nur,
  // dass der Bundler daraufhin das gesamte Projekt in die Ausgabe kopiert.
  const abs = path.isAbsolute(configured)
    ? configured
    : path.join(/* turbopackIgnore: true */ process.cwd(), configured);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  return abs;
}

function createDb(): Database.Database {
  const db = new Database(resolveDbPath());
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  // Profilbilder werden fuer die Anzeige als Adresse ausgeliefert, nicht als Data-URL.
  db.function("avatar_src", { deterministic: true }, (id, avatar) =>
    avatarSrc(Number(id), typeof avatar === "string" ? avatar : ""),
  );
  migrate(db);
  return db;
}

function migrate(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS teams (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      name        TEXT NOT NULL,
      created_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS users (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      team_id       INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
      name          TEXT NOT NULL,
      email         TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role          TEXT NOT NULL CHECK (role IN ('LEADER','MEMBER')),
      phone         TEXT,
      active        INTEGER NOT NULL DEFAULT 1,
      created_at    TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS territories (
      id               INTEGER PRIMARY KEY AUTOINCREMENT,
      team_id          INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
      name             TEXT NOT NULL,
      city             TEXT NOT NULL DEFAULT '',
      postal_code      TEXT NOT NULL DEFAULT '',
      assigned_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      status           TEXT NOT NULL DEFAULT 'OPEN'
                       CHECK (status IN ('OPEN','ACTIVE','DONE','PAUSED')),
      note             TEXT NOT NULL DEFAULT '',
      due_date         TEXT,
      created_at       TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS streets (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      territory_id  INTEGER NOT NULL REFERENCES territories(id) ON DELETE CASCADE,
      name          TEXT NOT NULL,
      house_numbers TEXT NOT NULL DEFAULT '',
      units         INTEGER NOT NULL DEFAULT 0,
      status        TEXT NOT NULL DEFAULT 'OPEN'
                    CHECK (status IN ('OPEN','ACTIVE','DONE')),
      sort_order    INTEGER NOT NULL DEFAULT 0,
      created_at    TEXT NOT NULL DEFAULT (datetime('now'))
    );

    /* Einzelne Hausnummern einer Strasse - aus OpenStreetMap uebernommen.
       Damit weiss die App an der Tuer, welche Haeuser es ueberhaupt gibt,
       und kann abhaken statt raten. */
    CREATE TABLE IF NOT EXISTS house_numbers (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      street_id  INTEGER NOT NULL REFERENCES streets(id) ON DELETE CASCADE,
      number     TEXT NOT NULL,
      units      INTEGER NOT NULL DEFAULT 0,
      lat        REAL,
      lng        REAL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      UNIQUE (street_id, number)
    );

    /* Klingelschilder eines Mehrfamilienhauses. Der Name auf dem Schild ist
       der Schluessel: so laesst sich eine Klingel auch ohne Netz eindeutig
       benennen, ohne dass der Server vorher eine ID vergeben musste. */
    CREATE TABLE IF NOT EXISTS doorbells (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      house_number_id INTEGER NOT NULL REFERENCES house_numbers(id) ON DELETE CASCADE,
      label           TEXT NOT NULL,
      floor           TEXT NOT NULL DEFAULT '',
      sort_order      INTEGER NOT NULL DEFAULT 0,
      created_at      TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (house_number_id, label)
    );

    CREATE TABLE IF NOT EXISTS rejection_reasons (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      team_id    INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
      code       TEXT NOT NULL,
      label      TEXT NOT NULL,
      icon       TEXT NOT NULL DEFAULT '',
      hint       TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      active     INTEGER NOT NULL DEFAULT 1,
      UNIQUE (team_id, code)
    );

    CREATE TABLE IF NOT EXISTS visits (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      team_id      INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
      user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      territory_id INTEGER REFERENCES territories(id) ON DELETE SET NULL,
      street_id    INTEGER REFERENCES streets(id) ON DELETE SET NULL,
      house_number TEXT NOT NULL DEFAULT '',
      outcome      TEXT NOT NULL
                   CHECK (outcome IN ('NOT_HOME','MET_NO_SALE','APPOINTMENT','SALE')),
      reason_id    INTEGER REFERENCES rejection_reasons(id) ON DELETE SET NULL,
      reason_note  TEXT NOT NULL DEFAULT '',
      energy_type  TEXT NOT NULL DEFAULT ''
                   CHECK (energy_type IN ('','STROM','GAS','BEIDES')),
      follow_up_at TEXT,
      lat          REAL,
      lng          REAL,
      created_at   TEXT NOT NULL DEFAULT (datetime('now'))
    );

    /* Indizes auf visits: jede Seite zaehlt Besuche - je Team, Person,
       Strasse, Haus, Klingel, Gebiet oder Grund. Die Spalten hinter dem
       Suchschluessel (outcome, created_at, ...) machen die Indizes
       "abdeckend": gezaehlt wird im Index, ohne jede Zeile der Tabelle zu
       lesen. Im Lasttest (300.000 Besuche) wurden Gebietsliste und
       Auswertungen damit von mehreren Sekunden auf Millisekunden schnell. */
    CREATE INDEX IF NOT EXISTS idx_visits_team_created_outcome ON visits (team_id, created_at, outcome, user_id);
    -- team_id hinten, sonst nimmt SQLite (ohne ANALYZE) fuer "Person im Team" den Teamindex
    -- und laeuft durch die Besuche des ganzen Teams.
    CREATE INDEX IF NOT EXISTS idx_visits_user_created_team    ON visits (user_id, created_at, outcome, team_id);
    CREATE INDEX IF NOT EXISTS idx_visits_street_outcome       ON visits (street_id, outcome, created_at);
    -- user_id und created_at: "wer war hier am meisten" je Gebiet, ohne die Tabelle zu lesen.
    CREATE INDEX IF NOT EXISTS idx_visits_territory_v2         ON visits (territory_id, outcome, user_id, created_at);
    DROP INDEX IF EXISTS idx_visits_territory_outcome;
    CREATE INDEX IF NOT EXISTS idx_visits_reason               ON visits (reason_id, team_id, created_at, user_id);
    -- Abgeloest durch die Indizes oben (gleicher Anfang, mehr Spalten).
    DROP INDEX IF EXISTS idx_visits_team_created;
    DROP INDEX IF EXISTS idx_visits_user_created;
    DROP INDEX IF EXISTS idx_visits_user_created_outcome;
    -- Summen je Person kommen aus visit_days; fuer "Besuche einer Person" reicht idx_visits_user_created_team.
    DROP INDEX IF EXISTS idx_visits_user_team_outcome;
    -- "Der wievielte Abschluss" im Feed: Abschluesse einer Person im Team bis zu einer id zaehlen.
    -- Nur ueber Abschluesse - ein Bruchteil der Besuche, und das Erfassen einer Tuer kostet nichts.
    CREATE INDEX IF NOT EXISTS idx_visits_user_sales           ON visits (user_id, team_id) WHERE outcome = 'SALE';
    DROP INDEX IF EXISTS idx_visits_street;
    CREATE INDEX IF NOT EXISTS idx_streets_territory   ON streets (territory_id);
    CREATE INDEX IF NOT EXISTS idx_numbers_street      ON house_numbers (street_id, sort_order);
    CREATE INDEX IF NOT EXISTS idx_doorbells_house     ON doorbells (house_number_id, sort_order);
    CREATE INDEX IF NOT EXISTS idx_territories_team    ON territories (team_id);

    /* Hier stand einmal eine Tabelle "orders" fuer Auftraege samt
       Unterschrift. Aufgenommen wird der Auftrag im Tarifrechner des
       Partners - die App fuehrt ihn nicht ein zweites Mal. Angelegt wird sie
       deshalb nicht mehr; in aelteren Datenbanken bleibt sie unangetastet
       stehen und kann von Hand geloescht werden. */

    CREATE TABLE IF NOT EXISTS energy_prices (
      id                INTEGER PRIMARY KEY AUTOINCREMENT,
      postal_code       TEXT NOT NULL,
      city              TEXT NOT NULL,
      state             TEXT NOT NULL DEFAULT '',
      provider          TEXT NOT NULL DEFAULT '',
      lat               REAL NOT NULL,
      lng               REAL NOT NULL,
      strom_ct_kwh      REAL,
      strom_base_eur    REAL,
      gas_ct_kwh        REAL,
      gas_base_eur      REAL,
      households        INTEGER NOT NULL DEFAULT 0,
      source            TEXT NOT NULL DEFAULT '',
      valid_from        TEXT,
      updated_at        TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (postal_code)
    );

    CREATE TABLE IF NOT EXISTS energy_refresh_log (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      started_at  TEXT NOT NULL,
      finished_at TEXT,
      status      TEXT NOT NULL,
      source      TEXT NOT NULL DEFAULT '',
      row_count   INTEGER NOT NULL DEFAULT 0,
      message     TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS settings (
      key   TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    /* Selbst gepflegte Grundversorger-Preise, abgetippt vom Preisblatt des
       Versorgers. Gehen fuer das Team allen Werten aus der Tagesquelle vor. */
    CREATE TABLE IF NOT EXISTS provider_prices (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      team_id        INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
      postal_code    TEXT NOT NULL,
      city           TEXT NOT NULL DEFAULT '',
      provider       TEXT NOT NULL,
      gas_provider   TEXT NOT NULL DEFAULT '',
      lat            REAL,
      lng            REAL,
      strom_ct_kwh   REAL,
      strom_base_eur REAL,
      gas_ct_kwh     REAL,
      gas_base_eur   REAL,
      valid_from     TEXT NOT NULL DEFAULT '',
      source_url     TEXT NOT NULL DEFAULT '',
      updated_at     TEXT NOT NULL DEFAULT (datetime('now')),
      updated_by     INTEGER REFERENCES users(id) ON DELETE SET NULL,
      UNIQUE (team_id, postal_code)
    );
  `);

  // Nachtraeglich ergaenzte Spalten: aeltere Datenbanken kennen sie noch nicht,
  // CREATE TABLE IF NOT EXISTS aendert eine vorhandene Tabelle aber nicht mehr.
  addColumn(db, "territories", "area_json", "TEXT NOT NULL DEFAULT ''");
  addColumn(db, "streets", "lat", "REAL");
  addColumn(db, "streets", "lng", "REAL");
  addColumn(
    db,
    "house_numbers",
    "building_type",
    "TEXT NOT NULL DEFAULT '' CHECK (building_type IN ('','EFH','MFH'))",
  );
  addColumn(db, "visits", "doorbell_id", "INTEGER REFERENCES doorbells(id) ON DELETE SET NULL");

  /* Ablehnungsgruende tragen ein Zeichen der App (src/lib/reason-icons.ts)
     statt eines Emojis. Aeltere Datenbanken bekommen die Spalte einmalig
     nachgetragen, jeder Grund das passende Zeichen - nach seinem Code, sonst
     nach dem bisherigen Emoji. Die Spalte "emoji" bleibt dort ungenutzt stehen. */
  if (!hasColumn(db, "rejection_reasons", "icon")) {
    addColumn(db, "rejection_reasons", "icon", "TEXT NOT NULL DEFAULT ''");
    const reasons = db.prepare("SELECT id, code, emoji FROM rejection_reasons").all() as Array<{
      id: number;
      code: string;
      emoji: string;
    }>;
    const setIcon = db.prepare("UPDATE rejection_reasons SET icon = ? WHERE id = ?");
    db.transaction(() => {
      for (const reason of reasons) setIcon.run(reasonIconFor(reason.code, reason.emoji), reason.id);
    })();
  }

  /* Profilbild des Mitarbeiters als Data-URL (kleines JPEG, von der
     Geschaeftsfuehrung beim Anlegen gesetzt). An der Tuer steht damit ein Gesicht
     neben "zuletzt hier war ..." - ein Name allein sagt im Treppenhaus
     weniger als das Bild des Kollegen. Als Text in der Datenbank, weil die
     App sonst keinen Ort fuer Dateien haette. */
  addColumn(db, "users", "avatar", "TEXT NOT NULL DEFAULT ''");

  // Termine: wer wann nochmal aufmacht, steht am Eintrag selbst. Die Uhrzeit
  // ist bewusst Ortszeit ("2026-09-21 18:00") - vor der Tuer zaehlt die Uhr an
  // der Wand, nicht die Zeitzone des Servers.
  addColumn(db, "visits", "contact_name", "TEXT NOT NULL DEFAULT ''");
  addColumn(db, "visits", "contact_phone", "TEXT NOT NULL DEFAULT ''");
  addColumn(db, "visits", "follow_up_done_at", "TEXT");

  // Gesperrte Tueren: hier wurde ausdruecklich widersprochen. Gilt fuers ganze
  // Team - wer nach uns in die Strasse geht, soll dort nicht mehr klingeln.
  for (const table of ["house_numbers", "doorbells"]) {
    addColumn(db, table, "blocked_at", "TEXT");
    addColumn(db, table, "blocked_by", "INTEGER REFERENCES users(id) ON DELETE SET NULL");
    addColumn(db, table, "blocked_note", "TEXT NOT NULL DEFAULT ''");
  }

  // Frueher fuellte die App die Energiekarte ohne Quelle mit erfundenen
  // Beispielpreisen. Die fliegen raus - samt Protokoll und Merker, sonst
  // stuende in den Einstellungen weiter "Demo" als Quelle.
  if (hasColumn(db, "energy_prices", "is_demo")) {
    db.exec("DELETE FROM energy_prices WHERE is_demo = 1");
  }
  db.exec("DELETE FROM energy_refresh_log WHERE source LIKE 'Demo%'");
  const source = db.prepare("SELECT value FROM settings WHERE key = 'energy_source'").get() as
    | { value: string }
    | undefined;
  if (source?.value.startsWith("Demo")) {
    db.exec("DELETE FROM settings WHERE key IN ('energy_source', 'energy_last_success')");
  }
  db.exec("DELETE FROM settings WHERE key = 'energy_is_demo'");

  // Erst hier, denn vor addColumn gibt es die Spalte in alten Datenbanken nicht.
  // Je Klingel nach Zeit und id sortiert: der letzte Besuch liegt am Ende, mit outcome auch der letzte Abschluss.
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_visits_doorbell_v2 ON visits (doorbell_id, created_at, id, outcome);
    DROP INDEX IF EXISTS idx_visits_doorbell;
    DROP INDEX IF EXISTS idx_visits_doorbell_outcome;
    -- Besuche je Haus. Der Ausdruck muss exakt numberKeySql (stats-schema.ts) entsprechen, sonst
    -- greift der Index nicht. Mit Zeit und id dahinter liegt der letzte Besuch eines Hauses am Ende
    -- seines Bereichs (ein Sprung statt alle Besuche lesen); mit outcome findet der Trigger den
    -- vorigen Abschluss, ohne die Tabelle zu lesen. Gezaehlt wird in house_counts.
    CREATE INDEX IF NOT EXISTS idx_visits_house ON visits
      (street_id, lower(replace(house_number, ' ', '')), created_at, id, outcome);
    DROP INDEX IF EXISTS idx_visits_street_house;
    DROP INDEX IF EXISTS idx_visits_street_house_v2;
  `);

  addColumn(db, "visits", "follow_up_user_id", "INTEGER REFERENCES users(id) ON DELETE SET NULL");
  /*
   * Termine: je Person (dem, dem der Termin gehoert - auch nach einer
   * Uebergabe) und teamweit getrennt nach offen und erledigt. Ohne diese
   * Indizes lief jede Terminliste durch alle Termine des Teams.
   */
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_visits_appt_owner ON visits
      (COALESCE(follow_up_user_id, user_id), follow_up_done_at, follow_up_at) WHERE outcome = 'APPOINTMENT';
    -- Teamweit getrennt nach offen und erledigt: die offene Liste liest nie die erledigten
    -- (die mit der Zeit immer mehr werden), die erledigte kommt in Zeitfolge mit LIMIT.
    -- Mit Besitzer dahinter abdeckend fuer die faelligen Termine der Uebersicht (profileCounts).
    CREATE INDEX IF NOT EXISTS idx_visits_appt_open_v2 ON visits (team_id, follow_up_at, follow_up_user_id, user_id)
      WHERE outcome = 'APPOINTMENT' AND follow_up_done_at IS NULL;
    CREATE INDEX IF NOT EXISTS idx_visits_appt_done_v2 ON visits (team_id, follow_up_at, follow_up_user_id, user_id)
      WHERE outcome = 'APPOINTMENT' AND follow_up_done_at IS NOT NULL;
    DROP INDEX IF EXISTS idx_visits_appt_open;
    DROP INDEX IF EXISTS idx_visits_appt_done;
    -- Der fruehere Index (team_id, follow_up_at) ueber alle Besuche verleitete SQLite, Teamabfragen
    -- ueber ihn zu fuehren; die Teilindizes oben decken alle Terminabfragen ab.
    DROP INDEX IF EXISTS idx_visits_follow_up;
    DROP INDEX IF EXISTS idx_visits_appt_slot;
    -- Erinnerungen (alle Teams, alle 30 Sekunden): nur offene Termine im Zeitfenster.
    CREATE INDEX IF NOT EXISTS idx_visits_appt_due ON visits (follow_up_at)
      WHERE outcome = 'APPOINTMENT' AND follow_up_done_at IS NULL;
  `);
  addColumn(db, "visits", "follow_up_timezone", "TEXT NOT NULL DEFAULT 'Europe/Berlin'");
  addColumn(db, "visits", "follow_up_utc", "TEXT");
  db.exec(`
    CREATE TABLE IF NOT EXISTS sale_drafts (
      draft_key TEXT NOT NULL,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
      payload TEXT NOT NULL,
      label TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'OPEN' CHECK(status IN ('OPEN','CONFIRMED','ABORTED')),
      visit_id INTEGER REFERENCES visits(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY(user_id, draft_key)
    );
    CREATE TABLE IF NOT EXISTS appointment_reminders (
      visit_id INTEGER NOT NULL REFERENCES visits(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      slot TEXT NOT NULL,
      timezone TEXT NOT NULL,
      lease_until INTEGER NOT NULL DEFAULT 0,
      sent_at TEXT,
      PRIMARY KEY(visit_id, user_id, slot, timezone)
    );
    CREATE TABLE IF NOT EXISTS territory_handovers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      territory_id INTEGER NOT NULL REFERENCES territories(id) ON DELETE CASCADE,
      actor_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      from_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      to_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      note TEXT NOT NULL DEFAULT '',
      appointment_policy TEXT NOT NULL CHECK(appointment_policy IN ('KEEP','TRANSFER')),
      appointments_transferred INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    -- Die letzte Uebergabe eines Gebiets (Gebietsseite) und das Loeschen eines Gebiets
    -- finden ihre Zeilen ueber den Index statt die ganze Tabelle zu lesen.
    CREATE INDEX IF NOT EXISTS idx_territory_handovers_territory ON territory_handovers (territory_id, id);
    -- Wird ein Besuch zurueckgenommen, sucht SQLite Entwuerfe, die auf ihn zeigen (ON DELETE SET NULL).
    CREATE INDEX IF NOT EXISTS idx_sale_drafts_visit ON sale_drafts (visit_id);
  `);

  migrateCommunity(db);
  migrateInvitations(db);
  addColumn(db, "territories", "created_by", "INTEGER REFERENCES users(id) ON DELETE SET NULL");
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_territories_creator ON territories(created_by);
    CREATE TABLE IF NOT EXISTS user_permissions (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      permission TEXT NOT NULL,
      allowed INTEGER NOT NULL CHECK(allowed IN (0, 1)),
      granted_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, permission)
    );
  `);
  // Nach einem Undo bleibt die Anfrage bekannt. Ein spaeter Offline-Retry
  // darf weder den Besuch wiederherstellen noch erneut XP vergeben.
  db.exec(`
    CREATE TABLE IF NOT EXISTS visit_requests (
      client_request_id TEXT NOT NULL,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
      visit_id INTEGER REFERENCES visits(id) ON DELETE SET NULL,
      PRIMARY KEY (user_id, client_request_id)
    );
    CREATE INDEX IF NOT EXISTS idx_visit_requests_visit ON visit_requests(visit_id);
  `);
  /*
   * Kundenliste: wer hinter einem Abschluss steht, traegt die Geschaeftsfuehrung
   * nachtraeglich aus dem Buchungsportal ein - samt Rufnummer und
   * Vertragsende, damit das Team nach Ablauf wieder anrufen und neu beraten
   * kann. Haengt am Besuch: wird der Abschluss zurueckgenommen, verschwinden
   * auch die Kundendaten - personenbezogene Daten ohne Auftrag bleiben nicht liegen.
   */
  db.exec(`
    CREATE TABLE IF NOT EXISTS sale_customers (
      visit_id        INTEGER PRIMARY KEY REFERENCES visits(id) ON DELETE CASCADE,
      team_id         INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
      name            TEXT NOT NULL DEFAULT '',
      phone           TEXT NOT NULL DEFAULT '',
      customer_number TEXT NOT NULL DEFAULT '',
      contract_start  TEXT,
      contract_months INTEGER,
      contract_end    TEXT,
      note            TEXT NOT NULL DEFAULT '',
      recontacted_at  TEXT,
      recontacted_by  INTEGER REFERENCES users(id) ON DELETE SET NULL,
      updated_by      INTEGER REFERENCES users(id) ON DELETE SET NULL,
      updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_sale_customers_recall ON sale_customers (team_id, contract_end)
      WHERE recontacted_at IS NULL;
    -- Die Kundenliste zaehlt und blaettert nur Abschluesse - ohne durch alle Tueren des Teams zu laufen.
    CREATE INDEX IF NOT EXISTS idx_visits_team_sales ON visits (team_id, created_at) WHERE outcome = 'SALE';
  `);

  /*
   * Digitale Visitenkarte (src/lib/business-card.ts): die Adresse ist ein
   * Zufallswert, NULL heisst ausgeschaltet. Die Rufnummer am Konto steht nur
   * auf der Karte, wenn die Person das will; die Ausweisnummer traegt die
   * Geschaeftsfuehrung ein. Eindeutig ueber einen Index - ALTER TABLE kann kein UNIQUE.
   */
  addColumn(db, "users", "card_token", "TEXT");
  addColumn(db, "users", "card_phone", "INTEGER NOT NULL DEFAULT 0");
  addColumn(db, "users", "badge_number", "TEXT NOT NULL DEFAULT ''");
  db.exec("CREATE UNIQUE INDEX IF NOT EXISTS idx_users_card ON users (card_token) WHERE card_token IS NOT NULL");

  /*
   * Teilgebiete eines aufgeteilten Gebiets bleiben eine Gruppe: gemeinsamer
   * Fortschritt, wieder zusammenlegbar. Die Gruppe traegt nur den Namen des
   * Ganzen - loescht man sie, bleiben die Gebiete einfach einzeln stehen.
   */
  db.exec(`
    CREATE TABLE IF NOT EXISTS territory_groups (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      team_id    INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
      name       TEXT NOT NULL,
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
  addColumn(db, "territories", "group_id", "INTEGER REFERENCES territory_groups(id) ON DELETE SET NULL");
  db.exec("CREATE INDEX IF NOT EXISTS idx_territories_group ON territories (group_id) WHERE group_id IS NOT NULL");

  migrateCommissions(db);
  migrateTiers(db);
  migrateAcademy(db);
  migrateWork(db);
  migrateTerritoryContracts(db);
  migrateTerritoryShares(db);
  // Zuletzt: Tagessummen und Zwischenspeicher brauchen alle Spalten oben (stats-schema.ts).
  migrateVisitStats(db);
}

/**
 * Geteilte Gebiete (src/lib/territory-share.ts): ein kurzer Zufallslink je
 * Gebiet - oder je aufgeteiltem Gebiet, dann einer fuer alle Teile. Geht das
 * Gebiet (oder die Gruppe) weg, gehen seine Links mit.
 */
function migrateTerritoryShares(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS territory_shares (
      token        TEXT PRIMARY KEY,
      team_id      INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
      territory_id INTEGER REFERENCES territories(id) ON DELETE CASCADE,
      group_id     INTEGER REFERENCES territory_groups(id) ON DELETE CASCADE,
      created_by   INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at   TEXT NOT NULL DEFAULT (datetime('now')),
      CHECK ((territory_id IS NULL) <> (group_id IS NULL))
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_territory_shares_territory
      ON territory_shares (territory_id) WHERE territory_id IS NOT NULL;
    CREATE UNIQUE INDEX IF NOT EXISTS idx_territory_shares_group
      ON territory_shares (group_id) WHERE group_id IS NOT NULL;
  `);
}

/**
 * Bis zu drei Vertraege je Gebiet (src/lib/territory-contracts.ts): Tarife mit
 * den Preisen dieses Netzgebiets - im Tarifvergleich stehen sie gleich als
 * neue Tarife da.
 */
function migrateTerritoryContracts(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS territory_contracts (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      territory_id INTEGER NOT NULL REFERENCES territories(id) ON DELETE CASCADE,
      position     INTEGER NOT NULL,
      sparte       TEXT NOT NULL CHECK (sparte IN ('STROM','GAS')),
      provider     TEXT NOT NULL DEFAULT '',
      name         TEXT NOT NULL DEFAULT '',
      tariff_id    INTEGER,
      base_year    REAL NOT NULL DEFAULT 0,
      ct           REAL NOT NULL,
      bonus        REAL NOT NULL DEFAULT 0,
      updated_by   INTEGER REFERENCES users(id) ON DELETE SET NULL,
      updated_at   TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_territory_contracts ON territory_contracts (territory_id, position);
  `);
}

/**
 * Raenge im Vertrieb (src/lib/tiers.ts): Berater, Senior Berater, Junior
 * Teamleiter, Teamleiter. Wer beim ersten Update schon ein Team hatte, wurde
 * einmalig Teamleiter - niemand verliert seine Leute. Die Saetze stehen bei
 * den Provisionen, Namen, Team-Schalter und Ziele in rank_settings/rank_goals.
 */
function migrateTiers(db: Database.Database) {
  const fresh = !hasColumn(db, "users", "tier");
  addColumn(db, "users", "tier", `TEXT NOT NULL DEFAULT 'BERATER' CHECK (tier IN ${TIER_CHECK})`);
  if (fresh) {
    db.exec(`UPDATE users SET tier = 'TEAMLEITER'
      WHERE role = 'MEMBER' AND EXISTS (SELECT 1 FROM users report WHERE report.manager_id = users.id)`);
  }
  // Der Junior Teamleiter kam spaeter dazu - die alte Pruefung kennt ihn noch nicht.
  widenCheck(db, "users", "('BERATER','SENIOR','TEAMLEITER')", TIER_CHECK);
  // NULL: der Rang bekommt so viel wie der Rang darunter.
  addColumn(db, "commission_settings", "senior_percent", "REAL");
  addColumn(db, "commission_settings", "junior_percent", "REAL");
  addColumn(db, "commission_settings", "lead_percent", "REAL");
  // Befoerdert, aber die Feier noch nicht gesehen: der neue Rang. NULL: nichts zu feiern.
  addColumn(db, "users", "rank_celebrate", "TEXT");
  // Fuer welchen Rang die Fuehrungskraft schon "bereit" gemeldet bekam - je Rang nur einmal.
  addColumn(db, "users", "rank_ready_tier", "TEXT");

  db.exec(`
    /* Name und Team-Schalter je Rang. Fehlt eine Zeile, gilt DEFAULT_RANKS. */
    CREATE TABLE IF NOT EXISTS rank_settings (
      team_id    INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
      tier       TEXT NOT NULL CHECK (tier IN ${TIER_CHECK}),
      label      TEXT NOT NULL DEFAULT '',
      team       INTEGER NOT NULL DEFAULT 0,
      updated_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (team_id, tier)
    );

    /* Ziele fuer den Aufstieg in einen Rang (tier = der Zielrang). Alle muessen erfuellt sein.
       period: SINCE_RANK, LAST_MONTHS (months), MONTH, QUARTER; bei MONTHS und TEAM_SIZE ohne Belang. */
    CREATE TABLE IF NOT EXISTS rank_goals (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      team_id    INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
      tier       TEXT NOT NULL CHECK (tier IN ${TIER_CHECK}),
      kind       TEXT NOT NULL CHECK (kind IN ('SALES','STROM','GAS','MONTHS','TEAM_SIZE','TEAM_SUM','TEAM_AVG')),
      target     REAL NOT NULL,
      period     TEXT NOT NULL DEFAULT 'SINCE_RANK' CHECK (period IN ('SINCE_RANK','LAST_MONTHS','MONTH','QUARTER')),
      months     INTEGER,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_rank_goals_team ON rank_goals (team_id, tier, id);

    /* Jeder Rangwechsel. Der letzte Eintrag ist das Datum fuer "seit letztem Aufstieg";
       ohne Eintrag zaehlt der Tag, an dem die Person in die App kam. */
    CREATE TABLE IF NOT EXISTS rank_history (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      team_id    INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
      user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      from_tier  TEXT,
      tier       TEXT NOT NULL,
      changed_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_rank_history_user ON rank_history (user_id, id);
  `);

  // Beitraege zur Befoerderung im Team-Feed (posts.kind = 'RANK').
  widenCheck(db, "posts", "('TEXT','SALE')", "('TEXT','SALE','RANK')");
  addColumn(db, "posts", "rank_tier", "TEXT");
  // Wer befoerdert hat - steht unter dem Glueckwunsch.
  addColumn(db, "posts", "rank_by", "INTEGER REFERENCES users(id) ON DELETE SET NULL");
}

const TIER_CHECK = "('BERATER','SENIOR','JUNIOR_LEAD','TEAMLEITER')";

/**
 * Eine CHECK-Liste in einer bestehenden Tabelle erweitern. SQLite kann eine
 * Pruefung nicht aendern; die neue Liste erlaubt aber nur mehr als die alte,
 * vorhandene Zeilen bleiben gueltig. Deshalb genuegt es, den gespeicherten
 * Tabellentext zu ersetzen - ohne die Tabelle samt Fremdschluesseln neu zu bauen.
 */
function widenCheck(db: Database.Database, table: string, from: string, to: string): void {
  const row = db.prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = ?").get(table) as { sql: string } | undefined;
  if (!row || !row.sql.includes(from)) return;
  const version = db.pragma("schema_version", { simple: true }) as number;
  db.unsafeMode(true);
  try {
    db.pragma("writable_schema = ON");
    db.prepare("UPDATE sqlite_master SET sql = replace(sql, ?, ?) WHERE type = 'table' AND name = ?").run(from, to, table);
    db.pragma(`schema_version = ${version + 1}`);
  } finally {
    db.pragma("writable_schema = OFF");
    db.unsafeMode(false);
  }
}

/**
 * Provisionen (src/lib/commissions/): die Liste vom Portal mit den
 * Admin-Provisionen, die Regeln der Geschaeftsfuehrung und was jede Person daraus
 * bekommt. Admin-Betraege verlassen den Server nur fuer "Provisionen
 * verwalten" - niemand sieht, was die Ebenen ueber ihm bekommen.
 */
function migrateCommissions(db: Database.Database) {
  db.exec(`
    /* Ein Import der Portal-Liste: Stand und bis wann die Aktionsprovision gilt. */
    CREATE TABLE IF NOT EXISTS commission_imports (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      team_id     INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
      label       TEXT NOT NULL DEFAULT '',
      valid_from  TEXT NOT NULL DEFAULT '',
      promo_until TEXT,
      row_count   INTEGER NOT NULL DEFAULT 0,
      created_by  INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_commission_imports_team ON commission_imports (team_id, id);

    /* Ein Tarif der Liste. Sparte und Kundenart stehen nicht im Portal-Export -
       sie werden beim ersten Import aus dem Namen erkannt und bleiben danach,
       wie die Geschaeftsfuehrung sie gesetzt hat. active = 0: in der letzten Liste nicht mehr dabei. */
    CREATE TABLE IF NOT EXISTS commission_tariffs (
      id                INTEGER PRIMARY KEY AUTOINCREMENT,
      team_id           INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
      provider          TEXT NOT NULL,
      name              TEXT NOT NULL,
      sparte            TEXT NOT NULL DEFAULT 'STROM' CHECK (sparte IN ('STROM','GAS','SONSTIGES')),
      segment           TEXT NOT NULL DEFAULT 'PRIVAT' CHECK (segment IN ('PRIVAT','GEWERBE')),
      needs_review      INTEGER NOT NULL DEFAULT 0,
      payout_conclusion REAL NOT NULL DEFAULT 1,
      payout_connection REAL NOT NULL DEFAULT 0,
      active            INTEGER NOT NULL DEFAULT 1,
      hidden            INTEGER NOT NULL DEFAULT 0,
      note              TEXT NOT NULL DEFAULT '',
      import_id         INTEGER REFERENCES commission_imports(id) ON DELETE SET NULL,
      created_at        TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at        TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (team_id, provider, name)
    );

    /* Staffel eines Tarifs nach Jahresverbrauch. individual = 1: die Liste nennt
       nur einen Platzhalter (0,001 €), die Provision wird je Vertrag vereinbart. */
    CREATE TABLE IF NOT EXISTS commission_bands (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      tariff_id  INTEGER NOT NULL REFERENCES commission_tariffs(id) ON DELETE CASCADE,
      kwh_from   INTEGER NOT NULL,
      kwh_to     INTEGER NOT NULL,
      base_eur   REAL NOT NULL DEFAULT 0,
      promo_eur  REAL NOT NULL DEFAULT 0,
      follow_eur REAL NOT NULL DEFAULT 0,
      individual INTEGER NOT NULL DEFAULT 0,
      UNIQUE (tariff_id, kwh_from, kwh_to)
    );
    CREATE INDEX IF NOT EXISTS idx_commission_bands_tariff ON commission_bands (tariff_id, kwh_from);

    /* Standardsatz und Weitergabe je Team. standard_percent NULL: noch nichts freigegeben.
       min_share stammt aus der Zeit vor den Stufen und wird nicht mehr gelesen; die Saetze
       fuer Senior Berater und Teamleiter ergaenzt migrateTiers. */
    CREATE TABLE IF NOT EXISTS commission_settings (
      team_id          INTEGER PRIMARY KEY REFERENCES teams(id) ON DELETE CASCADE,
      standard_percent REAL,
      share_promo      INTEGER NOT NULL DEFAULT 1,
      share_follow     INTEGER NOT NULL DEFAULT 1,
      min_share        REAL,
      updated_by       INTEGER REFERENCES users(id) ON DELETE SET NULL,
      updated_at       TEXT NOT NULL DEFAULT (datetime('now'))
    );

    /* Ausnahmen vom Standardsatz: je Sparte, Anbieter oder Tarif ein anderer Satz
       oder ein fester Betrag. Die genauere Regel gewinnt. */
    CREATE TABLE IF NOT EXISTS commission_rules (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      team_id     INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
      scope       TEXT NOT NULL CHECK (scope IN ('SPARTE','PROVIDER','TARIFF')),
      scope_value TEXT NOT NULL,
      mode        TEXT NOT NULL CHECK (mode IN ('PERCENT','FIXED')),
      value       REAL NOT NULL,
      updated_by  INTEGER REFERENCES users(id) ON DELETE SET NULL,
      updated_at  TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (team_id, scope, scope_value)
    );

    /* Individueller Satz einer Person (RATE: Prozent der Admin-Provision) - er ersetzt
       ihre Stufe (users.tier). Gilt nur, solange manager_id noch die direkte
       Fuehrungskraft ist. SHARE (Anteil an der Provision der Fuehrungskraft) stammt aus
       der Zeit vor den Stufen und wird nicht mehr gerechnet. */
    CREATE TABLE IF NOT EXISTS commission_people (
      user_id    INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      team_id    INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
      kind       TEXT NOT NULL CHECK (kind IN ('RATE','SHARE')),
      value      REAL NOT NULL,
      manager_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      updated_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    /* Boni der Geschaeftsfuehrung - kommen aus ihrer Marge, gehen an den, der verkauft.
       VOLUME (Staffel) folgt mit den Auftraegen. */
    CREATE TABLE IF NOT EXISTS commission_bonuses (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      team_id      INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
      kind         TEXT NOT NULL CHECK (kind IN ('TARIFF','PERSONAL','COMBO','VOLUME')),
      label        TEXT NOT NULL DEFAULT '',
      amount_eur   REAL NOT NULL,
      scope        TEXT NOT NULL DEFAULT 'ALL' CHECK (scope IN ('ALL','SPARTE','PROVIDER','TARIFF')),
      scope_value  TEXT NOT NULL DEFAULT '',
      user_id      INTEGER REFERENCES users(id) ON DELETE CASCADE,
      valid_from   TEXT,
      valid_to     TEXT,
      threshold    INTEGER,
      per_contract INTEGER NOT NULL DEFAULT 1,
      active       INTEGER NOT NULL DEFAULT 1,
      created_by   INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at   TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at   TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_commission_bonuses_team ON commission_bonuses (team_id, active);
  `);
}

function migrateInvitations(db: Database.Database) {
  const needsStructure = !hasColumn(db, "users", "manager_id");
  addColumn(db, "users", "manager_id", "INTEGER REFERENCES users(id) ON DELETE RESTRICT");
  // Nur eindeutige bestehende Teams automatisch zuordnen. Bei mehreren Personen in
  // der Geschäftsführung wird die tatsächliche Struktur in der Teamverwaltung gesetzt.
  if (needsStructure) {
    db.exec(`UPDATE users SET manager_id = (
      SELECT id FROM users leader WHERE leader.team_id = users.team_id AND leader.role = 'LEADER'
    ) WHERE role = 'MEMBER' AND (
      SELECT COUNT(*) FROM users leader WHERE leader.team_id = users.team_id AND leader.role = 'LEADER'
    ) = 1`);
  }
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_users_manager ON users(manager_id);
    CREATE TABLE IF NOT EXISTS invitation_links (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      token TEXT NOT NULL UNIQUE,
      inviter_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      expires_at TEXT NOT NULL DEFAULT (datetime('now', '+7 days')),
      revoked_at TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_invitation_owner ON invitation_links(inviter_id);
    CREATE TABLE IF NOT EXISTS join_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      invitation_id INTEGER NOT NULL UNIQUE REFERENCES invitation_links(id),
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      password_hash TEXT,
      status TEXT NOT NULL DEFAULT 'PENDING' CHECK(status IN ('PENDING', 'APPROVED', 'REJECTED')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      decided_at TEXT,
      decided_by INTEGER REFERENCES users(id),
      user_id INTEGER REFERENCES users(id)
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_join_pending_email ON join_requests(lower(email)) WHERE status = 'PENDING';
  `);
}

/**
 * Feed, Profil und Abos.
 *
 * Ein Abschluss erscheint als eigener Beitrag im Feed. Er haengt am Besuch:
 * wird der Eintrag an der Tuer rueckgaengig gemacht, verschwindet mit ihm
 * auch der Beitrag samt Kommentaren - niemand gratuliert zu einem Vertrag,
 * den es nicht gibt.
 */
function migrateCommunity(db: Database.Database) {
  // Kurzer Text ueber sich selbst, wie bei Twitter unter dem Namen.
  addColumn(db, "users", "bio", "TEXT NOT NULL DEFAULT ''");
  // Ohne Netz erfasste Tueren zaehlen fuer den Moment an der Tuer (created_at);
  // received_at haelt fest, wann sie ankamen - danach richtet sich "Rueckgaengig".
  addColumn(db, "visits", "received_at", "TEXT");
  // Zaehlt hoch, wenn alle Anmeldungen einer Person enden sollen (neues Passwort, Deaktivieren).
  addColumn(db, "users", "session_version", "INTEGER NOT NULL DEFAULT 0");
  // Push-Arten, die jemand abbestellt hat (Komma-Liste, src/lib/push.ts) - gilt fuer alle Geraete der Person.
  addColumn(db, "users", "push_off", "TEXT NOT NULL DEFAULT ''");

  db.exec(`
    CREATE TABLE IF NOT EXISTS posts (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      team_id    INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
      user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      kind       TEXT NOT NULL CHECK (kind IN ('TEXT','SALE','RANK')),
      body       TEXT NOT NULL DEFAULT '',
      visit_id   INTEGER REFERENCES visits(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_posts_team_id  ON posts (team_id, id);
    CREATE INDEX IF NOT EXISTS idx_posts_user_id  ON posts (user_id, id);
    CREATE UNIQUE INDEX IF NOT EXISTS idx_posts_visit ON posts (visit_id);

    CREATE TABLE IF NOT EXISTS post_comments (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      post_id    INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
      user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      body       TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_comments_post ON post_comments (post_id, id);

    CREATE TABLE IF NOT EXISTS post_likes (
      post_id    INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
      user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (post_id, user_id)
    );
    CREATE INDEX IF NOT EXISTS idx_likes_user ON post_likes (user_id);

    /* Wer wen abonniert hat. Ein Abo bedeutet: Push aufs Handy, sobald die
       Person einen Vertrag macht - und ihre Beitraege unter "Abonniert". */
    CREATE TABLE IF NOT EXISTS follows (
      follower_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      followee_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at  TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (follower_id, followee_id),
      CHECK (follower_id <> followee_id)
    );
    CREATE INDEX IF NOT EXISTS idx_follows_followee ON follows (followee_id);

    /* Geraete, die Push-Nachrichten empfangen. Ein Mensch kann mehrere haben
       (Handy und Tablet); die Adresse vergibt der Push-Dienst des Browsers. */
    CREATE TABLE IF NOT EXISTS push_subscriptions (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      endpoint     TEXT NOT NULL UNIQUE,
      p256dh       TEXT NOT NULL,
      auth         TEXT NOT NULL,
      user_agent   TEXT NOT NULL DEFAULT '',
      created_at   TEXT NOT NULL DEFAULT (datetime('now')),
      last_success TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_push_user ON push_subscriptions (user_id);
  `);

  // Abschluesse von vor dem Feed nachtragen - sonst stuende er am ersten Tag
  // leer da, obwohl das Team schon Vertraege gemacht hat. Laeuft bei jedem
  // Start, fuegt aber nur hinzu, was fehlt.
  db.exec(`
    INSERT INTO posts (team_id, user_id, kind, visit_id, created_at)
    SELECT v.team_id, v.user_id, 'SALE', v.id, v.created_at
      FROM visits v
     WHERE v.outcome = 'SALE'
       AND NOT EXISTS (SELECT 1 FROM posts p WHERE p.visit_id = v.id)
     ORDER BY v.id
  `);
}

/**
 * Akademie (src/lib/academy/): je Person und Modul der Stand - Durchgaenge,
 * bestes Ergebnis, wann bestanden. Die Inhalte stehen im Code; version haelt
 * fest, auf welche Fassung des Moduls sich die Zahlen beziehen.
 */
function migrateAcademy(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS academy_progress (
      user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      module_id  TEXT NOT NULL,
      version    INTEGER NOT NULL,
      attempts   INTEGER NOT NULL DEFAULT 0,
      best_score INTEGER NOT NULL DEFAULT 0,
      last_score INTEGER NOT NULL DEFAULT 0,
      passed_at  TEXT,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, module_id)
    );
  `);
}

/**
 * Arbeitsmodus (src/lib/work.ts): Schichten und Team-Funk.
 *
 * Eine Schicht ist die Zeit, in der jemand draussen klingelt - mit Pause.
 * last_seen_at schreibt der Arbeitsmodus bei jedem Abgleich: daran sieht das
 * Team, wer gerade wirklich unterwegs ist, und eine vergessene Schicht endet
 * von selbst. Der Funk sind kurze Nachrichten an alle (oder ein "Weiter so"
 * an eine Person) - nur fuer den Tag, nicht fuer den Feed.
 */
function migrateWork(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS work_sessions (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      team_id      INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
      user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      started_at   TEXT NOT NULL DEFAULT (datetime('now')),
      ended_at     TEXT,
      paused_at    TEXT,
      paused_ms    INTEGER NOT NULL DEFAULT 0,
      last_seen_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_work_sessions_user ON work_sessions (user_id, started_at);
    CREATE INDEX IF NOT EXISTS idx_work_sessions_open ON work_sessions (team_id, ended_at);
    -- Hoechstens eine offene Schicht je Person.
    CREATE UNIQUE INDEX IF NOT EXISTS idx_work_sessions_one_open ON work_sessions (user_id) WHERE ended_at IS NULL;

    CREATE TABLE IF NOT EXISTS work_messages (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      team_id    INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
      user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      to_user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      kind       TEXT NOT NULL DEFAULT 'TEXT' CHECK (kind IN ('TEXT','CHEER')),
      body       TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_work_messages_team ON work_messages (team_id, created_at);
    -- "Weiter so" hoechstens alle zehn Minuten je Paar - ohne den ganzen Funk zu lesen.
    CREATE INDEX IF NOT EXISTS idx_work_messages_cheer ON work_messages (user_id, to_user_id, created_at)
      WHERE kind = 'CHEER';
  `);
}

function hasColumn(db: Database.Database, table: string, column: string): boolean {
  const columns = db.prepare(`PRAGMA table_info(${table})`).all() as Array<{ name: string }>;
  return columns.some((c) => c.name === column);
}

/** Fuegt eine Spalte hinzu, falls sie noch fehlt. */
function addColumn(
  db: Database.Database,
  table: string,
  column: string,
  definition: string,
): void {
  if (hasColumn(db, table, column)) return;
  db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
}

export function getDb(): Database.Database {
  if (!global.__d2dDb) global.__d2dDb = createDb();
  return global.__d2dDb;
}

export function getSetting(key: string, fallback = ""): string {
  const row = getDb()
    .prepare("SELECT value FROM settings WHERE key = ?")
    .get(key) as { value: string } | undefined;
  return row?.value ?? fallback;
}

export function setSetting(key: string, value: string): void {
  getDb()
    .prepare(
      `INSERT INTO settings (key, value) VALUES (?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    )
    .run(key, value);
}
