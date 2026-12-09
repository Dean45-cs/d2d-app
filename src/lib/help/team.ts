import type { HelpTopic } from "./types";

/*
 * Bereich "Team": der Feed, die Rangliste und die Erfolge. Die Regeln stehen
 * in src/lib/ranking.ts (Plaetze, Quoten, Meilensteine), levels.ts
 * (Abzeichen, Tagesziele) und community.ts (Feed, Abos).
 */
export const TEAM = {
  "team.feed": {
    title: "Team-Feed",
    lead: "Das schwarze Brett des Teams: Abschlüsse erscheinen hier von selbst, dazu Nachrichten, Glückwünsche und Herzen.",
    body: [
      "Jeder dokumentierte **Abschluss** wird zu einem Beitrag – mit Produkt (Strom, Gas oder beides) und Gebiet, ohne Namen oder Adresse des Kunden. Auch jede **Beförderung** erscheint hier, mit den Worten der Geschäftsführung.",
      "Eigene Beiträge schreibst du oben in das Feld „Nachricht ans Team“ (bis 500 Zeichen). Unter jedem Beitrag kannst du mit dem **Herz** reagieren oder **kommentieren** (bis 300 Zeichen). Unter Abschlüssen und Beförderungen anderer gibt es Schnellantworten wie „Glückwunsch!“ zum Antippen.",
    ],
    points: [
      ["Alle", "Alles, was im Team passiert."],
      ["Abonniert", "Nur du selbst und die Leute, die du abonniert hast."],
      ["Plakette „Nr. 25“", "Runde Abschlüsse (5, 10, 25, 50 …) bekommen eine grüne Plakette. Der erste heißt „Erster“ – bei dir „Dein erster“."],
    ],
    tip: "Ein Tipp auf Namen oder Bild öffnet das Profil. Ein Tipp auf die Uhrzeit öffnet den einzelnen Beitrag.",
    who: "Alle im Team lesen und schreiben. Eigene Beiträge löschst du über das Menü am Beitrag. **Abschlüsse** lassen sich nicht löschen. Wer den Feed moderieren darf, kann fremde Beiträge und Kommentare entfernen.",
    related: ["team.woche", "team.abonnieren", "team.push"],
  },

  "team.woche": {
    title: "Diese Woche",
    lead: "Die kleine Rangliste der letzten sieben Tage – damit der Feed anspornt.",
    body: [
      "Gezählt werden **Abschlüsse** der letzten 7 Tage (heute eingeschlossen). Es stehen die besten fünf mit mindestens einem Abschluss in der Liste; wer gleich viele hat, teilt sich den Platz.",
      "Darunter steht ein Satz, wie weit es bis zum nächsten Platz ist – oder wie groß dein Vorsprung ist. Auf dem Handy ersetzt eine Zeile über dem Feed die Spalte: Ein Tipp darauf öffnet die ganze Rangliste.",
    ],
    related: ["rangliste.seite", "rangliste.platz"],
  },

  "team.abonnieren": {
    title: "Abonnieren",
    lead: "Wer jemanden abonniert, bekommt Bescheid, wenn die Person einen Vertrag macht – und sieht ihre Beiträge im Feed unter „Abonniert“.",
    body: [
      "Abonnieren ist **keine Freundschaftsanfrage**: Die andere Person muss nichts bestätigen. Sie erfährt nur, dass du ihr folgst, und sieht dich in ihrer Liste der Abonnenten.",
      "Die Vorschläge zeigen Kolleginnen und Kollegen, die du noch nicht abonniert hast, geordnet nach den meisten Abschlüssen der letzten 30 Tage.",
    ],
    tip: "Die Push-Nachricht bei einem fremden Abschluss kommt nur, wenn du die Person abonniert hast und Push an ist. Wofür du Push bekommst, stellst du unter Einstellungen › Mitteilungen ein.",
    related: ["team.feed", "team.push", "profil.abos"],
  },

  "team.push": {
    title: "Abschlüsse als Push",
    lead: "Eine Nachricht aufs Handy, wenn jemand, den du abonniert hast, einen Vertrag macht – auch wenn die App zu ist.",
    body: [
      "Mit **Einschalten** erlaubt dieses Gerät Mitteilungen von der App. Danach kommen sie auch bei Kommentaren zu deinen Beiträgen, neuen Abonnenten, Terminerinnerungen und Funk-Nachrichten im Arbeitsmodus – und für Führungskräfte, wenn jemand aus dem Team bereit für den nächsten Rang ist. Jede Art lässt sich einzeln abstellen.",
      "Auf dem iPhone kommen Push-Nachrichten nur, wenn die App auf dem **Home-Bildschirm** liegt (Teilen → „Zum Home-Bildschirm“). Der Hinweis lässt sich mit dem **X** wegtippen; unter Einstellungen › Mitteilungen holst du ihn zurück und stellst Push jederzeit ein oder aus.",
    ],
    related: ["team.abonnieren", "team.feed"],
  },

  /* ------------------------------ Rangliste ------------------------------ */

  "rangliste.seite": {
    title: "Rangliste",
    lead: "Wo du im Team stehst – je Kennzahl und Zeitraum. Verglichen wird nur, was fair vergleichbar ist.",
    body: [
      "Oben wählst du den **Zeitraum** (Heute, 7 Tage, 30 Tage oder Gesamt) und die **Kennzahl**: Abschlüsse, Termine, Türen, Abschlussquote oder Antreffquote. Die Liste ordnet sich neu; deine Zeile ist hervorgehoben.",
      "**Gleiche Werte teilen sich den Platz** (1, 2, 2, 4). Bei Quoten gilt eine Mindestmenge, sonst führte, wer einmal Glück hatte: Die Abschlussquote zählt ab **5 Gesprächen**, die Antreffquote ab **20 Türen**. Wer darunter bleibt, steht ohne Platz am Ende und sieht, wie viel noch fehlt.",
      "Am Zeilenende zeigt ein kleiner Pfeil, wie viele **Plätze** du gegenüber dem Zeitraum davor gewonnen (↑) oder verloren (↓) hast – gestern, Vorwoche oder Vormonat. Bei „Gesamt“ gibt es keinen Vergleich.",
      "Haben im Zeitraum alle noch null (morgens um acht, am Montag), gibt es noch keine Plätze – dann ist Platz 1 frei.",
    ],
    points: [
      ["Wer zählt", "Der Vertrieb immer. Die Geschäftsführung nur, wenn sie im Zeitraum selbst an Türen war."],
      ["Ø", "Der Team-Schnitt unter der Liste. Bei Quoten ist er über alle Türen gerechnet, nicht als Mittel der einzelnen Quoten."],
      ["Zeile", "Rang, Name und darunter Position, Türen und Abschlüsse im Zeitraum."],
    ],
    tip: "Ein Tipp auf eine Zeile öffnet das Profil der Person.",
    related: ["rangliste.platz", "rangliste.team", "rangliste.direkt", "kennzahl.abschlussquote"],
  },

  "rangliste.platz": {
    title: "Dein Platz",
    lead: "Dein Rang in der gewählten Kennzahl – und was dir zum nächsten Platz fehlt.",
    body: [
      "Links steht dein Platz („3. von 12“) – gezählt werden alle, die im Zeitraum einen Platz haben. Rechts steht dein Wert in der Kennzahl.",
      "Darunter siehst du, ob du **Plätze gutgemacht** hast. Der Satz am Ende sagt dir, was zum Überholen fehlt („Noch 2 Abschlüsse und du überholst Mia“) – oder wie groß dein Vorsprung ist, wenn du vorn liegst.",
      "Bist du bei einer Quote noch unter der Mindestmenge, steht dort, ab wann du zählst.",
    ],
    related: ["rangliste.seite", "rangliste.team"],
  },

  "rangliste.team": {
    title: "Du und das Team",
    lead: "Jede Kennzahl als Balken: du gegen den Schnitt des Teams und die Besten.",
    body: [
      "Der **Balken** zeigt deinen Wert, der dunkle **Strich** darüber den Team-Schnitt. Darunter stehen Ø und der Beste („Top“); neben dem Namen der Kennzahl steht dein Platz.",
      "Die Skala richtet sich nach dem größten der drei Werte – so siehst du auf einen Blick, wo du vorn liegst und wo nicht. Der Strich ist zusätzlich zur Farbe da, damit man es auch ohne Farbsehen erkennt.",
    ],
    related: ["rangliste.seite", "rangliste.direkt"],
  },

  "rangliste.direkt": {
    title: "Direktvergleich",
    lead: "Du gegen eine Person, Kennzahl für Kennzahl – wer vorn liegt, bekommt den Haken.",
    body: [
      "Vorgewählt ist, wer **direkt vor dir** steht – dort ist der Abstand am kleinsten. Über die Auswahl rechts oben kannst du jede andere Person im Team wählen.",
      "Jede Zeile vergleicht eine Kennzahl; wer mehr hat, steht fett und mit Haken. Gleichstand oder eine Quote ohne genug Daten zählt für niemanden. Unten steht das Ergebnis, etwa „Du liegst 3 : 2 vorn“.",
    ],
    related: ["rangliste.seite", "rangliste.team"],
  },

  /* -------------------------------- Erfolge ------------------------------ */

  "erfolge.seite": {
    title: "Erfolge",
    lead: "Dein Tag in Ringen, dein Rang und deine Abzeichen – alles, was du bisher geschafft hast.",
    body: [
      "Oben links stehen deine **Tagesziele**, daneben (wenn du Berater bist) dein **Rang** mit dem Weg zur nächsten Stufe. Darunter sammelst du **Abzeichen** für Meilensteine über viele Touren.",
      "Es gibt keine Erfahrungspunkte und keine Level: Wer vorn liegt, zeigt die Rangliste, wohin es geht, die Karriereleiter.",
    ],
    related: ["erfolge.heute", "erfolge.abzeichen", "karriere.seite"],
  },

  "erfolge.heute": {
    title: "Tagesziele",
    lead: "Drei Ringe für heute: Türen, Gespräche und Abschluss. Ist ein Ring zu, ist das Ziel geschafft.",
    body: [
      "Gezählt wird, was **du heute** dokumentiert hast (deutscher Kalendertag, von 0 bis 24 Uhr). Der äußere Ring sind **Türen**, der mittlere **Gespräche**, der innere der **Abschluss**. Darunter steht, wie viele Ziele schon erreicht sind.",
      "Vorgegeben sind 20 Türen, 5 Gespräche und 1 Abschluss. Die Ziele ändert jede Person für sich selbst unter Einstellungen › Ziele – sie gelten nur auf diesem Gerät und verändern keine Zahlen im Team.",
    ],
    related: ["ziele.tagesziele", "kennzahl.tueren", "kennzahl.gespraeche"],
  },

  "erfolge.abzeichen": {
    title: "Abzeichen",
    lead: "Medaillen für Meilensteine – von der ersten Tür bis zur Vertriebslegende. Nur gezählt wird, was du in der App dokumentiert hast.",
    body: [
      "Die Abzeichen gibt es in fünf **Stufen**: Bronze (leicht), Silber (mittel), Gold (anspruchsvoll), Platin (schwer) und Diamant (sehr schwer). Eine Stufe ist eine redaktionelle Einschätzung der Schwierigkeit, kein Branchenwert.",
      "**Erreicht** sind sie geprägt im Metall der Stufe. **Offen** sind sie leere Rohlinge mit einem Ring, der den Fortschritt zeigt. Das oberste „Nächstes“ ist das Abzeichen, das dir am nächsten ist – ein Tipp zeigt, was genau fehlt. Die Chips filtern nach Stufe.",
      "Abzeichen gibt es für Türen, Gespräche, Termine, Abschlüsse, Strom, Gas, Kombi-Abschlüsse („Beides“), erledigte Termine, aktive Tage, Abschlusstage und den besten Tag. Rückwirkend zählen alle Besuche, die du je erfasst hast.",
    ],
    points: [
      ["Aktive Tage", "Tage, an denen du mindestens einen Besuch erfasst hast – Pausen sind erlaubt."],
      ["Abschlusstage", "Tage mit mindestens einem Abschluss; sie müssen nicht aufeinanderfolgen."],
      ["Erledigte Termine", "Vereinbarte Termine, die du abgehakt hast – ein Abschluss ist dafür nicht nötig."],
    ],
    tip: "Abzeichen sind nicht dasselbe wie die Meilensteine im Profil: Die Meilensteine zählen nur Abschlüsse insgesamt.",
    related: ["profil.meilensteine", "erfolge.heute"],
  },
} satisfies Record<string, HelpTopic>;
