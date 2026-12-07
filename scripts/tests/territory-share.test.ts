import assert from "node:assert/strict";
import { after, test } from "node:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { getDb } from "../../src/lib/db";
import { AuthError } from "../../src/lib/auth";
import { hasPermission, updatePermissions } from "../../src/lib/permissions";
import { createTerritories, createTerritory, type StreetInput } from "../../src/lib/queries";
import { mergeTerritories } from "../../src/lib/territory-groups";
import { whatsappShareHref } from "../../src/lib/confirmation";
import {
  dueLabel,
  isShareToken,
  openLabel,
  sharePath,
  shareText,
  shortName,
  type SharePart,
  type ShareSummary,
} from "../../src/lib/territory-share";
import { publicShare, shareTerritory } from "../../src/lib/territory-share-queries";
import { mapsAppFor, navigationUrl } from "../../src/lib/map";
import { returnPath } from "../../src/lib/return-path";
import type { User } from "../../src/lib/types";

const dir = mkdtempSync(path.join(tmpdir(), "d2d-share-"));
const previous = process.env.DATABASE_PATH;
process.env.DATABASE_PATH = path.join(dir, "test.db");
const db = getDb();
after(() => {
  db.close();
  global.__d2dDb = undefined;
  if (previous === undefined) delete process.env.DATABASE_PATH;
  else process.env.DATABASE_PATH = previous;
  rmSync(dir, { recursive: true, force: true });
});

let sequence = 0;
const person = (id: number) => db.prepare("SELECT * FROM users WHERE id = ?").get(id) as User;
const forbidden = (fn: () => unknown) =>
  assert.throws(fn, (error: unknown) => error instanceof AuthError && error.status === 403);

function fixture() {
  const team = Number(db.prepare("INSERT INTO teams(name) VALUES ('Team Nord')").run().lastInsertRowid);
  function add(name: string, opts: { role?: string; tier?: string; manager?: number | null } = {}) {
    const email = `share-${++sequence}@test.de`;
    return Number(
      db
        .prepare("INSERT INTO users(team_id, manager_id, name, email, password_hash, role, tier) VALUES (?, ?, ?, ?, '', ?, ?)")
        .run(team, opts.manager ?? null, name, email, opts.role ?? "MEMBER", opts.tier ?? "BERATER").lastInsertRowid,
    );
  }
  const boss = add("Kevin Carlsson", { role: "LEADER" });
  const lead = add("Tina Teamleiterin", { tier: "TEAMLEITER", manager: boss });
  const junior = add("Jan Junior", { tier: "JUNIOR_LEAD", manager: lead });
  const anna = add("Anna Maria Müller", { manager: lead });
  const ben = add("Ben Schulz", { manager: lead });
  return { team, boss, lead, junior, anna, ben };
}

function street(name: string, count: number, lat0: number): StreetInput {
  const numbers = Array.from({ length: count }, (_, i) => ({ number: String(i + 1), units: 1, lat: lat0 + i * 0.0001, lng: 6.95 }));
  return { name, houseNumbers: "", units: count, lat: numbers[0].lat, lng: numbers[0].lng, numbers };
}

const AREA = JSON.stringify([[[50.9, 6.9], [50.9, 7.0], [51.0, 7.0], [51.0, 6.9]]]);

/* --------------------------------- Text ---------------------------------- */

