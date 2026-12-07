import { handle } from "@/lib/api";
import { requirePermission } from "@/lib/permissions";
import { isShareScope, sharePath } from "@/lib/territory-share";
import { shareTerritory } from "@/lib/territory-share-queries";

export const dynamic = "force-dynamic";

/**
 * Link und Eckdaten zum Teilen eines Gebiets: { scope: "territory" | "group",
 * renew?: true }. Mit "group" gilt der Link fuer alle Teile eines
 * aufgeteilten Gebiets; mit renew ist der bisherige danach ungueltig.
 */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const user = await requirePermission("territories.share");
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const scope = isShareScope(body?.scope) ? body.scope : "territory";
    const { token, summary } = shareTerritory(user, Number(id), scope, body?.renew === true);
    return { ok: true, path: sharePath(token), summary };
  });
}
