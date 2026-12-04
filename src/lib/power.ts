/**
 * Akku schonen - ein langer Tag an der Tuer soll mit einer Ladung auskommen.
 *
 * Immer (ohne dass jemand etwas einstellt):
 *  - Die Ortung laeuft nur, solange die App sichtbar ist UND bedient wird.
 *    Ruehrt zwei Minuten niemand das Handy an (Gespraech an der Tuer), ruht
 *    sie; der naechste Tipp weckt sie wieder (whileActive).
 *  - Zeitgeber fragen den Server nur, solange die App sichtbar ist.
 *
 * Super-Energiesparmodus (Schalter im Profil, gilt je Geraet): schaltet
 * alles ab, was Akku kostet und an der Tuer nicht gebraucht wird -
 * dunkle Oberflaeche (spart auf OLED-Displays am meisten), kein Glas, keine
 * Animationen, Standort nur auf Antippen statt dauerhaft, Karten in
 * einfacher Aufloesung ohne Satellitenbild, kein Nachfragen im Takt.
 * Erfassen, Nachsenden und Termine bleiben unveraendert.
 *
 * In der iPad-/iPhone-App schaltet er sich auch von selbst ein (native-power.ts):
 * im Stromsparmodus von iOS, bei wenig Akku ohne Ladekabel und wenn das
 * Geraet heiss wird. Schaltet man ihn dann aus, bleibt er aus, bis der
 * Anlass vorbei ist.
 *
 * Laeuft ausschliesslich im Browser.
 */

import { DARK_STATUS, STATUS_META_ID, applyTheme } from "./preferences";

/** Wo das Geraet sich den Modus merkt (localStorage). */
export const POWER_KEY = "d2d.power";
/** Warum der Modus gerade von selbst an ist (nur App) - fuer POWER_SCRIPT auch beim naechsten Start. */
export const POWER_AUTO_KEY = "d2d.power.auto";
/** Dieser Anlass wurde weggeschaltet - bis er vorbei ist. */
export const POWER_DISMISSED_KEY = "d2d.power.dismissed";
const POWER_EVENT = "d2d-power";
/** So lange darf niemand die App bedienen, bevor die Ortung ruht. */
export const IDLE_MS = 2 * 60 * 1000;
/** Im Energiesparmodus gilt ein Standort so lange - danach koennte man schon woanders stehen. */
export const SAVE_FIX_MS = 2 * 60 * 1000;
/** Statusleiste im Energiesparmodus: so schwarz wie die Oberflaeche (preferences.ts teilt das Tag). */
const SAVE_THEME_COLOR = DARK_STATUS;
const COLOR_META_ID = STATUS_META_ID;

/**
 * Setzt den Modus vor dem ersten Bild (im <body> des Wurzel-Layouts) - sonst
 * blitzte die helle Oberflaeche kurz auf. Muss zu applyPowerSaving passen.
 */
export const POWER_SCRIPT = `try{var l=localStorage,a=l.getItem(${JSON.stringify(POWER_AUTO_KEY)});if(l.getItem(${JSON.stringify(POWER_KEY)})==="save"||(a&&a!==l.getItem(${JSON.stringify(POWER_DISMISSED_KEY)}))){var d=document.documentElement;d.dataset.power="save";d.dataset.theme="dark";var m=document.createElement("meta");m.id=${JSON.stringify(COLOR_META_ID)};m.name="theme-color";m.content=${JSON.stringify(SAVE_THEME_COLOR)};document.head.prepend(m)}}catch(e){}`;

/** Was das Geraet gespeichert hat. */
export function storedPowerSaving(): boolean {
  try {
    return window.localStorage.getItem(POWER_KEY) === "save";
  } catch {
    return false;
  }
}

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string | null): void {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // Privater Modus: dann gilt es nur bis zum Neuladen.
  }
}

/** Warum der Modus gerade von selbst an ist - null, wenn nicht (oder weggeschaltet). */
export function autoPowerReason(): string | null {
  const reason = read(POWER_AUTO_KEY);
  return reason && reason !== read(POWER_DISMISSED_KEY) ? reason : null;
}

/** Soll der Modus an sein - eingeschaltet oder von selbst? */
export function wantedPowerSaving(): boolean {
  return storedPowerSaving() || autoPowerReason() !== null;
}

/**
 * Die App meldet einen Anlass (oder dass keiner mehr besteht). Ein
 * weggeschalteter Anlass gilt als erledigt, sobald er vorbei ist.
 */
