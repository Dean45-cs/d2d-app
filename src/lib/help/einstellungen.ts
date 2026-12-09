import type { HelpTopic } from "./types";

/*
 * Einstellungen der App: alles, was ein Geraet oder ein Konto betrifft.
 * Die Verwaltung (Mitglieder, Rechte, Raenge ...) steht in verwaltung.ts.
 * Jede Zeile hier gilt nur fuer dieses Geraet - ausser Passwort und
 * Push-Arten, die gehoeren zum Konto.
 */

export const EINSTELLUNGEN = {
  /* ------------------------------ Allgemein ------------------------------ */

  "einst.allgemein": {
    title: "Allgemein",
    lead: "Das Gerät in deiner Hand und dein Konto – alles Weitere steht auf den Seiten daneben.",
    body: [
      "Die Einstellungen der App gelten **für dieses Gerät**. Wer die App auf Handy und Tablet nutzt, stellt sie auf jedem Gerät einzeln ein. Zum **Konto** gehören nur das Passwort und die Auswahl, worüber Push-Nachrichten kommen – beides gilt überall.",
    ],
    points: [
      ["Super-Energiesparmodus", "Schont den Akku auf diesem Gerät – das ⓘ in der Zeile erklärt, was er abschaltet."],
      ["Leichte Darstellung", "Lässt die App auf älteren Geräten (etwa einem Galaxy Tab A) flüssig laufen – auf solchen Geräten ist sie von selbst an."],
      ["Ohne Netz starten", "Die App merkt sich Arbeitsmodus und Termine, damit sie auch im Funkloch öffnet."],
      ["Als App installieren", "Legt die App wie jede andere auf den Home-Bildschirm: Sie startet im Vollbild ohne Browserleiste, und auf dem iPhone kommen Push-Nachrichten nur so an. Die Zeile verschwindet, sobald die App installiert ist."],
      ["Alle Einstellungen zurücksetzen", "Setzt dieses Gerät auf den Stand des ersten Starts zurück: Darstellung, Arbeitsmodus, Karte, Bereiche, Ziele, Energiesparmodus, Startseite und gemerkte Auswahlen. Dein Konto, deine Zahlen und worüber Push kommt, bleiben."],
      ["Passwort ändern", "Ersetzt das Startpasswort durch ein eigenes."],
    ],
    related: ["einst.energiesparen", "einst.leicht", "einst.offline", "einst.passwort"],
  },

  "einst.leicht": {
    title: "Leichte Darstellung",
    lead: "Damit die App auch auf älteren und einfachen Geräten flüssig läuft – etwa auf einem Galaxy Tab A.",
    body: [
      "Durchscheinendes Glas, weiche Schatten und Animationen sehen gut aus, kosten aber Rechenkraft. Auf älteren Tablets ruckelt dann das Rollen durch die Häuser. Die leichte Darstellung lässt das weg – alles andere bleibt genau gleich.",
      "Erkennt die App ein schwaches Gerät (wenig Arbeitsspeicher, älterer Browser, einfaches Android-Tablet), ist sie **von selbst an**. Mit dem Schalter entscheidest du selbst – die Wahl gilt nur für dieses Gerät.",
    ],
    points: [
      ["Feste Flächen", "Leisten und Blätter sind nicht mehr durchscheinend, Schatten flacher."],
      ["Keine Animationen", "Blätter und Hinweise erscheinen sofort statt zu gleiten."],
      ["Leichtere Karten", "Einfache Auflösung, kein Überblenden der Schrift, keine 3D-Gebäude."],
    ],
    tip: "Akku, Standort und Nachfragen bleiben, wie sie sind – dafür gibt es den Super-Energiesparmodus.",
    related: ["einst.energiesparen", "einst.allgemein"],
  },

  "einst.energiesparen": {
    title: "Super-Energiesparmodus",
    lead: "Schont den Akku für lange Tage an der Tür: weniger Effekte, weniger Ortung, weniger Nachfragen im Hintergrund.",
    body: [
      "Auch ohne Schalter achtet die App auf den Akku: Die Ortung läuft nur, solange die App sichtbar ist **und bedient wird**. Rührt zwei Minuten niemand das Handy an (Gespräch an der Tür), ruht sie, und der nächste Tipp weckt sie wieder. Der Schalter geht weiter:",
    ],
    points: [
      ["Kein Glas, keine Animationen", "Leisten und Blätter sind feste Flächen, nichts bewegt sich – auch nicht der Haken beim Abschluss."],
      ["Standort nur auf Antippen", "Die Ortung läuft nicht mehr von selbst mit, sondern erst bei „In meiner Nähe“. Ein Standort gilt dann zwei Minuten."],
      ["Einfachere Karten", "Immer die normale Karte statt Satellitenbild – Luftbilder sind die schwersten Kacheln. Der blaue Punkt läuft auf der Gebietskarte nicht von selbst mit."],
      ["Seltener nachfragen", "Der Funk im Arbeitsmodus fragt nur noch einmal pro Minute statt alle 20 Sekunden nach Neuem, und der Start ohne Netz frischt seine gespeicherten Seiten alle 30 statt alle 5 Minuten auf."],
    ],
    tip: "Erfassen, Nachsenden ohne Netz und Termine bleiben genau gleich – du verlierst mit dem Schalter nichts, nur Glanz.",
    related: ["einst.standort", "einst.effekte", "einst.offline"],
  },

  "einst.offline": {
    title: "Ohne Netz starten",
    lead: "Die App merkt sich Arbeitsmodus und Termine im Hintergrund, damit sie auch im Funkloch öffnet.",
    body: [
      "Solange du Netz hast, legt die App **Arbeitsmodus** und **Termine** etwa alle 5 Minuten frisch auf dem Gerät ab (im Energiesparmodus alle 30). Fällt das Netz weg, öffnet sie mit diesem Stand, statt leer zu bleiben. Oben steht dann „Gespeicherter Stand von …“, und sobald der Server wieder antwortet, aktualisiert sie sich von selbst.",
      "Das passiert nur auf **Handy und Tablet** und nicht, wenn das Gerät den Datensparmodus eingeschaltet hat. **Aus**: Die App speichert nichts im Voraus – ohne Netz siehst du dann den Stand deines letzten Besuchs.",
      "Die gespeicherten Seiten enthalten Teamdaten. Beim **Abmelden** werden sie gelöscht, damit auf einem geteilten Gerät niemand etwas davon sieht.",
    ],
    tip: "Was du ohne Netz an der Tür erfasst, geht auch bei ausgeschaltetem Schalter nicht verloren: Einträge warten auf dem Gerät und werden gesendet, sobald wieder Empfang da ist.",
    related: ["arbeit.warteschlange", "einst.energiesparen"],
  },

  "einst.passwort": {
    title: "Passwort ändern",
    lead: "Ersetze das Startpasswort durch ein eigenes – damit nur du dich anmelden kannst.",
    body: [
      "Du brauchst das **bisherige** Passwort und zweimal das **neue** (mindestens 8 Zeichen). Mit dem Auge-Symbol blendest du die Eingabe ein und siehst, ob du dich vertippt hast.",
      "Danach bist du auf **allen anderen Geräten abgemeldet**. Dieses Gerät bleibt angemeldet und meldet sich für Push-Nachrichten neu an.",
    ],
    tip: "Passwort vergessen? Dann setzt die Geschäftsführung unter Verwaltung › Mitglieder ein neues.",
    related: ["verw.mitglieder"],
  },

  /* ------------------------------ Darstellung ----------------------------- */

  "einst.darstellung": {
    title: "Darstellung",
    lead: "Wie die App aussieht – jede Wahl wirkt sofort, die Vorschau oben ist die App selbst.",
    body: ["Alles hier gilt nur für dieses Gerät."],
    points: [
      ["Marke", "Die drei festen Farben der App – es gibt keine Farbauswahl."],
      ["Textgröße", "Standard, Groß oder Sehr groß. Alles wächst mit: Schrift, Knöpfe und Abstände."],
      ["Effekte", "Glas, Animationen und Kontrast – für mehr Glanz oder mehr Ruhe."],
      ["Erklärungen", "Die kleinen ⓘ in der App ein- oder ausschalten."],
    ],
    related: ["einst.marke", "einst.effekte", "einst.hinweise"],
  },

  "einst.marke": {
    title: "Die Marke",
    lead: "Drei feste Farben mit festen Rollen – damit die App überall gleich aussieht, auch auf Karten und Visitenkarten.",
    points: [
      ["Königsblau bedient", "Alles, was du antippen oder einstellen kannst: Akzente, Ringe, Schalter und Auswahl."],
      ["Mandarine ist das Ziel", "Die Hauptaktion und der Abschluss: Haken beim Abschluss, Balken in der Türenliste, die Tür auf der Karte, Abschlüsse in Diagrammen. Auf Orange steht Schwarz, weil Weiß dort kaum lesbar wäre."],
      ["Schwarz trägt", "Schrift und die Markenflächen."],
    ],
    body: [
      "Die App ist immer **hell** und hat keine Farbauswahl – so bleiben Kontrast und Wiedererkennung auf jedem Gerät gleich. Die Vorschau unter den Farben besteht aus denselben Bausteinen wie die App: Sie folgt Textgröße, Glas und Kontrast.",
    ],
    related: ["einst.darstellung"],
  },

  "einst.effekte": {
    title: "Effekte",
    lead: "Glas, Bewegung und Kontrast – für mehr Glanz oder mehr Ruhe.",
    points: [
      ["Glas", "Leisten und Blätter scheinen durch, wie bei iOS. Aus: feste Flächen – ruhiger und schonender für den Akku."],
      ["Animationen", "Übergänge, auffahrende Blätter und der Haken beim Abschluss. Aus: Alles erscheint sofort."],
      ["Kontrast erhöhen", "Kräftigere Linien und Schrift auf festen Flächen – gut lesbar in der Sonne an der Tür."],
    ],
    body: [
      "Im **Super-Energiesparmodus** sind Glas und Animationen immer aus. Die beiden Schalter sind dann grau, bis du den Modus wieder ausschaltest.",
    ],
    related: ["einst.energiesparen"],
  },

  "einst.hinweise": {
    title: "Info-Symbole (i)",
    lead: "Die kleinen ⓘ erklären, wofür etwas da ist – du tippst sie an, wenn du es wissen willst.",
    body: [
      "Neben Begriffen, Zahlen und Knöpfen, die man nicht auf Anhieb versteht, steht ein kleines **ⓘ**. Ein Tipp darauf öffnet eine kurze Erklärung. **Nichts davon geht von selbst auf.**",
      "Wer die Symbole nicht mehr braucht, schaltet sie hier aus: Dann verschwinden sie **überall** auf diesem Gerät, auch auf den Karten. Nachlesen kannst du trotzdem jederzeit – alle Erklärungen stehen gesammelt unter **Einstellungen › Hilfe**.",
    ],
    related: ["einst.darstellung"],
  },

  /* ----------------------------- Arbeitsmodus ----------------------------- */

  "einst.arbeitsmodus": {
    title: "Arbeitsmodus einstellen",
    lead: "Lege fest, wie der Arbeitsmodus an der Tür aussieht und was er dir von selbst vorschlägt.",
    body: [
      "Jede Zeile wirkt sofort und gilt nur für dieses Gerät. Das Erfassen selbst – Tür dokumentieren, Rückgängig, Nachsenden ohne Netz – bleibt immer gleich.",
    ],
    points: [
      ["Beim Öffnen", "Ob der Arbeitsmodus als **Liste** (die Türen der Straße) oder als **Karte** startet. Du wechselst jederzeit."],
      ["Liste", "„Nur offene Türen“ filtert gleich beim Öffnen: Angetroffene und gesperrte Türen sind ausgeblendet. Unter „Straßen sortieren“ bestimmst du, ob die nächste Straße mit offenen Türen zuerst kommt oder die Reihenfolge, in der die Leitung sie angelegt hat."],
      ["Kopf", "Die Leiste oben: Tagesziel-Ring, Grundversorger mit Preisstufe (das Argument an der Tür) und der QR-Code deiner Visitenkarte."],
      ["Hinweise", "Einblendungen, die dir etwas vorschlagen: fällige Termine von heute, die nächste offene Tür, die Entfernung zur Tür und das Angebot, einen Termin per WhatsApp oder SMS zu bestätigen."],
      ["Standort", "Wie die Ortung läuft – dazu gibt es ein eigenes ⓘ."],
      ["Auftrag starten", "Welches Produkt im Blatt vor dem Tarifrechner schon gewählt ist."],
    ],
    related: ["einst.standort", "arbeit.seite", "arbeit.tagesziele", "arbeit.versorger", "arbeit.termine-blick", "arbeit.nahe", "termine.bestaetigung", "arbeit.auftrag"],
  },

  "einst.standort": {
    title: "Standort beim Klinken",
    lead: "Wie oft die App wissen darf, wo du stehst – genauer oder akkuschonender.",
    body: [
      "Mit dem Standort rechnet die App Entfernungen („ca. 120 m entfernt“), schlägt die nächste offene Tür vor und speichert die Position, an der du eine Tür dokumentierst.",
    ],
    points: [
      ["Automatisch", "Die Ortung läuft mit, solange du die App bedienst. Rührt zwei Minuten niemand das Handy an (Gespräch an der Tür), ruht sie – der nächste Tipp weckt sie wieder."],
      ["Nur auf Antippen", "Geortet wird erst, wenn du „In meiner Nähe“ antippst. Das schont den Akku, dafür gibt es zwischendurch keine Entfernungen."],
    ],
    tip: "Ohne frischen Standort speichert ein Eintrag keine Position. Im Super-Energiesparmodus gilt immer „Nur auf Antippen“.",
    related: ["arbeit.nahe", "einst.energiesparen", "einst.karte"],
  },

  /* -------------------------------- Karte --------------------------------- */

  "einst.karte": {
    title: "Karte einstellen",
    lead: "Womit Karten in der App starten und ob der blaue Punkt von selbst mitläuft.",
    points: [
      ["Karte", "Straßen und Hausnummern – lädt am schnellsten."],
      ["Satellit", "Luftbild mit Straßennamen – nur dort, wo für die App Apple Karten oder ein Luftbild eingerichtet ist."],
      ["Im Gebiet mitverfolgen", "Der blaue Punkt – dein Standort – läuft auf der Gebietskarte von selbst mit. Aus: Er erscheint erst, wenn du ihn auf der Karte antippst."],
    ],
    body: [
      "Der Ebenen-Knopf auf jeder Karte wechselt jederzeit zwischen Karte und Satellit; hier legst du nur fest, womit sie starten. Im **Super-Energiesparmodus** ist es immer die normale Karte und der Punkt läuft nicht von selbst mit.",
      "Teilgebiete, Preisstufen und Gebietsgrenzen auf den Karten tragen die Farben der Marke.",
    ],
    related: ["gebiete.karte", "einst.energiesparen", "einst.standort"],
  },

  /* ------------------------------- Bereiche ------------------------------- */

  "einst.bereiche": {
    title: "Bereiche",
    lead: "Was die App zeigt und womit sie startet – damit sie so aufgeräumt ist, wie du sie brauchst.",
    points: [
      ["Seitenleiste", "Der Bereich „Team“ (Feed, Rangliste, Erfolge, Karriere, Provisionen, Akademie) lässt sich ausblenden. Arbeitsmodus, Heute, Gebiete, Kunden und Einstellungen bleiben immer."],
      ["Beim Öffnen", "Mit welcher Seite die App startet."],
      ["Übersicht oder Meine Zahlen", "Welche Abschnitte der Startseite zu sehen sind."],
    ],
    body: ["Das gilt nur für dieses Gerät. **Ausgeblendet ist nur die Ansicht** – gezählt wird alles weiter, und über die Adresse oder das Menü erreichst du die Seiten weiterhin."],
    related: ["einst.startseite", "einst.abschnitte"],
  },

  "einst.startseite": {
    title: "Beim Öffnen",
    lead: "Die Seite, die erscheint, wenn du die App startest.",
    body: [
      "**Automatisch**: Wer die Team-Übersicht sehen darf, landet auf der Übersicht, alle anderen im Arbeitsmodus. Mit den anderen Zeilen legst du eine feste Startseite fest – zum Beispiel den Arbeitsmodus, wenn du ohnehin immer gleich klinken willst.",
      "Die Wahl merkt sich dieses Gerät, nicht dein Konto.",
    ],
    related: ["start.seite", "arbeit.seite"],
  },

  "einst.abschnitte": {
    title: "Abschnitte der Startseite",
    lead: "Blende aus, was du auf der Startseite nicht brauchst – gezählt wird trotzdem alles.",
    body: [
      "Welche Abschnitte hier stehen, hängt von deinen Rechten ab: Umberatung, Team, Gebiete und der teuerste Grundversorger erscheinen nur, wenn du sie auch sehen darfst.",
    ],
    points: [
      ["Kopfkarte", "Abschlüsse groß, dazu Türen, Gespräche und Termine."],
      ["Verlauf", "Türen und Abschlüsse je Tag."],
      ["Profil", "Das Netzdiagramm gegen den Zeitraum davor."],
      ["Termine", "Die nächsten offenen Termine."],
      ["Umberatung fällig", "Verträge kurz vor dem Ende."],
      ["Team", "Wer im Team wo steht."],
      ["Ablehnungsgründe", "Die häufigsten Gründe im Zeitraum."],
      ["Gebiete", "Offene Gebiete mit Fortschritt."],
      ["Teuerster Grundversorger", "Wo das Klingeln am meisten lohnt."],
      ["Kontakte", "Die letzten Türen im Zeitraum."],
    ],
    related: ["start.seite", "start.zahlen", "start.umberatung", "start.gruende"],
  },

  /* ----------------------------- Mitteilungen ----------------------------- */

  "einst.mitteilungen": {
    title: "Mitteilungen",
    lead: "Wann und worüber dich die App meldet – aufs Handy, im Feed und beim Erfassen.",
    body: [
      "Der Unterschied: **Push-Nachrichten** erreichen dich auch, wenn die App zu ist. **Meldungen** sind die kleinen Hinweise, die nur in der offenen App erscheinen.",
    ],
    points: [
      ["Dieses Gerät", "Schaltet Push auf diesem Gerät ein oder aus. „Probe senden“ schickt dir eine Test-Nachricht, damit du siehst, dass es ankommt."],
      ["Push-Nachrichten über", "Wofür Push kommt – jede Art lässt sich einzeln abstellen und gilt für alle deine Geräte."],
      ["In der App", "Der leise Push-Hinweis oben im Feed und – nur auf Geräten, die es können – das Summen beim Erfassen einer Tür."],
      ["Meldungen anzeigen", "Wie lange die kleinen Hinweise nach einer Aktion stehen bleiben."],
    ],
    related: ["team.push", "einst.pusharten", "einst.meldungen"],
  },

  "einst.pusharten": {
    title: "Worüber Push kommt",
    lead: "Sechs Arten von Nachrichten – jede lässt sich einzeln abstellen.",
    points: [
      ["Abschlüsse", "Wenn jemand, den du abonniert hast, einen Vertrag macht."],
      ["Kommentare", "Zu deinen Beiträgen und Abschlüssen."],
      ["Neue Abonnenten", "Wenn dich jemand abonniert."],
      ["Terminerinnerungen", "15 Minuten vor einem deiner Termine. Auf dem Sperrbildschirm steht nur die Uhrzeit – kein Name und keine Adresse."],
      ["Bereit für den nächsten Rang", "Für Führungskräfte: wenn jemand aus deinem Team alle Ziele für den Aufstieg erreicht hat."],
      ["Funk im Arbeitsmodus", "Nachrichten des Teams während deiner Schicht – und wenn dich jemand anfeuert („Weiter so“)."],
    ],
    body: [
      "Die Auswahl gehört zu deinem **Konto** und gilt auf allen deinen Geräten. Ob dieses Gerät überhaupt Push empfängt, schaltest du oben unter „Dieses Gerät“ ein.",
    ],
    related: ["team.push", "team.abonnieren", "arbeit.funk", "karriere.bereit", "termine.seite"],
  },

  "einst.meldungen": {
    title: "Meldungen anzeigen",
    lead: "Wie lange die kleinen Hinweise nach einer Aktion stehen bleiben.",
    body: [
      "Nach vielen Aktionen erscheint eine kurze **Meldung** („Gespeichert“, „Eintrag entfernt“), oft mit **Rückgängig**. **Kurz** zeigt sie gut ein Drittel kürzer, **Lang** fast doppelt so lange wie **Normal** – praktisch, wenn du an der Tür nicht sofort aufs Handy schaust.",
      "Hast du ein „Rückgängig“ verpasst, findest du es im Arbeitsmodus im Blatt **Heute** wieder – solange du nichts Neues erfasst hast.",
    ],
    related: ["arbeit.rueckgaengig", "arbeit.heute"],
  },

  /* -------------------------------- Ziele --------------------------------- */

  "ziele.tagesziele": {
    title: "Tagesziele",
    lead: "Drei Zahlen, die du dir für jeden Tag vornimmst – dein persönlicher Maßstab, nicht der des Teams.",
    points: [
      ["Türen", "Wie viele Türen du pro Tag dokumentieren willst (5 bis 150, in 5er-Schritten). Vorgegeben sind 20."],
      ["Gespräche", "Wie viele Gespräche pro Tag (1 bis 40). Vorgegeben sind 5."],
      ["Abschlüsse", "Wie viele Abschlüsse pro Tag (1 bis 10). Vorgegeben ist 1."],
    ],
    body: [
      "Die Ziele füllen die **Ringe** unter Team › Erfolge und die Ringe im Arbeitsmodus: Ist ein Ring zu, ist das Ziel geschafft.",
      "Sie gelten nur für dich und dieses Gerät und verändern keine Zahlen im Team. **Nicht zu verwechseln** mit den Zielen für den nächsten Rang: Die legt die Geschäftsführung unter Verwaltung › Ränge fest, und du siehst sie unter Team › Karriere.",
    ],
    related: ["arbeit.tagesziele", "erfolge.heute", "karriere.ziele"],
  },
} satisfies Record<string, HelpTopic>;
