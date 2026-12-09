import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { ListLabel, PageHeader } from "@/components/ui";
import { InstallCell } from "@/components/InstallHint";
import { PowerSaveCell } from "@/components/PowerSave";
import { LiteCell } from "@/components/LiteMode";
import { OfflineWarmCell, ResetCell } from "./HubParts";
import { PasswordCell } from "./PasswordCell";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Allgemein" };

/**
 * Einstellungen > Allgemein: dieses Geraet und das Konto. Alles Weitere
 * (Darstellung, Arbeitsmodus, Karte, Ziele, Mitteilungen, Verwaltung) steht
 * als eigene Seite in der Spalte der Einstellungen.
 */
export default async function SettingsPage() {
  await requireUser();

  return (
    <div className="page-narrow">
      <PageHeader title="Allgemein" info="einst.allgemein" />

      <ListLabel>Dieses Gerät</ListLabel>
      <ul className="list list-icons">
        <PowerSaveCell />
        <LiteCell />
        <OfflineWarmCell />
        <InstallCell />
        <ResetCell />
      </ul>

      <ListLabel>Konto</ListLabel>
      <ul className="list list-icons">
        <PasswordCell />
      </ul>
      <p className="list-footer">
        Einstellungen gelten für dieses Gerät. Worüber Push-Nachrichten kommen, gilt für dein Konto.
      </p>
    </div>
  );
}
