import type { HelpTopic } from "./types";

/*
 * Bereich "Profil": die Seite einer Person, ihre Zahlen, die Visitenkarte und
 * die Einfuehrung. Regeln stehen in src/lib/community.ts (Abos, Serie),
 * ranking.ts (Meilensteine, Serie) und business-card.ts (Visitenkarte).
 */
export const PROFIL = {
  "profil.hub": {
    title: "Profil",
    lead: "Du selbst, dein Rang und Abmelden – alles andere hat seinen eigenen Platz.",
    body: [
      "Die oberste Zeile öffnet **dein Profil**, so wie das Team dich sieht: Bild, Zahlen und Beiträge. Darunter steht dein **Rang** mit dem Weg zur nächsten Stufe.",
      "**Termine**, **Kunden**, **Provisionen** und **Akademie** haben ihren eigenen Bereich in der Navigation. **Visitenkarte**, **Einführung** und alle **Einstellungen** stehen im Bereich Einstellungen.",
      "**Abmelden** sendet erst alles, was auf diesem Gerät noch wartet – zum Beispiel ohne Netz erfasste Besuche –, meldet das Gerät für Push ab und löscht die offline gespeicherten Seiten. Das braucht Verbindung: Ohne Empfang bleibst du angemeldet, damit nichts verloren geht.",
    ],
    related: ["profil.seite", "profil.visitenkarte", "karriere.seite"],
  },

  "profil.seite": {
    title: "Profil einer Person",
    lead: "Wer jemand ist und was sie oder er leistet: Bild, ein Satz, Zahlen, Rang, Serie und alle Beiträge.",
    body: [
      "Oben stehen Bild, Name, **Position** (zum Beispiel Berater), ein kurzer Satz über sich und seit wann die Person dabei ist. „Hat dich abonniert“ erscheint, wenn dir die Person folgt; „Deaktiviert“ steht bei Konten, die nicht mehr aktiv sind.",
      "Darunter folgen **Leistung**, der **Rang** (nur für Berechtigte), **Serie**, **Meilensteine** und der Verlauf der **letzten 14 Tage**. Daneben (auf dem Handy darunter) stehen die Beiträge – getrennt in Beiträge, Abschlüsse und „Gefällt mir“.",
      "Dein eigenes Profil bearbeitest du über **Bearbeiten**. Bei anderen steht dort **Abonnieren**.",
    ],
    who: "Alle im Team sehen Zahlen und Beiträge. Die Karte **Rang** mit Fortschritt und Verlauf sehen nur die Person selbst, ihre Führungskräfte darüber und die Geschäftsführung – für alle anderen fehlt sie. Die Position (zum Beispiel Berater) steht für jeden oben.",
    related: ["profil.leistung", "profil.serie", "profil.meilensteine", "profil.verlauf", "profil.bearbeiten", "profil.abos"],
  },

  "profil.bearbeiten": {
    title: "Profil bearbeiten",
    lead: "Dein Bild und ein Satz über dich – so erkennen dich Team und Kunden.",
    body: [
      "Das **Bild** wird auf deinem Gerät aus der Mitte quadratisch zugeschnitten und klein gerechnet (192 × 192 Pixel). So bleibt die App schnell, und das Bild ist auch ohne Netz zu sehen. Wähle ein Porträt, auf dem man dich erkennt: Es steht auch auf deiner **Visitenkarte**.",
      "Der **Satz** darf bis zu 160 Zeichen lang sein. Er steht in deinem Profil, in Abo-Listen und in den Vorschlägen zum Abonnieren.",
    ],
    tip: "Telefonnummer und Ausweisnummer für die Visitenkarte trägt die Geschäftsführung ein.",
    related: ["profil.visitenkarte", "profil.seite"],
  },

  "profil.leistung": {
    title: "Leistung",
    lead: "Die wichtigsten Zahlen einer Person auf einen Blick.",
    points: [
      ["Abschlüsse", "Alle dokumentierten Abschlüsse insgesamt – darunter, wie viele davon in den letzten 7 Tagen."],
      ["30 Tage", "Abschlüsse der letzten 30 Tage. Gibt es mindestens einen, steht darunter der Platz in der 30-Tage-Rangliste („Platz 2 von 9“)."],
      ["Abschlussquote", "Welcher Anteil der Gespräche mit einem Abschluss endete – über die gesamte Zeit."],
      ["Antreffquote", "An welchem Anteil der Türen jemand zu sprechen war – über die gesamte Zeit."],
    ],
    tip: "Ein Tipp auf „Rangliste“ oben rechts zeigt, wie sich die Zahlen im Team einordnen.",
    related: ["rangliste.seite", "kennzahl.abschlussquote", "kennzahl.antreffquote"],
  },

  "profil.serie": {
    title: "Serie, Bester Tag, Termine",
    lead: "Wie beständig jemand ist: Abschlüsse in Folge, der stärkste Tag und die vereinbarten Termine.",
    points: [
      ["Serie", "An wie vielen Arbeitstagen in Folge es mindestens einen Abschluss gab. Tage ganz ohne Türen (Wochenende, Urlaub) unterbrechen nicht – ein Tag an der Tür ohne Abschluss schon. Der heutige Tag zählt erst als verloren, wenn er vorbei ist."],
      ["Bester Tag", "Die meisten Abschlüsse an einem Tag, mit Datum. Bei Gleichstand zählt der jüngste."],
      ["Termine", "Alle Termine, die je vereinbart wurden – egal ob schon erledigt."],
    ],
    related: ["profil.leistung", "erfolge.abzeichen"],
  },

  "profil.meilensteine": {
    title: "Meilensteine",
    lead: "Runde Abschlusszahlen, die man feiern darf – vom ersten Abschluss bis zur 1.000.",
    body: [
      "Die Meilensteine liegen bei **1, 5, 10, 25, 50, 100, 250, 500 und 1.000** Abschlüssen insgesamt. Der Balken zeigt den Weg vom letzten erreichten bis zum nächsten; erreichte Meilensteine stehen als Plaketten darunter.",
      "Wer einen runden Abschluss macht, bekommt im Feed eine Plakette („Nr. 25“), und die Abonnenten lesen es in der Push-Nachricht.",
    ],
    tip: "Die Abzeichen unter Erfolge sind etwas anderes: Sie decken mehr ab als Abschlüsse – Türen, Termine, Strom, Gas und mehr.",
    related: ["erfolge.abzeichen", "team.feed"],
  },

  "profil.verlauf": {
    title: "Letzte 14 Tage",
    lead: "Jeder Tag eine Säule: wie viele Türen es waren und wie viele davon zum Abschluss führten.",
    body: [
      "Die **graue Säule** ist die Zahl der Türen, der **grüne Teil** darin sind die Abschlüsse – je mehr Grün, desto besser die Quote an dem Tag. Die Skala reicht vom leeren bis zum stärksten Tag im Bild. Tage ohne Besuch bleiben leer.",
    ],
    tip: "Ein Tipp auf eine Säule nennt die genauen Zahlen dieses Tages.",
    related: ["start.verlauf"],
  },

  "profil.abos": {
    title: "Abonnements",
    lead: "Wem jemand folgt – und wer ihm oder ihr folgt.",
    body: [
      "Oben wechselst du zwischen **Abonniert** (die Personen, denen jemand folgt) und **Abonnenten** (die Personen, die ihm oder ihr folgen). Mit dem Knopf neben einem Namen abonnierst du eine Person oder beendest das Abo.",
    ],
    related: ["team.abonnieren", "team.feed"],
  },

  /* ----------------------------- Visitenkarte ---------------------------- */

  "profil.visitenkarte": {
    title: "Visitenkarte",
    lead: "Eine öffentliche Seite mit deinem Bild und Namen – damit Kunden an der Tür sehen, dass du wirklich für das Team kommst.",
    body: [
      "An der Haustür zählt Vertrauen. Ein Papierausweis lässt sich nachmachen, eine Seite unter der Adresse der App nicht so leicht: Der Kunde scannt den **QR-Code** mit der Handykamera und sieht Bild, Name, Team, Ausweisnummer und seit wann du dabei bist – **live vom Server**, mit der Uhrzeit des Abrufs. Ein Bildschirmfoto gilt deshalb nicht als Beleg.",
      "Der Link steht auch in jeder **Terminbestätigung** (WhatsApp oder SMS), damit der Kunde beim Termin dieselbe Person wiedererkennt.",
    ],
    points: [
      ["Vorschau öffnen", "Zeigt die Seite genau so, wie der Kunde sie sieht."],
      ["Link teilen", "Schickt den Link weiter – auf Geräten ohne Teilen-Menü kopiert er ihn."],
      ["Telefonnummer zeigen", "Freiwillig: Die Nummer steht nur auf der Karte, wenn sie hinterlegt ist und der Schalter an ist."],
      ["Neuen Link erzeugen", "Der alte QR-Code und der Link in schon verschickten Bestätigungen gelten danach nicht mehr. Sinnvoll, wenn der Link an die Falschen geraten ist."],
      ["Ausschalten", "Die Seite ist danach nicht mehr erreichbar. Beim erneuten Einschalten gibt es einen neuen Link."],
    ],
    tip: "Mit einem Bild erkennt man dich beim Termin wieder – lade eins hoch (Profil › Bearbeiten).",
    who: "Einschalten kannst du selbst oder die Geschäftsführung (Verwaltung › Visitenkarten). Die Seite ist öffentlich, solange sie an ist und du im Team aktiv bist. Verlässt jemand das Team, meldet sie „nicht gültig“. Ausweis- und Telefonnummer trägt die Geschäftsführung ein.",
    related: ["profil.visitenkarte-zeigen", "profil.bearbeiten", "termine.bestaetigung"],
  },

  "profil.visitenkarte-zeigen": {
    title: "Visitenkarte zeigen",
    lead: "Halte das Handy so, dass der Kunde den QR-Code scannen kann – er landet auf deiner Visitenkarte.",
    body: [
      "Der Kunde öffnet die **Kamera** seines Handys und hält sie auf den Code. Eine App braucht er dafür nicht. Er sieht dein Bild, deinen Namen und dein Team live vom Server.",
      "Den Link bekommt der Kunde außerdem in der Terminbestätigung. Was auf der Karte steht, änderst du über **Einstellungen** unten im Blatt.",
    ],
    related: ["profil.visitenkarte"],
  },

  "profil.einfuehrung": {
    title: "Einführung",
    lead: "Das Erklärvideo zur ganzen App – alle Bereiche in zweieinhalb Minuten.",
    body: [
      "Die **Kapitel** unter dem Video springen direkt an die Stelle. Das Video lädt erst beim Abspielen (rund 30 MB) – am besten im WLAN, mit Ton.",
      "Einzelheiten erklären die kleinen **(i)** in der App, genau dort, wo etwas steht. Wem sie im Weg sind, der schaltet sie unter Einstellungen › Darstellung aus.",
    ],
    related: ["akademie.seite"],
  },
} satisfies Record<string, HelpTopic>;
