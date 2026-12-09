import type { HelpTopic } from "./types";

/*
 * Bereich "Heute": Uebersicht bzw. "Meine Zahlen" und Termine.
 * Zahlen und Zeitraeume: src/lib/ranges.ts, src/lib/profile.ts, src/app/(app)/start/page.tsx.
 */
export const HEUTE = {
  "start.seite": {
    title: "Übersicht und „Meine Zahlen“",
    lead: "Alles, was an den Türen passiert ist – im gewählten Zeitraum, auf einen Blick.",
    body: [
      "Wer das Recht „Teamauswertung sehen“ hat (standardmäßig die Geschäftsführung), sieht hier das **ganze Team** – dann heißt die Seite „Übersicht“. Alle anderen sehen **nur die eigenen Zahlen** – dann heißt sie „Meine Zahlen“.",
      "Oben wählst du den Zeitraum, danach richtet sich alles auf der Seite. Jeder Abschnitt hat ein eigenes ⓘ. Abschnitte, die du nicht brauchst, blendest du unter **Einstellungen › Bereiche** aus – gezählt wird trotzdem alles weiter.",
    ],
    tip: "Die Seite lädt bei jedem Öffnen frisch vom Server. Was du eben erst ohne Netz eingetragen hast, taucht hier erst auf, sobald es gesendet wurde.",
    related: ["start.zeitraum", "start.zahlen"],
  },
  "start.zeitraum": {
    title: "Zeitraum",
    lead: "Bestimmt, welche Tage in den Zahlen der Seite stehen.",
    points: [
      ["Heute", "Seit Mitternacht (Berliner Zeit). Kurz nach Mitternacht beginnt also ein neuer, leerer Tag."],
      ["7 Tage", "Heute und die sechs Tage davor – das ist die Voreinstellung."],
      ["30 Tage", "Heute und die 29 Tage davor."],
      ["Gesamt", "Alles seit dem ersten Eintrag. Hier gibt es keinen Zeitraum davor, deshalb zeigt das Profil keinen Vergleich."],
    ],
    body: [
      "Der **Vergleich im Profil** nimmt immer den gleich langen Zeitraum davor: bei „7 Tage“ die 7 Tage zuvor, bei „Heute“ gestern.",
    ],
    related: ["start.profil"],
  },
  "start.zahlen": {
    title: "Kennzahlen im Zeitraum",
    lead: "Der Weg von der Tür zum Vertrag: Türen, Gespräche, Termine, Abschlüsse.",
    body: [
      "Oben steht groß das Ergebnis – die **Abschlüsse** mit der Abschlussquote. Darunter der Weg dorthin. Aus jeder Stufe wird ein Teil der nächsten: von 100 **Türen** machen ein paar auf (**Gespräche**), aus einigen Gesprächen wird ein **Termin**, aus anderen ein **Abschluss**.",
      "Die kleine Zeile unter jeder Zahl rechnet die Stufe aus: wie viele Türen waren leer, wie viel Prozent der Türen wurden angetroffen, wie viel Prozent der Gespräche endeten mit einem Termin.",
    ],
    points: [
      ["Abschlüsse", "Bestätigte Verträge. Die Quote ist Abschlüsse ÷ Gespräche."],
      ["Türen", "Erfasste Besuche. Darunter, bei wie vielen niemand da war."],
      ["Gespräche", "Türen mit Antreffen. Darunter die Antreffquote."],
      ["Termine", "Vereinbarte Folgebesuche. Darunter ihr Anteil an den Gesprächen."],
    ],
    related: ["kennzahl.abschluesse", "kennzahl.tueren", "kennzahl.gespraeche", "kennzahl.termine"],
  },
  "start.verlauf": {
    title: "Verlauf",
    lead: "Wie sich Türen und Abschlüsse über die Tage entwickelt haben.",
    body: [
      "Jede Säule ist ein Tag. Die **graue Säule** zeigt, wie viele Türen an dem Tag gemacht wurden; die Skala rechts reicht von 0 bis zum stärksten Tag im Bild. Der **grüne Teil** darin sind die Abschlüsse: Je mehr vom Grau grün ist, desto mehr Türen wurden zu Verträgen.",
      "Der Verlauf zeigt immer mindestens die letzten 14 Tage, bei „30 Tage“ alle 30 und bei „Gesamt“ die letzten 90 Tage, zu Wochen zusammengefasst (Beschriftung: der Montag der Woche).",
    ],
    tip: "Ein Tipp (oder Mauszeiger) auf eine Säule nennt Türen und Abschlüsse dieses Tages genau.",
  },
  "start.profil": {
    title: "Profil (Netzdiagramm)",
    lead: "Sechs Werte, die zusammen zeigen, wie jemand arbeitet – verglichen mit dem Zeitraum davor.",
    body: [
      "Das Netz misst **nur gegen dich selbst**, nie gegen andere. Wer Teilzeit arbeitet oder ein schwieriges Gebiet hat, wird so nicht benachteiligt. Der **gestrichelte Ring** bedeutet „wie im Zeitraum davor“. Liegt ein Punkt weiter außen, ist der Wert besser geworden, weiter innen schlechter. Der **Außenrand** heißt „doppelt so viel wie davor“ – mehr wird dort gekappt.",
      "Ein **hohler Punkt** auf dem Ring heißt: zu wenig Daten für einen Vergleich. Antippen einer Achse (Name oder Punkt) zeigt, woraus der Wert besteht – jetzt und davor.",
    ],
    points: [
      ["Fleiß", "Türen pro Arbeitstag. Ein Arbeitstag ist ein Tag mit mindestens einer erfassten Tür."],
      ["Antreffen", "Wie viel Prozent der Türen aufgemacht wurden. Zählt ab 20 Türen."],
      ["Termine", "Wie viel Prozent der Gespräche zu einem Termin führten. Zählt ab 5 Gesprächen."],
      ["Abschluss", "Wie viel Prozent der Gespräche zu einem Vertrag führten. Zählt ab 5 Gesprächen."],
      ["Kombi", "Wie viele Abschlüsse Strom **und** Gas zugleich enthielten. Zählt ab 3 Abschlüssen mit bekanntem Produkt."],
      ["Nachfassen", "Wie viele der fälligen Termine (Uhrzeit vorbei) abgehakt wurden. Zählt ab 3 fälligen Terminen."],
    ],
    who: "Die Geschäftsführung wechselt oben rechts zwischen dem Team und einzelnen Personen. Im Team werden die Werte aller Personen zusammengezählt, „Fleiß“ ist dann Türen je Personentag.",
    related: ["start.zeitraum", "kennzahl.antreffquote", "kennzahl.abschlussquote"],
  },
  "start.termine": {
    title: "Termine (Überblick)",
    lead: "Die nächsten offenen Termine, die an der Tür vereinbart wurden.",
    body: [
      "Die Zahl neben der Überschrift sind **alle offenen Termine**; die Liste zeigt die ersten fünf. Rot hinterlegte Uhrzeiten sind überfällig – die Uhrzeit ist vorbei, der Termin aber nicht abgehakt. Ein Tipp öffnet den Termin mit Anrufen, Route und Bestätigung.",
      "Wer Teamtermine sehen darf, sieht hier alle Termine des Teams und am Rand das Bild der Person, die hingeht. Alle anderen sehen nur die eigenen.",
    ],
    related: ["termine.seite"],
  },
  "start.umberatung": {
    title: "Umberatung fällig",
    lead: "Kunden, deren Vertrag bald endet – jetzt ist der Moment, noch einmal anzurufen oder vorbeizugehen.",
    body: [
      "Die Liste zeigt Verträge, die in den **nächsten 60 Tagen** enden oder schon ausgelaufen sind. Wer rechtzeitig vorher kommt, kann einen besseren Tarif anbieten, bevor der Kunde in die teure Grundversorgung fällt oder von jemand anderem abgeworben wird.",
      "Die Zahl ist die Anzahl **aller** fälligen Kunden, die Liste zeigt die ersten drei. Ein Tipp öffnet die Kundenliste direkt bei diesem Kunden.",
    ],
    who: "Nur sichtbar, wenn jemand fällig ist und du das Recht „Kundenliste pflegen“ hast (standardmäßig die Geschäftsführung).",
    related: ["kunden.faellig", "kunden.vertragsende"],
  },
  "start.team": {
    title: "Team-Tabelle",
    lead: "Wer im Zeitraum wie viel geschafft hat – eine Zeile je Person.",
    body: [
      "Sortiert wird nach Abschlüssen, bei gleicher Zahl nach Türen. Auf dem iPad und am Rechner stehen alle Spalten nebeneinander, auf kleineren Bildschirmen als Zusammenfassung unter dem Namen.",
    ],
    points: [
      ["Türen / Gespräche / Termine", "Wie oft die Person geklingelt, angetroffen und einen Termin gemacht hat."],
      ["Abschlüsse", "Bestätigte Verträge. Grün, sobald es mindestens einer ist."],
      ["Angetroffen", "Antreffquote: Gespräche ÷ Türen."],
      ["Quote", "Abschlussquote: Abschlüsse ÷ Gespräche."],
    ],
    tip: "Ein Tipp auf den Namen öffnet das Profil der Person mit Serie, Bestwert und Verlauf. Wer vorn liegt, steht in der Rangliste.",
    who: "Nur mit dem Recht Teamauswertung.",
    related: ["kennzahl.antreffquote", "kennzahl.abschlussquote", "rangliste.seite"],
  },
  "start.gruende": {
    title: "Ablehnungsgründe",
    lead: "Warum Leute „nein“ sagen – und was davon am häufigsten vorkommt.",
    body: [
      "Jedes Mal, wenn an der Tür „angetroffen – kein Abschluss“ gewählt wird, tippt man einen Grund an. Hier steht, wie oft welcher Grund im Zeitraum vorkam. Die Prozentzahl ist der Anteil an **allen** Ablehnungen; die sechs häufigsten stehen einzeln, der Rest ist unter „weitere“ zusammengefasst.",
      "So erkennst du, woran es hakt: Sagen viele „zufrieden mit dem Anbieter“, hilft das Preisargument aus dem Tarifvergleich. Sagen viele „Vertrag läuft noch“, lohnt sich ein Termin kurz vor dem Vertragsende.",
    ],
    tip: "Welche Gründe es gibt, ändert die Geschäftsführung unter Einstellungen › Ablehnungsgründe.",
    related: ["verw.gruende"],
  },
  "start.gebiete": {
    title: "Gebiete (Überblick)",
    lead: "Die Gebiete, die gerade in Arbeit oder noch offen sind – die mit dem teuersten Grundversorger zuerst.",
    body: [
      "Der **Ring** zeigt den Fortschritt in Prozent, darunter steht, wer zuständig ist, wie viele Türen schon bearbeitet sind und wie viele Abschlüsse bisher herauskamen. Die **Plakette** rechts bewertet den örtlichen Grundversorger von „sehr günstig“ bis „sehr teuer“.",
      "Fertige Gebiete stehen hier nicht mehr. Der Verweis oben rechts zeigt, wie viele Gebiete **keiner Person zugeteilt** sind – die liegen brach, bis jemand sie bekommt.",
    ],
    tip: "Teuer heißt: Hier lohnt das Klingeln am meisten, weil das Wechselargument am stärksten ist.",
    who: "Nur mit Teamauswertung.",
    related: ["preise.bewertung", "gebiete.seite"],
  },
  "start.versorger": {
    title: "Teuerster Grundversorger",
    lead: "Das offene Gebiet, in dem der örtliche Grundversorger am meisten kostet.",
    body: [
      "Der **Grundversorger** ist der Anbieter, bei dem jeder Haushalt landet, der nie einen Vertrag abgeschlossen hat. Er ist meist deutlich teurer als ein Neukundentarif. Je höher sein Preis, desto mehr spart ein Wechsel – und desto leichter ist das Gespräch.",
      "Angezeigt werden Arbeitspreis, Grundpreis und Jahreskosten für Strom und Gas, dazu die Bewertung gegenüber dem Bundesschnitt. Fehlt der Preis, führt „Preis vom Preisblatt eintragen“ direkt in die Energiekarte.",
    ],
    related: ["preise.bewertung", "preise.seite"],
  },
  "start.kontakte": {
    title: "Kontakte",
    lead: "Die letzten Türen im Zeitraum – wer wo war und was dabei herauskam.",
    body: [
      "Das Zeichen links zeigt das Ergebnis: **grüner Haken** = Abschluss, **Kalender** = Termin, **Tür** = niemand da, sonst das Symbol des Ablehnungsgrunds. Darunter stehen Adresse, wer es erfasst hat (bei der Teamansicht), der Grund samt Notiz, das Produkt, das Gebiet und der Zeitpunkt.",
      "Die Zahl neben der Überschrift zählt **alle** Türen im Zeitraum. Die Liste zeigt nur die letzten 40, und „… weitere“ unter der Liste klappt den Rest davon auf.",
    ],
    tip: "Hier sind keine Kundendaten: An der Tür trägt die App nur Adresse und Ergebnis ein. Name und Rufnummer des Kunden gehören in den Tarifrechner.",
  },
  "start.offene-auftraege": {
    title: "Offener Auftrag",
    lead: "Ein Vertrag, der im Tarifrechner begonnen, aber noch nicht bestätigt wurde.",
    body: [
      "Wenn du an der Tür **Auftrag starten** drückst, merkt sich die App den Auftrag vor und öffnet den Tarifrechner des Partners. Dort wird der Vertrag aufgenommen und unterschrieben. Erst wenn du danach hier **Abschluss bestätigen** tippst, zählt er als Abschluss – in den Zahlen, im Feed und in den Zielen.",
      "Kommst du aus dem Tarifrechner zurück, fragt die App von selbst nach. Schließt du das Blatt nur, bleibt der Auftrag stehen und wartet – **Tarifrechner öffnen** setzt die Erfassung fort, **Nicht zustande gekommen** verwirft ihn.",
    ],
    tip: "Auch ohne Netz geht das: Bestätigen und Abbrechen werden auf dem Gerät vorgemerkt und gesendet, sobald wieder Empfang da ist. Doppeltes Bestätigen erzeugt keinen zweiten Verkauf.",
    related: ["arbeit.auftrag"],
  },

  /* ------------------------------- Termine ------------------------------- */

  "termine.seite": {
    title: "Termine",
    lead: "Die Folgebesuche, die du an der Tür vereinbart hast – dein Rückweg durch den Tag.",
    body: [
      "Offene Termine stehen nach Tagen geordnet (**Heute**, **Morgen**, dann Wochentag und Datum). **Überfällige** stehen ganz oben in Rot. Rechts in jeder Zeile rufst du mit einem Tipp an (wenn eine Rufnummer eingetragen ist) und hakst mit dem Haken ab.",
      "Ein Tipp auf die Zeile öffnet das Blatt: **Anrufen**, **Route** (Navigation zur Adresse), **An der Tür öffnen** (springt in den Arbeitsmodus an genau dieses Haus und diese Klingel) und – für eigene, noch kommende Termine mit Rufnummer – die **Terminbestätigung** per WhatsApp oder SMS.",
      "Was „heute“ ist, entscheidet die Uhr deines Geräts, nicht die des Servers: Vor der Tür zählt die Uhr an der Wand.",
    ],
    steps: [
      "Termin an der Tür vereinbaren (mit Uhrzeit, Name und Rufnummer sind optional).",
      "Direkt danach dem Kunden die Bestätigung schicken, solange er noch da ist.",
      "Am Tag des Termins hier anrufen oder die Route öffnen.",
      "Nach dem Besuch abhaken – der Termin wandert zu „Erledigt“.",
    ],
    tip: "Schalte unter Einstellungen › Mitteilungen die Terminerinnerung ein: Etwa 15 Minuten vorher meldet sich die App, auch bei geschlossener App.",
    who: "Wer Teamtermine sehen darf, sieht alle Termine des Teams und wer hingeht. Alle anderen sehen nur die eigenen.",
    related: ["termine.ueberfaellig", "termine.erledigt", "termine.bestaetigung"],
  },
  "termine.ueberfaellig": {
    title: "Überfällig",
    lead: "Die Uhrzeit des Termins ist vorbei, aber er wurde nicht abgehakt.",
    body: [
      "Überfällige Termine stehen immer ganz oben, egal von welchem Tag. Entweder warst du dort – dann hake den Termin ab. Oder er hat nicht stattgefunden – dann ruf an und vereinbare einen neuen, damit der Kunde nicht verloren geht.",
    ],
    tip: "In der Übersicht zeigt das Profil unter „Nachfassen“, wie viele der fälligen Termine du abgehakt hast.",
    related: ["start.profil"],
  },
  "termine.erledigt": {
    title: "Erledigt",
    lead: "Abgehakte Termine – zum Nachschlagen oder, falls du dich vertippt hast, zum Wiederöffnen.",
    body: [
      "Der Rückgängig-Pfeil rechts öffnet einen Termin wieder. Dabei sinkt auch der Fortschritt in den Erfolgen („erledigte Termine“) wieder, denn dort zählt nur, was wirklich erledigt ist.",
    ],
    related: ["erfolge.seite"],
  },
  "termine.bestaetigung": {
    title: "Termin bestätigen",
    lead: "Eine fertige Nachricht an den Kunden, die dein Handy per WhatsApp oder SMS verschickt.",
    body: [
      "In dem Text stehen Anrede, Wochentag, Datum und Uhrzeit des Termins, dein Name, dein Team und ein Link zu deiner digitalen Visitenkarte – so sieht der Kunde schon im Chat, **wer** kommt. Ein Tipp öffnet WhatsApp oder die Nachrichten-App mit dem Text; vor dem Senden kannst du ihn dort noch ändern.",
      "Gesendet wird vom **eigenen Handy**. Die App verschickt nichts selbst und braucht dafür auch keinen Dienst. „Frau Müller“ oder „Familie Schmidt“ stehen in der Anrede; steht nur ein Nachname vom Klingelschild da, lässt die App ihn weg – das klänge schroff. Am selben Tag heißt es „heute“, sonst mit Wochentag und Datum.",
    ],
    tip: "Rufnummern mit 0 am Anfang gelten als deutsche Nummern (+49). Auch „+49 (0)171 …“ wird richtig gelesen.",
    who: "Nur für deine eigenen, offenen und noch nicht vorbeigegangenen Termine. Die Geschäftsführung bestätigt keine Termine im Namen anderer.",
    related: ["profil.visitenkarte"],
  },
} satisfies Record<string, HelpTopic>;
