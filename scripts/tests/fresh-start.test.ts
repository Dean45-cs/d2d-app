import assert from "node:assert/strict";
import { after, test } from "node:test";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import Database from "better-sqlite3";
import { getDb } from "../../src/lib/db";
import { backupDatabase, freshStartCounts, wipeTeamActivity } from "../../src/lib/fresh-start";
import { findVisitRequest } from "../../src/lib/visit-idempotency";
import { navigation } from "../../src/lib/nav";
import { permissionsFor } from "../../src/lib/permissions";
import type { User } from "../../src/lib/types";

const directory = mkdtempSync(path.join(tmpdir(), "d2d-fresh-start-"));
const previous = process.env.DATABASE_PATH;
process.env.DATABASE_PATH = path.join(directory, "test.db");
const db = getDb();
after(() => {
  db.close(); global.__d2dDb = undefined;
  if (previous === undefined) delete process.env.DATABASE_PATH;
  else process.env.DATABASE_PATH = previous;
  rmSync(directory, { recursive: true, force: true });
});

let sequence = 0;
const insert = (sql: string, ...params: unknown[]) => Number(db.prepare(sql).run(...params).lastInsertRowid);
const count = (sql: string, ...params: unknown[]) => (db.prepare(sql).get(...params) as { n: number }).n;

function team(name: string) {
  const teamId = insert("INSERT INTO teams(name) VALUES (?)", name);
  const person = (role: string) => {
    const label = `fresh-${++sequence}`;
    const id = insert("INSERT INTO users(team_id, name, email, password_hash, role) VALUES (?, ?, ?, '', ?)",
      teamId, label, `${label}@example.test`, role);
    return db.prepare("SELECT * FROM users WHERE id = ?").get(id) as User;
  };
  const leader = person("LEADER"), member = person("MEMBER");

  // Testphase: Gebiet mit Strasse, Haus, Klingel, Sperre, Gruppe, Uebergabe.
  const groupId = insert("INSERT INTO territory_groups(team_id, name) VALUES (?, 'Nord gesamt')", teamId);
  const territoryId = insert("INSERT INTO territories(team_id, name, group_id) VALUES (?, 'Nord', ?)", teamId, groupId);
  const streetId = insert("INSERT INTO streets(territory_id, name) VALUES (?, 'Holstenstraße')", territoryId);
  const houseId = insert("INSERT INTO house_numbers(street_id, number, blocked_at) VALUES (?, '12', datetime('now'))", streetId);
  const bellId = insert("INSERT INTO doorbells(house_number_id, label) VALUES (?, 'Meyer')", houseId);
  insert(`INSERT INTO territory_handovers(territory_id, from_user_id, to_user_id, appointment_policy)
    VALUES (?, ?, ?, 'KEEP')`, territoryId, member.id, leader.id);
  const visit = (outcome: string) => insert(`INSERT INTO visits(team_id, user_id, territory_id, street_id, house_number, doorbell_id, outcome)
    VALUES (?, ?, ?, ?, '12', ?, ?)`, teamId, member.id, territoryId, streetId, bellId, outcome);
  const sale = visit("SALE");
  const appointment = visit("APPOINTMENT");
  visit("NOT_HOME");
  insert("INSERT INTO sale_customers(visit_id, team_id, name) VALUES (?, ?, 'Kunde')", sale, teamId);
  insert("INSERT INTO appointment_reminders(visit_id, user_id, slot, timezone) VALUES (?, ?, 'DAY', 'Europe/Berlin')",
    appointment, member.id);
  insert("INSERT INTO visit_requests(client_request_id, user_id, team_id, visit_id) VALUES (?, ?, ?, ?)",
    `offline-${sequence}-abc`, member.id, teamId, sale);
  insert("INSERT INTO sale_drafts(draft_key, user_id, team_id, payload, label, visit_id) VALUES ('d1', ?, ?, '{}', 'Auftrag', ?)",
    member.id, teamId, sale);
  const postId = insert("INSERT INTO posts(team_id, user_id, kind, body) VALUES (?, ?, 'TEXT', 'Hallo')", teamId, member.id);
  insert("INSERT INTO post_comments(post_id, user_id, body) VALUES (?, ?, 'Super')", postId, leader.id);
  insert("INSERT INTO post_likes(post_id, user_id) VALUES (?, ?)", postId, leader.id);
  insert("INSERT INTO work_sessions(team_id, user_id) VALUES (?, ?)", teamId, member.id);
  insert("INSERT INTO work_messages(team_id, user_id, body) VALUES (?, ?, 'Los geht’s')", teamId, member.id);

  // Einrichtung, die bleiben muss.
  insert("INSERT INTO rejection_reasons(team_id, code, label) VALUES (?, 'NO_INTEREST', 'Kein Interesse')", teamId);
  const importId = insert("INSERT INTO commission_imports(team_id, label) VALUES (?, 'Dezember')", teamId);
  const tariffId = insert("INSERT INTO commission_tariffs(team_id, provider, name, import_id) VALUES (?, 'Anbieter', 'Strom 24', ?)",
    teamId, importId);
  insert("INSERT INTO commission_bands(tariff_id, kwh_from, kwh_to, base_eur) VALUES (?, 0, 99999, 120)", tariffId);
  insert("INSERT INTO commission_settings(team_id, standard_percent) VALUES (?, 60)", teamId);
  insert("INSERT INTO commission_rules(team_id, scope, scope_value, mode, value) VALUES (?, 'SPARTE', 'GAS', 'PERCENT', 50)", teamId);
  insert("INSERT INTO commission_people(user_id, team_id, kind, value, manager_id) VALUES (?, ?, 'RATE', 70, ?)",
    member.id, teamId, leader.id);
  insert("INSERT INTO commission_bonuses(team_id, kind, amount_eur) VALUES (?, 'COMBO', 25)", teamId);
  insert("INSERT INTO provider_prices(team_id, postal_code, provider) VALUES (?, ?, 'Stadtwerke')", teamId, `24${sequence}`);
  insert("INSERT INTO rank_goals(team_id, tier, kind, target) VALUES (?, 'SENIOR', 'SALES', 20)", teamId);
  insert("INSERT INTO follows(follower_id, followee_id) VALUES (?, ?)", leader.id, member.id);
  return { teamId, leader, member, sale };
}

