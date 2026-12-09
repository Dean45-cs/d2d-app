import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { navigation } from "@/lib/nav";
import { permissionsFor } from "@/lib/permissions";
import { HelpCenter } from "./HelpCenter";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Hilfe" };

/**
 * Alle Erklaerungen der App zum Nachlesen und Suchen - dieselben, die hinter
 * den kleinen (i) stehen. Auch da, wenn die Symbole ausgeschaltet sind.
 */
export default async function HelpPage() {
  const user = await requireUser();
  // Die Verwaltung und ihre Rechte erklaert die Hilfe nur Leuten, die sie auch sehen.
  const admin = navigation(user.role, permissionsFor(user), user.id).admin.length > 0;
  return <HelpCenter admin={admin} />;
}
