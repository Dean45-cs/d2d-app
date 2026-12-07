import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { permissionsFor } from "@/lib/permissions";
import { navigation } from "@/lib/nav";

export const dynamic = "force-dynamic";

/**
 * Die Verwaltung steht jetzt in der Spalte der Einstellungen ("Verwaltung").
 * Alte Links fuehren auf ihre erste Seite.
 */
export default async function AdminHubPage() {
  const user = await requireUser();
  const { admin } = navigation(user.role, permissionsFor(user), user.id);
  if (admin.length === 0) notFound();
  redirect(admin[0].href);
}
