/*
 * Arbeitsmodus - reine Rechnerei ohne Datenbank (Server und Browser).
 *
 * Eine Schicht laeuft von "Schicht starten" bis "Beenden"; Pausen zaehlen
 * nicht mit. Wer die App zumacht und nicht wiederkommt, hat keine ewige
 * Schicht: nach STALE_MS ohne Lebenszeichen (Abgleich oder Tuer) endet sie
 * beim letzten Lebenszeichen.
 */

import { formatNumber } from "./intl";

/** So lange darf eine offene Schicht ohne Lebenszeichen bleiben. */
export const STALE_MS = 3 * 60 * 60 * 1000;
/** Abgleich im Arbeitsmodus - sichtbar und im Energiesparmodus. */
export const LIVE_POLL_MS = 20_000;
export const LIVE_POLL_SAVE_MS = 60_000;
/** Ein "Weiter so" an dieselbe Person hoechstens alle ... */
export const CHEER_GAP_MS = 10 * 60 * 1000;
export const MESSAGE_MAX = 280;

/** Kurze Saetze fuer den Funk - ein Tipp statt Tippen, mit der Tuer in der Hand. */
export const QUICK_PHRASES = [
  "Mache kurz Pause",
  "Straße fertig",
  "Brauche Unterstützung",
  "Wo seid ihr?",
  "Treffpunkt in 10 Min.",
  "Starker Tag heute!",
] as const;

export interface ShiftTimes {
  started_at: string;
  ended_at: string | null;
  paused_at: string | null;
  paused_ms: number;
}

/** SQLite-Zeitstempel ("2026-12-04 08:15:00", UTC) als Millisekunden. */
export function sqlMs(value: string): number {
  return Date.parse(`${value.replace(" ", "T")}Z`);
}

/** Millisekunden als SQLite-Zeitstempel (UTC). */
export function msSql(value: number): string {
  return new Date(value).toISOString().slice(0, 19).replace("T", " ");
}

/** Gearbeitete Zeit einer Schicht - ohne Pausen, auch ohne die laufende. */
export function workedMs(shift: ShiftTimes, now = Date.now()): number {
  const end = shift.ended_at ? sqlMs(shift.ended_at) : now;
  const pause = shift.paused_at && !shift.ended_at ? Math.max(0, end - sqlMs(shift.paused_at)) : 0;
  return Math.max(0, end - sqlMs(shift.started_at) - shift.paused_ms - pause);
}

/** "0:07", "1:42" - Stunden und Minuten wie auf einer Stoppuhr. */
export function clock(ms: number): string {
  const minutes = Math.floor(ms / 60_000);
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
}

/** "42 Min." oder "3 Std. 5 Min." - fuer Saetze. */
export function durationText(ms: number): string {
  const minutes = Math.round(ms / 60_000);
  if (minutes < 60) return `${minutes} Min.`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} Std. ${rest} Min.` : `${hours} Std.`;
}

/**
 * Tueren je Stunde. Unter 15 Minuten ist das Zufall (zwei Tueren in drei
 * Minuten waeren "40 je Stunde") - dann lieber keine Zahl.
 */
export function pace(doors: number, ms: number): number | null {
  if (ms < 15 * 60_000) return null;
  return Math.round((doors / (ms / 3_600_000)) * 10) / 10;
}

export type PersonState = "live" | "pause" | "off";

/** Status einer Person fuers Team: draussen, in der Pause oder nicht im Einsatz. */
export function personState(shift: Pick<ShiftTimes, "ended_at" | "paused_at"> | null): PersonState {
  if (!shift || shift.ended_at) return "off";
  return shift.paused_at ? "pause" : "live";
}

/** Quote in ganzen Prozent; ohne Grundlage ein Strich. */
export function rate(part: number, total: number): string {
  if (!total) return "–";
  return `${Math.round((part / total) * 100)} %`;
}

export interface DayNumbers {
  doors: number;
  met: number;
  appointments: number;
  sales: number;
}

/**
 * Der eine Satz am Ende der Schicht - ehrlich, nicht ueberschwaenglich:
 * gemessen am eigenen Schnitt, sonst an den Zielen des Tages.
 */
export function verdict(
  today: DayNumbers,
  average: { doors: number; sales: number } | null,
  goals: { doors: number; met: number; sales: number },
): string {
  if (today.doors === 0) return "Heute noch keine Tür erfasst.";
  const reached = [today.doors >= goals.doors, today.met >= goals.met, today.sales >= goals.sales].filter(Boolean).length;
  if (average && average.sales > 0 && today.sales > average.sales) {
    return `Mehr Abschlüsse als an deinem Durchschnittstag (${formatAverage(average.sales)}).`;
  }
  if (reached === 3) return "Alle drei Tagesziele erreicht.";
  if (average && today.doors > average.doors) {
    return `Mehr Türen als an deinem Durchschnittstag (${formatAverage(average.doors)}).`;
  }
  if (reached > 0) return `${reached} von 3 Tageszielen erreicht.`;
  return "Jede Tür zählt – morgen geht es weiter.";
}

function formatAverage(value: number): string {
  return formatNumber(value, "de-DE", { maximumFractionDigits: 1 });
}

/** Nachricht pruefen: getrimmt, nicht leer, hoechstens MESSAGE_MAX Zeichen. */
export function cleanMessage(value: unknown): string {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MESSAGE_MAX);
}
