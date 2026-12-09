import type { HelpTopic } from "./types";

/*
 * Arbeitsmodus: Schicht, Tuer-Liste, die vier Ergebnisse, Haus und Klingeln,
 * Karte, Team und Funk. Regeln: src/lib/work.ts, src/lib/work-model.ts,
 * src/lib/doors.ts, src/app/(app)/tour/*, src/app/(arbeit)/arbeit/*.
 */
export const ARBEIT = {
  "arbeit.seite": {
    title: "Der Arbeitsmodus",
    lead: "Der eine Ort für die Tür: Straße wählen, klingeln, Ergebnis eintragen – mehr nicht.",
    body: [
      "Oben steht die **Schichtleiste** mit deinem Stand und dem Team. Darunter die **Türen der Straße** als Liste (auf dem iPad auf Wunsch als Karte). Unten, im Daumenbereich, liegen die **vier Ergebnisse**. Alles andere – Haus bearbeiten, Tarife vergleichen, Visitenkarte zeigen – liegt hinter einem Tipp.",
      "Du musst nichts starten: Die **Schicht beginnt von selbst** mit der ersten Tür und endet, wenn du sie beendest. Jeder Eintrag wird sofort gespeichert und lässt sich zurücknehmen. Ohne Netz merkt sich die App alles auf dem Gerät und sendet es später.",
    ],
    steps: [
      "Straße wählen (Tipp auf den Straßennamen) oder „In meiner Nähe“ antippen.",
      "Tür in der Liste antippen – sie ist dann gewählt.",
      "Klingeln. Danach eines der vier Ergebnisse unten antippen.",
      "Weiter zur nächsten Tür. Fertig? Menü ⋯ › Schicht beenden.",
    ],
    tip: "Oben links bringt „App“ dich zurück zur Übersicht – die Schicht läuft dabei weiter.",
    related: ["arbeit.schicht", "arbeit.liste", "arbeit.ergebnisse", "arbeit.leiste", "arbeit.werkzeuge", "arbeit.karte"],
  },
  "arbeit.schicht": {
    title: "Schicht",
    lead: "Die Zeit, in der du draußen bist – von der ersten Tür bis zum Beenden.",
    body: [
      "Die Schicht beginnt **von selbst mit der ersten erfassten Tür**. Ein nachgetragener Offline-Eintrag, der länger als 15 Minuten her ist, startet keine Schicht. Beenden kannst du jederzeit über **⋯ › Schicht beenden** oder unten in „Mein Stand“. Danach folgt die Bilanz.",
      "Eine **Pause** hält die Uhr an (⋯ › Pause, danach „Pause beenden“). Pausenzeit zählt nicht als Arbeitszeit und fließt nicht ins Tempo ein. Im Team stehst du in der Zeit als „Pause“.",
      "Vergisst du das Beenden, ist das kein Problem: Gibt es **3 Stunden lang kein Lebenszeichen** (weder eine Tür noch den automatischen Abgleich der geöffneten App), endet die Schicht zum Zeitpunkt des letzten Lebenszeichens – nicht erst später.",
    ],
    tip: "Hast du an einem Tag mehrere Schichten, zeigt „Mein Stand“ oben zusätzlich „heute gesamt“.",
    related: ["arbeit.stand", "arbeit.bilanz", "arbeit.leiste"],
  },
  "arbeit.leiste": {
    title: "Schichtleiste",
    lead: "Die Leiste oben, die immer da ist: dein Stand, das Team, das Menü.",
    points: [
      ["App", "Zurück zur Übersicht. Die Schicht läuft weiter."],
      ["Abschlüsse · Platz", "Der Ring zeigt deine Abschlüsse von heute im Verhältnis zum Tagesziel; daneben die Zahl und, sobald du heute abgeschlossen hast, dein Platz im Team. Während der Pause steht dort „Pause“. Ein Tipp öffnet „Mein Stand“."],
      ["Gesichter", "Wer aus dem Team gerade draußen ist (bis zu drei, dahinter „+2“). Ein Tipp öffnet das Team. Die Zahl im dunklen Kreis sind neue Abschlüsse und Funknachrichten, die du noch nicht gesehen hast."],
      ["⋯", "Mein Stand, Pause und Schicht beenden."],
    ],
    body: [
      "Neues aus dem Team erscheint **kurz unter der Leiste** (etwa sieben Sekunden): ein Abschluss, eine Funknachricht oder „Platz 2 bei den Abschlüssen heute“, wenn du einen Platz gutgemacht hast. Ein Tipp öffnet die Stelle, an der es steht. Es erscheint bewusst nie als Meldung unten, damit das „Rückgängig“ der Tür nicht verdrängt wird.",
    ],
    related: ["arbeit.stand", "arbeit.team", "arbeit.tagesziele"],
  },
  "arbeit.stand": {
    title: "Mein Stand",
    lead: "Wie gut läuft es? Dein Tag in einem Blatt – verglichen mit deinem eigenen Schnitt.",
    body: [
      "Oben stehen die **vier Zahlen des Tages**: Türen, Gespräche, Termine und Abschlüsse – seit Mitternacht, über alle Schichten. Die Überschrift nennt die Dauer der laufenden Schicht (Stunden:Minuten).",
      "Darunter folgen die laufende Schicht mit **Tempo**, die **Quoten**, die **Tagesziele**, dein **Platz im Team** und – wenn genug Daten da sind – dein **Schnitt je Arbeitstag**. „Pause“ und „Beenden“ liegen unten im Blatt.",
    ],
    related: ["arbeit.tempo", "arbeit.tagesziele", "arbeit.platz", "arbeit.schnitt", "kennzahl.antreffquote", "kennzahl.abschlussquote"],
  },
  "arbeit.tempo": {
    title: "Tempo",
    lead: "Wie viele Türen du pro Stunde schaffst.",
    body: [
      "Gerechnet wird mit der **reinen Arbeitszeit der laufenden Schicht** – Pausen zählen nicht. Unter 15 Minuten steht nur ein Strich, denn zwei Türen in drei Minuten wären „40 je Stunde“ und damit reiner Zufall.",
    ],
    calc: ["Türen der Schicht ÷ Arbeitsstunden"],
    tip: "Tempo ist kein Ziel an sich: Wer schneller klingelt, aber weniger Gespräche führt, wird nicht besser. Es zeigt nur, ob du unterwegs bist oder trödelst.",
  },
  "arbeit.tagesziele": {
    title: "Tagesziele",
    lead: "Was du dir für heute vorgenommen hast – als Balken.",
    body: [
      "Drei Ziele: **Türen**, **Gespräche** und **Abschlüsse**. Der Balken füllt sich mit deinem Stand von heute; ab dem Ziel wird die Zahl blau. Der Ring links oben in der Tür-Ansicht zeigt die **Türen** gegen das Ziel, der Ring in der Schichtleiste die **Abschlüsse**.",
      "Die Zahlen stellst du selbst ein: **Einstellungen › Ziele**. Sie gelten nur für dich und für dieses Gerät, und niemand sonst sieht sie.",
    ],
    related: ["ziele.tagesziele"],
  },
  "arbeit.platz": {
    title: "Platz im Team",
    lead: "Wo du heute bei den Abschlüssen stehst – und was zum nächsten Platz fehlt.",
    body: [
      "Verglichen werden die **Abschlüsse von heute** im ganzen Team. Einen Platz hat nur, wer heute schon mindestens einen Abschluss hat – „Platz 3“ mit null Abschlüssen wäre geschönt. Der Satz darunter sagt dir genau, was fehlt: „Noch 2 Abschlüsse und du überholst Sina (Platz 2).“",
      "„2 von 5“ heißt: Platz 2 unter den fünf Personen, die heute schon etwas abgeschlossen haben. Gleiche Zahlen teilen sich einen Platz.",
    ],
    tip: "Das ist die Tagesrangliste. Die große mit Wochen, Monaten und mehreren Wertungen findest du unter Team › Rangliste.",
    related: ["rangliste.seite"],
  },
  "arbeit.schnitt": {
    title: "Dein Schnitt je Arbeitstag",
    lead: "Wie ein normaler Tag bei dir aussieht – als Maßstab für heute.",
    body: [
      "Berechnet aus deinen **letzten 30 Arbeitstagen** (Tage mit mindestens einer Tür), **ohne heute**. Erst ab drei solchen Tagen wird er angezeigt.",
      "Die Zeile darunter vergleicht ohne Wertung: „heute 4 mehr“, „heute gleichauf“ oder „heute noch 2 bis dahin“. Am Schichtende nutzt die Bilanz diesen Schnitt für ihren Satz.",
    ],
    related: ["arbeit.bilanz"],
  },
  "arbeit.team": {
    title: "Team im Einsatz",
    lead: "Wer gerade draußen ist, wie es bei jedem steht und was heute im Team passiert ist.",
    points: [
      ["Im Einsatz", "Alle mit laufender Schicht. Der grüne Punkt am Bild heißt: gerade aktiv. Dahinter „seit 08:15“ oder „Pause“."],
      ["Heute schon draußen", "Wer heute Türen gemacht hat, aber gerade keine Schicht hat – mit „zuletzt 11:20“."],
      ["Heute im Team", "Alle Abschlüsse und Termine des Tages, der neueste zuerst: wer, welches Produkt (bei Abschlüssen), welches Gebiet, wann."],
    ],
    body: [
      "Hinter dem Namen steht der Platz bei den Abschlüssen, darunter Türen und Abschlüsse von heute. Sortiert wird nach Abschlüssen, dann nach Türen. Oben im Blatt wechselst du zwischen **Live** und dem **Funk**.",
    ],
    related: ["arbeit.funk", "arbeit.platz"],
  },
  "arbeit.funk": {
    title: "Funk",
    lead: "Kurze Nachrichten an alle, die gerade draußen sind – ohne Tippen mit der Tür in der Hand.",
    body: [
      "Die **Sätze zum Antippen** („Mache kurz Pause“, „Straße fertig“, „Brauche Unterstützung“, „Wo seid ihr?“, „Treffpunkt in 10 Min.“, „Starker Tag heute!“) gehen mit einem Tipp sofort raus. Eigene Nachrichten schreibst du unten in das Feld (bis 280 Zeichen).",
      "Der Funk gehört dem **Tag**: Es stehen nur die Nachrichten von heute da, das Team sieht sie alle. Wer gerade eine Schicht hat, bekommt außerdem eine Mitteilung auf das Handy – sofern sie unter Einstellungen › Mitteilungen eingeschaltet ist.",
    ],
    tip: "Funk ist für kurze Absprachen gedacht. Für Beiträge, die bleiben sollen, gibt es den Feed unter Team.",
    related: ["arbeit.team"],
  },
  "arbeit.bilanz": {
    title: "Schichtbilanz",
    lead: "Was die Schicht gebracht hat – ehrlich, nicht überschwänglich.",
    body: [
      "Oben stehen die Dauer und die vier Zahlen **dieser Schicht**. Darunter ein einziger Satz: Er vergleicht den Tag mit deinem **Durchschnittstag** („Mehr Abschlüsse als an deinem Durchschnittstag“), sonst mit deinen **Tageszielen** („2 von 3 Tageszielen erreicht“). Und wenn nichts davon passt, heißt es: „Jede Tür zählt – morgen geht es weiter.“",
      "Dazu kommen Tempo, Antreffquote, Abschlussquote und dein Platz im Team heute. **Fertig** führt zurück zur Übersicht, **Weiterarbeiten** zurück zur Tür – die Schicht ist dann schon beendet; ein neuer Eintrag startet eine neue.",
    ],
    related: ["arbeit.schnitt", "arbeit.tagesziele", "arbeit.tempo"],
  },

  /* ------------------------------ Tuer-Liste ------------------------------ */

  "arbeit.liste": {
    title: "Die Tür-Liste",
    lead: "Alle Hausnummern der Straße – oder alle Klingeln eines Hauses – in einer Tabelle.",
    body: [
      "Links steht fett die **Nummer**, daneben der **Stand in Worten** (zuletzt war … von … wann), rechts das Zeichen des letzten Ergebnisses. Ein **grüner Balken** am linken Rand heißt: Hier gab es irgendwann einen Abschluss – gesperrt ist die Tür dadurch nicht. Rot steht für **gesperrt**.",
      "Ein Tipp **wählt** die Tür aus, die vier Ergebnisse unten beziehen sich dann auf sie. Nichts springt von allein weiter. Bei einem Mehrfamilienhaus öffnet der Tipp stattdessen das Haus mit seinen Klingeln (Pfeil rechts).",
      "Rechts in der Kopfzeile steht, wie weit die Straße ist: „12 von 24 offen“ – oder „Alle 24 angetroffen“.",
    ],
    points: [
      ["Nr. filtern", "Tippe eine Hausnummer, dann zeigt die Liste nur passende Häuser. Enter öffnet das einzige passende Haus. Eine Nummer, die es nicht gibt (etwa 12a), öffnest du mit der Zeile „Nr. 12a öffnen“ – das Haus entsteht, sobald du dort etwas einträgst."],
      ["Fadenkreuz", "Springt zur nächsten offenen Tür in deiner Nähe."],
      ["Nur offene", "Blendet alle Türen aus, an denen schon jemand angetroffen wurde."],
    ],
    related: ["arbeit.staende", "arbeit.offen", "arbeit.nahe", "arbeit.ergebnisse"],
  },
  "arbeit.staende": {
    title: "Stand einer Tür",
    lead: "Was in der Zeile unter der Hausnummer steht – und was die Zeichen bedeuten.",
    points: [
      ["Noch nicht besucht", "An dieser Tür war noch niemand."],
      ["Nicht angetroffen · 2×", "Bisher nur vergeblich geklingelt – so oft. Die Tür bleibt offen."],
      ["Der Grund (z. B. „Kein Interesse“)", "Jemand hat aufgemacht, aber nicht abgeschlossen. Der Grund ist der zuletzt gewählte."],
      ["Termin vereinbart", "Ein Folgebesuch ist ausgemacht. Er steht in den Terminen."],
      ["Abschluss am 12.03.2026", "Hier gab es einen Vertrag. Das Datum steht absichtlich dabei: Vielleicht wohnt dort inzwischen jemand anderes, oder der Vertrag läuft aus."],
      ["Gesperrt", "Hier soll niemand mehr klingeln – siehe „Sperren“."],
    ],
    body: [
      "Die Zeile darunter nennt, **wer** zuletzt da war und **wann** („Alex · gestern 17:40“). So klingelst du nicht doppelt, ohne es zu wissen.",
      "Auf der Karte sind es dieselben Zustände als Kreise: **hohl** = offen, **grau gefüllt** = nochmal, **dunkel** = Termin, **orange** = Abschluss, klein und blass = angetroffen, klein und rot = gesperrt.",
    ],
    related: ["arbeit.offen", "arbeit.sperren"],
  },
  "arbeit.offen": {
    title: "Offen heißt: noch niemand angetroffen",
    lead: "Keine Tür ist je „fertig“ – es gibt nur offene, die du noch nicht erreicht hast.",
    body: [
      "**Offen** ist eine Tür, an der noch niemand aufgemacht hat – entweder noch nie besucht oder bisher nur „nicht da“. Dorthin führt „In meiner Nähe“, und das zählt die Anzeige „12 von 24 offen“.",
      "Aufgemacht hat jemand? Dann gilt die Tür als **angetroffen** – aber nicht als erledigt. Man darf sie wieder erfassen, denn Leute ziehen um und Verträge laufen aus. **Zu** ist nur, was jemand ausdrücklich **sperrt**.",
    ],
    tip: "Mit „Nur offene“ siehst du nur das, was sich noch lohnt – bei einer fast fertigen Straße eine kurze Liste.",
    related: ["arbeit.liste", "arbeit.sperren"],
  },
  "arbeit.nahe": {
    title: "In meiner Nähe",
    lead: "Die nächste offene Tür – gemessen von dem Ort, an dem du gerade stehst.",
    body: [
      "Die App vergleicht deinen Standort mit allen **offenen** Türen der geladenen Gebiete (gesperrte ausgenommen) und springt zur nächsten – auch in eine andere Straße oder ein anderes Gebiet. Alles passiert **auf dem Gerät**, deine Position wird nirgends gespeichert.",
      "Nicht jede Adresse hat auf der Karte einen eigenen Punkt. Fehlt er, schätzt die App die Lage anhand des Nachbarhauses, und die Entfernung bekommt ein **„ca.“**. Das gilt auch, wenn dein Standort selbst ungenau ist (über 50 m).",
      "Steht die gewählte Tür **weit weg** (über 150 m), schlägt die App unter der Liste die nähere vor („Nächste offene Tür · 80 m“). Der Pfeil zeigt den Fußweg, das ✕ blendet den Hinweis aus.",
    ],
    tip: "Die App fragt beim ersten Mal nach dem Standort. Ohne Freigabe oder bei grober Ortung (über 1 km, z. B. am Rechner) bleibt die Funktion aus. Den Hinweis stellst du unter Einstellungen › Arbeitsmodus ab.",
    related: ["arbeit.strasse", "arbeit.liste"],
  },
  "arbeit.strasse": {
    title: "Straße und Gebiet wechseln",
    lead: "Das Blatt „Wo bist du?“ – hier wählst du, wo du heute klingelst.",
    body: [
      "Ganz oben: **Nächste offene Tür** – dieselbe Funktion wie das Fadenkreuz, mit Adresse und Entfernung. Darunter die **Gebiete** (nur wenn du mehr als eines hast), dann die **Straßen**.",
      "Jede Straße zeigt, wie viel noch offen ist („8 von 20 offen“ oder „Alle 20 erledigt“), die Entfernung, wenn dein Standort bekannt ist, und die Abschlüsse dort. Der **Ring** rechts füllt sich mit dem Fortschritt, der **Haken** markiert die aktuelle Straße.",
    ],
    points: [
      ["Nach Nähe", "Die nächste Straße zuerst – nur mit Standort. Die Reihenfolge bleibt stehen, solange das Blatt offen ist, damit Zeilen nicht unter dem Finger wegspringen."],
      ["Reihenfolge", "So, wie sie im Gebiet angelegt sind – meist die Laufroute."],
    ],
    tip: "Ab sieben Straßen erscheint ein Suchfeld. Ist eine Straße fertig, bietet die Tür-Ansicht unten „Weiter: …“ mit der nächsten an.",
    related: ["arbeit.nahe", "gebiete.seite"],
  },
  "arbeit.karte": {
    title: "Karte im Arbeitsmodus",
    lead: "Das Gebiet von oben, jede Tür in ihrem Stand – auf dem iPad im Querformat.",
    body: [
      "Auf dem iPad kannst du zwischen **Liste** und **Karte** wechseln (Knopf „Karte“ in der Kopfzeile bzw. „Liste“ unten). Womit die App startet, stellst du unter Einstellungen › Arbeitsmodus ein. Ein Tipp auf ein Haus öffnet seine Ansicht mit den vier Ergebnissen; „Karte“ oben links bringt dich zurück.",
      "Die **Legende** links unten zählt die Türen der Straße je Stand und ist zugleich ein **Filter**: Tippst du auf „Abschluss“, verschwinden die orangen Kreise, bis du erneut tippst.",
      "Unten steht die Hauptaktion: **Nächste offene Tür** – oder, wenn die Straße fertig ist, „Weiter: …“ mit der nächsten Straße. Kolleginnen und Kollegen in der Schicht erscheinen mit ihrem Bild an ihrer letzten Tür von heute.",
    ],
    tip: "Gezeichnet werden nur Häuser mit eigener Lage. Straßen ganz ohne Hauspunkt stehen als ein Punkt da, der die Straße wählt.",
    related: ["arbeit.staende", "arbeit.nahe"],
  },

  /* ----------------------------- Haus und Klingeln ----------------------------- */

  "arbeit.haus": {
    title: "Haus bearbeiten",
    lead: "Alles zu einer Adresse: Haustyp, Klingeln, wer zuletzt da war, Route, Sperre.",
    body: [
      "Oben stellst du den **Haustyp** ein (Einfamilienhaus oder Mehrfamilienhaus). Darunter stehen die **Wohneinheiten** (laut Adressdaten, wenn bekannt), **Zuletzt** (wer wann klingelte) und ein früherer **Abschluss** mit Datum. Bei einem Einfamilienhaus zeigt „Nicht angetroffen“, wie oft du vergeblich da warst. **Route** öffnet den Fußweg in deiner Karten-App.",
      "Bei einem Mehrfamilienhaus verwaltest du hier die **Klingelschilder**. Ganz unten kannst du die Adresse **sperren**.",
    ],
    related: ["arbeit.haustyp", "arbeit.klingeln", "arbeit.sperren"],
  },
  "arbeit.haustyp": {
    title: "Einfamilienhaus oder Mehrfamilienhaus",
    lead: "Entscheidet, ob eine Hausnummer eine Tür ist – oder viele.",
    body: [
      "Ein **Einfamilienhaus** (EFH) hat eine Tür: Du wählst die Hausnummer und trägst das Ergebnis ein. Ein **Mehrfamilienhaus** (MFH) hat mehrere Türen: Jede Klingel ist eine eigene Tür mit eigenem Stand.",
      "Ist der Typ noch **unbekannt**, steht neben der Adresse der Knopf **MFH**: Ein Tipp macht aus der Tür ein Mehrfamilienhaus. Kennt die Karte für die Adresse mehrere Wohnungen, fragt die Leiste vorher nach dem Typ. Der Typ wird **fürs ganze Team** gespeichert – wer ihn einmal setzt, erspart es allen anderen.",
    ],
    tip: "Im Zweifel erst klingeln. Den Typ kannst du jederzeit unter „Haus“ ändern.",
    related: ["arbeit.klingeln"],
  },
  "arbeit.klingeln": {
    title: "Klingelschilder",
    lead: "Die Klingeln eines Mehrfamilienhauses – jede ist eine eigene Tür.",
    body: [
      "Beim ersten Mal legst du sie an: Am schnellsten gibst du nur die **Anzahl** ein („6“) – die Klingeln heißen dann 1 bis 6. Wer die Namen vom Klingelbrett abschreiben will, tippt auf „Lieber Namen eintippen“ und schreibt **einen Namen je Zeile** (auch mit Etage: „Müller, 2. OG“). Die Klingeln gelten für das ganze Team.",
      "Mit dem **Stift** benennst du eine Klingel um und trägst die Etage ein. Das **Sperr-Zeichen** sperrt genau diese Klingel (auch nach einem Gespräch – ein Nein gilt). Der **Papierkorb** entfernt eine Klingel; das geht nur, solange noch kein Eintrag an ihr hängt.",
      "Bei großen Klingelbrettern filtert „Name filtern“ die Liste nach Name oder Etage.",
    ],
    tip: "Im Haus wählst du erst eine Klingel in der Liste, danach erscheinen die vier Ergebnisse für genau diese Klingel. Nach dem Speichern ist keine Klingel mehr gewählt.",
    related: ["arbeit.haustyp", "arbeit.sperren"],
  },
  "arbeit.sperren": {
    title: "Sperren",
    lead: "Eine Adresse oder Klingel, an der niemand mehr klingeln soll.",
    body: [
      "Gesperrte Türen stehen **rot** in der Liste, zählen nicht als „offen“ und werden von „In meiner Nähe“ übersprungen. Du kannst auch **nach einem Gespräch** sperren: Ein deutliches Nein gilt. Der Vermerk („Schild ‚Keine Werbung‘“, „Hund“) steht dann auf der Karte neben der Tür.",
      "Die Sperre gilt **fürs ganze Team**, nicht nur für dich. **Aufheben** kann nur, wer dazu das Recht hat – standardmäßig die Geschäftsführung. Alle anderen sehen „Gesperrt“ und wer es war.",
    ],
    tip: "Ein Abschluss sperrt nichts: Auch ein Haus mit Vertrag darf später wieder besucht werden.",
    related: ["arbeit.offen", "arbeit.haus"],
  },

  /* ------------------------------ Die Ergebnisse ------------------------------ */

  "arbeit.ergebnisse": {
    title: "Die vier Ergebnisse",
    lead: "Nach jedem Klingeln trägst du ein, was passiert ist – das ist alles, was die App von dir braucht.",
    points: [
      ["Nicht da", "Niemand hat aufgemacht. Wird sofort gespeichert und zählt als **Tür**."],
      ["Ohne Abschluss", "Jemand war da, aber es kam kein Vertrag zustande. Du wählst einen **Grund**. Zählt als Tür **und** Gespräch."],
      ["Termin", "Du hast einen Folgebesuch ausgemacht. Du wählst Tag und Uhrzeit. Zählt als Tür, Gespräch und Termin."],
      ["Auftrag starten", "Der Kunde will wechseln. Die App öffnet den Tarifrechner. Erst nach deiner Bestätigung zählt es als **Abschluss**."],
    ],
    body: [
      "Die Knöpfe beziehen sich immer auf die **gewählte Tür**, die oben im Streifen steht (Nummer, Adresse, letzter Stand). Ist noch keine gewählt oder fehlt eine Einrichtung (Haustyp, Klingeln), steht dort stattdessen, was als Nächstes zu tun ist – mit einem Knopf dafür.",
    ],
    tip: "Hast du dich vertippt? Direkt nach dem Speichern erscheint unten „Rückgängig“.",
    related: ["arbeit.nicht-da", "arbeit.ohne-abschluss", "arbeit.termin", "arbeit.auftrag", "arbeit.rueckgaengig"],
  },
  "arbeit.nicht-da": {
    title: "Nicht da",
    lead: "Niemand hat aufgemacht – ein Tipp, und es ist gespeichert.",
    body: [
      "Anders als die anderen Ergebnisse öffnet „Nicht da“ **kein Blatt**: Es wird sofort gespeichert, unten bestätigt es „Nr. 12 nicht da“ mit **Rückgängig**. Die Tür zählt als Tür, aber nicht als Gespräch.",
      "Die Tür bleibt **offen**. Steht danach „Nicht angetroffen · 2×“, weißt du und dein Team: Hier war schon mehrfach niemand da. Wann am Gebiet jemand anzutreffen ist, zeigt die Auswertung auf der Gebietsseite.",
    ],
    related: ["kennzahl.tueren", "arbeit.offen", "gebiete.antreffzeiten"],
  },
  "arbeit.ohne-abschluss": {
    title: "Gespräch ohne Abschluss",
    lead: "Jemand hat aufgemacht, aber es kam kein Vertrag zustande – und du hältst fest, warum.",
    body: [
      "Wähle den **Grund** in einem Tipp. Die Gründe stellt die Geschäftsführung ein (Einstellungen › Ablehnungsgründe). Wer will, ergänzt eine **Notiz** („nächste Woche nochmal“) – bei „Sonstiges“ ist sie Pflicht.",
      "Der Eintrag zählt als **Tür und Gespräch**. Der Grund fließt in die **Ablehnungsgründe** der Übersicht ein; dort sieht das Team, woran es am häufigsten hakt. Auch in der Liste steht der Grund als Stand der Tür.",
    ],
    tip: "Nimm den Grund, der am ehesten passt – das Team lernt aus der Häufung, nicht aus dem einzelnen Eintrag.",
    related: ["start.gruende", "kennzahl.gespraeche"],
  },
  "arbeit.termin": {
    title: "Termin vereinbaren",
    lead: "Ein Folgebesuch mit Uhrzeit – damit die Tür nicht verloren geht.",
    body: [
      "Die Schnellwahl bietet bis zu vier passende Zeiten an („Heute 18:00“, „Morgen 10:00“, „Samstag 11:00“ …) – bereits vergangene fehlen. Davon abweichend stellst du **Tag** und **Uhrzeit** selbst ein. **Pflicht ist nur die Zeit**; Name, Telefon und Notiz sind freiwillig. Steht ein Name auf dem Klingelschild, ist er schon eingetragen.",
      "Der Termin erscheint in **Termine**, mit Erinnerung vor dem Besuch, wenn sie eingeschaltet ist. Hast du eine Rufnummer eingetragen, bietet die App sofort an, dem Kunden eine **Terminbestätigung** zu schicken – per WhatsApp oder SMS, von deinem Handy.",
      "Zählt als Tür, Gespräch und **Termin**.",
    ],
    related: ["termine.seite", "termine.bestaetigung", "kennzahl.termine"],
  },
  "arbeit.auftrag": {
    title: "Auftrag starten",
    lead: "Der Kunde will wechseln: Die App öffnet den Tarifrechner des Partners, dort wird der Vertrag aufgenommen.",
    steps: [
      "Produkt wählen: Strom, Gas oder Strom + Gas.",
      "Der Tarifrechner öffnet sich in einem neuen Fenster. Dort Daten aufnehmen und den Kunden unterschreiben lassen.",
      "Zurück in der App: Der Auftrag steht als **Offener Auftrag** oben auf der Seite.",
      "**Abschluss bestätigen** – jetzt zählt er.",
    ],
    body: [
      "Die App merkt sich den Auftrag **vor**, bevor sie den Tarifrechner öffnet: mit Adresse, Klingel, Produkt und deinem Standort. Verlierst du die Verbindung oder schließt den Tab, geht nichts verloren.",
      "Erst die **Bestätigung** erzeugt den Abschluss – in den Zahlen, im Feed, in den Zielen und für die Provision. „Nicht zustande gekommen“ verwirft den Auftrag. Er zählt dann nirgends.",
    ],
    tip: "Möchtest du erst zeigen, was der Kunde spart? Unter „Erst Tarife vergleichen“ rechnest du ihm den Vorteil über die Laufzeit vor. Von dort kannst du den Auftrag direkt beginnen.",
    related: ["start.offene-auftraege", "kennzahl.abschluesse", "tarif.vergleich"],
  },
  "arbeit.rueckgaengig": {
    title: "Rückgängig",
    lead: "Falsches Ergebnis getippt? Du kannst den letzten Eintrag zurücknehmen.",
    body: [
      "Nach jedem Speichern erscheint unten **Rückgängig**. Es löscht den Eintrag, nimmt die Zählung zurück und führt dich wieder zu der Tür, an der der Fehltipp passiert ist – auch wenn du inzwischen in einer anderen Straße bist.",
      "Hast du den Hinweis verpasst: Im Blatt **Heute** (Tipp auf „Türen heute“) steht „Letzten Eintrag zurücknehmen“, **solange du nichts Neues erfasst hast**. Nur der letzte Eintrag lässt sich so zurücknehmen.",
      "Ohne Netz gespeicherte Einträge zeigen kein Rückgängig – sie stehen als „wartet“ im Blatt Heute und lassen sich dort **verwerfen**, bevor sie gesendet werden.",
    ],
    related: ["arbeit.heute", "arbeit.warteschlange"],
  },
  "arbeit.warteschlange": {
    title: "Offline und „warten“",
    lead: "Kein Netz im Treppenhaus? Du arbeitest einfach weiter.",
    body: [
      "Jeder Eintrag wird erst auf dem Gerät gespeichert und dann gesendet. Ohne Netz steht oben ein **„Offline“** bzw. **„3 warten“** – das ist die Zahl der Einträge, die noch nicht beim Server sind. Sobald Empfang da ist, gehen sie von selbst raus; mit „Jetzt senden“ im Blatt Heute kannst du nachhelfen.",
      "Was ohne Netz nicht geht: Einträge zurücknehmen, die schon gesendet sind, und die Schicht beenden – das braucht Empfang. Läuft die Anmeldung ab, werden die Einträge **nach dem erneuten Anmelden** nachgesendet.",
    ],
    tip: "Die Karte und die Straßenliste sind beim Laden der Seite gespeichert: Wer vor dem Gebiet einmal online war, kommt auch ohne Netz durch den Tag.",
    related: ["arbeit.heute", "arbeit.rueckgaengig"],
  },
  "arbeit.heute": {
    title: "Heute (Tagesblatt)",
    lead: "Drei Zahlen, die letzten Einträge – und der Weg zum Aufräumen.",
    body: [
      "Oben stehen **Türen**, **Gespräche** (mit „x % da“, der Antreffquote) und **Abschlüsse** von heute. Darunter die **Karriereleiter** („Was dir bis zum nächsten Rang fehlt“), der **letzte Eintrag zum Zurücknehmen**, wartende Einträge und die zuletzt erfassten Türen mit Uhrzeit. „Alle Zahlen“ führt in die Übersicht.",
    ],
    related: ["arbeit.rueckgaengig", "arbeit.warteschlange", "karriere.seite"],
  },
  "arbeit.werkzeuge": {
    title: "Werkzeuge (⋯)",
    lead: "Was du an der Tür nur ab und zu brauchst, steht hinter einem Knopf – damit der Kopf ruhig bleibt.",
    points: [
      ["Visitenkarte zeigen", "Dein QR-Code zum Vorzeigen – der Kunde scannt ihn und hat deine Karte. Nur, wenn die Karte eingeschaltet ist."],
      ["Preisentwicklung zeigen", "Eine kurze Geschichte in Bildern: Wie oft Strom und Gas in den letzten Jahren teurer wurden."],
      ["Tarife vergleichen", "Rechnet dem Kunden vor, was er über die Laufzeit spart."],
    ],
    body: [
      "Die kleine Zahl am Knopf zeigt, wie viele **Termine heute fällig** sind, damit nichts untergeht. Außerhalb des Arbeitsmodus stehen hier zusätzlich „Termine“ und „Arbeitsmodus“.",
    ],
    related: ["profil.visitenkarte-zeigen", "preise.story", "tarif.vergleich"],
  },
  "arbeit.versorger": {
    title: "Grundversorger an der Tür",
    lead: "Wer in diesem Gebiet liefert, und zu welchem Preis – dein stärkstes Argument.",
    body: [
      "Unter dem Straßennamen steht für Strom und Gas der **Grundversorger** des Gebiets mit seinem Arbeitspreis in ct/kWh und einer **Plakette**, die den Preis bewertet – von „sehr günstig“ bis „sehr teuer“. Je teurer der Versorger, desto mehr spart ein Wechsel.",
      "Steht dort „Preise prüfen · älter als 6 Monate“, wurde der Preis lange nicht aktualisiert; dann ist er nur ein Anhaltspunkt.",
    ],
    tip: "Du kannst die Zeile unter Einstellungen › Arbeitsmodus ausblenden, wenn du sie nicht brauchst.",
    related: ["preise.bewertung", "preise.seite"],
  },
  "arbeit.termine-blick": {
    title: "Termine im Blick",
    lead: "Dein nächster Termin heute – und was überfällig ist, direkt über der Liste.",
    body: [
      "Die Karte über der Liste zeigt den **nächsten Termin von heute** mit Uhrzeit und, falls vorhanden, wie viele **überfällig** sind. Ein Tipp öffnet die Liste von heute und von früher noch offenen Terminen. Von dort springst du an die Tür, rufst an oder öffnest alle Termine.",
    ],
    tip: "Die Karte lässt sich unter Einstellungen › Arbeitsmodus ausblenden.",
    related: ["termine.seite", "termine.ueberfaellig"],
  },
} satisfies Record<string, HelpTopic>;
