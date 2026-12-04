import { Fragment } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { permissionsFor } from "@/lib/permissions";
import { navigation, type IconName } from "@/lib/nav";
import { Cell, ListLabel, PageHeader, ToneTile, type SymbolTone } from "@/components/ui";
import { NAV_ICONS } from "@/components/nav-icons";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Verwaltung" };

/** Ton und kurze Erklaerung je Verwaltungseintrag - wie die iOS-Einstellungen. */
const ADMIN: Partial<Record<IconName, { tone: SymbolTone; hint: string; group: "team" | "vertrieb" | "system" }>> = {
  users: { tone: "blue", hint: "Konten, Rollen, Struktur", group: "team" },
  qr: { tone: "teal", hint: "Links und QR-Codes des Teams", group: "team" },
  invite: { tone: "indigo", hint: "Neue Leute ins Team holen", group: "team" },
  shield: { tone: "slate", hint: "Wer was sehen und ändern darf", group: "team" },
  pyramid: { tone: "brown", hint: "Karriereleiter und Ziele je Rang", group: "team" },
  list: { tone: "purple", hint: "Was an der Tür zur Wahl steht", group: "vertrieb" },
  cog: { tone: "teal", hint: "Grundversorger, Preise, Tarifrechner", group: "vertrieb" },
  euro: { tone: "brown", hint: "Sätze, Boni, Import", group: "vertrieb" },
  trash: { tone: "magenta", hint: "Testdaten löschen vor dem ersten Tag", group: "system" },
};

/**
 * Verwaltung: alles fuer die Leitung an einer Stelle - im Profil und in der
 * Seitenleiste nur ein Eintrag, dahinter zwei Gruppen. Jede Seite prueft
 * ihre Rechte selbst; hier steht nur, was die Person auch darf.
 */
export default async function AdminHubPage() {
  const user = await requireUser();
  const { admin } = navigation(user.role, permissionsFor(user), user.id);
  if (admin.length === 0) notFound();

  const groups = [
    { title: "Team", items: admin.filter((item) => (ADMIN[item.icon]?.group ?? "team") === "team") },
    { title: "Vertrieb", items: admin.filter((item) => ADMIN[item.icon]?.group === "vertrieb") },
    { title: "System", items: admin.filter((item) => ADMIN[item.icon]?.group === "system") },
  ].filter((group) => group.items.length > 0);

  return (
    <div className="page-narrow">
      <PageHeader title="Verwaltung" back={{ href: "/profil", label: "Profil", mobileOnly: true }} />
      {groups.map((group) => (
        <Fragment key={group.title}>
          <ListLabel>{group.title}</ListLabel>
          <ul className="list list-icons">
            {group.items.map((item) => {
              const Icon = NAV_ICONS[item.icon].line;
              const meta = ADMIN[item.icon];
              return (
                <li key={item.href}>
                  <Cell
                    href={item.href}
                    icon={
                      <ToneTile tone={meta?.tone ?? "slate"}>
                        <Icon className="h-4 w-4" />
                      </ToneTile>
                    }
                    title={item.label}
                    subtitle={meta?.hint}
                  />
                </li>
              );
            })}
          </ul>
        </Fragment>
      ))}
    </div>
  );
}
