import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { careerFor, loadRanks } from "@/lib/ranks";
import { positionLabel } from "@/lib/tiers";
import { RankCard } from "@/components/ranks/RankCard";
import { Avatar, Cell, PageHeader } from "@/components/ui";
import { LogoutCell } from "./LogoutCell";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Profil" };

/**
 * Profil: man selbst, der Rang und Abmelden - sonst nichts. Termine, Kunden,
 * Provisionen und Akademie stehen in ihren Bereichen der Seitenleiste;
 * Visitenkarte, Einfuehrung und alle Einstellungen in der Spalte daneben.
 */
export default async function ProfileHubPage() {
  const user = await requireUser();
  const ranks = loadRanks(user.team_id);
  const career = user.role === "MEMBER" ? careerFor(user, user, ranks) : null;

  return (
    <div className="page-narrow">
      <PageHeader title="Profil" info="profil.hub" />

      <ul className="list">
        <li>
          <Cell
            href={`/profil/${user.id}`}
            icon={<Avatar name={user.name} src={user.avatar} size={52} />}
            title={<span className="text-title-3">{user.name}</span>}
            subtitle={positionLabel(user, ranks)}
            className="min-h-20"
          />
        </li>
      </ul>

      {career && (
        <div className="mt-4">
          <RankCard career={career} />
        </div>
      )}

      <ul className="list mt-6">
        <LogoutCell userId={user.id} />
      </ul>

      <p className="list-footer text-center">CarlssonSales · {user.email}</p>
    </div>
  );
}
