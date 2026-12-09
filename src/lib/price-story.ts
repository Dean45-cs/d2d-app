/**
 * Preisentwicklung zum Vorzeigen an der Tuer: wie sich Strom und Gas fuer
 * Haushalte entwickelt haben, wie oft es teurer wurde, was gerade angekuendigt
 * ist und was ein Musterhaushalt beim Wechsel spart.
 *
 * Bewusst ohne Kundendaten und ohne Werte des Teams - nur bundesweite Zahlen,
 * jede mit Quelle und Stand. An der Tuer haelt nur, was nachpruefbar ist.
 *
 * Pflege: einmal im Quartal (BDEW-Analysen erscheinen im Januar, April,
 * August und Oktober) die Reihen ergaenzen, bei neuen Verivox-Meldungen die
 * angekuendigten Erhoehungen. `STAND` nicht vergessen - die App zeigt ihn an.
 */

import { formatNumber } from "./intl";

export type PriceSparte = "STROM" | "GAS";

export interface Source {
  /** Kurz, wie an der Tuer gesagt: "BDEW". */
  label: string;
  /** Was genau, mit Stand. */
  detail: string;
}

export interface YearPrice {
  year: number;
  /** Durchschnittspreis inkl. anteiligem Grundpreis, ct/kWh brutto. */
  ct: number;
  /** Laufendes Jahr: Durchschnitt bisher. */
  partial?: boolean;
}

export interface Household {
  key: string;
  label: string;
  kwh: number;
}

export interface SparteStory {
  sparte: PriceSparte;
  name: string;
  /** Jahresreihe fuer Haushalte. */
  history: YearPrice[];
  historySource: Source;
  /** Gerade angekuendigte Erhoehungen der Grundversorger. */
  announced: { suppliers: number; percent: number; period: string; source: Source };
  /** Tarife zum Vergleich, ct/kWh inkl. anteiligem Grundpreis. */
  tariffs: {
    basicCt: number;
    basicSource: Source;
    newCt: number;
    newSource: Source;
  };
  /** Wer schon gewechselt hat - bundesweit. */
  proof: {
    /** Haushalte mit Lieferantenwechsel im Jahr. */
    switchers: number;
    switchersYear: number;
    /** Anteil der Haushalte, die nicht mehr im Grundversorgungstarif sind (0..1). */
    outOfBasic: number;
    source: Source;
  };
  households: Household[];
  defaultHousehold: string;
}

export const STAND = "November 2026";

const STROM: SparteStory = {
  sparte: "STROM",
  name: "Strom",
  history: [
    { year: 2000, ct: 13.94 },
    { year: 2001, ct: 14.32 },
    { year: 2002, ct: 16.11 },
    { year: 2003, ct: 17.19 },
    { year: 2004, ct: 17.96 },
    { year: 2005, ct: 18.66 },
    { year: 2006, ct: 19.46 },
    { year: 2007, ct: 20.64 },
    { year: 2008, ct: 21.65 },
    { year: 2009, ct: 23.21 },
    { year: 2010, ct: 23.69 },
    { year: 2011, ct: 25.23 },
    { year: 2012, ct: 25.89 },
    { year: 2013, ct: 28.84 },
    { year: 2014, ct: 29.14 },
    { year: 2015, ct: 28.7 },
    { year: 2016, ct: 28.8 },
    { year: 2017, ct: 29.28 },
    { year: 2018, ct: 29.47 },
    { year: 2019, ct: 30.46 },
    { year: 2020, ct: 31.47 },
    { year: 2021, ct: 32.16 },
    { year: 2022, ct: 40.07 },
    { year: 2023, ct: 45.73 },
    { year: 2024, ct: 40.92 },
    { year: 2025, ct: 39.6 },
    { year: 2026, ct: 37.3, partial: true },
  ],
  historySource: {
    label: "BDEW",
    detail: "BDEW-Strompreisanalyse, Haushalt mit 3.500 kWh im Jahr, Jahresdurchschnitt (2026 bisher, Stand Oktober 2026)",
  },
  announced: {
    suppliers: 329,
    percent: 8,
    period: "Dezember bis Februar",
    source: { label: "Verivox", detail: "Verivox-Auswertung der angekündigten Preiserhöhungen, 21.11.2026" },
  },
  tariffs: {
    basicCt: 40.4,
    basicSource: { label: "Verivox", detail: "Grundversorgung im Bundesschnitt, 3.500 kWh, November 2026" },
    newCt: 33.0,
    newSource: { label: "Verivox", detail: "Durchschnitt nach Tarifwechsel, 1.321 € bei 4.000 kWh, 06.11.2026" },
  },
  proof: {
    switchers: 7_100_000,
    switchersYear: 2024,
    outOfBasic: 0.8,
    source: {
      label: "Bundesnetzagentur",
      detail: "Monitoringbericht 2025 (Lieferantenwechsel 2024) und 2026 (rund 20 % der Haushalte in der Grundversorgung, 2025)",
    },
  },
  households: [
    { key: "1", label: "1 Person", kwh: 1500 },
    { key: "2", label: "2 Personen", kwh: 2500 },
    { key: "3", label: "3 Personen", kwh: 3500 },
    { key: "4", label: "4+ Personen", kwh: 4500 },
  ],
  defaultHousehold: "3",
};