test("short names, due dates and open counts read naturally", () => {
  assert.equal(shortName("Anna Maria Müller"), "Anna M.");
  assert.equal(shortName("Kevin"), "Kevin");
  assert.equal(shortName("  "), "");
  assert.equal(shortName(null), "");
  const now = new Date("2026-12-07T10:00:00Z");
  assert.equal(dueLabel("2026-12-11", now), "Fr., 11.12.");
  assert.equal(dueLabel("2027-01-08", now), "Fr., 08.01.2027");
  assert.equal(dueLabel(null, now), "");
  assert.equal(dueLabel("bald", now), "");
  assert.equal(openLabel({ open: 30, total: 30, unit: "houses" }), "30 Häuser");
  assert.equal(openLabel({ open: 18, total: 30, unit: "houses" }), "noch 18 von 30 Häusern offen");
  assert.equal(openLabel({ open: 1, total: 1, unit: "doors" }), "1 Tür");
  assert.equal(openLabel({ open: 0, total: 12, unit: "doors" }), "alles erledigt");
  assert.equal(openLabel({ open: 0, total: 0, unit: "doors" }), "");
  assert.ok(isShareToken("AbCdEfGh_-12"));
  assert.ok(!isShareToken("zu-kurz"));
  assert.ok(!isShareToken("../../etc/pa"));
  assert.equal(sharePath("AbCdEfGh_-12"), "/g/AbCdEfGh_-12");
});

const part = (over: Partial<SharePart>): SharePart => ({
  id: 1,
  title: "",
  person: "Anna M.",
  status: "ACTIVE",
  streets: 8,
  total: 214,
  open: 214,
  unit: "houses",
  start: "Bahnhofstraße",
  dueDate: "2026-12-11",
  note: "",
  ...over,
});

test("a single territory becomes a short message with the overview link", () => {
  const summary: ShareSummary = { scope: "territory", name: "Südstadt", place: "50667 Köln", parts: [part({ note: "Treffpunkt 10 Uhr am Bäcker" })] };
  const text = shareText(summary, "https://app.example/g/AbCdEfGh_-12", new Date("2026-12-07T10:00:00Z"));
  assert.equal(
    text,
    [
      "*Gebiet: Südstadt*",
      "50667 Köln · bis Fr., 11.12.",
      "Anna M. · 8 Straßen · 214 Häuser",
      "Start: Bahnhofstraße",
      "",
      "Hinweis: Treffpunkt 10 Uhr am Bäcker",
      "",
      "Übersicht und Karte: https://app.example/g/AbCdEfGh_-12",
    ].join("\n"),
  );
  assert.ok(whatsappShareHref(text).startsWith("https://wa.me/?text=*Gebiet%3A%20S%C3%BCdstadt*%0A50667%20K%C3%B6ln"));
});

test("a split territory goes out once, with one line per part and one link for all", () => {
  const summary: ShareSummary = {
    scope: "group",
    name: "Nord*stadt",
    place: "50667 Köln",
    parts: [
      part({ id: 1, title: "Teil 1 von 3", streets: 5, total: 72, open: 72 }),
      part({ id: 2, title: "Teil 2 von 3", person: "Ben S.", streets: 1, total: 70, open: 18, start: "Gartenweg" }),
      part({ id: 3, title: "Teil 3 von 3", person: "", status: "OPEN", streets: 3, total: 68, open: 68, start: "Ring", dueDate: "2026-12-12" }),
    ],
  };
  const text = shareText(summary, "https://app.example/g/XyZ0123456ab", new Date("2026-12-07T10:00:00Z"));
  assert.equal(
    text,
    [
      "*Gebiet: Nordstadt* – aufgeteilt in 3 Teile",
      "50667 Köln",
      "",
      "Teil 1 von 3 – Anna M.: 5 Straßen, 72 Häuser, Start Bahnhofstraße",
      "Teil 2 von 3 – Ben S.: 1 Straße, noch 18 von 70 Häusern offen, Start Gartenweg",
      "Teil 3 von 3 – noch nicht zugeteilt: 3 Straßen, 68 Häuser, Start Ring",
      "",
      "Übersicht und Karte für alle Teile: https://app.example/g/XyZ0123456ab",
    ].join("\n"),
  );
  // Gleiche Faelligkeit und gleicher Hinweis stehen einmal oben.
  const same = shareText(
    { ...summary, parts: summary.parts.map((p) => ({ ...p, dueDate: "2026-12-11", note: "Hund in Nr. 4" })) },
    "",
    new Date("2026-12-07T10:00:00Z"),
  );
  assert.match(same, /^\*Gebiet: Nordstadt\* – aufgeteilt in 3 Teile\n50667 Köln · bis Fr., 11.12.\n/);
  assert.match(same, /\n\nHinweis: Hund in Nr. 4$/);
  // Fertige und pausierte Teile sagen es dazu.
  assert.match(
    shareText({ ...summary, parts: [part({ title: "Teil 1 von 2", status: "DONE", open: 0 }), part({ title: "Teil 2 von 2", status: "PAUSED" })] }, ""),
    /Teil 1 von 2 – Anna M\. \(fertig\): 8 Straßen, alles erledigt[^\n]*\nTeil 2 von 2 – Anna M\. \(pausiert\)/,
  );
});