test("deletes the test activity of the team and keeps accounts, commissions and settings", () => {
  const mine = team("Mein Team");
  const other = team("Anderes Team");

  const before = freshStartCounts(mine.teamId);
  assert.deepEqual(before, {
    territories: 1, visits: 3, sales: 1, appointments: 1, customers: 1, drafts: 1, posts: 1, shifts: 1, messages: 1,
  });

  const deleted = wipeTeamActivity(mine.teamId);
  assert.deepEqual(deleted, before);

  // Weg
  assert.deepEqual(freshStartCounts(mine.teamId), {
    territories: 0, visits: 0, sales: 0, appointments: 0, customers: 0, drafts: 0, posts: 0, shifts: 0, messages: 0,
  });
  for (const table of ["streets", "house_numbers", "doorbells", "territory_handovers", "post_comments", "post_likes", "appointment_reminders"]) {
    const n = count(`SELECT COUNT(*) AS n FROM ${table}`);
    assert.ok(n > 0, `${table}: das andere Team hat noch Daten`);
  }
  assert.equal(count("SELECT COUNT(*) AS n FROM territory_groups WHERE team_id = ?", mine.teamId), 0);
  assert.equal(count("SELECT COUNT(*) AS n FROM streets s JOIN territories t ON t.id = s.territory_id WHERE t.team_id = ?", mine.teamId), 0);

  // Bleibt
  assert.equal(count("SELECT COUNT(*) AS n FROM users WHERE team_id = ?", mine.teamId), 2);
  for (const table of ["rejection_reasons", "commission_imports", "commission_tariffs", "commission_settings",
    "commission_rules", "commission_people", "commission_bonuses", "provider_prices", "rank_goals"]) {
    assert.equal(count(`SELECT COUNT(*) AS n FROM ${table} WHERE team_id = ?`, mine.teamId), 1, table);
  }
  assert.equal(count(`SELECT COUNT(*) AS n FROM commission_bands b JOIN commission_tariffs t ON t.id = b.tariff_id
    WHERE t.team_id = ?`, mine.teamId), 1);
  assert.equal(count("SELECT COUNT(*) AS n FROM follows WHERE follower_id = ?", mine.leader.id), 1);

  // Ein alter Testbesuch aus der Offline-Warteschlange kommt nicht zurueck.
  const request = db.prepare("SELECT client_request_id FROM visit_requests WHERE team_id = ?").get(mine.teamId) as
    { client_request_id: string };
  assert.deepEqual(findVisitRequest(mine.teamId, mine.member.id, request.client_request_id),
    { id: null, replayed: true, deleted: true });

  // Das andere Team bleibt unberuehrt.
  assert.equal(freshStartCounts(other.teamId).visits, 3);
  assert.equal(freshStartCounts(other.teamId).territories, 1);
});

test("backs up the whole database next to it before wiping", async () => {
  const target = await backupDatabase(db, new Date("2026-12-04T21:30:00Z"));
  assert.equal(target, path.join(directory, "d2d-vor-start-2026-12-04-2130.db"));
  assert.ok(existsSync(target));
  const copy = new Database(target, { readonly: true });
  try {
    assert.ok((copy.prepare("SELECT COUNT(*) AS n FROM users").get() as { n: number }).n >= 4);
  } finally {
    copy.close();
  }
});

test("only the management sees the entry", () => {
  const { leader, member } = team("Navi");
  const href = "/einstellungen/neustart";
  assert.ok(navigation(leader.role, permissionsFor(leader), leader.id).admin.some((item) => item.href === href));
  assert.ok(!navigation(member.role, permissionsFor(member), member.id).admin.some((item) => item.href === href));
});