const GAS: SparteStory = {
  sparte: "GAS",
  name: "Gas",
  history: [
    { year: 2020, ct: 6.09 },
    { year: 2021, ct: 6.7 },
    { year: 2022, ct: 13.01 },
    { year: 2023, ct: 14.35 },
    { year: 2024, ct: 11.2 },
    { year: 2025, ct: 11.94 },
    { year: 2026, ct: 12.23, partial: true },
  ],
  historySource: {
    label: "BDEW",
    detail: "BDEW-Gaspreisanalyse, Einfamilienhaus mit 20.000 kWh im Jahr, Jahresdurchschnitt (2026 bisher, Stand Oktober 2026)",
  },
  announced: {
    suppliers: 361,
    percent: 14,
    period: "Dezember bis Februar",
    source: { label: "Verivox", detail: "Verivox-Auswertung der angekündigten Preiserhöhungen, 21.11.2026 – rund 1,9 Mio. Haushalte betroffen" },
  },
  tariffs: {
    basicCt: 13.6,
    basicSource: { label: "Check24/Verivox", detail: "Grundversorgung im Bundesschnitt, September 2026" },
    newCt: 14.0,
    newSource: { label: "Verivox", detail: "Neukunden mit 12 Monaten Preisgarantie, 20.000 kWh, Mitte November 2026" },
  },
  proof: {
    switchers: 2_200_000,
    switchersYear: 2024,
    outOfBasic: 0.84,
    source: {
      label: "Bundesnetzagentur",
      detail: "Monitoringbericht 2025: Lieferantenwechsel 2024, rund 16 % der Haushalte in der Grundversorgung",
    },
  },
  households: [
    { key: "wohnung", label: "Wohnung", kwh: 8000 },
    { key: "reihenhaus", label: "Reihenhaus", kwh: 15000 },
    { key: "haus", label: "Haus", kwh: 20000 },
  ],
  defaultHousehold: "haus",
};

export const PRICE_STORIES: Record<PriceSparte, SparteStory> = { STROM, GAS };

/* --------------------------------- Rechnung -------------------------------- */

export interface HistoryFacts {
  first: YearPrice;
  last: YearPrice;
  /** Heute im Verhaeltnis zum ersten Jahr, z. B. 2,68. */
  factor: number;
  /** Jahre, in denen der Preis ueber dem Vorjahr lag. */
  rises: number;
  /** Vergleichte Jahre (ohne das erste). */
  years: number;
  /** Durchschnittlicher Anstieg pro Jahr in Prozent (geometrisch). */
  perYear: number;
  /** Je Jahr ab dem zweiten: teurer als im Vorjahr? */
  steps: Array<{ year: number; up: boolean }>;
  peak: YearPrice;
}

export function historyFacts(history: YearPrice[]): HistoryFacts {
  if (history.length < 2) throw new Error("Mindestens zwei Jahre noetig");
  const first = history[0];
  const last = history[history.length - 1];
  const steps = history.slice(1).map((point, i) => ({ year: point.year, up: point.ct > history[i].ct }));
  const span = last.year - first.year;
  const factor = last.ct / first.ct;
  return {
    first,
    last,
    factor,
    rises: steps.filter((s) => s.up).length,
    years: steps.length,
    perYear: span > 0 ? (Math.pow(factor, 1 / span) - 1) * 100 : 0,
    steps,
    peak: history.reduce((max, point) => (point.ct > max.ct ? point : max), first),
  };
}

export interface HouseholdCosts {
  kwh: number;
  /** Grundversorgung heute, EUR im Jahr. */
  basicNow: number;
  /** Grundversorgung nach der angekuendigten Erhoehung. */
  basicAfter: number;
  /** Neuer Tarif mit Preisgarantie. */
  fresh: number;
  /** Was die Erhoehung allein kostet. */
  increase: number;
  /** Ersparnis gegen die Grundversorgung nach der Erhoehung (kann <= 0 sein). */
  saving: number;
}

const round = (value: number) => Math.round(value);

export function householdCosts(story: SparteStory, kwh: number): HouseholdCosts {
  const { basicCt, newCt } = story.tariffs;
  const afterCt = basicCt * (1 + story.announced.percent / 100);
  const basicNow = (basicCt / 100) * kwh;
  const basicAfter = (afterCt / 100) * kwh;
  const fresh = (newCt / 100) * kwh;
  return {
    kwh,
    basicNow: round(basicNow),
    basicAfter: round(basicAfter),
    fresh: round(fresh),
    increase: round(basicAfter - basicNow),
    saving: round(basicAfter - fresh),
  };
}

/** Fuer gesprochene Zahlen: auf 10 EUR gerundet ("rund 370 €"). */
export function roundTen(value: number): number {
  return Math.round(value / 10) * 10;
}

/** Wechsler pro Tag - greifbarer als Millionen im Jahr. */
export function switchersPerDay(story: SparteStory): number {
  const perDay = story.proof.switchers / 365;
  return perDay >= 10_000 ? Math.round(perDay / 1000) * 1000 : Math.round(perDay / 500) * 500;
}

/** "2,7×" - eine Nachkommastelle, deutsch. */
export function factorText(factor: number): string {
  return `${formatNumber(factor, "de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}×`;
}

/** Von zehn Haushalten so viele schon raus aus der Grundversorgung (abgerundet - nie mehr versprechen). */
export function outOfTen(share: number): number {
  return Math.max(0, Math.min(10, Math.floor(share * 10 + 1e-9)));
}

export function millionsText(value: number): string {
  return `${formatNumber(value / 1_000_000, "de-DE", { maximumFractionDigits: 1 })} Mio.`;
}
