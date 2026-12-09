/**
 * Gebiet teilen - per WhatsApp ans Team.
 *
 * Die Teamleitung plant abends, wer morgen wohin geht. Statt Screenshots und
 * Strassennamen abzutippen, schickt sie aus dem Gebiet heraus eine kurze
 * Nachricht in den Chat oder die Gruppe: wo, wer, wie viel, wo es losgeht -
 * und einen kurzen Link (/g/...) auf eine Uebersicht mit Karte und Strassen.
 * Ist ein Gebiet auf mehrere Leute aufgeteilt, geht eine Nachricht mit einem
 * Link fuer alle Teile raus: jeder sieht seinen Teil und die der anderen.
 *
 * Die App verschickt nichts selbst: der Link oeffnet WhatsApp mit fertigem
 * Text, Chat oder Gruppe waehlt man dort. Die Uebersicht braucht keine
 * Anmeldung (sie oeffnet auch im Browser von WhatsApp), zeigt aber nur
 * Gebiet, Strassen und Stand - keine Besuche, Kunden, Termine oder Notizen.
 * Ihre Adresse ist ein Zufallswert; ein neuer Link macht den alten
 * ungueltig.
 *
 * Hier stehen Text und Regeln ohne Datenbank; Abfragen in
 * territory-share-queries.ts.
 */

import { formatDate } from "./intl";
import type { TerritoryStatus } from "./types";

/** Laenge des Zufallswerts in Zeichen (base64url, 72 Bit) - wie bei der Visitenkarte. */
export const SHARE_TOKEN_LENGTH = 12;

/** Woran die Seite einen Teilen-Link erkennt - alles andere fragt die Datenbank gar nicht erst. */
export function isShareToken(value: unknown): value is string {
  return typeof value === "string" && new RegExp(`^[A-Za-z0-9_-]{${SHARE_TOKEN_LENGTH}}$`).test(value);
}

/** Pfad der Uebersicht - kurz, weil er in jeder Nachricht steht. */
export function sharePath(token: string): string {
  return `/g/${token}`;
}

/** Ein einzelnes Gebiet - oder ein aufgeteiltes Gebiet mit allen Teilen. */
export type ShareScope = "territory" | "group";

export function isShareScope(value: unknown): value is ShareScope {
  return value === "territory" || value === "group";
}

/** Ein Gebiet bzw. ein Teil eines aufgeteilten Gebiets, so wie die Nachricht es nennt. */
export interface SharePart {
  id: number;
  /** "Teil 2 von 3" bei aufgeteilten Gebieten, sonst "". */
  title: string;
  /** Kurzname der zustaendigen Person ("Anna M."), "" ohne Zuteilung. */
  person: string;
  status: TerritoryStatus;
  streets: number;
  /** Haeuser (Kartengebiete) bzw. Tueren (Strassenlisten) insgesamt ... */
  total: number;
  /** ... und davon noch offen. */
  open: number;
  unit: "houses" | "doors";
  /** Erste Strasse, die noch nicht fertig ist - "" ohne. */
  start: string;
  /** "2026-12-12" oder null. */
  dueDate: string | null;
  /** Notiz am Gebiet - steht nur in der Nachricht, nie auf der oeffentlichen Seite. */
  note: string;
}

export interface ShareSummary {
  scope: ShareScope;
  /** Name des Gebiets - bei aufgeteilten der Name des Ganzen. */
  name: string;
  /** "50667 Köln" */
  place: string;
  parts: SharePart[];
}

/**
 * "Anna Maria Müller" wird "Anna M.": im Team eindeutig genug, und die
 * oeffentliche Seite traegt keinen vollen Namen zu einer Adresse.
 */
export function shortName(name: string | null | undefined): string {
  const words = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  if (words.length === 1) return words[0];
  const last = words[words.length - 1];
  return `${words[0]} ${last[0]?.toLocaleUpperCase("de-DE") ?? ""}.`;
}

