import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { workLive } from "@/lib/work";
import { avatarSrc } from "@/lib/avatar-src";
import { loadTour } from "@/app/(app)/tour/load";
import { WorkMode } from "./WorkMode";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Arbeitsmodus" };

/**
 * Arbeitsmodus: ein Bildschirm fuer die Schicht. Oben die Schicht (Zeit,
 * eigener Stand, Team), darunter die Tuer wie beim Klinken - sonst nichts.
 * `team=funk` oeffnet den Funk (Tipp auf eine Push-Nachricht).
 */
export default async function WorkPage({
  searchParams,
}: {
  searchParams: Promise<{ gebiet?: string; street?: string; team?: string }>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  return (
    <WorkMode
      me={{ id: user.id, name: user.name, avatar: avatarSrc(user.id, user.avatar) || null }}
      live={workLive(user)}
      tour={loadTour(user, params)}
      openTeam={params.team === "funk" ? "funk" : params.team === "live" ? "live" : null}
    />
  );
}
