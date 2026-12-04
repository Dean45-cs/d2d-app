import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { permissionsFor } from "@/lib/permissions";
import { freshStartCounts } from "@/lib/fresh-start";
import { FreshStart } from "./FreshStart";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Startklar machen" };

/** Testdaten loeschen vor dem ersten echten Tag - nur fuer die Geschaeftsfuehrung. */
export default async function FreshStartPage() {
  const user = await requireUser();
  if (user.role !== "LEADER" || !permissionsFor(user)["team.roles"]) redirect("/verwaltung");
  return <FreshStart counts={freshStartCounts(user.team_id)} />;
}