/* -------------------------------- Rechte --------------------------------- */

test("sharing is allowed from Teamleiter upwards by default and can be granted or revoked", () => {
  const f = fixture();
  assert.equal(hasPermission(person(f.boss), "territories.share"), true);
  assert.equal(hasPermission(person(f.lead), "territories.share"), true);
  assert.equal(hasPermission(person(f.junior), "territories.share"), false);
  assert.equal(hasPermission(person(f.anna), "territories.share"), false);

  updatePermissions(person(f.boss), f.junior, { "territories.share": true });
  assert.equal(hasPermission(person(f.junior), "territories.share"), true);
  updatePermissions(person(f.boss), f.lead, { "territories.share": false });
  assert.equal(hasPermission(person(f.lead), "territories.share"), false);

  db.prepare("UPDATE users SET tier = 'TEAMLEITER' WHERE id = ?").run(f.ben);
  assert.equal(hasPermission(person(f.ben), "territories.share"), true);
  db.prepare("UPDATE users SET active = 0 WHERE id = ?").run(f.ben);
  assert.equal(hasPermission(person(f.ben), "territories.share"), false);
});

/* --------------------------------- Links --------------------------------- */

test("one link per territory: stable, renewable, gone with the territory, no team internals", () => {
  const f = fixture();
  const [id] = createTerritories(
    f.team,
    [
      {
        name: "Südstadt",
        city: "Köln",
        postalCode: "50667",
        assignedUserId: f.anna,
        note: "Schlüssel liegt beim Hausmeister",
        dueDate: "2026-12-11",
        areaJson: AREA,
        streets: [street("Bahnhofstraße", 4, 50.95), street("Gartenweg", 3, 50.96)],
      },
    ],
    f.lead,
  );
  // Erste Tuer der Bahnhofstrasse ist durch - der Start bleibt dort, mit der naechsten Tuer.
  const bahnhof = db.prepare("SELECT id FROM streets WHERE territory_id = ? AND name = 'Bahnhofstraße'").get(id) as { id: number };
  db.prepare("INSERT INTO visits(team_id, user_id, territory_id, street_id, house_number, outcome) VALUES (?, ?, ?, ?, '1', 'MET_NO_SALE')").run(
    f.team,
    f.anna,
    id,
    bahnhof.id,
  );

  const first = shareTerritory(person(f.lead), id, "territory");
  assert.ok(isShareToken(first.token));
  assert.equal(shareTerritory(person(f.lead), id, "territory").token, first.token, "gleicher Link beim zweiten Teilen");
  assert.deepEqual(
    { ...first.summary.parts[0] },
    {
      id,
      title: "",
      person: "Anna M.",
      status: "ACTIVE",
      streets: 2,
      total: 7,
      open: 6,
      unit: "houses",
      start: "Bahnhofstraße",
      dueDate: "2026-12-11",
      note: "Schlüssel liegt beim Hausmeister",
    },
  );
  assert.equal(first.summary.place, "50667 Köln");

  const page = publicShare(first.token);
  assert.ok(page);
  assert.equal(page.name, "Südstadt");
  assert.equal(page.teamName, "Team Nord");
  assert.equal(page.parts[0].person, "Anna M.");
  assert.deepEqual(
    page.parts[0].streetList.map((s) => [s.name, s.numbers, s.open, s.total, s.done]),
    [
      ["Bahnhofstraße", "1–4", 3, 4, false],
      ["Gartenweg", "1–3", 3, 3, false],
    ],
  );
  assert.deepEqual(page.parts[0].startPoint, [50.95 + 0.0001, 6.95], "erste offene Tuer der Startstrasse");
  // Hausnummern fuer das Handy: offen oder erledigt, mit Punkt fuer Karte und Route.
  const houses = page.parts[0].streetList[0].houses;
  assert.deepEqual(
    houses.map((house) => [house.number, house.open]),
    [
      ["1", false],
      ["2", true],
      ["3", true],
      ["4", true],
    ],
  );
  assert.deepEqual(houses[1].point, [50.95 + 0.0001, 6.95]);
  assert.deepEqual(page.parts[0].streetList[0].point, [50.95 + 0.0001, 6.95], "Route je Strasse: erste offene Tuer");
  // Was an der Tuer war, bleibt in der App - nur "erledigt".
  assert.ok(!JSON.stringify(page).includes("MET_NO_SALE"));
  // Die oeffentliche Seite kennt weder Notiz noch vollen Namen.
  assert.ok(!JSON.stringify(page).includes("Hausmeister"));
  assert.ok(!JSON.stringify(page).includes("Müller"));

  const renewed = shareTerritory(person(f.lead), id, "territory", true);
  assert.notEqual(renewed.token, first.token);
  assert.equal(publicShare(first.token), null, "alter Link ist ungueltig");
  assert.ok(publicShare(renewed.token));

  db.prepare("DELETE FROM territories WHERE id = ?").run(id);
  assert.equal(publicShare(renewed.token), null, "geloeschtes Gebiet - kein Link mehr");
  assert.equal(publicShare("AbCdEfGh_-12"), null);
  assert.equal(publicShare("kaputt"), null);
});

