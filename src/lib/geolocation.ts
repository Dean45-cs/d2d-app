/*
 * Der eigene Standort - im Browser ueber navigator.geolocation, in der
 * iPad-/iPhone-App direkt ueber iOS (ios/App/App/Native/AppLocationPlugin.swift).
 *
 * Nativ ist besser: keine erneute "Darf d2d-app ... deinen Standort?"-Frage
 * der Web-Ansicht, und iOS meldet erst, wenn man sich wirklich bewegt hat
 * (Schrittweite) und als Fussgaenger unterwegs ist - die Seite wird also
 * nicht jede Sekunde geweckt, waehrend man an einer Tuer steht. Die
 * Schnittstelle ist dieselbe wie navigator.geolocation; wer es nutzt, merkt
 * keinen Unterschied.
 */

import { nativePlugin, type PluginListenerHandle } from "./native-bridge";

export type Locator = Pick<Geolocation, "getCurrentPosition" | "watchPosition" | "clearWatch">;

interface NativeFix {
  watch?: string;
  latitude: number;
  longitude: number;
  accuracy: number;
  altitude?: number | null;
  altitudeAccuracy?: number | null;
  heading?: number | null;
  speed?: number | null;
  timestamp: number;
}

interface NativeFailure {
  watch?: string;
  code: number;
  message?: string;
}

interface AppLocationPlugin {
  current(options: { maximumAge: number; timeout: number; high: boolean }): Promise<NativeFix>;
  watch(options: { watch: string; high: boolean; distance: number }): Promise<void>;
  clearWatch(options: { watch: string }): Promise<void>;
  addListener(event: "position", listener: (fix: NativeFix) => void): Promise<PluginListenerHandle>;
  addListener(event: "error", listener: (failure: NativeFailure) => void): Promise<PluginListenerHandle>;
}

/** Wie weit (m) man sich bewegen muss, bevor iOS einen neuen Standort meldet. */
const STEP_METERS = 3;

const ERROR_CODES = { PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 } as const;

function toPosition(fix: NativeFix): GeolocationPosition {
  const coords = {
    latitude: fix.latitude,
    longitude: fix.longitude,
    accuracy: fix.accuracy,
    altitude: fix.altitude ?? null,
    altitudeAccuracy: fix.altitudeAccuracy ?? null,
    heading: fix.heading ?? null,
    speed: fix.speed ?? null,
  };
  return {
    coords: { ...coords, toJSON: () => coords },
    timestamp: fix.timestamp,
    toJSON: () => ({ coords, timestamp: fix.timestamp }),
  } as GeolocationPosition;
}

function toError(failure: { code?: number; message?: string }): GeolocationPositionError {
  const code = failure.code === 1 || failure.code === 3 ? failure.code : 2;
  return { code, message: failure.message ?? "", ...ERROR_CODES } as GeolocationPositionError;
}

/** Fehler aus einem abgelehnten Plugin-Aufruf: Capacitor legt den Code als Text ab. */
function rejection(error: unknown): GeolocationPositionError {
  const raw = (error as { code?: unknown; message?: string } | null) ?? {};
  return toError({ code: Number(raw.code) || 2, message: raw.message });
}

let nextWatch = 0;
const watchers = new Map<string, { success: PositionCallback; failure?: PositionErrorCallback | null }>();
let listening: Promise<unknown> | null = null;

function nativeLocator(plugin: AppLocationPlugin): Locator {
  listening ??= Promise.all([
    plugin.addListener("position", (fix) => {
      if (fix.watch) watchers.get(fix.watch)?.success(toPosition(fix));
    }),
    plugin.addListener("error", (failure) => {
      if (failure.watch) watchers.get(failure.watch)?.failure?.(toError(failure));
    }),
  ]);

  return {
    getCurrentPosition(success, failure, options) {
      void plugin
        .current({
          maximumAge: options?.maximumAge ?? 0,
          timeout: Number.isFinite(options?.timeout) ? (options?.timeout ?? 20_000) : 60_000,
          high: options?.enableHighAccuracy ?? false,
        })
        .then((fix) => success(toPosition(fix)), (error) => failure?.(rejection(error)));
    },
    watchPosition(success, failure, options) {
      const id = ++nextWatch;
      const key = `w${id}`;
      watchers.set(key, { success, failure });
      void listening!
        .then(() => plugin.watch({ watch: key, high: options?.enableHighAccuracy ?? false, distance: STEP_METERS }))
        .catch((error) => watchers.get(key)?.failure?.(rejection(error)));
      return id;
    },
    clearWatch(id) {
      const key = `w${id}`;
      if (!watchers.delete(key)) return;
      void plugin.clearWatch({ watch: key }).catch(() => undefined);
    },
  };
}

/** Ortung fuer dieses Geraet - null, wenn es keine gibt. */
export function locator(): Locator | null {
  if (typeof window === "undefined") return null;
  const plugin = nativePlugin<AppLocationPlugin>("AppLocation");
  if (plugin) return nativeLocator(plugin);
  return "geolocation" in navigator ? navigator.geolocation : null;
}
