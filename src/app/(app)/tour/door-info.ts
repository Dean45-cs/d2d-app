import type { DoorState } from "@/components/map-colors";
import type { BuildingType } from "@/lib/types";
import { slotLabel } from "@/lib/appointments";
import { timeAgo } from "@/lib/format";

/**
 * Was die Karte im Arbeitsmodus unter der Hausnummer zeigt: das Eine, das man
 * vor dem Klingeln wissen will - in wenigen Worten, ohne das Haus zu oeffnen.
 *
 *   Termin      "Termin Heute 18:00"
 *   Abschluss   "Abschluss · vor 3 Tagen"
 *   Gesperrt    "Gesperrt · Hund"           (Vermerk gekuerzt)
 *   MFH         "3 von 8 Klingeln offen"
 *   Nochmal     "2× nicht da · vor 3 Tagen"
 *   Angetroffen der Grund ("Kein Interesse") oder "angetroffen"
 *   Offen       "8 Wohnungen" - sonst nichts, die Karte bleibt ruhig
 */
export interface DoorInfoInput {
  state: DoorState;
  type: BuildingType;
  /** Wohnungen laut Adressdaten. */
  units: number;
  /** Klingeln im Mehrfamilienhaus: angelegt und davon noch offen. */
  bells: { total: number; open: number };
  /** Erfolglose Versuche. */
  notHome: number;
  /** Letzter Eintrag (SQLite-Zeit, UTC). */
  lastAt: string | null;
  /** Grund der letzten Ablehnung. */
  reason: string | null;
  /** Offener Termin an dieser Tuer. */
  appointmentAt: string | null;
  /** Letzter Abschluss. */
  saleAt: string | null;
  /** Vermerk zur Sperre. */
  blockedNote: string;
}

/** Laenger wird die Zeile nicht - sie steht auf der Karte, nicht in einer Liste. */
const MAX = 28;

export function doorInfo(input: DoorInfoInput, now = new Date()): string {
  switch (input.state) {
    case "appointment":
      return input.appointmentAt ? `Termin ${slotLabel(input.appointmentAt, now)}` : "Termin";
    case "sale":
      return input.saleAt ? `Abschluss · ${timeAgo(input.saleAt, now)}` : "Abschluss";
    case "blocked":
      return fit(input.blockedNote.trim() ? `Gesperrt · ${input.blockedNote.trim()}` : "Gesperrt");
  }
  if (input.type === "MFH" && input.bells.total > 0) {
    return input.bells.open === 0
      ? "Alle Klingeln durch"
      : `${input.bells.open} von ${input.bells.total} Klingeln offen`;
  }
  switch (input.state) {
    case "retry": {
      const tries = input.notHome > 0 ? `${input.notHome}× nicht da` : "Nochmal";
      return fit(input.lastAt ? `${tries} · ${timeAgo(input.lastAt, now)}` : tries);
    }
    case "done":
      return fit(input.reason?.trim() || "Angetroffen");
    default:
      return input.units > 1 ? `${input.units} Wohnungen` : "";
  }
}

function fit(text: string): string {
  return text.length <= MAX ? text : `${text.slice(0, MAX - 1).trimEnd()}…`;
}
