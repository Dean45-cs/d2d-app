/*
 * Energiesparmodus von selbst - nur in der iPad-/iPhone-App, die den Zustand
 * des Geraets kennt (ios/App/App/Native/AppPowerPlugin.swift). Safari verraet
 * weder Akkustand noch Stromsparmodus.
 */

import { nativePlugin, type PluginListenerHandle } from "./native-bridge";
import { setAutoPowerReason } from "./power";

export interface DeviceState {
  /** Stromsparmodus von iOS (Einstellungen -> Batterie) */
  lowPower: boolean;
  /** 0 bis 1, oder -1 wenn unbekannt */
  battery: number;
  charging: boolean;
  thermal: "nominal" | "fair" | "serious" | "critical";
}

interface AppPowerPlugin {
  state(): Promise<DeviceState>;
  addListener(event: "change", listener: (state: DeviceState) => void): Promise<PluginListenerHandle>;
}

/** Unter diesem Akkustand (ohne Ladekabel) schaltet der Modus sich ein. */
export const LOW_BATTERY = 0.2;

/** Warum der Modus von selbst an sein soll - oder null. */
export function powerReason(state: DeviceState): string | null {
  if (state.lowPower) return "Stromsparmodus von iOS";
  if (state.thermal === "serious" || state.thermal === "critical") return "Gerät ist heiß";
  if (!state.charging && state.battery >= 0 && state.battery <= LOW_BATTERY) {
    return `Akku unter ${Math.round(LOW_BATTERY * 100)} %`;
  }
  return null;
}

let started = false;

/** Einmal je Seite: den Zustand des Geraets verfolgen. Im Browser ohne Wirkung. */
export function followDevicePower(): void {
  if (started) return;
  const plugin = nativePlugin<AppPowerPlugin>("AppPower");
  if (!plugin) return;
  started = true;
  const apply = (state: DeviceState) => setAutoPowerReason(powerReason(state));
  void plugin.addListener("change", apply);
  void plugin.state().then(apply, () => undefined);
}
