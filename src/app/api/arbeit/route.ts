import { requireUser } from "@/lib/auth";
import { handle } from "@/lib/api";
import { totals } from "@/lib/queries";
import { endShift, startShift, workLive } from "@/lib/work";

export const dynamic = "force-dynamic";

/** Abgleich des Arbeitsmodus: eigener Stand, Team im Einsatz, Ticker, Funk. Schreibt das Lebenszeichen. */
export async function GET() {
  return handle(async () => workLive(await requireUser()));
}

/** Schicht starten - laeuft schon eine, bleibt es diese. */
export async function POST() {
  return handle(async () => {
    const user = await requireUser();
    startShift(user);
    return workLive(user);
  });
}

/** Schicht beenden. Antwortet mit der beendeten Schicht, ihren Zahlen und dem Stand des Tages. */
export async function DELETE() {
  return handle(async () => {
    const user = await requireUser();
    const ended = endShift(user);
    // Was die Schicht gebracht hat - fuer die Bilanz danach.
    const numbers = ended
      ? totals(user.team_id, { userId: user.id, since: ended.started_at, until: ended.ended_at ?? undefined })
      : null;
    return { ended, totals: numbers, live: workLive(user) };
  });
}
