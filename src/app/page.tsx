import { cookies } from "next/headers";
import { hasPermission } from "@/lib/permissions";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { HOME_COOKIE, HOME_TARGETS, parseHome } from "@/lib/home";
import { openShift } from "@/lib/work";

export const dynamic = "force-dynamic";

export default async function Home() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  // Laeuft eine Schicht, geht es dort weiter, wo man war: im Arbeitsmodus.
  if (openShift(user)) redirect("/arbeit");
  // Eigene Startseite aus den Einstellungen - sonst Uebersicht (Geschaeftsfuehrung) bzw. Klinken.
  const chosen = HOME_TARGETS[parseHome((await cookies()).get(HOME_COOKIE)?.value)];
  redirect(chosen ?? (hasPermission(user, "reports.team") ? "/start" : "/arbeit"));
}
