"use client";

import { useRouter } from "next/navigation";
import { IconCloudUp, IconUndo } from "@/components/icons";
import { useToast } from "@/components/Toast";
import { useConfirm } from "@/components/useConfirm";
import { Cell } from "@/components/ui";
import { PrefSwitch, SettingIcon } from "@/components/settings/controls";
import { HOME_COOKIE } from "@/lib/home";
import { resetLite } from "@/lib/lite";
import { setPowerSaving } from "@/lib/power";
import { resetPrefs } from "@/lib/preferences";
import { PUSH_BANNER_KEY } from "@/components/community/PushToggle";


export function OfflineWarmCell() {
  return (
    <PrefSwitch
      name="offlineWarm"
      title="Ohne Netz starten"
      subtitle="Klinken und Termine im Hintergrund für das Funkloch speichern"
      info="einst.offline"
      icon={<SettingIcon tone="blue"><IconCloudUp /></SettingIcon>}
    />
  );
}

/** Merker, die Seiten selbst fuehren und die "Zuruecksetzen" mit leert. */
// "d2d.xpHints" stammt aus der Zeit der XP-Level - weg damit.
const PAGE_MEMORY = ["d2d.mapType", "d2d_street_order", "d2d_product", PUSH_BANNER_KEY, "d2d.xpHints"];

/** Alles auf Anfang - Farbe, Schalter, Merker, Startseite. Mitteilungsarten bleiben (Konto). */
export function ResetCell() {
  const router = useRouter();
  const toast = useToast();
  const { confirm, dialog } = useConfirm();

  async function reset() {
    const ok = await confirm({
      title: "Alle Einstellungen zurücksetzen?",
      text: "Farbe, Darstellung, Klinken, Karte, Bereiche, Ziele, Energiesparmodus und leichte Darstellung auf diesem Gerät sind danach wie beim ersten Start. Worüber Push kommt, bleibt.",
      confirmLabel: "Zurücksetzen",
      danger: true,
    });
    if (!ok) return;
    resetPrefs();
    setPowerSaving(false);
    try {
      for (const key of PAGE_MEMORY) window.localStorage.removeItem(key);
    } catch {
      // Ohne Speicher gab es auch keine Merker.
    }
    resetLite();
    document.cookie = `${HOME_COOKIE}=; path=/; max-age=0; samesite=lax`;
    toast("Einstellungen zurückgesetzt");
    router.refresh();
  }

  return (
    <li>
      <Cell
        onClick={() => void reset()}
        icon={<SettingIcon tone="slate"><IconUndo /></SettingIcon>}
        title="Alle Einstellungen zurücksetzen"
        tone="danger"
        chevron={false}
      />
      {dialog}
    </li>
  );
}