/** Faelligkeit in Worten: "Fr., 12.12." - mit Jahr nur, wenn es nicht das laufende ist. */
export function dueLabel(date: string | null, now: Date = new Date()): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(date ?? "");
  if (!match) return "";
  const day = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12));
  if (Number.isNaN(day.getTime())) return "";
  const withYear = day.getUTCFullYear() !== now.getFullYear();
  return formatDate(day, "de-DE", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    ...(withYear ? { year: "numeric" } : {}),
    timeZone: "UTC",
  });
}

const UNIT_WORDS = {
  houses: { one: "Haus", many: "Häuser", dative: "Häusern" },
  doors: { one: "Tür", many: "Türen", dative: "Türen" },
} as const;

function count(n: number, one: string, many: string): string {
  return `${n.toLocaleString("de-DE")} ${n === 1 ? one : many}`;
}

/** "120 Häuser", "noch 18 von 30 Häusern offen", "alles erledigt" - "" ohne Zahlen. */
export function openLabel(part: Pick<SharePart, "open" | "total" | "unit">): string {
  if (part.total <= 0) return "";
  const words = UNIT_WORDS[part.unit];
  if (part.open <= 0) return "alles erledigt";
  if (part.open >= part.total) return count(part.total, words.one, words.many);
  return `noch ${part.open.toLocaleString("de-DE")} von ${part.total.toLocaleString("de-DE")} ${words.dative} offen`;
}

const STATUS_WORD: Partial<Record<TerritoryStatus, string>> = { PAUSED: "pausiert", DONE: "fertig" };

/** WhatsApp liest *...* als fett - Sternchen im Namen wuerden das zerreissen. */
function plain(text: string): string {
  return text.replace(/[*_~`]/g, "").replace(/\s+/g, " ").trim();
}

/** Gilt fuer alle Teile dasselbe (Faelligkeit, Notiz)? Dann einmal oben, sonst gar nicht. */
function common<T>(values: T[]): T | null {
  return values.length > 0 && values.every((value) => value === values[0]) ? values[0] : null;
}

/** "Anna M." oder "noch nicht zugeteilt", mit Status, wenn es nicht einfach losgeht. */
function who(part: SharePart): string {
  const status = STATUS_WORD[part.status];
  const person = part.person ? plain(part.person) : "noch nicht zugeteilt";
  return status ? `${person} (${status})` : person;
}

/**
 * Der Text der Nachricht - in WhatsApp vor dem Senden noch aenderbar.
 *
 *   *Gebiet: Südstadt*
 *   50667 Köln · bis Fr., 12.12.
 *   Anna M. · 8 Straßen · 214 Häuser
 *   Start: Bahnhofstraße
 *
 *   Übersicht und Karte: https://…/g/AbCdEfGhIjKl
 *
 * Aufgeteilt steht je Teil eine Zeile darunter, und der Link gilt fuer alle.
 */
export function shareText(summary: ShareSummary, url: string, now: Date = new Date()): string {
  const parts = summary.parts;
  const group = summary.scope === "group" && parts.length > 1;
  const due = common(parts.map((part) => part.dueDate));
  const note = common(parts.map((part) => part.note.trim()));
  const lines: string[] = [];

  const title = `*Gebiet: ${plain(summary.name) || "ohne Namen"}*`;
  lines.push(group ? `${title} – aufgeteilt in ${parts.length} Teile` : title);
  const where = [plain(summary.place), due ? `bis ${dueLabel(due, now)}` : ""].filter(Boolean).join(" · ");
  if (where) lines.push(where);

  if (group) {
    lines.push("");
    for (const part of parts) {
      const facts = [count(part.streets, "Straße", "Straßen"), openLabel(part), part.start ? `Start ${plain(part.start)}` : ""]
        .filter(Boolean)
        .join(", ");
      lines.push(`${plain(part.title) || "Teil"} – ${who(part)}: ${facts}`);
    }
  } else if (parts[0]) {
    const part = parts[0];
    lines.push([who(part), count(part.streets, "Straße", "Straßen"), openLabel(part)].filter(Boolean).join(" · "));
    if (part.start && part.status !== "DONE") lines.push(`Start: ${plain(part.start)}`);
  }

  if (note) lines.push("", `Hinweis: ${note}`);
  if (url) lines.push("", `${group ? "Übersicht und Karte für alle Teile" : "Übersicht und Karte"}: ${url}`);
  return lines.join("\n").trim();
}
