import type { HelpTopic } from "./types";

/*
 * Bereich "Kunden, Tarife und Preise": die Kundenliste mit Vertragsende, der
 * Tarifvergleich und die Energiepreise (Karte). Regeln stehen in
 * src/lib/customers.ts und contracts.ts (Kunden), tariff-compare.ts
 * (Vergleich) sowie energy/rating.ts, energy/manual.ts und price-story.ts.
 */
export const KUNDEN = {
  /* -------------------------------- Kunden ------------------------------- */

  "kunden.seite": {
    title: "Kunden",
    lead: "Jeder Abschluss des Teams mit dem Kunden dahinter – und die Erinnerung, ihn anzurufen, wenn sein Vertrag ausläuft.",
    body: [
      "An der Tür nimmt die App **bewusst keine Kundendaten** auf; die gehören in den Tarifrechner des Partners. Hier trägt die Geschäftsführung Name, Telefonnummer und Vertragslaufzeit **nachträglich aus dem Buchungsportal** ein.",
      "Warum? Läuft ein Vertrag aus, kann der Kunde wechseln – genau dann soll ihn das Team **wieder anrufen oder besuchen** und neu beraten (**Umberatung**). Damit das niemand verpasst, erscheint er rechtzeitig vorher unter „Fällig“.",
      "Drei Ansichten: **Fällig** (jetzt zu tun), **Ohne Kunde** (noch zuzuordnen) und **Alle**. Oben zeigt die Zeile, wie viele Aufträge es gibt. Mit **Export** lädst du die ganze Liste als Datei herunter.",
    ],
    who: "Die Kundenliste sehen und pflegen alle mit dem Recht „Kundenliste pflegen“ – ab Werk die Geschäftsführung. Weitere Personen bekommen das Recht unter Verwaltung › Rechte.",
    related: ["kunden.faellig", "kunden.offen", "kunden.vertragsende", "kunden.zuordnen"],
  },

  "kunden.faellig": {
    title: "Fällig",
    lead: "Verträge, die bald auslaufen oder schon frei sind – und noch niemand hat den Kunden neu beraten.",
    body: [
      "Ein Kunde steht hier, sobald sein **Vertragsende in den nächsten 60 Tagen** liegt (zwei Monate Vorlauf, Zeit genug, den Wechsel vorzubereiten) oder schon vorbei ist. Ganz oben steht **„Vertrag ausgelaufen“** (rot), darunter **„Endet bald“** – das früheste Ende zuerst.",
      "Jede Zeile hat bis zu zwei Knöpfe: das **Telefon** (wenn eine Nummer eingetragen ist) ruft den Kunden an, der **Haken** markiert ihn als **umberaten**. Danach verschwindet er aus „Fällig“; über „Rückgängig“ in der Meldung holst du ihn zurück. Ein Tipp auf die Zeile öffnet alle Angaben.",
    ],
    tip: "Nur Aufträge mit eingetragenem Vertragsende werden fällig. Fehlt es, steht der Kunde in „Alle“ – dort lässt es sich nachtragen.",
    related: ["kunden.vertragsende", "kunden.zuordnen"],
  },

  "kunden.offen": {
    title: "Ohne Kunde",
    lead: "Abschlüsse, zu denen noch weder Name noch Telefonnummer eingetragen sind.",
    body: [
      "Jeder bestätigte Abschluss steht hier, bis ihm ein Kunde zugeordnet ist: Ein Tipp öffnet den Auftrag, dort trägst du Name, Rufnummer, Lieferbeginn und Laufzeit aus dem Buchungsportal ein. Danach verschwindet er aus dieser Ansicht; mit einem Vertragsende wird er rechtzeitig „Fällig“.",
      "Ist die Ansicht leer, steht dort „Jeder Auftrag hat einen Kunden“.",
    ],
    related: ["kunden.zuordnen", "kunden.faellig"],
  },

  "kunden.vertragsende": {
    title: "Vertragsende",
    lead: "Der letzte Tag des Vertrags – der Block links in der Zeile zeigt ihn auf einen Blick.",
    body: [
      "Der Block zeigt Tag, Monat und Jahr. **Rot** heißt: Der Vertrag ist ausgelaufen. **Kräftige Schrift** heißt: Er endet bald (innerhalb von 60 Tagen). **Grau** heißt: Er läuft noch länger. Ohne Datum steht dort ein Kunden-Symbol, und der Auftrag wird nie fällig.",
      "Berechnet wird das Ende aus **Lieferbeginn plus Laufzeit, einen Tag davor**: Beginn 1.11.2026 mit 12 Monaten endet am 31.10.2027. Gibt es den Tag im letzten Monat nicht, gilt der Monatsletzte – wie bei Fristen nach BGB. Du kannst das Datum von Hand ändern; das Buchungsportal hat das letzte Wort.",
    ],
    tip: "Hat ein Kunde Strom und Gas mit verschiedenen Enden, trägst du das frühere ein.",
    related: ["kunden.faellig", "kunden.zuordnen"],
  },

  "kunden.zuordnen": {
    title: "Kunde zuordnen",
    lead: "Alle Angaben zu einem Auftrag: wer der Kunde ist, wann der Vertrag endet – und ob schon umberaten wurde.",
    body: [
      "Oben stehen **Anrufen** (wenn eine Nummer da ist) und **Route** (öffnet die Navigation zum Haus), darunter der Abschluss und wer verkauft hat. Im Formular trägst du **Kunde**, **Telefon**, die **Kunden- oder Auftragsnummer** aus dem Portal, **Lieferbeginn**, **Laufzeit** und bei Bedarf eine **Notiz** ein.",
      "Das **Vertragsende** füllt sich aus Lieferbeginn und Laufzeit von selbst. Mit dem Schalter **Umberaten** hakst du den Kunden ab: Er ist dann nicht mehr fällig. Änderst du später das Vertragsende, beginnt die Wiedervorlage von vorn – der Kunde wird zum neuen Ende wieder fällig.",
      "**Kundendaten entfernen** löscht Name, Rufnummer und Vertragsdaten dieses Auftrags – der Abschluss selbst und die Zahlen bleiben.",
    ],
    related: ["kunden.vertragsende", "kunden.offen"],
  },

  /* ----------------------------- Tarifvergleich -------------------------- */

  "tarif.vergleich": {
    title: "Tarifvergleich",
    lead: "Was kostet ein Tarif über die ganze Laufzeit wirklich – nicht nur im ersten Jahr, in dem der Bonus glänzt?",
    body: [
      "Portale zeigen meist die Ersparnis im 1. Jahr samt Bonus. Der Bonus wird aber nur **einmal** gezahlt – über zwei Jahre sieht die Reihenfolge oft anders aus. Darum rechnet die App immer über den **ganzen Zeitraum**.",
      "So geht’s: **Sparte** wählen (Strom oder Gas), den **Jahresverbrauch** eintragen (die graue Zahl im Feld ist nur ein typischer Wert zum Orientieren), den **Zeitraum** (Laufzeit oder Preisgarantie des neuen Tarifs), dann den **aktuellen Vertrag** laut Rechnung und die **neuen Tarife** mit Arbeitspreis, Grundpreis und Bonus. Der Knopf „Ergebnis zeigen“ bleibt grau, solange etwas fehlt – darunter steht, was.",
      "Das Ergebnis nennt oben die eine Aussage für den Kunden („Über 2 Jahre sparen Sie …“). Darunter stehen alle Tarife samt aktuellem Vertrag nach Gesamtkosten. Wird ein Tarif nach dem 1. Jahr teurer als der aktuelle Vertrag, steht eine Warnzeile dabei („Im 1. Jahr … günstiger, ab dem 2. Jahr … pro Jahr teurer“).",
    ],
    calc: [
      "Jahreskosten = Grundpreis pro Jahr + Verbrauch × Arbeitspreis ÷ 100",
      "Gesamtkosten = Jahre × Jahreskosten − Bonus (einmal, im 1. Jahr)",
      "Ersparnis = Gesamtkosten aktuell − Gesamtkosten neu",
      "Abschlag = Jahreskosten ÷ 12 (ohne Bonus)",
    ],
    tip: "Ein Vertipper wie „385“ statt „38,5“ ct fällt sofort auf: Die App prüft jede Zeile und zeigt darunter, was der Tarif kostet und spart.",
    who: "Der Vergleich rechnet ganz auf dem Gerät, auch ohne Netz. Preise, Verbrauch und Anbieternamen merkt sich nur dein Gerät – nichts davon geht an den Server, und es werden keine Kundendaten gespeichert.",
    related: ["tarif.aktuell", "tarif.neu", "tarif.ergebnis", "tarif.zeitraum", "tarif.skizze"],
  },

  "tarif.zeitraum": {
    title: "Vergleichszeitraum",
    lead: "Über wie viele Jahre der Vergleich rechnet – ab Werk zwei.",
    body: [
      "Wähle die **Laufzeit** oder die **Preisgarantie** des neuen Tarifs (1 bis 5 Jahre). Im Ergebnis lässt sich der Zeitraum direkt umschalten – genau daran sieht der Kunde, warum ein Bonus im ersten Jahr nicht alles ist.",
      "Gerechnet wird mit **gleichbleibenden Preisen**. Der Grundversorger hat in der Regel keine Preisgarantie, seine Preise können jederzeit steigen.",
    ],
    related: ["tarif.vergleich"],
  },

  "tarif.breakeven": {
    title: "Ab wann günstiger?",
    lead: "Bei welchem Jahresverbrauch ein neuer Tarif günstiger ist als der aktuelle Vertrag – der Satz unter jedem Tarif im Ergebnis.",
    body: [
      "**„günstiger ab ca. 2.100 kWh“**: Der neue Tarif hat den niedrigeren Arbeitspreis. Je mehr der Kunde verbraucht, desto mehr holt er heraus; darunter frisst ein höherer Grundpreis den Vorteil auf.",
      "**„günstiger bis ca. 3.400 kWh“**: Der neue Tarif hat den höheren Arbeitspreis, ist aber etwa durch Bonus oder niedrigeren Grundpreis vorn. Bei wenig Verbrauch lohnt er sich; ab der Grenze wird er teurer.",
      "Dazu gibt es **„bei jedem Verbrauch günstiger“** und **„bei keinem Verbrauch günstiger“**. Mit der Grenze lässt sich dem Kunden sagen, wie sicher die Ersparnis ist, falls er mehr oder weniger verbraucht als angenommen.",
    ],
    calc: ["Grenze = (Jahre × (Grundpreis alt − neu) + Bonus neu − Bonus alt) ÷ (Jahre × (Arbeitspreis neu − alt) ÷ 100)"],
    related: ["tarif.vergleich", "tarif.ergebnis"],
  },

  "tarif.skizze": {
    title: "Als Skizze zeigen",
    lead: "Die Rechnung wie auf Papier vor dem Kunden – Zeile für Zeile, am Ende als Bild zum Mitnehmen.",
    body: [
      "„Paper Selling“: Die Skizze baut sich in vier Schritten auf – erst heute, dann der neue Tarif mit Bonus, dann die Ersparnis je Jahr (eingekreist), zuletzt der Abschlag. Ein Tipp aufs Papier oder **Weiter** schreibt die nächste Zeile.",
      "Jede Zahl lässt sich mit dem Taschenrechner nachrechnen. Am Ende teilst du die Skizze als **Bild** (WhatsApp, Nachrichten …) – der Kunde hat die Rechnung danach auf seinem Handy. Das Kreuz oder Escape schließt.",
    ],
    related: ["tarif.vergleich"],
  },

  "tarif.aktuell": {
    title: "Aktueller Vertrag",
    lead: "Was der Kunde jetzt zahlt – die Rechnung, gegen die jeder neue Tarif antritt.",
    body: [
      "Trage **Anbieter** laut Rechnung, **Arbeitspreis** (ct/kWh) und **Grundpreis** ein. Der Grundpreis lässt sich pro **Monat** oder pro **Jahr** angeben: Ein Tipp auf die Einheit („€ pro Monat“) schaltet um und rechnet den Wert gleich mit. Der **Bonus** ist beim aktuellen Vertrag meist 0.",
      "Auf der Seite gibt es zusätzlich ein Feld für die **PLZ des Kunden** – darüber findet die App den **Grundversorger**. Ein Chip mit PLZ und Ort aus deinen Gebieten tut dasselbe mit einem Tipp. Der Knopf „Grundversorger: …“ trägt Anbieter und Preise vom Preisblatt ein. Steht dort „Grundversorger vom Preisblatt – mit der Rechnung prüfen“, sind es die Werte der Energiepreise, nicht die vom Kunden: Gleiche sie mit seiner Rechnung ab.",
    ],
    tip: "Wer noch nie gewechselt hat, ist in der Regel in der Grundversorgung – deren Preise liegen meist deutlich über denen von Neukundentarifen.",
    related: ["tarif.neu", "preise.seite", "tarif.vergleich"],
  },

  "tarif.neu": {
    title: "Neue Tarife",
    lead: "Die Tarife, die du dem Kunden anbietest – einer oder mehrere, nebeneinander verglichen.",
    body: [
      "Im Feld kannst du einen **Tarif aus der Provisionsliste** suchen (die App zeigt nur Namen, nie Provisionen) oder Anbieter und Tarif frei schreiben. „nicht für 2.500 kWh“ unter einem Treffer heißt: Der Tarif gilt für diesen Verbrauch nicht.",
      "**Preise** tippst du immer selbst ein, denn sie hängen vom Netzgebiet ab: Arbeitspreis, Grundpreis und ein einmaliger Bonus. Die App prüft jede Zeile auf typische Vertipper („385“ statt „38,5“ ct) und zeigt darunter, was der Tarif über den Zeitraum kostet und spart.",
      "Die Chips unter den Tarifen fügen weitere hinzu: **+ Tarif** eine leere Zeile, **die Verträge des Gebiets** (wenn für das Gebiet welche hinterlegt sind) und **zuletzt hier verglichene Tarife** mit ihren gemerkten Preisen. Das Gerät merkt sich Preise je PLZ ein halbes Jahr lang. Das X nimmt einen Tarif wieder heraus („Rückgängig“ in der Meldung holt ihn zurück).",
    ],
    tip: "Prüfe gemerkte Preise und die der Gebietsverträge mit dem Portal – Tarifpreise ändern sich.",
    related: ["tarif.aktuell", "tarif.ergebnis", "gebiete.vertraege"],
  },

  "tarif.ergebnis": {
    title: "Das Ergebnis lesen",
    lead: "Eine Aussage für den Kunden – und darunter alle Tarife nach Gesamtkosten.",
    body: [
      "Oben steht, was der Kunde über den Zeitraum spart („Über 2 Jahre sparen Sie 109,20 €“) und mit welchem Tarif. Ist kein neuer Tarif günstiger, steht dort „Ihr aktueller Vertrag bleibt am günstigsten“ und wie viel mehr der beste neue kostet. **Bisher** und **Neu** sind die Gesamtkosten beider.",
      "Die Liste ordnet alle Tarife samt aktuellem Vertrag (Plakette **Aktuell**) nach Gesamtkosten. Je Tarif: **spart …** oder **… teurer**, die Grenze **„günstiger ab/bis ca. … kWh“**, das **1. Jahr** (mit Bonus), das **Folgejahr** (ohne Bonus) und der monatliche **Abschlag**. Wird ein Tarif nach dem 1. Jahr teurer als der aktuelle Vertrag, warnt eine Zeile davor.",
      "Mit den Knöpfen **1 Jahr / 2 Jahre / 3 Jahre** schaltest du den Zeitraum direkt um – daran sieht der Kunde, warum ein Bonus im 1. Jahr nicht alles ist. **Als Skizze zeigen** schreibt dieselbe Rechnung Schritt für Schritt aufs Papier.",
    ],
    tip: "Gerechnet wird mit gleichbleibenden Preisen. Der Grundversorger hat meist keine Preisgarantie – seine Preise können jederzeit steigen.",
    related: ["tarif.breakeven", "tarif.skizze", "tarif.zeitraum"],
  },

  /* ----------------------------- Energiepreise --------------------------- */

  "preise.seite": {
    title: "Energiepreise",
    lead: "Was Grundversorger in deinen Orten verlangen – je teurer, desto kräftiger das Grün: Dort lohnt das Klingeln.",
    body: [
      "Jeder Punkt ist ein Ort (PLZ) mit dem Preis seines Grundversorgers. Oben links wählst du **Strom** oder **Gas**. Die **Farbe** zeigt, wie teuer der Ort im Vergleich zum Bundesschnitt ist – von grau (sehr günstig, kaum Wechselargument) bis tiefgrün (sehr teuer, starkes Argument). Die Skala steht unten links.",
      "Grundlage ist ein **Musterhaushalt** mit 3.500 kWh Strom bzw. 15.000 kWh Gas im Jahr: Aus Arbeitspreis und Grundpreis ergeben sich die **Jahreskosten**, und die werden mit dem **Bundesschnitt** verglichen. Je weiter ein Ort vom Schnitt entfernt ist, desto größer der Punkt. Ein Tipp auf einen Punkt oder eine Zeile öffnet den Ort mit allen Preisen.",
    ],
    points: [
      ["Bundesschnitt", "Der Vergleichswert: Jahreskosten des Musterhaushalts beim Durchschnitt der Grundversorgung. Die Geschäftsführung kann ihn in den Einstellungen ändern."],
      ["Orte", "Wie viele Orte einen Preis haben. Für die Geschäftsführung steht dort auch, wie viele noch ohne Preis sind."],
      ["Ohne Preis", "Orte deiner Gebiete, für die noch kein Preis hinterlegt ist – nur sichtbar für alle, die Preise pflegen dürfen, damit sie die Lücken füllen."],
      ["Teuerste Orte", "Die Orte nach Jahreskosten, die teuersten zuerst. „prüfen“ dahinter heißt: Der Preis ist älter als ein halbes Jahr."],
      ["Stand", "Wann die Tagesquelle zuletzt erfolgreich abgerufen wurde. Ein fehlgeschlagener Abruf ändert keine Preise."],
    ],
    who: "Ansehen darf jeder. Preise eintragen, importieren und löschen darf, wer „Preise pflegen“ darf – ab Werk die Geschäftsführung. Die Tagesquelle abrufen darf, wer „Tagesquelle aktualisieren“ darf.",
    related: ["preise.bewertung", "preise.quellen", "preise.eintragen", "preise.tabelle"],
  },

  "preise.bewertung": {
    title: "Preisbewertung",
    lead: "Fünf Stufen von „sehr günstig“ bis „sehr teuer“ – gemessen am Bundesschnitt, nicht an den anderen Orten.",
    body: [
      "Verglichen werden die **Jahreskosten des Musterhaushalts** mit dem Bundesschnitt. Das ist Absicht: Bei einem Vergleich der eingetragenen Orte untereinander wäre bei wenigen Orten immer einer „sehr teuer“, auch wenn alle günstig sind.",
      "Die Stufen sagen dem Vertrieb, ob sich das Klingeln lohnt:",
    ],
    points: [
      ["sehr günstig", "Ab 8 % unter dem Schnitt – kaum Wechselargument über den Preis."],
      ["günstig", "3 bis unter 8 % unter dem Schnitt – wenig Spielraum beim Preis."],
      ["mittel", "Weniger als 3 % Abstand – ein durchschnittlicher Grundversorger."],
      ["teuer", "3 bis unter 8 % über dem Schnitt – ein gutes Wechselargument."],
      ["sehr teuer", "Ab 8 % über dem Schnitt – ein starkes Wechselargument."],
    ],
    tip: "Die Farbe steigt stetig von grau zu tiefgrün – so lässt sich die Karte auch ohne Farbsehen lesen.",
    related: ["preise.seite", "arbeit.versorger"],
  },

  "preise.bundesschnitt": {
    title: "Bundesschnitt",
    lead: "Der Vergleichswert, an dem jeder Ort gemessen wird: was der Musterhaushalt im Jahr beim durchschnittlichen Grundversorger zahlt.",
    body: [
      "Die Zahl ist ein **Jahresbetrag in Euro** für den Musterhaushalt (3.500 kWh Strom bzw. 15.000 kWh Gas): Arbeitspreis mal Verbrauch plus zwölf Monate Grundpreis. Sie wechselt mit dem Schalter oben links auf der Karte zwischen Strom und Gas.",
      "Liegen die Jahreskosten eines Ortes darüber, ist er teurer als der Schnitt, liegen sie darunter, günstiger. Ab 3 % Abstand ändert sich die Stufe, ab 8 % noch einmal.",
    ],
    tip: "Ab Werk steht dort ein Durchschnittswert der Grundversorgung. Die Geschäftsführung kann ihn in den Einstellungen unter „Energie & Tarif“ anpassen – dann färben sich alle Orte neu.",
    related: ["preise.bewertung", "preise.seite"],
  },

  "preise.quellen": {
    title: "Woher die Preise kommen",
    lead: "Zwei Quellen: eine automatische Tagesquelle und die Preisblätter, die die Geschäftsführung abtippt.",
    body: [
      "Eine Schnittstelle mit echten Grundversorgungstarifen gibt es nicht – die Werte stehen auf dem **Preisblatt** des Versorgers. Die Geschäftsführung tippt sie ab (einzeln oder als Tabelle). Ist eine **Tagesquelle** eingerichtet, holt der Server die Preise täglich automatisch; wer „Tagesquelle aktualisieren“ darf, kann sie auch von Hand abrufen.",
      "Ein **eigener Preis ersetzt** für dieselbe PLZ den Wert der Tagesquelle. Im Ort steht, woher er stammt: „Preisblatt“ oder „Tagesquelle“. Grundversorger ändern ihre Preise ein- bis zweimal im Jahr; darum steht ab einem halben Jahr „prüfen“ dabei.",
    ],
    related: ["preise.seite", "preise.eintragen"],
  },

  "preise.eintragen": {
    title: "Preis eintragen",
    lead: "Den Preis eines Grundversorgers vom Preisblatt abtippen – danach ist jedes Gebiet an diesem Ort bewertet.",
    body: [
      "Trage **PLZ**, **Ort** und den **Grundversorger** ein, dann je Sparte den **Arbeitspreis** in ct/kWh und den **Grundpreis**. Alle Preise **brutto**, so wie auf dem Preisblatt. Den Grundpreis kannst du pro **Monat** oder pro **Jahr** eingeben – je nachdem, wie er auf dem Blatt steht. **Gültig ab** und der **Link zum Preisblatt** sind freiwillig.",
      "Beim Gas kann ein anderer Versorger stehen als beim Strom; bleibt das Feld leer, gilt derselbe. Über **Preisblatt suchen** öffnest du direkt die Suche nach dem Blatt. Beim Speichern sucht die App den Ort auf der Karte; gelingt das nicht, steht er „ohne Kartenpunkt“ in der Liste.",
    ],
    who: "Für alle mit dem Recht „Preise pflegen“ – ab Werk die Geschäftsführung.",
    related: ["preise.seite", "preise.tabelle"],
  },

  "preise.tabelle": {
    title: "Preise als Tabelle",
    lead: "Viele Orte auf einmal: Vorlage laden, in Excel oder Google Tabellen ausfüllen, wieder einfügen.",
    steps: [
      "**Vorlage laden** (CSV). Gebiete ohne Preis stehen schon drin.",
      "**Preise ergänzen**: ct/kWh und € pro Monat, brutto. Leere Zeilen werden übersprungen.",
      "**Hier einfügen**: die Zellen kopieren und einfügen oder die CSV-Datei wählen. Excel-Dateien erst als CSV speichern.",
    ],
    body: [
      "Du findest die Funktion im Menü oben rechts („Preise verwalten“ › Tabelle importieren). Die **Vorschau** zeigt, was übernommen wird – mit denselben Prüfungen wie beim Speichern: Was die Vorschau als gut zeigt, wird auch gespeichert. Zeilen, die schon einen Preis haben, werden überschrieben; Zeilen mit Fehler zeigen, was zu ändern ist.",
    ],
    who: "Für alle mit dem Recht „Preise pflegen“ – ab Werk die Geschäftsführung.",
    related: ["preise.eintragen", "preise.seite"],
  },

  "preise.story": {
    title: "Preisentwicklung",
    lead: "Ein Bild zum Reden an der Tür: wie sich Strom und Gas für Haushalte entwickelt haben und was Abwarten kostet.",
    body: [
      "Das Blatt ist wie ein Verkaufsgespräch aufgebaut, von oben nach unten: **Anker** („Strom kostet heute so viel wie vor 20 Jahren das Vielfache“) mit dem Verlauf, **Häufigkeit** (in wie vielen Jahren es teurer wurde – jedes Kästchen ein Jahr), **Dringlichkeit** (was die Grundversorger gerade angekündigt haben), **Verlustangst** (was Abwarten dem Musterhaushalt im Jahr kostet) und **sozialer Beweis** (wie viele Haushalte schon gewechselt haben).",
      "Mit den Chips „Ein Haushalt wie Ihrer“ stellst du die Haushaltsgröße ein. Der Bildschirm gehört dem Kunden: Es stehen **nur bundesweite Zahlen** darin, keine Kundendaten und keine Provisionen. Jede Zahl hat eine **Quelle und einen Stand** (unten und im Untertitel) – an der Tür hält nur, was sich nachprüfen lässt.",
    ],
    tip: "Das Blatt funktioniert auch ohne Netz.",
    related: ["tarif.vergleich", "preise.seite"],
  },
} satisfies Record<string, HelpTopic>;
