import { HELP_AREAS, HELP_IDS, helpTopic, type HelpId } from "./index";
import type { HelpTopic } from "./types";

/*
 * Suche in den Erklaerungen - fuer die Hilfeseite. Gross- und Kleinschreibung,
 * Umlautpunkte und Akzente zaehlen nicht, jedes Wort der Eingabe muss
 * vorkommen. Treffer im Titel zaehlen mehr als im Kern, die mehr als im Rest
 * des Textes.
 */

/** Ohne **Auszeichnung** - so steht ein Text in einer Zeile oder einem Titel. */
export function plain(text: string): string {
  return text.replace(/\*\*/g, "");
}

/** Klein, ohne Akzente und Umlautpunkte, das scharfe S als "ss" - Vergleichsform fuer die Suche. */
export function fold(text: string): string {
  return plain(text)
    .toLowerCase()
    .replace(/ß/g, "ss")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

interface Entry {
  id: HelpId;
  title: string;
  lead: string;
  rest: string;
}

let index: Entry[] | null = null;

/** Alles ausser Titel und Kern, in einem Stueck. */
function restOf(topic: HelpTopic): string {
  return [
    ...(topic.body ?? []),
    ...(topic.steps ?? []),
    ...(topic.points ?? []).flat(),
    ...(topic.calc ?? []),
    topic.tip ?? "",
    topic.who ?? "",
  ].join("\n");
}

function entries(): Entry[] {
  index ??= HELP_IDS.map((id) => {
    const topic = helpTopic(id);
    return { id, title: fold(topic.title), lead: fold(topic.lead), rest: fold(restOf(topic)) };
  });
  return index;
}

/** Beginnt ein Wort des Titels so? ("rang" im "Rang einstellen", nicht in "Orange") */
function startsAWord(text: string, word: string): boolean {
  return text.startsWith(word) || text.includes(` ${word}`);
}

/**
 * Die Erklaerungen zu einer Eingabe, die beste zuerst - bei gleichem Rang in
 * der Reihenfolge der App. Leere Eingabe: nichts. `among` grenzt ein, wo
 * gesucht wird (wer keine Verwaltung hat, bekommt sie nicht zu sehen).
 */
export function searchHelp(query: string, among: readonly HelpId[] = HELP_IDS): HelpId[] {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const allowed = new Set<string>(among);
  const found: Array<{ id: HelpId; score: number; order: number }> = [];

  entries().forEach((entry, order) => {
    if (!allowed.has(entry.id)) return;
    let score = 0;
    for (const word of words) {
      if (entry.title.includes(word)) score += startsAWord(entry.title, word) ? 12 : 8;
      else if (entry.lead.includes(word)) score += 4;
      else if (entry.rest.includes(word)) score += 1;
      else return; // Jedes Wort muss irgendwo vorkommen.
    }
    found.push({ id: entry.id, score, order });
  });

  return found.sort((a, b) => b.score - a.score || a.order - b.order).map((item) => item.id);
}

const AREA_OF = new Map<string, string>(HELP_AREAS.flatMap((area) => area.ids.map((id) => [id, area.label] as const)));

/** In welchem Bereich der Hilfe steht die Erklaerung? */
export function areaLabel(id: HelpId): string | undefined {
  return AREA_OF.get(id);
}
