import { requireUser } from "@/lib/auth";
import { handle } from "@/lib/api";
import { setPaused, workLive } from "@/lib/work";

export const dynamic = "force-dynamic";

/** Pause beginnen. */
export async function POST() {
  return handle(async () => {
    const user = await requireUser();
    setPaused(user, true);
    return workLive(user);
  });
}

/** Pause beenden - weiter geht's. */
export async function DELETE() {
  return handle(async () => {
    const user = await requireUser();
    setPaused(user, false);
    return workLive(user);
  });
}
