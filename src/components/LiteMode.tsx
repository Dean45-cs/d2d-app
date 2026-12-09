"use client";

import { useSyncExternalStore } from "react";
import { IconBolt } from "./icons";
import { useToast } from "./Toast";
import { Cell, Switch, ToneTile } from "./ui";
import { detectedWeak, liteMode, onLiteChange, setLite } from "@/lib/lite";

/** Gilt die leichte Darstellung? Rendert neu, sobald sie wechselt (auf dem Server: aus). */
export function useLite(): boolean {
  return useSyncExternalStore(onLiteChange, liteMode, () => false);
}

/** Wurde das Geraet als schwach erkannt? (auf dem Server: nein) */
function useWeak(): boolean {
  return useSyncExternalStore(onLiteChange, detectedWeak, () => false);
}

/** Der Schalter in den Einstellungen unter "Dieses Gerät". */
export function LiteCell() {
  const lite = useLite();
  const weak = useWeak();
  const toast = useToast();

  function toggle(on: boolean) {
    setLite(on);
    toast(on ? "Leichte Darstellung ist an" : "Leichte Darstellung ist aus");
  }

  return (
    <li>
      <Cell
        icon={
          <ToneTile tone="blue">
            <IconBolt className="h-4 w-4" />
          </ToneTile>
        }
        title="Leichte Darstellung"
        subtitle={
          weak
            ? "Für ältere Geräte – ohne Glas und Animationen, läuft flüssiger. Für dieses Gerät empfohlen"
            : "Für ältere Geräte – ohne Glas und Animationen, läuft flüssiger"
        }
        info="einst.leicht"
        wrap
        trailing={<Switch checked={lite} onChange={toggle} label="Leichte Darstellung auf diesem Gerät" />}
      />
    </li>
  );
}
