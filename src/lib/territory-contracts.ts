/**
 * Vertraege eines Gebiets: bis zu drei Tarife, die im Gebiet angeboten werden,
 * mit den Preisen dieses Netzgebiets. Im Tarifvergleich (beim Klinken und auf
 * der Seite "Tarifvergleich") stehen sie gleich als neue Tarife da - an der
 * Tuer fehlen dann nur noch Verbrauch und aktueller Vertrag.
 *
 * Keine Provisionen: gespeichert wird, was auch der Kunde sehen darf.
 */
import { getDb } from "./db";
import { MAX_TERRITORY_CONTRACTS, parseTerritoryContracts, type TerritoryContract } from "./tariff-compare";

interface Row {
  territory_id: number;
  sparte: "STROM" | "GAS";
  provider: string;
  name: string;
  tariff_id: number | null;
  base_year: number;
  ct: number;
  bonus: number;
}

function toContract(row: Row): TerritoryContract {
  return {
    sparte: row.sparte,
    provider: row.provider,
    name: row.name,
    tariffId: row.tariff_id,
    baseYear: row.base_year,
    ct: row.ct,
    bonus: row.bonus,
  };
}

/** Vertraege mehrerer Gebiete auf einmal - fuer die Tour, je Gebiet in der eingetragenen Reihenfolge. */
export function contractsByTerritory(territoryIds: number[]): Map<number, TerritoryContract[]> {
  const result = new Map<number, TerritoryContract[]>();
  const ids = [...new Set(territoryIds)].filter((id) => Number.isInteger(id));
  if (ids.length === 0) return result;
  const db = getDb();
  // In Paketen - SQLite begrenzt die Zahl der Platzhalter.
  for (let start = 0; start < ids.length; start += 500) {
    const chunk = ids.slice(start, start + 500);
    const rows = db
      .prepare(
        `SELECT territory_id, sparte, provider, name, tariff_id, base_year, ct, bonus
           FROM territory_contracts
          WHERE territory_id IN (${chunk.map(() => "?").join(",")})
          ORDER BY territory_id, position, id`,
      )
      .all(...chunk) as Row[];
    for (const row of rows) {
      const list = result.get(row.territory_id) ?? [];
      list.push(toContract(row));
      result.set(row.territory_id, list);
    }
  }
  return result;
}

export function listTerritoryContracts(territoryId: number): TerritoryContract[] {
  return contractsByTerritory([territoryId]).get(territoryId) ?? [];
}

/** Ersetzt die Vertraege eines Gebiets - hoechstens drei, geprueft wie im Vergleich. */
export function saveTerritoryContracts(territoryId: number, input: unknown, userId: number | null): TerritoryContract[] {
  const contracts = parseTerritoryContracts(input);
  const db = getDb();
  db.transaction(() => {
    db.prepare("DELETE FROM territory_contracts WHERE territory_id = ?").run(territoryId);
    const insert = db.prepare(
      `INSERT INTO territory_contracts (territory_id, position, sparte, provider, name, tariff_id, base_year, ct, bonus, updated_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    contracts.slice(0, MAX_TERRITORY_CONTRACTS).forEach((contract, position) => {
      insert.run(
        territoryId,
        position,
        contract.sparte,
        contract.provider,
        contract.name,
        contract.tariffId,
        contract.baseYear,
        contract.ct,
        contract.bonus,
        userId,
      );
    });
  })();
  return listTerritoryContracts(territoryId);
}

