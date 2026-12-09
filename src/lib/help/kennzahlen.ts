import type { HelpTopic } from "./types";

/*
 * Die Zahlen, die ueberall wiederkehren: Uebersicht, Rangliste, Profil, Ziele.
 * Eine Erklaerung je Begriff - egal, wo er auftaucht, er heisst und bedeutet
 * ueberall dasselbe. Zaehlregeln: src/lib/queries.ts (totals), src/lib/ranking.ts.
 */
export const KENNZAHLEN = {
  "kennzahl.tueren": {
    title: "Türen",
    lead: "Wie oft an einer Tür geklingelt und das Ergebnis eingetragen wurde.",
    body: [
      "Gezählt wird **jeder erfasste Besuch** – auch ein zweiter oder dritter Versuch an derselben Tür. Wer dreimal vergeblich klingelt, hat drei Türen gemacht. Das zeigt den Fleiß, nicht die Zahl verschiedener Häuser.",
      "Alles, was du an der Tür einträgst, zählt mit: nicht angetroffen, angetroffen ohne Abschluss, Termin und Abschluss.",
    ],
    related: ["kennzahl.gespraeche", "kennzahl.antreffquote"],
  },
  "kennzahl.gespraeche": {
    title: "Gespräche",
    lead: "Türen, an denen jemand aufgemacht hat – also alles außer „nicht angetroffen“.",
    body: [
      "Ein Gespräch ist jeder Besuch mit dem Ergebnis **angetroffen ohne Abschluss**, **Termin** oder **Abschluss**. Es kommt nicht darauf an, wie lang gesprochen wurde.",
      "Die Gespräche sind die Basis für die Abschlussquote: Erst wer mit jemandem spricht, kann auch etwas verkaufen.",
    ],
    related: ["kennzahl.tueren", "kennzahl.abschlussquote"],
  },
  "kennzahl.termine": {
    title: "Termine",
    lead: "Vereinbarte Folgebesuche – der Kunde hat zugesagt, dass du wiederkommen darfst.",
    body: [
      "Ein Termin entsteht an der Tür mit dem Ergebnis **Termin vereinbart** und hat immer eine Uhrzeit. Die Zahl ist, wie viele Termine im Zeitraum **vereinbart** wurden – nicht, wie viele schon stattgefunden haben.",
      "Der Wert darunter („… der Gespräche“) sagt, bei wie vielen Gesprächen ein Termin herauskam.",
    ],
    calc: ["Termine ÷ Gespräche × 100"],
    related: ["termine.seite", "kennzahl.gespraeche"],
  },
  "kennzahl.abschluesse": {
    title: "Abschlüsse",
    lead: "Bestätigte Verträge – das, worauf alles hinausläuft.",
    body: [
      "Ein Abschluss zählt erst, wenn du ihn nach dem Tarifrechner mit **Abschluss bestätigen** bestätigt hast. Ein nur begonnener Auftrag ist noch kein Abschluss (er steht als „Offener Auftrag“ oben auf der Seite).",
      "Die Quote daneben ist die **Abschlussquote**: wie viele deiner Gespräche mit einem Vertrag endeten.",
    ],
    calc: ["Abschlüsse ÷ Gespräche × 100"],
    related: ["kennzahl.abschlussquote", "arbeit.auftrag"],
  },
  "kennzahl.antreffquote": {
    title: "Antreffquote",
    lead: "Bei wie viel Prozent der Türen jemand aufgemacht hat.",
    body: [
      "Die Quote hängt stark von Uhrzeit, Wochentag und Gegend ab – abends und am Wochenende ist sie meist höher. Sie sagt nichts darüber, wie gut du verkaufst, sondern wie gut du **die richtige Zeit am richtigen Ort** getroffen hast.",
      "In der Rangliste zählt die Quote erst ab **20 Türen** im Zeitraum. Darunter wäre sie Zufall, deshalb steht dort „zu wenig Daten“.",
    ],
    calc: ["Gespräche ÷ Türen × 100"],
    tip: "Unter „Wann trifft man hier jemanden an?“ auf der Gebietsseite siehst du, zu welcher Tageszeit es in einem Gebiet am besten klappt.",
    related: ["kennzahl.tueren", "kennzahl.gespraeche", "gebiete.antreffzeiten"],
  },
  "kennzahl.abschlussquote": {
    title: "Abschlussquote",
    lead: "Wie viele von 100 Gesprächen zu einem Vertrag führen.",
    body: [
      "Sie misst, wie überzeugend du im Gespräch bist – unabhängig davon, wie viele Türen du geschafft hast. Wer wenig klingelt, aber gut verkauft, hat hier trotzdem eine hohe Quote.",
      "In der Rangliste zählt sie erst ab **5 Gesprächen** im Zeitraum. Eine Quote aus zwei Gesprächen wäre Glückssache.",
    ],
    calc: ["Abschlüsse ÷ Gespräche × 100"],
    related: ["kennzahl.gespraeche", "kennzahl.abschluesse"],
  },
} satisfies Record<string, HelpTopic>;
