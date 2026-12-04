"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { IconBattery } from "./icons";
import { useToast } from "./Toast";
import { Cell, Switch, ToneTile } from "./ui";
import { followDevicePower } from "@/lib/native-power";
import { applyPowerSaving, autoPowerReason, onPowerChange, powerSaving, setPowerSaving, wantedPowerSaving } from "@/lib/power";

/**
 * Ist der Super-Energiesparmodus an? Rendert neu, sobald er wechselt. Zum
 * Anzeigen - beim ersten Bild nach dem Laden noch "aus" wie auf dem Server;
 * Effekte lesen powerSaving() selbst.
 */
export function usePowerSaving(): boolean {
  return useSyncExternalStore(onPowerChange, powerSaving, () => false);
}

/**
 * Haelt die Seite beim Modus des Geraets - auch nach einem Seitenwechsel,
 * bei dem Next.js eigene Farben fuer die Statusleiste vor unsere setzen koennte.
 */
export function PowerMode() {
  const pathname = usePathname();
  useEffect(() => {
    applyPowerSaving(wantedPowerSaving());
  }, [pathname]);
  // In der App: Stromsparmodus von iOS, wenig Akku, Hitze schalten ihn von selbst ein.
  useEffect(() => followDevicePower(), []);
  return null;
}

/** Der Schalter in den Einstellungen unter "Dieses Gerät". */
export function PowerSaveCell() {
  const saving = usePowerSaving();
  const toast = useToast();
  // Haengt am Modus: usePowerSaving rendert bei jedem Wechsel neu.
  const reason = saving ? autoPowerReason() : null;

  function toggle(on: boolean) {
    const auto = !on && autoPowerReason();
    setPowerSaving(on);
    toast(
      on
        ? "Super-Energiesparmodus ist an"
        : auto
          ? `Super-Energiesparmodus ist aus – bis „${auto}“ vorbei ist`
          : "Super-Energiesparmodus ist aus",
    );
  }

  return (
    <li>
      <Cell
        icon={
          <ToneTile tone="slate">
            <IconBattery className="h-4 w-4" />
          </ToneTile>
        }
        title="Super-Energiesparmodus"
        subtitle={reason ? `Von selbst an: ${reason}` : "Dunkel, ohne Effekte, Standort nur auf Antippen"}
        wrap
        trailing={<Switch checked={saving} onChange={toggle} label="Super-Energiesparmodus auf diesem Gerät" />}
      />
    </li>
  );
}