test("sharing needs the right and access to the territory", () => {
  const f = fixture();
  const mine = createTerritory({ teamId: f.team, name: "Eigen", city: "", postalCode: "", assignedUserId: f.anna, createdBy: f.lead, note: "", dueDate: null });
  const foreign = createTerritory({ teamId: f.team, name: "Fremd", city: "", postalCode: "", assignedUserId: f.boss, createdBy: f.boss, note: "", dueDate: null });
  forbidden(() => shareTerritory(person(f.anna), mine, "territory"));
  forbidden(() => shareTerritory(person(f.lead), foreign, "territory"));
  assert.ok(shareTerritory(person(f.boss), foreign, "territory").token);
  assert.throws(() => shareTerritory(person(f.boss), 999_999, "territory"), /Gebiet nicht gefunden/);
  // Nicht aufgeteilt: "alle Teile" ist einfach das Gebiet.
  const asGroup = shareTerritory(person(f.lead), mine, "group");
  assert.equal(asGroup.summary.scope, "territory");
  assert.equal(asGroup.token, shareTerritory(person(f.lead), mine, "territory").token);
});

test("a split territory is shared once for all parts", () => {
  const f = fixture();
  const ids = createTerritories(
    f.team,
    [
      { name: "Nordstadt (1/2)", city: "Köln", postalCode: "50668", assignedUserId: f.anna, note: "", dueDate: null, areaJson: AREA, streets: [street("Weg A", 3, 50.97)] },
      { name: "Nordstadt (2/2)", city: "Köln", postalCode: "50668", assignedUserId: f.ben, note: "", dueDate: null, areaJson: AREA, streets: [street("Weg B", 2, 50.98)] },
    ],
    f.lead,
    "Nordstadt",
  );

  const fromFirst = shareTerritory(person(f.lead), ids[0], "group");
  const fromSecond = shareTerritory(person(f.lead), ids[1], "group");
  assert.equal(fromFirst.token, fromSecond.token, "ein Link fuer alle Teile");
  assert.equal(fromFirst.summary.scope, "group");
  assert.equal(fromFirst.summary.name, "Nordstadt");
  assert.deepEqual(
    fromFirst.summary.parts.map((p) => [p.title, p.person, p.streets, p.total]),
    [
      ["Teil 1 von 2", "Anna M.", 1, 3],
      ["Teil 2 von 2", "Ben S.", 1, 2],
    ],
  );
  const text = shareText(fromFirst.summary, `https://app.example${sharePath(fromFirst.token)}`);
  assert.match(text, /aufgeteilt in 2 Teile/);
  assert.match(text, /Teil 1 von 2 – Anna M\./);
  assert.match(text, /Teil 2 von 2 – Ben S\./);
  assert.equal(text.match(/https:\/\//g)?.length, 1, "nur ein Link in der Nachricht");

  // Ein einzelner Teil hat seinen eigenen Link.
  const single = shareTerritory(person(f.lead), ids[0], "territory");
  assert.notEqual(single.token, fromFirst.token);
  assert.equal(publicShare(single.token)?.parts.length, 1);

  const page = publicShare(fromFirst.token);
  assert.ok(page);
  assert.equal(page.scope, "group");
  assert.deepEqual(page.parts.map((p) => p.title), ["Teil 1 von 2", "Teil 2 von 2"]);

  // Teile in verschiedenen Postleitzahlen: oben steht nur die gemeinsame Stadt.
  assert.equal(fromFirst.summary.place, "50668 Köln");
  db.prepare("UPDATE territories SET postal_code = '50670' WHERE id = ?").run(ids[1]);
  assert.equal(shareTerritory(person(f.lead), ids[0], "group").summary.place, "Köln");
  assert.equal(publicShare(fromFirst.token)?.place, "Köln");

  // Wer nicht jeden Teil sieht, teilt nur seinen.
  db.prepare("UPDATE territories SET created_by = ? WHERE id = ?").run(f.boss, ids[1]);
  updatePermissions(person(f.boss), f.anna, { "territories.share": true });
  forbidden(() => shareTerritory(person(f.anna), ids[0], "group"));
  assert.ok(shareTerritory(person(f.anna), ids[0], "territory").token);

  // Wieder zusammengelegt, gibt es die Gruppe nicht mehr - ihr Link ist ungueltig.
  mergeTerritories(person(f.boss), ids[0], [ids[1]]);
  assert.equal(publicShare(fromFirst.token), null);
  assert.ok(publicShare(single.token), "der Link des verbliebenen Gebiets gilt weiter");
});

/* --------------------------------- Handy --------------------------------- */

test("navigation opens the phone's own maps app", () => {
  const iphone = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 WhatsApp/2.24";
  const android = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36";
  assert.equal(mapsAppFor(iphone), "apple");
  assert.equal(mapsAppFor(android), "google");
  assert.equal(mapsAppFor(""), "google");
  assert.equal(navigationUrl(50.95, 6.95, "apple"), "https://maps.apple.com/?daddr=50.95,6.95");
  assert.equal(navigationUrl(50.95, 6.95, "google"), "https://www.google.com/maps/dir/?api=1&destination=50.95,6.95");
});

test("after login from a shared territory only pages of this app are followed", () => {
  assert.equal(returnPath("/gebiete/12"), "/gebiete/12");
  assert.equal(returnPath("/gebiete/12?teil=3"), "/gebiete/12?teil=3");
  for (const bad of [
    undefined,
    ["/gebiete/1", "/gebiete/2"],
    "",
    "gebiete/12",
    "//boese.de",
    "/\\boese.de",
    "https://boese.de",
    "/gebiete/../api/users",
    "/%2F%2Fboese.de",
    "/login",
    "/login?weiter=/start",
    "/api/territories/1/share",
    "/gebiete/12 javascript:alert(1)",
  ]) {
    assert.equal(returnPath(bad), null, String(bad));
  }
});
