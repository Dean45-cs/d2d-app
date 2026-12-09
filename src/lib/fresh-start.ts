import path from "node:path";
import type Database from "better-sqlite3";
import { getDb } from "./db";
import { deleteTeamVisits } from "./stats-schema";
import type { FreshStartCounts } from "./fresh-start-model";

export { FRESH_START_PHRASE, type FreshStartCounts } from "./fresh-start-model";

/**
 * Startklar machen: alles, was in der Testphase angefallen ist, fliegt raus -
 * die Einrichtung des Teams bleibt.
 *
 * Geloescht (nur fuer das eigene Team):
 *   - Gebiete samt Strassen, Hausnummern, Klingelschildern, Sperren,
 *     Gruppen und Uebergaben
 *   - Tuerbesuche, Termine, Abschluesse, Kundenliste, offene Auftraege
 *   - Feed: Beitraege, Kommentare, "Gefaellt mir"
 *   - Arbeitsmodus: Schichten und Team-Funk
 *
 * Bleibt:
 *   - Konten, Raenge, Team-Struktur, Rechte, Visitenkarten, Abos, Push-Geraete
 *   - Provisionen: Liste, Saetze, Regeln, Boni, individuelle Saetze
 *   - Ablehnungsgruende, Karriereziele, Grundversorger-Preise, Einstellungen
 *   - Einladungen, Akademie-Fortschritt
 *
 * Die Merker fuer Offline-Anfragen (visit_requests) bleiben bewusst stehen:
 * ihr Besuch ist danach NULL, also "zurueckgenommen". Schickt ein Handy
 * spaeter noch einen alten Testbesuch aus seiner Warteschlange, wird er
 * nicht wieder angelegt.
 */

export function freshStartCounts(teamId: number, db: Database.Database = getDb()): FreshStartCounts {
  const count = (sql: string) => (db.prepare(sql).get(teamId) as { n: number }).n;
  // Besuche aus den Tagessummen des Teams - eine Zeile je Tag statt jeder Besuch.
  const visits = db
    .prepare(
      `SELECT COALESCE(SUM(doors), 0) AS visits, COALESCE(SUM(sales), 0) AS sales,
              COALESCE(SUM(appointments), 0) AS appointments
         FROM team_days WHERE team_id = ?`,
    )
    .get(teamId) as { visits: number; sales: number; appointments: number };
  return {
    territories: count("SELECT COUNT(*) AS n FROM territories WHERE team_id = ?"),
    visits: visits.visits,
    sales: visits.sales,
    appointments: visits.appointments,
    customers: count("SELECT COUNT(*) AS n FROM sale_customers WHERE team_id = ?"),
    drafts: count("SELECT COUNT(*) AS n FROM sale_drafts WHERE team_id = ?"),
    posts: count("SELECT COUNT(*) AS n FROM posts WHERE team_id = ?"),
    shifts: count("SELECT COUNT(*) AS n FROM work_sessions WHERE team_id = ?"),
    messages: count("SELECT COUNT(*) AS n FROM work_messages WHERE team_id = ?"),
  };
}

/** Loescht die Testdaten eines Teams in einer Transaktion - ganz oder gar nicht. */
export function wipeTeamActivity(teamId: number, db: Database.Database = getDb()): FreshStartCounts {
  const counts = freshStartCounts(teamId, db);
  db.transaction(() => {
    const run = (sql: string) => db.prepare(sql).run(teamId);
    // Abhaengiges zuerst, damit nichts an Fremdschluesseln haengen bleibt.
    run("DELETE FROM appointment_reminders WHERE visit_id IN (SELECT id FROM visits WHERE team_id = ?)");
    run("DELETE FROM sale_customers WHERE team_id = ?");
    run("DELETE FROM sale_drafts WHERE team_id = ?");
    // Kommentare und Likes gehen per ON DELETE CASCADE mit.
    run("DELETE FROM posts WHERE team_id = ?");
    // Ohne Trigger je Zeile, die Summen werden als Ganzes bereinigt (stats-schema.ts).
    deleteTeamVisits(db, teamId);
    // Strassen, Hausnummern, Klingeln und Uebergaben gehen per CASCADE mit.
    run("DELETE FROM territories WHERE team_id = ?");
    run("DELETE FROM territory_groups WHERE team_id = ?");
    run("DELETE FROM work_messages WHERE team_id = ?");
    run("DELETE FROM work_sessions WHERE team_id = ?");
  }).immediate();
  return counts;
}

/**
 * Sicherung der ganzen Datenbank neben die Datei selbst, z. B.
 * /data/d2d-vor-start-2026-12-04-2130.db. Gibt den Pfad zurueck.
 */
export async function backupDatabase(db: Database.Database = getDb(), now = new Date()): Promise<string> {
  const stamp = now.toISOString().slice(0, 16).replace("T", "-").replace(":", "");
  const target = path.join(path.dirname(db.name), `d2d-vor-start-${stamp}.db`);
  await db.backup(target);
  return target;
}
