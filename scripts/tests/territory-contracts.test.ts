import assert from "node:assert/strict";
import { after, test } from "node:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { getDb } from "../../src/lib/db";
import { MAX_TERRITORY_CONTRACTS, parseTerritoryContracts, type TerritoryContract } from "../../src/lib/tariff-compare";
import { contractsByTerritory, listTerritoryContracts, saveTerritoryContracts } from "../../src/lib/territory-contracts";
import { readPrice } from "../../src/lib/tariff-compare";
import { sameContract, territoryContractDraft } from "../../src/lib/tariff-memory";

const directory = mkdtempSync(path.join(tmpdir(), "d2d-territory-contracts-"));
const previous = process.env.DATABASE_PATH;
process.env.DATABASE_PATH = path.join(directory, "test.db");
const db = getDb();
after(() => {
  db.close(); global.__d2dDb = undefined;
  if (previous === undefined) delete process.env.DATABASE_PATH;
  else process.env.DATABASE_PATH = previous;
  rmSync(directory, { recursive: true, force: true });
});

const strom: TerritoryContract = { sparte: "STROM", provider: "E wie Einfach", name: "Strom Basic", tariffId: null, baseYear: 120.6, ct: 29.9, bonus: 80 };
const gas: TerritoryContract = { sparte: "GAS", provider: "Goldgas", name: "Gas spar24", tariffId: 7, baseYear: 150, ct: 9.5, bonus: 0 };

function territory(team: number, name: string): number {
  return Number(db.prepare("INSERT INTO territories(team_id, name) VALUES (?, ?)").run(team, name).lastInsertRowid);
}

test("Vertraege eines Gebiets: hoechstens drei, mit geprueften Preisen", () => {
  assert.equal(MAX_TERRITORY_CONTRACTS, 3);
  assert.deepEqual(parseTerritoryContracts([strom, gas]), [strom, gas]);
  assert.throws(() => parseTerritoryContracts([strom, strom, gas, gas]), /Höchstens 3/);
  assert.throws(() => parseTerritoryContracts([{ ...strom, ct: 0 }]), /Arbeitspreis/);
  assert.throws(() => parseTerritoryContracts([{ ...gas, ct: 95 }]), /Arbeitspreis/);
  assert.throws(() => parseTerritoryContracts([{ ...strom, provider: "", name: "" }]), /Anbieter/);
  assert.throws(() => parseTerritoryContracts([{ ...strom, sparte: "WASSER" }]), /Sparte/);
  assert.throws(() => parseTerritoryContracts("kaputt"), /fehlen/);
  assert.equal(parseTerritoryContracts([{ ...strom, tariffId: "x" }])[0].tariffId, null);
});

test("Speichern ersetzt die Vertraege, Loeschen des Gebiets nimmt sie mit", () => {
  const team = Number(db.prepare("INSERT INTO teams(name) VALUES ('Gebiete')").run().lastInsertRowid);
  const nord = territory(team, "Nord");
  const sued = territory(team, "Süd");

  assert.deepEqual(saveTerritoryContracts(nord, [strom, gas], null), [strom, gas]);
  saveTerritoryContracts(sued, [gas], null);
  assert.deepEqual(saveTerritoryContracts(nord, [gas, strom], null), [gas, strom]);

  const all = contractsByTerritory([nord, sued, 999]);
  assert.deepEqual(all.get(nord), [gas, strom]);
  assert.deepEqual(all.get(sued), [gas]);
  assert.equal(all.has(999), false);

  assert.throws(() => saveTerritoryContracts(nord, [strom, strom, gas, gas], null), /Höchstens/);
  assert.deepEqual(listTerritoryContracts(nord), [gas, strom], "ungueltige Eingabe aendert nichts");

  db.prepare("DELETE FROM territories WHERE id = ?").run(nord);
  assert.deepEqual(listTerritoryContracts(nord), []);
  assert.deepEqual(saveTerritoryContracts(sued, [], null), []);
});

test("Im Vergleich: Vertrag des Gebiets als Zeile mit denselben Preisen", () => {
  const draft = territoryContractDraft(strom, "k1");
  assert.equal(draft.unit, "month");
  assert.equal(draft.base, "10,05");
  const check = readPrice(draft, draft.unit, "STROM");
  assert.ok(check.ok);
  assert.deepEqual(check.price, { baseYear: 120.6, ct: 29.9, bonus: 80 });

  // Krummer Jahrespreis bleibt pro Jahr - sonst ginge ein Cent verloren.
  const odd = territoryContractDraft({ ...gas, baseYear: 100.01 }, "k2");
  assert.equal(odd.unit, "year");
  assert.equal(odd.base, "100,01");

  assert.ok(sameContract(draft, { provider: " e wie einfach", name: "strom basic" }));
  assert.ok(!sameContract(draft, gas));
});