export function setAutoPowerReason(reason: string | null): void {
  if (read(POWER_AUTO_KEY) === reason) return;
  write(POWER_AUTO_KEY, reason);
  if (!reason) write(POWER_DISMISSED_KEY, null);
  applyPowerSaving(wantedPowerSaving());
  window.dispatchEvent(new Event(POWER_EVENT));
}

/**
 * Ist der Modus gerade an? Liest die Seite, nicht den Speicher - das ist
 * billig und stimmt schon vor React (POWER_SCRIPT). Effekte fragen hier
 * nach statt bei usePowerSaving: das meldet beim ersten Durchlauf nach dem
 * Laden noch den Stand des Servers ("aus").
 */
export function powerSaving(): boolean {
  if (typeof document === "undefined") return false;
  return document.documentElement.dataset.power === "save";
}

/**
 * Oberflaeche umstellen: Merkmal fuer die Styles, dunkles Thema, Farbe der
 * Statusleiste. Aus heisst: wieder Hell/Dunkel wie eingestellt (Einstellungen).
 */
export function applyPowerSaving(on: boolean): void {
  const root = document.documentElement;
  if (on) root.dataset.power = "save";
  else delete root.dataset.power;
  applyTheme();
}

/**
 * Modus ein- oder ausschalten - wirkt sofort auf alles, was zuhoert. Ist er
 * gerade von selbst an, schaltet "aus" nur diesen Anlass weg; "an" waehrend
 * eines weggeschalteten Anlasses nimmt das Wegschalten zurueck.
 */
export function setPowerSaving(on: boolean): void {
  const auto = read(POWER_AUTO_KEY);
  if (on && auto && read(POWER_DISMISSED_KEY) === auto) write(POWER_DISMISSED_KEY, null);
  else write(POWER_KEY, on ? "save" : null);
  if (!on && auto) write(POWER_DISMISSED_KEY, auto);
  applyPowerSaving(on);
  window.dispatchEvent(new Event(POWER_EVENT));
}

/** Meldet jeden Wechsel - auch aus einem anderen Fenster der App. */
export function onPowerChange(listener: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== POWER_KEY && event.key !== POWER_AUTO_KEY && event.key !== POWER_DISMISSED_KEY) return;
    applyPowerSaving(wantedPowerSaving());
    listener();
  };
  window.addEventListener(POWER_EVENT, listener);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(POWER_EVENT, listener);
    window.removeEventListener("storage", onStorage);
  };
}

/**
 * Meldet Bedienung, die die Seite nicht selbst sieht - etwa Finger auf der
 * nativen Apple-Karte der App, die unter der Seite liegt.
 */
export const ACTIVITY_EVENT = "d2d-activity";

/** Bedienen heisst: tippen, tippen auf der Tastatur, mit dem Mausrad rollen. */
const ACTIVITY = ["pointerdown", "keydown", "wheel", ACTIVITY_EVENT] as const;

/**
 * Laesst etwas Teures (die Ortung) nur laufen, solange die App sichtbar ist
 * und bedient wird: `start` sofort und nach jeder Pause beim naechsten Tipp,
 * `stop` beim Wechsel in den Hintergrund und nach `idleMs` ohne Bedienung.
 * Gibt eine Funktion zum Aufraeumen zurueck (die auch stoppt).
 */
export function whileActive(start: () => void, stop: () => void, idleMs = IDLE_MS): () => void {
  let running = false;
  let idle: ReturnType<typeof setTimeout> | undefined;
  let lastActivity = 0;

  const pause = () => {
    clearTimeout(idle);
    if (!running) return;
    running = false;
    stop();
  };
  const resume = () => {
    if (document.visibilityState === "hidden") return pause();
    lastActivity = Date.now();
    clearTimeout(idle);
    idle = setTimeout(pause, idleMs);
    if (running) return;
    running = true;
    start();
  };
  // Beim Rollen kommen viele Ereignisse - eins je Sekunde reicht zum Wachhalten.
  const onActivity = () => {
    if (running && Date.now() - lastActivity < 1000) return;
    resume();
  };
  const onVisibility = () => (document.visibilityState === "hidden" ? pause() : resume());

  for (const type of ACTIVITY) window.addEventListener(type, onActivity, { capture: true, passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  resume();

  return () => {
    for (const type of ACTIVITY) window.removeEventListener(type, onActivity, { capture: true });
    document.removeEventListener("visibilitychange", onVisibility);
    pause();
  };
}
