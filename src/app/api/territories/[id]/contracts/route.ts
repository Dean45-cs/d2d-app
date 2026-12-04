import { AuthError, requireUser } from "@/lib/auth";
import { assertTerritoryAccess, hasPermission } from "@/lib/permissions";
import { getTerritory } from "@/lib/queries";
import { handle } from "@/lib/api";
import { listTerritoryContracts, saveTerritoryContracts } from "@/lib/territory-contracts";

export const dynamic = "force-dynamic";

/** Vertraege eines Gebiets lesen - wer das Gebiet sieht, sieht auch sie. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const user = await requireUser();
    const territory = getTerritory(Number((await params).id), user.team_id);
    if (!territory) throw new Error("Gebiet nicht gefunden.");
    assertTerritoryAccess(user, territory);
    return { contracts: listTerritoryContracts(territory.id) };
  });
}

/**
 * Bis zu drei Vertraege setzen (ersetzt die bisherigen). Pflegen darf, wer
 * Gebiete bearbeitet, und wer im Gebiet unterwegs ist - er kennt die Preise vor Ort.
 */
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const user = await requireUser();
    const territory = getTerritory(Number((await params).id), user.team_id);
    if (!territory) throw new Error("Gebiet nicht gefunden.");
    assertTerritoryAccess(user, territory);
    if (!hasPermission(user, "territories.edit") && territory.assigned_user_id !== user.id) {
      throw new AuthError("Keine Berechtigung, die Verträge dieses Gebiets zu ändern.", 403);
    }
    const body = await request.json().catch(() => ({}));
    return { contracts: saveTerritoryContracts(territory.id, body?.contracts, user.id) };
  });
}
