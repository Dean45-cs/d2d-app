import assert from "node:assert/strict";
import { test } from "node:test";
import { doorInfo, type DoorInfoInput } from "../../src/app/(app)/tour/door-info";

// Mittwoch, 9. Dezember 2026, 12:00 Uhr in Berlin.
const NOW = new Date("2026-12-09T11:00:00Z");

function input(extra: Partial<DoorInfoInput>): DoorInfoInput {
  return {
    state: "open",
    type: "EFH",
    units: 1,
    bells: { total: 0, open: 0 },
    notHome: 0,
    lastAt: null,
    reason: null,
    appointmentAt: null,
    saleAt: null,
    blockedNote: "",
    ...extra,
  };
}

test("offene Einfamilienhaeuser bleiben ohne Zeile, Mehrfamilienhaeuser nennen die Wohnungen", () => {
  assert.equal(doorInfo(input({}), NOW), "");
  assert.equal(doorInfo(input({ units: 8 }), NOW), "8 Wohnungen");
});

test("Nochmal: wie oft niemand da war und wann zuletzt", () => {
  assert.equal(doorInfo(input({ state: "retry", notHome: 2, lastAt: "2026-12-06 10:00:00" }), NOW), "2× nicht da · vor 3 Tagen");
  assert.equal(doorInfo(input({ state: "retry", notHome: 1, lastAt: "2026-12-09 10:30:00" }), NOW), "1× nicht da · vor 30 Min.");
  assert.equal(doorInfo(input({ state: "retry" }), NOW), "Nochmal");
});

test("Termin mit Uhrzeit, Abschluss mit Zeitpunkt, Sperre mit Vermerk", () => {
  assert.equal(doorInfo(input({ state: "appointment", appointmentAt: "2026-12-09 18:00" }), NOW), "Termin Heute 18:00");
  assert.equal(doorInfo(input({ state: "appointment" }), NOW), "Termin");
  assert.equal(doorInfo(input({ state: "sale", saleAt: "2026-12-08 09:00:00" }), NOW), "Abschluss · gestern");
  assert.equal(doorInfo(input({ state: "blocked", blockedNote: "Hund" }), NOW), "Gesperrt · Hund");
  const long = doorInfo(input({ state: "blocked", blockedNote: "Bitte nie wieder klingeln, Anwalt eingeschaltet" }), NOW);
  assert.ok(long.length <= 28 && long.endsWith("…"), long);
});

test("Mehrfamilienhaus: offene Klingeln zaehlen mehr als der letzte Versuch", () => {
  const mfh = { type: "MFH" as const, units: 8 };
  assert.equal(doorInfo(input({ ...mfh, state: "retry", bells: { total: 8, open: 3 }, notHome: 4 }), NOW), "3 von 8 Klingeln offen");
  assert.equal(doorInfo(input({ ...mfh, state: "done", bells: { total: 8, open: 0 } }), NOW), "Alle Klingeln durch");
  // Termin und Abschluss gehen vor - auch im Mehrfamilienhaus.
  assert.equal(doorInfo(input({ ...mfh, state: "sale", bells: { total: 8, open: 3 } }), NOW), "Abschluss");
  // Ohne angelegte Schilder: die Wohnungen.
  assert.equal(doorInfo(input({ ...mfh, bells: { total: 0, open: 0 } }), NOW), "8 Wohnungen");
});

test("angetroffen: der Grund, sonst schlicht angetroffen", () => {
  assert.equal(doorInfo(input({ state: "done", reason: "Kein Interesse" }), NOW), "Kein Interesse");
  assert.equal(doorInfo(input({ state: "done" }), NOW), "Angetroffen");
});
