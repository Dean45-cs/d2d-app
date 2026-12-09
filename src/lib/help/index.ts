import type { HelpTopic } from "./types";
import { AKADEMIE } from "./akademie";
import { ARBEIT } from "./arbeit";
import { EINSTELLUNGEN } from "./einstellungen";
import { GEBIETE } from "./gebiete";
import { HEUTE } from "./heute";
import { KARRIERE } from "./karriere";
import { KENNZAHLEN } from "./kennzahlen";
import { KUNDEN } from "./kunden";
import { PROFIL } from "./profil";
import { TEAM } from "./team";
import { RECHTE, VERWALTUNG } from "./verwaltung";

/*
 * Alle Erklaerungen der App - das, was hinter den kleinen (i) steht und auf
 * der Hilfeseite nachzulesen ist. Eine Datei je Bereich der App; hier werden
 * sie zusammengefuehrt.
 *
 * Wer einen Schluessel braucht, schreibt <Info id="bereich.thema" /> - ein
 * Schluessel, den es nicht gibt, ist ein Fehler beim Bauen (HelpId). Neue
 * Erklaerung: in die Datei des Bereichs schreiben, dort steht alles ueber das
 * Format (types.ts). scripts/tests/help.test.ts prueft, dass jede Erklaerung
 * vollstaendig ist, ihre Verweise existieren und irgendwo in der App steht.
 */

export type { HelpTopic } from "./types";

const TOPICS = {
  ...HEUTE,
  ...GEBIETE,
  ...ARBEIT,
  ...KUNDEN,
  ...TEAM,
  ...KARRIERE,
  ...AKADEMIE,
  ...PROFIL,
  ...EINSTELLUNGEN,
  ...VERWALTUNG,
  ...RECHTE,
  ...KENNZAHLEN,
};

export type HelpId = keyof typeof TOPICS;

/** Die Erklaerung zu einem Schluessel. */
export function helpTopic(id: HelpId): HelpTopic {
  return TOPICS[id];
}

/** Wie helpTopic, fuer Schluessel, die aus Text stammen (Verweise) - kennt ihn niemand, kommt undefined. */
export function findTopic(id: string): HelpTopic | undefined {
  return (TOPICS as Record<string, HelpTopic>)[id];
}

/** Die Gliederung der Hilfeseite: je Bereich der App eine Gruppe. */
export const HELP_AREAS: Array<{ key: string; label: string; ids: HelpId[] }> = [
  { key: "heute", label: "Heute: Übersicht und Termine", ids: Object.keys(HEUTE) as HelpId[] },
  { key: "gebiete", label: "Gebiete", ids: Object.keys(GEBIETE) as HelpId[] },
  { key: "arbeit", label: "Arbeitsmodus: an der Tür", ids: Object.keys(ARBEIT) as HelpId[] },
  { key: "kunden", label: "Kunden, Tarife und Energiepreise", ids: Object.keys(KUNDEN) as HelpId[] },
  { key: "team", label: "Team: Feed, Rangliste, Erfolge", ids: Object.keys(TEAM) as HelpId[] },
  { key: "karriere", label: "Karriere und Provisionen", ids: Object.keys(KARRIERE) as HelpId[] },
  { key: "akademie", label: "Akademie", ids: Object.keys(AKADEMIE) as HelpId[] },
  { key: "profil", label: "Profil und Visitenkarte", ids: Object.keys(PROFIL) as HelpId[] },
  { key: "einstellungen", label: "Einstellungen der App", ids: Object.keys(EINSTELLUNGEN) as HelpId[] },
  { key: "verwaltung", label: "Verwaltung", ids: Object.keys(VERWALTUNG) as HelpId[] },
  { key: "rechte", label: "Rechte im Einzelnen", ids: Object.keys(RECHTE) as HelpId[] },
  { key: "kennzahlen", label: "Kennzahlen", ids: Object.keys(KENNZAHLEN) as HelpId[] },
];

/** Alle Schluessel - fuer die Tests und die Suche. */
export const HELP_IDS = Object.keys(TOPICS) as HelpId[];
