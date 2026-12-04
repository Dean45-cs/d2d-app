import { AuthError, requireUser } from "@/lib/auth";
import { handle, ValidationError } from "@/lib/api";
import { permissionsFor } from "@/lib/permissions";
import { backupDatabase, FRESH_START_PHRASE, wipeTeamActivity } from "@/lib/fresh-start";

export const dynamic = "force-dynamic";

/**
 * Startklar machen: Testdaten des Teams loeschen (src/lib/fresh-start.ts).
 * Nur die Geschaeftsfuehrung, und nur mit dem getippten Bestaetigungswort.
 * Vorher wird die ganze Datenbank auf dem Server gesichert.
 */
export async function POST(request: Request) {
  return handle(async () => {
    const user = await requireUser();
    if (user.role !== "LEADER" || !permissionsFor(user)["team.roles"]) {
      throw new AuthError("Nur die Geschäftsführung darf die Testdaten löschen.", 403);
    }
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    if (String(body.confirm ?? "").trim().toUpperCase() !== FRESH_START_PHRASE) {
      throw new ValidationError(`Zum Bestätigen bitte „${FRESH_START_PHRASE}“ eintippen.`);
    }
    const backup = await backupDatabase();
    const deleted = wipeTeamActivity(user.team_id);
    console.log(`[startklar] Team ${user.team_id} von Person ${user.id} geleert, Sicherung: ${backup}`);
    return { deleted, backup };
  });
}
