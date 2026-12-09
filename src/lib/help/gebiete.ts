import type { HelpTopic } from "./types";

/*
 * Bereich "Gebiete": Liste, Gebietsseite, Abstecken, Aufteilen, Teilen,
 * Uebergabe. Regeln: src/lib/progress.ts, territory-handover.ts, territory-groups.ts,
 * territory-reconcile.ts, territory-share.ts, geo/route.ts, geo/split.ts.
 */
export const GEBIETE = {
  "gebiete.seite": {
    title: "Gebiete",
    lead: "Ein Gebiet ist ein Stück Stadt, das du oder jemand aus dem Team abklingelst – mit Karte, Straßen und Stand.",
    body: [
      "Jede Zeile zeigt ein Gebiet: den **Ring** mit dem Fortschritt in Prozent, den Namen und darunter, wie weit es ist und wie viele Abschlüsse es schon gibt. Die Leitung sieht dort auch, **wer es bearbeitet** („Nicht zugeteilt“, wenn niemand), alle anderen den Ort. Rechts steht der **Status**. Ein Tipp öffnet das Gebiet.",
      "Auf der **Karte** stehen alle Gebiete mit gezeichneter Fläche, **gefärbt nach Status** – die Legende zeigt die Farben (In Arbeit, Fertig, Offen, Pausiert). Das Gesicht auf einer Fläche zeigt, wer dort arbeitet; ohne Zuteilung die Person, die dort am meisten geklingelt hat. Ein Tipp auf eine Fläche öffnet das Gebiet. Der Chip „Alle Gebiete“ filtert nach Person oder zeigt nur die nicht zugeteilten.",
      "Wer Gebiete anlegen darf, findet oben rechts **Neu**. Gebiete, die in mehrere Teile aufgeteilt wurden, stehen **unter dem Namen des Ganzen** beisammen („3 Teilgebiete“) – mit gemeinsamem Fortschritt.",
      "Wer nicht alle Gebiete sehen darf, sieht nur die **eigenen** – der Menüpunkt heißt dann „Meine Gebiete“. Gearbeitet wird nicht hier, sondern im Arbeitsmodus: In einem Gebiet startet „Klingeln“ ihn bei der ersten Straße, die noch nicht fertig ist.",
    ],
    related: ["gebiete.fortschritt", "gebiete.status", "gebiete.neu", "gebiete.teilgebiete"],
  },
  "gebiete.status": {
    title: "Status eines Gebiets",
    lead: "Offen, In Arbeit, Pausiert oder Fertig – ein Tipp, kein Speichern.",
    points: [
      ["Offen", "Es ist noch nichts passiert, und niemand ist zuständig."],
      ["In Arbeit", "Es wird gearbeitet. Das Gebiet wird **von selbst** „In Arbeit“, sobald die erste Tür erfasst wurde oder jemand das Gebiet bekommt."],
      ["Pausiert", "Liegt bewusst still, etwa wegen Urlaub oder Wetter. Es bleibt in der Tour."],
      ["Fertig", "Abgeschlossen. Ein fertiges Gebiet erscheint nicht mehr in den Gebieten auf „Heute“, und es führt kein „Klingeln“ mehr hinein. In der Gebietsliste bleibt es stehen."],
    ],
    body: [
      "„Fertig“ setzt niemand automatisch: Auch wenn alle Türen einmal besucht sind, bleibt das Gebiet offen, bis es jemand abschließt – denn eine Tür gilt nie als endgültig erledigt.",
    ],
    who: "Umstellen darf die **zugeteilte Person** und wer das Recht „Gebiete und Straßen bearbeiten“ hat. Alle anderen sehen den Status nur.",
    related: ["gebiete.fortschritt"],
  },
  "gebiete.fortschritt": {
    title: "Fortschritt und „Offen“",
    lead: "Zwei Zahlen, die oft verwechselt werden – sie messen etwas anderes.",
    points: [
      ["Fortschritt", "Wie viele Häuser **schon jemand besucht hat** (oder die gesperrt sind). Ein Mehrfamilienhaus zählt erst, wenn **jede Klingel** durch ist. Für Gebiete aus einer Straßenliste zählen Türen statt Häuser."],
      ["Offen", "Wie viele Türen **noch nie jemand angetroffen** hat. „Nochmal“-Türen, an denen bisher nur niemand da war, zählen dazu."],
    ],
    body: [
      "Beispiel: Ein Haus, an dem du dreimal vergeblich geklingelt hast, ist beim **Fortschritt** erledigt (du warst ja dort), beim Stand **Offen** aber weiter dabei. Deshalb kann ein Gebiet bei „100 %“ stehen und trotzdem noch Türen zum Wiederholen haben – genau dafür gibt es „Nochmal klingeln“ im Arbeitsstand.",
    ],
    tip: "Gesperrte Türen zählen zum Fortschritt, aber nicht zu „Offen“: Dort darf niemand mehr klingeln.",
    related: ["arbeit.offen", "gebiete.arbeitsstand"],
  },
  "gebiete.zuteilung": {
    title: "Zuteilung und Übergabe",
    lead: "Wer ist für das Gebiet zuständig – und was passiert, wenn es jemand anderes bekommt.",
    body: [
      "Die Zeile „Zuteilung“ zeigt, wer das Gebiet bearbeitet. Wer zuteilen darf, tippt darauf und wählt eine Person (oder „Niemand“, um die Zuteilung aufzuheben). Die Zeile „Fällig“ zeigt das Datum, bis zu dem das Gebiet fertig sein soll – es wurde beim Anlegen unter „Bis“ eingetragen.",
      "Bei einer **Übergabe** bleibt alles, wie es ist: Arbeitsstand, Versuche und Sperren gehören zum Gebiet, nicht zur Person. Auch die bisherigen Einträge bleiben bei dem, der sie gemacht hat – seine Zahlen ändern sich nicht. Eine **Notiz** an den Nachfolger („ab 16 Uhr klingeln“) erscheint danach im Arbeitsstand.",
      "Gibt es offene **Termine** im Gebiet, musst du entscheiden: **Bleiben** (der bisherige Verantwortliche geht selbst hin) oder **Wandern mit** (der neue übernimmt sie). Das ist bewusst keine Voreinstellung.",
    ],
    who: "Zuteilen darf, wer das Recht „Gebiete zuteilen“ hat – an sich selbst und die Personen im eigenen Bereich (mit „Alle Teamgebiete sehen“ an das ganze Team). „Wandern mit“ braucht zusätzlich das Recht „Teamtermine verwalten“.",
    related: ["gebiete.arbeitsstand"],
  },
  "gebiete.arbeitsstand": {
    title: "Arbeitsstand",
    lead: "Alles, was wissen sollte, wer ein Gebiet übernimmt – auf einen Blick.",
    points: [
      ["Offene Türen", "Türen, an denen noch niemand angetroffen wurde (inklusive „Nochmal“)."],
      ["Nochmal klingeln", "Davon die Türen, an denen schon mindestens einmal niemand da war – mit der Zahl der Versuche. Ein Tipp listet sie."],
      ["Gesperrt", "Türen, an denen niemand mehr klingeln soll. Ein Tipp zeigt, welche und warum."],
      ["Klingelschilder fehlen", "Mehrfamilienhäuser, für die noch keine Klingeln angelegt sind. Dort kann man noch keine einzelne Tür erfassen."],
      ["Versuche bisher", "Wie oft insgesamt vergeblich geklingelt wurde."],
      ["Offene Termine", "Vereinbarte, noch nicht abgehakte Folgebesuche im Gebiet."],
      ["Letzte Übergabe", "Von wem an wen, wann, mit welcher Notiz."],
    ],
    related: ["gebiete.zuteilung", "arbeit.sperren", "arbeit.klingeln"],
  },
  "gebiete.karte": {
    title: "Arbeitskarte des Gebiets",
    lead: "Jede Tür auf der Karte in ihrem Stand – gefiltert, wie du es brauchst.",
    body: [
      "Die Punkte haben dieselbe Bedeutung wie im Arbeitsmodus: **hohl** = offen, **grau** = nochmal, **dunkel** = Termin, **orange** = Abschluss, **klein und blass** = erledigt (dazu zählen auch gesperrte Türen). Die Filter oben zählen die Türen je Stand. Beim Öffnen ist „Offen“ gewählt; ein anderer Filter hebt seinen Stand hervor, alle übrigen Türen bleiben als kleine, blasse Punkte stehen. „Alle“ zeigt wieder alles.",
      "Ein Tipp auf einen hervorgehobenen Punkt öffnet einen kleinen Kasten mit **Hier klingeln** (springt im Arbeitsmodus an dieses Haus) und **Route** (Fußweg in deiner Karten-App). In fertigen Gebieten gibt es nur die Route.",
      "Unter der Karte steht die **nächste offene Tür** – gemessen von deinem Standort, sobald er bekannt ist und du nicht weiter als 3 km vom Gebiet entfernt bist.",
      "Gezeichnet werden nur Häuser mit eigener Lage. Straßen ganz ohne Hauspunkt erscheinen als ein einzelner Punkt.",
    ],
    related: ["gebiete.laufroute", "arbeit.staende"],
  },
  "gebiete.laufroute": {
    title: "Laufroute",
    lead: "Eine gute Reihenfolge durch alle offenen Türen – damit du nicht kreuz und quer läufst.",
    body: [
      "Die App geht von deinem Standort immer zur **nächsten offenen Tür** und glättet danach Überkreuzungen. Es ist keine Navigation über Straßen, sondern eine **Reihenfolge**. Weil Häuser an Straßen liegen, folgt die Route trotzdem praktisch von selbst den Straßen – und das funktioniert auch ohne Netz.",
      "Ohne Standort – oder wenn du weiter als 3 km entfernt bist – beginnt sie an der Tür am **Rand** des Gebiets, die am weitesten von der Mitte entfernt ist, damit du nicht erst hinein und dann wieder hinaus läufst.",
      "Die Route wird beim Einschalten **einmal** geplant und bleibt dann stehen, damit sie sich unterwegs nicht ständig umsortiert. Wer sie neu berechnen will, beendet sie und schaltet sie wieder ein. Sie führt durch alle Häuser, die offen oder „nochmal“ sind – den Knopf gibt es ab zwei solchen Häusern.",
      "Die Zeit daneben („ca. 45 Min.“) rechnet mit **4,5 km/h Gehtempo** und **1,5 Minuten je Tür** für Klingeln, Warten und ein kurzes Gespräch. Das ist ein Richtwert, kein Versprechen. Nummeriert werden nur die ersten fünf Stationen, die Liste darunter zeigt die ersten acht.",
    ],
    tip: "Eine Station in der Liste antippen springt direkt im Arbeitsmodus an diese Tür.",
    related: ["gebiete.karte"],
  },
  "gebiete.strassen": {
    title: "Straßen im Gebiet",
    lead: "Jede Straße mit ihrem Fortschritt – und ihrem eigenen Status.",
    body: [
      "Der **Ring** zeigt, wie viele Häuser der Straße erfasst sind; ein **Haken** heißt: Die Straße ist abgehakt. Ein Tipp öffnet das Blatt der Straße: Status (Offen, In Arbeit, Fertig), alle **Hausnummern als Plaketten** und unten **Route** und **Klingeln**.",
      "Die Plaketten haben die Farben des Arbeitsmodus: **hohl** = offen, **grau** = nochmal, **blass** = erfasst, **orange mit Haken** = Abschluss, **rot** = gesperrt. Antippen springt im Arbeitsmodus an dieses Haus.",
      "Wer Straßen bearbeiten darf, kann eine Straße über „Aus dem Gebiet entfernen“ herausnehmen – etwa wenn sie dem falschen Gebiet zugeordnet wurde. Erfasste Türen bleiben in der Auswertung. Sind in der Straße Türen gesperrt, geht das nur mit dem Recht „Türsperren aufheben“ – sonst wäre die Sperre einfach weg –, und die App nennt den Grund.",
    ],
    related: ["gebiete.fortschritt", "gebiete.strassenliste"],
  },
  "gebiete.vertraege": {
    title: "Verträge im Gebiet",
    lead: "Bis zu drei Tarife, die ihr in diesem Gebiet anbietet – mit den Preisen vor Ort, damit der Vergleich sofort passt.",
    body: [
      "Trage hier die Tarife ein, die du in diesem Gebiet anbietest: Anbieter oder Tarif, Arbeitspreis in ct/kWh, Grundpreis und einen eventuellen Bonus – so, wie die Preise in diesem Netzgebiet gelten. Du kannst einen Tarif aus der Provisionsliste wählen oder frei schreiben. Pro Vertrag wählst du Strom oder Gas.",
      "Im **Tarifvergleich** stehen diese Verträge danach schon als **neue Tarife** bereit – an der Tür und auf der Seite. Dann fehlen nur noch Verbrauch und der aktuelle Vertrag des Kunden. Der **Schnellvergleich** öffnet den Vergleich gleich für dieses Gebiet. Es spart dir das Eintippen der Preise vor jedem Kunden.",
    ],
    tip: "Pflicht sind Anbieter oder Tarifname und der Arbeitspreis. Grundpreis und Bonus sind freiwillig – ohne Grundpreis rechnet der Vergleich „ohne Grundpreis“. Provisionen werden hier nie gespeichert.",
    related: ["tarif.vergleich", "gebiete.grundversorger"],
  },
  "gebiete.grundversorger": {
    title: "Grundversorger des Gebiets",
    lead: "Wer hier die Standardversorgung liefert – und wie teuer er im Vergleich ist.",
    body: [
      "Die App sucht den Grundversorger über **Postleitzahl, Ort oder die Fläche** des Gebiets. Gibt es für den Ort selbst keinen Preis, nimmt sie den eines **nahen** Ortes und schreibt dazu, woher er stammt („aus Dortmund (3 km)“). Der Preis stammt entweder aus einem von euch eingetragenen **Preisblatt** („ab 01.01.2026“) oder aus der Tagesquelle.",
      "Darunter: Arbeitspreis, Jahreskosten und die **Preisstufe** gegenüber dem Bundesschnitt. „Älter als ein halbes Jahr“ heißt: Prüft den Preis mit dem aktuellen Preisblatt.",
    ],
    related: ["preise.bewertung", "preise.seite"],
  },
  "gebiete.antreffzeiten": {
    title: "Antreffquote nach Uhrzeit",
    lead: "Zu welcher Tageszeit in diesem Gebiet jemand aufmacht.",
    body: [
      "Vier Zeitfenster: **9–12**, **12–15**, **15–18** und **18–21 Uhr** (deutsche Zeit). Der Balken zeigt, bei wie viel Prozent der Besuche in diesem Fenster jemand aufgemacht hat. Die **beste Zeit** ist farbig hervorgehoben – sie zählt aber erst, wenn es im Fenster mindestens **fünf Besuche** gab.",
      "Die Auswertung erscheint erst ab **15 Besuchen** im Gebiet, davor wäre sie Zufall. Ein „–“ heißt: in diesem Fenster noch kein Besuch.",
    ],
    tip: "Wer die beste Zeit kennt, geht dann los: Die Antreffquote hängt oft stärker an der Uhrzeit als an der Straße.",
    related: ["kennzahl.antreffquote"],
  },
  "gebiete.kontakte": {
    title: "Letzte Kontakte im Gebiet",
    lead: "Die letzten Türen hier – wer da war, was dabei herauskam, wann.",
    body: [
      "Die Zeichen links sind dieselben wie in den Kontakten der Übersicht (Abschluss, Termin, niemand da, Ablehnungsgrund). Darunter: Grund und Notiz, Person und Zeitpunkt. Es erscheinen die letzten 30, zunächst sechs; „… weitere“ klappt den Rest auf.",
    ],
    related: ["start.kontakte"],
  },

  /* ------------------------------ Neu anlegen ------------------------------ */

  "gebiete.neu": {
    title: "Neues Gebiet anlegen",
    lead: "In drei Schritten von der Karte zum fertigen Gebiet – die Straßen kommen von selbst.",
    steps: [
      "**Abstecken:** Auf der Karte einen Umkreis oder eine Fläche zeichnen – oder die Straßen als Liste einfügen.",
      "**Straßen prüfen:** Die App findet alle Straßen und Häuser in der Fläche. Abwählen, was nicht dazugehört; auf Wunsch in Teile aufteilen.",
      "**Benennen & zuteilen:** Name, Postleitzahl, Ort, wem das Gebiet gehört, bis wann es fertig sein soll – und eine Notiz fürs Team.",
    ],
    body: [
      "Die Hausnummern kommen aus **OpenStreetMap** (die freie Weltkarte). Nicht jede Adresse ist dort eingetragen – fehlende Häuser kannst du später im Arbeitsmodus mit „Nr. … öffnen“ aufmachen – sie entstehen mit dem ersten Eintrag.",
      "Als Namen schlägt die App Stadtteil und Kalenderwoche vor („Innenstadt Nord – KW 38“) – so versteht jeder sofort, worum es geht. **Zuteilen an: Später** lässt das Gebiet offen; beim Aufteilen wählst du die Person für jeden Teil schon im Schritt davor.",
    ],
    tip: "Die Karte bleibt beim Wechsel der Schritte erhalten: „Zurück“ findet Zeichnung, Auswahl und Aufteilung wieder.",
    related: ["gebiete.abstecken", "gebiete.strassenliste", "gebiete.aufteilen"],
  },
  "gebiete.abstecken": {
    title: "Abstecken: Umkreis oder Fläche",
    lead: "Wie du auf der Karte festlegst, wo das Gebiet liegt.",
    points: [
      ["Umkreis", "Ein Kreis um einen Punkt. Auf die Karte tippen, dann den Radius mit dem Regler einstellen (150 m bis 2 km). Am schnellsten für ein Viertel."],
      ["Fläche", "Ecken nacheinander antippen – die Fläche entsteht dazwischen. „Zurück“ nimmt die letzte Ecke zurück, „Neu“ beginnt von vorn. Genauer, wenn die Grenze einem Straßenverlauf folgen soll."],
    ],
    body: [
      "Oben suchst du einen **Ort oder eine Postleitzahl**; das Fadenkreuz setzt die Karte auf deinen Standort. Auf der Karte steht die **Größe in km²** der Auswahl.",
      "Liegt ein Teil bereits in einem **anderen Gebiet**, wird er **ausgespart**: Jedes Haus gehört zu genau einem Gebiet. Steht dort „Liegt ganz in vergebenen Gebieten“, ist nichts mehr frei.",
    ],
    tip: "Eine Fläche lässt sich später ändern: Menü ⋯ › Fläche ändern. Danach gleicht die App die Häuser ab.",
    related: ["gebiete.abgleichen"],
  },
  "gebiete.strassenliste": {
    title: "Straßen als Liste",
    lead: "Wenn du die Straßen schon hast – etwa von einem Laufzettel – brauchst du keine Karte.",
    body: [
      "Schreibe **eine Straße je Zeile**. Hausnummern und Wohneinheiten (WE) sind freiwillig: „Bahnhofstraße 1-45; 30 WE“ heißt: Nummern 1 bis 45, insgesamt 30 Wohneinheiten. „Gartenweg“ allein genügt auch.",
      "Gebiete aus einer Liste haben keine Fläche auf der Karte. Der Fortschritt zählt dort **Türen** statt Häuser (im Mehrfamilienhaus jede Klingel). Später kannst du weitere Straßen über **Menü ⋯ › Straßen eintragen** hinzufügen – ebenfalls eine je Zeile.",
    ],
    related: ["gebiete.neu", "gebiete.fortschritt"],
  },
  "gebiete.aufteilen": {
    title: "Gebiet aufteilen",
    lead: "Ein großes Gebiet auf mehrere Leute verteilen – fair und ohne Zickzack.",
    body: [
      "Im Schritt „Straßen prüfen“ wählst du, in **wie viele Teile** (1 bis 6) das Gebiet zerfallen soll. Die App zeichnet **zusammenhängende Teilflächen** und verteilt die Häuser so, dass jeder ungefähr seinen Anteil an **Türen** bekommt (bis 5 % Abweichung sind in Ordnung). Straßen bleiben möglichst ganz; läuft eine doch über die Grenze, wird sie geteilt („Hauptstr. 1–39“ / „41–80“).",
      "Jede Teilfläche hat eine Farbe und eine Nummer. Mit der **Größe** („Normal“, 0,5×, 1,5×, 2× …) bekommt eine erfahrene Person mehr und eine neue weniger – 1,5× und Normal ergeben etwa 60 : 40. Für jeden Teil kannst du gleich **zuteilen** oder „Später zuteilen“ lassen.",
      "Das Ergebnis ist **vorhersehbar**: Gleiche Eingabe, gleiche Aufteilung – die Vorschau auf der Karte ist genau das, was gespeichert wird. Die Teile heißen danach „Name (1/3)“ … „(3/3)“.",
    ],
    related: ["gebiete.teilgebiete"],
  },
  "gebiete.teilgebiete": {
    title: "Teilgebiete",
    lead: "Teile eines aufgeteilten Gebiets: eigene Gebiete, aber mit gemeinsamem Fortschritt.",
    body: [
      "In der Liste stehen die Teile unter dem Namen des Ganzen. Auf jeder Teilseite zeigt „Zusammen …“ den **gemeinsamen Fortschritt** aller Teile; jede Zeile zeigt Person, Status und eigenen Fortschritt.",
      "Wird jemand krank oder ist früher fertig, kannst du Teile **zusammenlegen**: „Teilgebiete hierher holen“ wählt die Teile aus, die zu diesem Gebiet wandern sollen. Straßen, Häuser, Klingeln, Sperren und Besuche ziehen mit um – nichts geht verloren. Die übernommenen Teilgebiete gibt es danach nicht mehr.",
    ],
    who: "Zusammenlegen darf, wer das Recht „Gebiete und Straßen bearbeiten“ hat.",
    related: ["gebiete.aufteilen"],
  },
  "gebiete.abgleichen": {
    title: "Häuser abgleichen",
    lead: "Bringt Häuser und Fläche in Einklang – die Fläche ist die Wahrheit.",
    points: [
      ["+ neues Haus", "Ein Haus aus der Karte, das noch nicht im Gebiet war."],
      ["+ Haus kommt", "Liegt in dieser Fläche, stand aber in einem anderen Gebiet – wo noch niemand war."],
      ["− Haus fällt", "Liegt außerhalb und wurde nie besucht. Es fällt weg oder wandert in das Gebiet, in dem es liegt."],
      ["besuchtes Haus bleibt", "Liegt außerhalb, hat aber schon Besuche, Klingeln oder eine Sperre. Es bleibt, damit die Geschichte nicht verloren geht – und eine **Sperre nie still verschwindet**."],
    ],
    body: [
      "Die Vorschau zeigt, **was** sich ändern würde, bevor etwas passiert; „Übernehmen“ macht genau das. Der Abgleich läuft automatisch, wenn du die Fläche änderst („Schritt 2 von 2: Häuser prüfen“) und auf Wunsch über **Menü ⋯ › Häuser abgleichen**.",
    ],
    tip: "„Alles stimmt“ heißt: Häuser und Fläche passen zusammen.",
    related: ["gebiete.abstecken"],
  },
  "gebiete.teilen": {
    title: "Gebiet teilen",
    lead: "Eine fertige Nachricht an das Team – mit einem Link auf Karte und Straßen.",
    body: [
      "Die Teamleitung plant abends, wer morgen wohin geht. **Per WhatsApp teilen** öffnet WhatsApp mit einem fertigen Text: wo, wer, wie viel, wo es losgeht – und einem kurzen **Link**. Den Text kannst du hier und in WhatsApp noch ändern, etwa um Treffpunkt und Uhrzeit zu ergänzen. Chat oder Gruppe wählst du in WhatsApp. **Kopieren** legt den Text in die Zwischenablage, **Vorschau** zeigt, was der Empfänger sieht.",
      "Der Link öffnet **ohne Anmeldung** eine Übersicht mit **Karte, Straßen und Stand**. **Nicht** enthalten sind Besuche, Kunden, Termine und Notizen. Bei einem aufgeteilten Gebiet geht ein Link für **alle Teile** raus („Alle 3 Teile“) – oder nur für diesen Teil.",
      "**Neuen Link erzeugen** macht den bisherigen ungültig – auch in Chats, in die er schon geschickt wurde. Die App verschickt selbst nichts.",
    ],
    who: "Nur mit dem Recht „Gebiete teilen“ – standardmäßig ab Teamleiter.",
    related: ["gebiete.teilgebiete"],
  },
} satisfies Record<string, HelpTopic>;
