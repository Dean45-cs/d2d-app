import { after } from "next/server";
import { requireUser } from "@/lib/auth";
import { handle } from "@/lib/api";
import { pushToUsers } from "@/lib/push";
import { messagePush, sendMessage } from "@/lib/work";

export const dynamic = "force-dynamic";

/**
 * Nachricht in den Funk ({ body }) oder ein "Weiter so" an eine Person
 * ({ kind: "CHEER", toUserId }). Push geht nach der Antwort raus - der
 * Absender wartet nicht auf fremde Geraete.
 */
export async function POST(request: Request) {
  return handle(async () => {
    const user = await requireUser();
    const input = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const { message, notify } = sendMessage(user, input);
    if (notify.length > 0) {
      const text = messagePush(user, message);
      after(() =>
        pushToUsers(notify, { ...text, url: "/arbeit?team=funk", tag: `funk-${message.id}`, ttl: 3600 }, "funk").catch(
          () => undefined,
        ),
      );
    }
    return { message };
  });
}
