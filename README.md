# CarlssonSales – Vertriebs-App für Strom & Gas an der Haustür

Eine Web-App für Door-to-Door-Teams im Energievertrieb:

- **Gebiete auf der Karte abstecken** – Fläche einkreisen, die Straßen holt die App
  selbst aus OpenStreetMap; auf Wunsch gleich ausgewogen auf mehrere Leute aufgeteilt
- **Türen tracken** – nicht angetroffen / angetroffen / Termin / Abschluss, mit einem Daumen bedienbar;
  Ein- und Mehrfamilienhäuser mit eigenem Klingelbrett, jede Tür beliebig oft erfassbar
- **Ablehnungsgründe mit einem Tap** – konfigurierbare Kachel-Auswahl statt Freitext
- **Auftrag erfassen** – öffnet den Tarifrechner des Partners und merkt einen offenen Auftrag vor;
  erst die anschließende Bestätigung zählt als Abschluss
- **Tarifvergleich** – an der Tür in Sekunden zeigen, was ein neuer Tarif über die ganze
  Laufzeit spart, nicht nur im 1. Jahr mit Bonus; Grundversorger vorbelegt, Tarife aus der
  Provisionsliste, Strom und Gas; je Gebiet lassen sich bis zu 3 Verträge mit den Preisen vor Ort
  hinterlegen – sie stehen im Vergleich gleich als neue Tarife da (Schnellvergleich im Gebiet)
- **Gebiet teilen per WhatsApp** – ab Teamleiter schickt die Leitung das geplante Gebiet mit
  kurzer Info (wo, wer, wie viel, wo es losgeht) und einem kurzen Link zur Übersicht mit Karte
  und Straßen in den Chat; aufgeteilte Gebiete gehen einmal für alle Teile raus
- **Termine mit Uhrzeit** – Vorschläge für den Abend, Rufnummer dazu, und am nächsten Tag
  stehen sie oben auf der Tour; bestätigt per WhatsApp oder SMS mit einem Tipp
- **Digitale Visitenkarte** – QR-Code an der Tür: Kunden sehen Bild, Name, Team und
  Ausweisnummer live vom Server, und speichern den Kontakt
- **Kundenliste** – die Geschäftsführung ordnet jedem Auftrag nachträglich den Kunden aus dem
  Buchungsportal zu, mit Rufnummer und Vertragsende; vor Ablauf steht er unter „Fällig“
  zum Anrufen, Besuchen und Umberaten
- **Provisionen** – die Liste aus dem Portal, mit Regeln der Geschäftsführung: jede Person sieht,
  welcher Tarif ihr wie viel bringt (für den Verbrauch des Kunden auf den Euro genau),
  nach ihrem Rang (Berater, Senior Berater, Junior Teamleiter, Teamleiter); Ränge mit Team
  bekommen an den Verträgen ihrer Leute die Differenz – über alle Ebenen –, dazu Boni je
  Tarif, Person oder für Strom + Gas; niemand sieht, was die Ebenen darüber bekommen
- **Preise auf der Karte** – zeigt, wo der Grundversorger besonders teuer ist; Preise in Sekunden
  vom Preisblatt eingetragen oder als Tabelle aus Excel übernommen
- **Übersicht** – Antreff- und Abschlussquoten je Mitarbeiter, Gebiet und Zeitraum; dazu ein
  **Profil** als Netzdiagramm (Fleiß, Antreffen, Termine, Abschluss, Kombi, Nachfassen) im
  Vergleich zum gleich langen Zeitraum davor – fürs Team und je Person
- **Rangliste** – je Kennzahl, der eigene Platz samt Abstand zum nächsten,
  Team-Schnitt, Bestwert und Direktvergleich mit einem Kollegen
- **Karriereleiter** – vier Ränge von Berater bis Teamleiter mit Zielen für den Aufstieg;
  jeder sieht, wo er steht und was zum nächsten Rang fehlt, befördert wird von Hand
- **Team-Feed** – jeder Abschluss erscheint von selbst; dazu eigene Beiträge, Kommentare
  und „Gefällt mir“
- **Abonnieren** – wer Kollegen abonniert, bekommt eine Push-Nachricht aufs Handy,
  sobald sie einen Vertrag machen
- **Profil** – wie bei Twitter, aber mit den eigenen Zahlen: Abschlüsse, Quoten, Platz
  im Team, Serie, Bestwert und Meilensteine
- **Installierbar auf iPhone, iPad und Android-Tablets** – eigenes Symbol, Vollbild ohne Browserleiste,
  Erfassung funktioniert auch ohne Empfang
- **Einstellungen für jeden selbst** – zehn Akzentfarben (jede wie eine eigene Ausgabe der
  App), Hell/Dunkel, Textgröße, Effekte, und fast jede Funktion beim Klinken, auf der
  Karte, in der Übersicht und bei den Mitteilungen ein- und ausschaltbar
- **Einführung als Video** – alle Funktionen in zweieinhalb Minuten unter Profil ›
  Einführung, mit Kapitelmarken zum Springen; gebaut aus Code in
  [video/einfuehrung](video/einfuehrung/README.md)

Die Oberfläche ist mobil-first (der Außendienst klinkt mit Handy oder iPad – Klinken ist
für beide eigens ausgelegt, siehe [Auf dem iPad](#auf-dem-ipad)), das Leitungs-Dashboard
funktioniert zusätzlich am Desktop.

**Installation auf Handy, iPad und Android-Tablet: [docs/IPHONE-IPAD.md](docs/IPHONE-IPAD.md)** –
auch ältere Geräte wie ein Samsung Galaxy Tab A laufen flüssig (leichte Darstellung,
Unterstützung für Chrome und Samsung Internet ab Version 90).

---

## Schnellstart

```bash
npm install
cp .env.example .env.local        # Werte anpassen, vor allem SESSION_SECRET
npm run db:seed                   # Datenbank + erste Geschäftsführung anlegen
npm run dev                       # http://localhost:3000
```

Beim Serverstart legt die App Team und Geschäftsführung automatisch an, sobald
`SEED_LEADER_EMAIL` und `SEED_LEADER_PASSWORD` gesetzt sind – lokal genügt
`npm run db:seed`. Danach lautet der Login standardmäßig:

| Rolle            | E-Mail                | Passwort    |
|------------------|-----------------------|-------------|
| Geschäftsführung | `leitung@example.de`  | `start1234` |

Eigene Zugangsdaten beim Seed setzen:

```bash
SEED_LEADER_EMAIL=chef@meinefirma.de SEED_LEADER_PASSWORD='EinLangesPasswort' npm run db:seed
```

Mit `SEED_DEMO=1` werden zusätzlich zwei Beispiel-Mitarbeiter und zwei Beispiel-Gebiete
angelegt – praktisch zum Ausprobieren, für den Echtbetrieb weglassen.

**Das Startpasswort nach dem ersten Login ändern** (Profil › Einstellungen › Passwort ändern).
Das kann jede Person selbst – mit dem bisherigen Passwort; danach sind alle anderen
Geräte abgemeldet. Neu gesetzt von der Leitung wird es unter Profil › Verwaltung › Mitglieder.

---

## Navigation

Gebaut für iPad (hochkant und quer) und Mac – fürs Handy gibt es kein eigenes Layout mehr.
Links die Seitenleiste mit **fünf Bereichen**, für alle Rollen gleich; was darin steht,
richtet sich nach Rolle und Rechten:

| Bereich | Seiten |
| --- | --- |
| **Heute** | Übersicht (Leitung: Meine Zahlen), Termine |
| **Gebiete** | Gebiete mit Karte, Arbeitsmodus |
| **Kunden** | Kundenliste, Tarifvergleich, Energiepreise, Tarifrechner (öffnet das Portal) |
| **Team** | Feed, Rangliste, Erfolge, Karriere, Provisionen, Akademie |
| **Einstellungen** | Ich, App, Verwaltung – als Spalte |

Oben in jedem Bereich stehen seine Seiten als Reiter (Bereichsleiste); jede Seite hat
denselben kompakten Kopf. Der Arbeitsmodus hat einen eigenen Knopf ganz oben in der
Seitenleiste. Code: `src/lib/nav.ts`, `src/components/AppNav.tsx`.

## Rollen und Berechtigungen

| | Geschäftsführung | Vertrieb |
|---|---|---|
| Gebiete abstecken, aufteilen, Straßen pflegen, zuteilen | ✅ | – |
| Gebiete per WhatsApp teilen | ✅ | ✅ (ab Teamleiter, einstellbar) |
| Mitarbeiter anlegen, Passwörter setzen | ✅ | – |
| Ablehnungsgründe konfigurieren | ✅ | – |
| Türen erfassen | ✅ | ✅ |
| Eigene Gebiete sehen, Status melden | ✅ (alle) | ✅ (eigene) |
| Auswertung | ganzes Team | nur eigene Zahlen |
| Vergleich (Rangliste, Profile mit Zahlen) | ✅ | ✅ |
| Feed: posten, kommentieren, abonnieren | ✅ | ✅ |
| Fremde Beiträge und Kommentare löschen | ✅ | – |
| Kundenliste: Kunden zuordnen, Wiedervorlage, Export | ✅ | – |
| Provisionsliste mit den eigenen Beträgen | ✅ (Admin-Provision) | ✅ |
| Provisionen verwalten: Liste importieren, Regeln, Boni | ✅ | – |
| Ränge vergeben und einstellen (Name, Satz, Team, Ziele) | ✅ | – |
| Eigenes Team aufbauen, Differenz an dessen Verträgen | ✅ | ✅ (ab Junior Teamleiter, einstellbar) |
| Energiekarte | ✅ | ✅ |
| Akademie: Module lernen, Quiz ablegen | ✅ | ✅ |
| Akademie: Stand des Teams | ✅ | – |

Die Tabelle beschreibt die Rollenstandards. Unter **Profil › Verwaltung › Rechte** lassen
sich 23 Rechte pro Person auf **Standard**, **Erlauben** oder **Entziehen** setzen:
Gebiete erstellen/sehen/bearbeiten/zuteilen/löschen/teilen, Besuchskorrekturen, Türsperren,
Teamtermine, Kundenliste, Provisionen verwalten, Teamauswertung,
Mitglieder- und Strukturverwaltung, Rollen und Stufen, Berechtigungen, Einladungen, Energiepreise und
Referenzwerte, Tagesquelle, Ablehnungsgründe und Feedmoderation. Ein ausdrücklicher Entzug hat Vorrang vor
automatischen Rechten; „Standard“ folgt der aktuellen Rolle und Struktur.

**Sobald mindestens eine aktive Person in der eigenen Struktur ist**, darf auch
ein Vertriebsmitglied eigene Gebiete erstellen, aufteilen, bearbeiten, zuteilen
und löschen. Ein Erstellrecht kann außerdem einzeln vergeben werden, auch ohne
eigene Struktur. Bearbeiten, Zuteilen und Löschen sind dabei standardmäßig erlaubt
und können separat entzogen werden. Ohne Zuteilungsrecht werden neue Gebiete der
erstellenden Person selbst zugeteilt. Die erstellende Person behält Zugriff,
auch nach Zuteilung an jemand anderen. Bestehende Gebiete behalten ihre Zuteilung.

Strukturverantwortliche dürfen Berechtigungen für Personen unterhalb ihrer
Struktur vergeben; die Geschäftsführung für andere Personen ihres Teams. Sie können
nur Rechte vergeben oder ändern, die sie selbst besitzen. Auch zusätzliche
automatische Rechte beim Erlauben von „Gebiete erstellen“ werden dabei geprüft.
Eigene Berechtigungen müssen andere Verantwortliche ändern. Wer zur Geschäftsführung
gehört und welche [Stufe](#stufen-im-vertrieb) jemand im Vertrieb hat, entscheidet nur die
Geschäftsführung selbst – mit dem Recht „Rollen und Stufen ändern“.

Im Vertrieb sind Gebiete auf selbst erstellte und zugeteilte Gebiete begrenzt.
„Alle Teamgebiete sehen“ erweitert diesen Zugriff ausdrücklich und ermöglicht
mit dem Zuteilungsrecht Zuteilungen im ganzen Team. Mitglieder- und
Strukturverwaltung bleiben für Vertriebsmitglieder innerhalb der eigenen
Struktur. Teamtermine und Teamauswertung werden unabhängig davon freigegeben.
Persönliche Türerfassung, Statusmeldungen in zugeteilten Gebieten, eigene Termine,
eigene Zahlen und eigene Community-Beiträge bleiben wie bisher möglich.

Navigation und Schaltflächen folgen den Rechten; jede geschützte API prüft sie
zusätzlich serverseitig bei jeder Anfrage. Änderungen benötigen keinen neuen
Login. Die Migration ergänzt `user_permissions` und `territories.created_by`
automatisch beim Serverstart. **Nach dem Update einen laufenden Server neu starten.**
Die Sicherheitstests laufen über `npm test`, einschließlich
`scripts/tests/permissions.test.ts`.

Die Navigation (fünf Bereiche, siehe oben) ist für alle Rollen gleich; der Vertrieb
landet beim Öffnen im Arbeitsmodus, die Leitung auf der Übersicht. Die Verwaltung
(Mitglieder, Visitenkarten, Einladungen, Rechte, Ränge, Ablehnungsgründe, Energie & Tarif,
Provisionsregeln) steht – je nach Recht – in der Spalte der Einstellungen; `/verwaltung`
führt zur ersten Seite davon.

Im Arbeitsmodus hat der Kopf der Straße neben „Karte“ nur **einen** Knopf (**⋯ Werkzeuge**): Visitenkarte zeigen,
Tarife vergleichen, Termine. Fällige Termine stehen als Zahl am Knopf. Derselbe Knopf steht
auch im Mehrfamilienhaus. Alte Adressen
(`/feed`, `/vergleich`, `/level`, `/auswertung`, `/mehr`, `/einladungen`,
`/berechtigungen`, `/einstellungen`) leiten auf die neuen weiter.

---

## Der Ablauf an der Tür

1. Gebiet und Straße auswählen (bleibt stehen, bis gewechselt wird)
2. Haus in der Liste antippen. Die Häuser der Straße stehen als **Tabelle** – nach dem
   Vorbild der Glasfaser-Vertriebs-App der Telekom: links fett die Nummer, daneben der
   Stand in Worten („Nicht angetroffen · 2×“, „Kein Interesse“, „Termin vereinbart“,
   „Abschluss am 12.03.2026“), darunter wer zuletzt da war und wann, rechts das Zeichen.
   Jede zweite Zeile ist leicht getönt, ein **grüner Balken** links markiert Häuser mit
   Abschluss. Darüber **„Nr. filtern“** (statt blättern; fehlt eine Nummer, lässt sie sich
   dort öffnen), **In meiner Nähe** und **Nur offene**. Die gewählte Nummer wird zur grünen
   Plakette, und die Ergebnisleiste nennt darüber dieselbe Tür.
3. Eines der Ergebnisse tippen. **Die Tür bleibt danach gewählt** (im Mehrfamilienhaus
   nicht – dort wählt man die nächste Klingel selbst) – nichts springt von
   selbst weiter, die Zeile zeigt sofort den neuen Stand (auch ohne Netz):
   - **Nicht angetroffen** – sofort gespeichert. Gezählt wird jeder Versuch („3×“), eine
     Grenze gibt es nicht: die Tür bleibt offen, bis jemand angetroffen wird.
   - **Angetroffen – kein Abschluss** – es öffnet sich die Kachel-Auswahl mit den
     Ablehnungsgründen; ein Tap speichert. Optional eine Notiz dazu.
   - **Termin vereinbart** – kurze Abfrage: Vorschläge wie „Morgen 18:00“ oder freie
     Eingabe; Name, Rufnummer und Notiz sind optional. Ein Termin ohne Uhrzeit verfällt, deshalb fragt die
     App danach.
4. **Auftrag erfassen** – der große grüne Button merkt den Auftrag vor **und öffnet im selben
   Moment den Tarifrechner des Partners**
   (`https://stromundgasportal.de/eingabe/`, änderbar über
   `NEXT_PUBLIC_TARIFRECHNER_URL`). Dort wird der Auftrag aufgenommen und unterschrieben –
   Kundendaten, Widerrufsbelehrung und Unterschrift gehören in den Tarifrechner und nicht
   ein zweites Mal in diese App. Das Fenster wird direkt beim Antippen geöffnet, damit kein
   Popup-Blocker dazwischenkommt; blockiert der Browser es trotzdem, wechselt die App selbst
   auf die Seite.
   Bei der Rückkehr fragt die App nach **Abschluss bestätigen**, **Später fortsetzen** oder
   **Abgebrochen**. Nur die Bestätigung erzeugt Besuch, Abschluss und Feedmeldung.
   Offene Aufträge stehen beim Klinken und auf der Leitungsübersicht; über „Tarifrechner
   öffnen“ lässt sich die Erfassung fortsetzen. Öffnen, Bestätigen und Abbrechen werden
   bei fehlender Verbindung kontogebunden lokal vorgemerkt und danach synchronisiert.
   Wiederholtes Bestätigen erzeugt keinen zweiten Verkauf. Bestehende Abschlüsse und
   bereits wartende Besuche bleiben erhalten.
5. Vertippt? „Letzten Eintrag rückgängig machen“ – für eigene Einträge bis 15 Minuten,
   die Geschäftsführung kann jederzeit korrigieren.

**Keine Tür ist je „erledigt“.** Kunden lassen sich beliebig oft antreffen – auch nach
einem Abschluss, denn Leute ziehen um und Verträge laufen aus. Ein Abschluss sperrt
nichts: die Zeile zeigt „Abschluss am 12.03.2026“ (auch später, wenn danach schon wieder
jemand da war), die Tür bleibt erfassbar. „Offen“ heißt nur: hier wurde noch niemand
angetroffen – danach richten sich „Nur offene“, die Zählung „12 von 24 offen“ und
„In meiner Nähe“. Zu ist eine Tür nur, wenn sie jemand ausdrücklich **sperrt**.

Eine Hausnummer antippen, Ergebnis antippen – mehr braucht eine Tür nicht. Nach **Ein- oder
Mehrfamilienhaus** fragt die App nur, wo die Karte mehrere Wohnungen kennt; sonst macht der
Knopf „MFH“ neben der Adresse aus der Tür ein Mehrfamilienhaus.
Im Mehrfamilienhaus werden die Klingelschilder angelegt – entweder die Namen vom Brett
zuerst als Anzahl („14 Klingeln“), Namen bei Bedarf. Danach zählt jede Klingel als eigene Tür.

Ein Mehrfamilienhaus **öffnet sich wie ein Ordner**: ein Tipp auf die Zeile, und man ist
*im* Haus – oben „‹ Bahnhofstraße“ und „Nr. 12“, darunter nur seine Klingeln in der
Reihenfolge am Brett (Name, Etage, Stand). Die Hausnummern der Straße sind dort bewusst
weg. Klingel antippen, Ergebnis tippen – danach ist keine Klingel gewählt, die nächste wählt
man selbst. „Bearbeiten“ pflegt Schilder, Haustyp und Sperre; „‹ Bahnhofstraße“ führt
zurück in die Straße, das Haus dabei im Blick. Ab neun Klingeln gibt es „Name filtern“.

Wer ausdrücklich keinen Besuch will, bekommt über **Sperren** einen dauerhaften Eintrag
fürs ganze Team – aufheben kann ihn nur die Geschäftsführung.

### Auf dem iPad

Klinken ist fürs iPad eigens ausgelegt – hochkant wie quer, vom iPad mini bis zum
13-Zoll-Modell ([hochkant](docs/screenshots/klinken-ipad-hoch-hell.png),
[quer](docs/screenshots/klinken-ipad-quer-hell.png),
[quer dunkel](docs/screenshots/klinken-ipad-quer-dunkel.png)):

- **Die Ergebnisknöpfe stehen immer an derselben Stelle** – unten angedockt, wie viele
  Termine, Hinweise oder offene Aufträge auch darüber stehen. Gleiche Anordnung wie am
  Handy (oben „Nicht da“ / „Ohne Abschluss“, unten „Termin“ / „Auftrag starten“), nur
  größer: 76 pt hoch, quer als Tastenfeld 88 pt. Hält man das iPad unten an den Ecken,
  erreicht der Daumen die äußeren Knöpfe – „Nicht da“ also mit der haltenden Hand.
- **Hochkant**: eine Spalte – oben die Straße, darunter die Liste der Häuser bzw. im
  Mehrfamilienhaus der Klingeln, unten die Knöpfe. Wird eine gewählte Zeile von der
  Leiste verdeckt, rollt die Liste genau so weit, dass sie darüber steht.
- **Quer**: dieselbe Spalte, die vier Knöpfe nebeneinander (Zeichen über dem Wort) –
  so passen mehr Zeilen ins Bild. Die Seitenleiste bleibt dafür schmal; wer sie
  aufklappt, behält sie.
- **„Rückgängig“** erscheint direkt über den Knöpfen.
- **Blätter** (Ablehnungsgrund, Termin …) öffnen als Dialog in der Mitte; die Gründe
  stehen in drei breiten Spalten. Ist die Bildschirmtastatur offen (Name, Telefon),
  rückt der Dialog darüber – „Speichern“ bleibt sichtbar.

### In meiner Nähe

Mit Standortfreigabe weiß Klinken, wo man steht, und rechnet alles auf dem Gerät
(Luftlinie, ohne Netz und ohne Kartendienst):

- **„In meiner Nähe“** (Fadenkreuz neben „Nr. filtern“, und oben in „Wo bist du?“) wählt die
  **nächste offene Tür** in allen eigenen Gebieten – auch in einer anderen Straße oder
  einem anderen Gebiet (ein Mehrfamilienhaus öffnet sich gleich) – und nennt die
  Entfernung. Das passiert nur auf Tipp, nie von selbst. Ist sie weiter weg, bietet der Hinweis
  gleich die Fußgänger-Route an. Gebiete, die nur wegen eigener Termine in der Tour
  stehen, schlägt die App nicht vor.
- **Weit weg von der gewählten Tür?** Steht man mindestens 150 m entfernt und liegt eine
  offene Tür höchstens halb so weit weg (etwa nach der Fahrt ins Gebiet, wenn noch die
  Straße von gestern eingestellt ist), erscheint über der Liste der Hinweis
  „Nächste offene Tür · 80 m“ – ein Tipp stellt sie ein, das × blendet ihn aus, bis man
  ein Stück weitergegangen ist. Beim Gang die Straße hinauf bleibt es ruhig.
- **Entfernung zur gewählten Tür** steht in der Ergebnisleiste („390 m entfernt“) –
  steht man davor, nichts.
- **Wo bist du?** zeigt die Entfernung zu jedem Gebiet und jeder Straße (bis zur nächsten
  offenen Tür dort) und ordnet **nach Nähe** – erledigte Straßen nach hinten; „Reihenfolge“
  schaltet auf die Reihenfolge des Gebiets zurück (die Wahl merkt sich das Gerät). Beim
  Gebietswechsel öffnet die nächstgelegene Straße mit offenen Türen.
- **Straße gewechselt?** Dann ist noch keine Tür gewählt – man tippt die an, vor der man
  steht.
- **Keine offene Tür mehr in der Straße:** „Weiter: …“ in der Ergebnisleiste führt in die
  nächstgelegene Straße mit offenen Türen.
- **Geschäftsführung in fremden Gebieten:** Deren Häuser lädt die Tour erst bei Bedarf. Liegt
  so ein Gebiet deutlich näher, lädt „In meiner Nähe“ es und sucht dort weiter.

Die Entfernungen sind ehrlich: ist der Standort ungenau (über 50 m) oder hat eine
Hausnummer in OpenStreetMap keinen eigenen Punkt (dann zählt das Nachbarhaus), steht
„ca.“ davor; ab 1 km Ungenauigkeit (etwa Ortung über die IP am Rechner) schlägt die App
nichts vor. Geortet wird genau (GPS), solange die Tour offen ist; im Hintergrund und
wenn zwei Minuten niemand das Handy bedient (Gespräch an der Tür), ruht die Ortung, um
den Akku zu schonen – der nächste Tipp weckt sie. Im
[Super-Energiesparmodus](#akku-und-super-energiesparmodus) ortet nur „In meiner Nähe“.
Rechenkern: `src/lib/geo/nearby.ts`, Tests in `scripts/tests/nearby.test.ts`.

Die Ablehnungsgründe sind vorbelegt (zufrieden mit Anbieter, kein Interesse, Vertrag läuft
noch, muss mit Partner sprechen, keine Haustürgeschäfte …) und unter **Einstellungen**
frei änderbar: umbenennen, ausblenden, sortieren, eigene ergänzen. Jeder Grund trägt ein
Zeichen aus der App-eigenen Symbolfamilie auf einer farbigen Kachel (27 zur Auswahl, von
„Stoppuhr“ bis „Umzugskarton“) – keine Emojis, die auf jedem Gerät anders aussehen.
Gründe aus älteren Versionen bekommen beim ersten Start das passende Zeichen.

---

## Arbeitsmodus

Klinken und Arbeitsmodus sind **eins**: unter **`/arbeit`** liegt der einzige Ort für die
Tür, als Vollbild ohne Seitenleiste (alte Links auf `/tour` führen samt Straße dorthin).
Gebaut fürs iPad – hochkant wie quer – und den Mac.

- **Oben die Leiste:** „‹ App“ zurück in die App, Abschlüsse heute mit Ring zum Tagesziel
  (und Platz im Team), rechts „Team“ und „⋯“ (Mein Stand, Pause, Schicht beenden).
- **Darunter die Straße:** Name (Tipp wählt eine andere Straße aus der Liste), fett
  „x von y offen“, Versorger und Preis, rechts **Karte** und die Werkzeuge hinter „⋯“.
  Was zuerst kommt – **Liste** oder **Karte** – stellt jeder unter Einstellungen ›
  Arbeitsmodus › Beim Öffnen ein (Standard: Liste); „Karte“ und „‹ Liste“ wechseln jederzeit.
- **Die Karte:** das Gebiet in 3D. Die Häuser der Straße stehen **in der Farbe ihres Stands**
  auf (offen blau, Nochmal grau, Termin schiefer, Abschluss Mandarine), die Nachbarn treten hell
  zurück, die Nummer steht als **Schild auf dem Dach** – mehrere Türen an einem Haus als „12, 14“.
  Nah dran steht darunter, was man vor dem Klingeln wissen will: Termin mit Uhrzeit, offene
  Klingeln im Mehrfamilienhaus, wie oft niemand da war und wann, der Grund einer Absage,
  Abschluss, Sperre. Findet die Karte kein Gebäude zur Tür, steht sie als Kreis da (mit derselben
  Zeile). Die **Legende ist ein Filter** und zählt je Stand mit: antippen blendet einen Stand aus
  und ein. **Kollegen in der Schicht** stehen mit ihrem Bild an der zuletzt erfassten Tür (keine
  Ortung). Gekippt bleiben nur die wichtigen Orte der Karte sichtbar.
  Code: `TourMap.tsx`, Zeile je Tür in `door-info.ts`, Zuordnung Tür → Gebäude in
  `src/components/map/house-match.ts`, Schilder in `src/components/map/house-badge.ts`.
- **Unten die vier Knöpfe wie gewohnt:** Nicht da, Ohne Abschluss, Termin, Auftrag starten
  (öffnet den Tarifrechner des Partners wie bisher).
- **Die Schicht läuft von selbst:** Der erste Eintrag des Tages startet sie (nur wenn er
  frisch ist, nicht beim Nachreichen alter Einträge ohne Netz). Sie endet mit „Schicht
  beenden“ oder nach drei Stunden ohne Lebenszeichen.
- **Einfamilienhaus:** die Tür bleibt nach dem Ergebnis gewählt.
  **Mehrfamilienhaus:** nach dem Ergebnis ist **keine** Klingel gewählt – die nächste wählt
  man selbst in der Liste (die Liste scrollt frei, auch nachdem Blätter offen waren).
  Klingeln legt man über die **Anzahl** an („14“ → „Klingeln anlegen“); Namen sind
  optional („Lieber Namen eintippen“) und lassen sich später je Klingel nachtragen.
- **Termin:** nur die Uhrzeit ist Pflicht; Name, Telefon und Notiz stehen aufgeklappt
  bereit, wenn man sie braucht.
- **Team:** „Live“ zeigt, wer draußen ist (oder Pause macht), mit Zahlen und Platz, dazu
  alle Abschlüsse und Termine des Tages. „Funk“ sind kurze Nachrichten an alle – mit
  Sätzen zum Antippen. Neues erscheint kurz unter der Leiste.
- **Mein Stand und Bilanz:** Türen, Gespräche, Termine, Abschlüsse; Tempo (Türen/Std.),
  Quoten, Platz im Team und der Vergleich mit dem eigenen Durchschnittstag. Am Ende der
  Schicht steht dieselbe Bilanz als Zusammenfassung.
- Push „Funk im Arbeitsmodus“ (Einstellungen › Mitteilungen): Nachrichten an alle, die
  gerade eine Schicht haben.

Einstiege: der Mandarine-Knopf „Arbeitsmodus“ oben in der Seitenleiste, Gebiete ›
Arbeitsmodus, eine Straße im Gebiet, oder als Startseite unter Einstellungen › Bereiche ›
Beim Öffnen. Code: `src/app/(arbeit)/`, die Tür in `src/app/(app)/tour/`,
`src/lib/work.ts` (inkl. `autoStartShift`), `src/lib/work-model.ts`, API unter `/api/arbeit`.

### Preisentwicklung zeigen

Das stärkste Argument an der Tür: die Preise steigen – immer wieder. Über **⋯ ›
Preisentwicklung zeigen** (an der Tür im Arbeitsmodus und beim Klinken) öffnet ein Bild, zu dem
der Berater redet. Ohne Kundendaten, nur Bundesschnitt, jede Zahl mit Quelle – funktioniert
auch ohne Netz. Oben Strom oder Gas (vorgewählt nach der gewählten Sparte), dann von oben nach
unten wie ein Gespräch:

1. **Anker:** „Strom für Haushalte seit 2000 – **2,7× so teuer**“, von 13,94 auf 37,30 ct/kWh, mit
   dem Verlauf als Linie, Höchststand 2023 und dem roten, gestrichelten Schritt „Grundversorger:
   +8 % angekündigt“. Gas: seit 2020 2,0×.
2. **Häufigkeit:** jedes Kästchen ein Jahr, rot = teurer als im Vorjahr – „22 von 26 Jahren“,
   im Schnitt +3,9 % pro Jahr. Zum Zeigen mit dem Finger.
3. **Dringlichkeit:** „Gerade angekündigt: 329 Grundversorger erhöhen“ (Gas: 361, +14 %), mit
   Zeitraum.
4. **Verlustangst:** „Ein Haushalt wie Ihrer“ – per Tipp 1 bis 4+ Personen (Gas: Wohnung,
   Reihenhaus, Haus). „Wechsel spart rund 370 € im Jahr“ und „Abwarten kostet: die Erhöhung
   allein macht +113 € im Jahr“, darunter drei Balken: Grundversorgung nach der Erhöhung (rot),
   heute (grau), neuer Tarif mit Preisgarantie (grün).
5. **Sozialer Beweis:** zehn Häuser, acht grün – „8 von 10 Haushalten zahlen nicht mehr den
   Grundversorgungstarif“, „Jeden Tag wechseln rund 19.000 Haushalte ihren Stromanbieter“.
6. **Vertrauen:** unten alle Quellen mit Stand (BDEW, Verivox, Bundesnetzagentur) und der ehrliche
   Satz, dass der Preis vor Ort abweichen kann.

Auf dem iPad steht alles nebeneinander auf einen Blick, am Handy untereinander zum Rollen.
Gerechnet wird mit Durchschnittspreisen inkl. anteiligem Grundpreis: Ersparnis = (Grundversorgung
× (1 + angekündigte Erhöhung) − Neukundentarif) × Verbrauch, auf 10 € gerundet; der Anteil der
Haushalte wird abgerundet – versprochen wird nie mehr, als die Quelle hergibt.

**Pflege:** Alle Zahlen stehen mit Quelle in `src/lib/price-story.ts` – einmal im Quartal die
BDEW-Reihen ergänzen (Strom- und Gaspreisanalyse erscheinen im Januar, April, August und
Oktober), bei neuen Verivox-Meldungen die angekündigten Erhöhungen, und `STAND` anpassen.
Oberfläche: `src/components/PriceStory.tsx`, Tests mit den Kontrollwerten in
`scripts/tests/price-story.test.ts`.

## Termine

Unter **Termine** (Geschäftsführung: alle, Außendienst: die eigenen) steht, was an der Tür
vereinbart wurde – nach Tagen geordnet, überfällige ganz oben und rot markiert. Von dort
aus lässt sich anrufen, die Route öffnen oder der Termin abhaken; abgehakte stehen unter
„Erledigt“ und lassen sich wieder öffnen. Termine von heute erscheinen zusätzlich
am Kopf der Tour; ein Tipp darauf stellt Straße, Hausnummer und Klingel ein.

Gespeichert wird die **Ortszeit** (`2026-09-21 18:00`). Ob ein Termin „heute“ ist,
entscheidet das Gerät und nicht der Server: vor der Tür zählt die Uhr an der Wand.

### Termin bestätigen per WhatsApp oder SMS

Wer beim Termin eine Rufnummer einträgt, bekommt nach dem Speichern gleich das Blatt
**Termin bestätigen** – solange der Kunde noch an der Tür steht. Ein Tipp öffnet WhatsApp
oder die Nachrichten-App mit fertigem Text:

> Guten Tag Frau Müller,
>
> wie besprochen komme ich am Mittwoch, 28.10., um 18:00 Uhr wieder bei Ihnen vorbei – zur
> Beratung zu Strom und Gas. Passt es doch nicht? Dann antworten Sie einfach auf diese Nachricht.
>
> Viele Grüße · Name · Team · Link zur [Visitenkarte](#digitale-visitenkarte)

Der Text lässt sich in WhatsApp bzw. der SMS vor dem Senden noch ändern. Gesendet wird vom
eigenen Handy – die App verschickt nichts selbst, braucht dafür keinen Dienst und kein Netz
(WhatsApp und SMS senden nach). „Frau Müller“ oder „Familie Schmidt“ stehen in der Anrede;
nur ein Nachname vom Klingelschild nicht, das klänge schroff. Am selben Tag heißt es „heute
um 18:00 Uhr“, sonst mit Wochentag und Datum – „morgen“ wäre falsch, wenn jemand die
Nachricht erst am nächsten Tag liest. Rufnummern mit 0 vorn gelten als deutsche Nummern
(`+49`), „+49 (0)171 …“ wird richtig gelesen.

Dieselben zwei Knöpfe stehen unter **Termine** im Blatt eines Termins – für die eigenen,
offenen und noch nicht vorbeigegangenen. Die Geschäftsführung bestätigt keine Termine im Namen
anderer. Rechenkern: `src/lib/confirmation.ts`, Tests in `scripts/tests/business-card.test.ts`.

### Terminerinnerungen per Push

Unter **Termine** lässt sich Push auf dem Gerät einschalten. Offene eigene Termine
lösen etwa **15 Minuten vorher** eine Erinnerung aus, auch bei geschlossener App.
Die Nachricht enthält nur die Uhrzeit; beim Antippen öffnet sie den betreffenden
Termin mit Anruf- und Routen-Schaltflächen. Erledigte und bereits vergangene Termine
werden übersprungen. Nicht zugestellte Erinnerungen werden vor Terminbeginn erneut
versucht; eine erfolgreiche Erinnerung wird nicht erneut versendet.

Neue Termine speichern zusätzlich die Gerätezeitzone und den UTC-Zeitpunkt. Alte
Termine verwenden **Europe/Berlin**. Verschiebungen aktualisieren den Zeitpunkt.
Der laufende Node-Server prüft alle 30 Sekunden; dafür ist kein zusätzlicher Cron-Dienst
nötig. Die App benötigt wie bisher Push-Erlaubnis; auf iPhone/iPad ist die Installation
auf dem Home-Bildschirm nötig. Der Server muss während des Erinnerungsfensters laufen.

### Gebietsübergabe

Die Gebietsdetails zeigen eine **Übergabeübersicht** mit offenen Türen, bisherigen
Versuchen, gesperrten Klingeln, Teamnotiz und offenen Terminen samt Verantwortlichen.
Türzahlen beziehen sich auf hinterlegte Häuser/Klingeln; fehlende Klingelbretter werden
kenntlich gemacht. Beim Wechsel der Zuteilung wird die neue Person zunächst gewählt,
eine optionale Übergabenotiz ergänzt und dann **Übergabe speichern** gedrückt.

Bei offenen Terminen muss ausdrücklich gewählt werden: **bei bisherigen Verantwortlichen
belassen** oder **an die neu zugeteilte Person übergeben**. Letzteres benötigt zusätzlich
„Teamtermine“; ohne neue Person ist nur das Belassen möglich. Die Übergabe ändert die
Terminverantwortung, Terminliste und Push-Empfänger, bewahrt jedoch Besuchsautor,
ursprüngliche Auswertung und Zahlen. Zuteilung und Terminübergabe werden gemeinsam gespeichert;
eine inzwischen geänderte Zuteilung erfordert ein erneutes Laden der Seite. Die letzte
Übergabe samt Notiz wird im Gebiet angezeigt.

Die Datenbank wird beim nächsten Serverstart automatisch erweitert. Nach dem Update
einen laufenden Server neu starten. Tests: `npm test` (einschließlich
`scripts/tests/sales-reminders-handover.test.ts`).

## Tarifvergleich

Vergleichsportale und die Tarifliste zeigen meist die Ersparnis im 1. Jahr samt Bonus. Der
Bonus kommt aber nur einmal – über zwei Jahre sieht die Reihenfolge oft anders aus. Der
Tarifvergleich rechnet deshalb immer über den ganzen Zeitraum:

| | |
|---|---|
| Jahreskosten | Grundpreis €/Jahr + Verbrauch kWh × Arbeitspreis ct/kWh / 100 |
| Gesamtkosten über N Jahre | N × Jahreskosten − Bonus (der Bonus zählt einmal, im 1. Jahr) |
| Ersparnis | Gesamtkosten aktueller Vertrag − Gesamtkosten neuer Tarif |
| Abschlag | Jahreskosten / 12, ohne Bonus |
| Break-even | (N × (Grundpreis alt − neu) + Bonus neu − Bonus alt) / (N × (Arbeitspreis neu − alt) / 100) |

Ist der Arbeitspreis des neuen Tarifs höher, ist er **bis** zum Break-even günstiger, sonst
**ab** diesem Verbrauch. Beispiel mit 2.000 kWh über 2 Jahre gegen Stadtwerke Kiel (120,60 €/Jahr,
36,57 ct): E wie Einfach (0 €, 41,87 ct, 80 € Bonus) kostet 1.594,80 € statt 1.704,00 € und spart
109,20 €, günstiger bis ca. 3.030 kWh; OStrom (194,71 €/Jahr, 33,53 ct, 100 € Bonus) kostet
1.630,62 €, spart 73,38 €, günstiger ab ca. 793 kWh – und ist im 1. Jahr 86,69 € günstiger, ab
dem 2. Jahr aber 13,31 € im Jahr teurer.

**Wo:** Beim Klinken über **⋯ › Tarife vergleichen** oben rechts und unter **Auftrag starten ›
Erst Tarife vergleichen** – als Blatt über der Tür, auch ohne Netz. Mit gewählter Tür steht
unter dem Ergebnis **Auftrag starten**, die Sparte ist dann schon gewählt. Außerdem als eigene
Seite **Tarifvergleich** (Seitenleiste, auf dem Handy unter Profil) für Termine, Beratung am
Telefon und das iPad.

**Eingabe** (für den Berater): Strom oder Gas, Jahresverbrauch, Zeitraum (Standard 2 Jahre,
an Laufzeit oder Preisgarantie anpassbar, 1 bis 5 Jahre), der aktuelle Vertrag und beliebig
viele neue Tarife – je Arbeitspreis, Grundpreis und Bonus. Der Grundpreis ist je Zeile **pro
Monat oder pro Jahr** eingebbar (ein Tipp auf „€/Jahr ⇄“ rechnet um), denn die Jahresabrechnung
nennt ihn meist pro Jahr, Portale pro Monat. Unter jedem Tarif steht schon beim Tippen, was er
kostet und spart – ein Tippfehler wie „3657“ statt „36,57“ fällt so sofort auf.

- **Aktueller Vertrag:** beim Klinken ist der Grundversorger des Gebiets vom Preisblatt
  eingetragen (Energiekarte), auf der Seite nach PLZ oder über die Orte der eigenen Gebiete.
  Ein Nachbarort zählt nicht – dort kann ein anderer Versorger liefern.
- **Neue Tarife** werden aus der **Provisionsliste** gewählt statt abgetippt: Tippen sucht in
  Anbieter und Tarifname der Sparte, Tarife, deren Staffel zum Verbrauch passt, stehen vorn.
  Freie Eingabe geht immer.
- **Preise merkt sich das Gerät** je Tarif und PLZ (Tarifpreise hängen vom Netzgebiet ab und
  stehen nicht in der Provisionsliste). An der nächsten Tür derselben PLZ stehen sie als
  „+ Anbieter“ zum Antippen da, und wer einen gemerkten Tarif wählt, bekommt seine Preise
  gleich mit. Gemerkt werden die letzten 60 Tarife für ein halbes Jahr; Kundendaten nicht.
- Der laufende Vergleich bleibt auf dem Gerät stehen (einen Arbeitstag lang), auch über den
  Wechsel in den Tarifrechner des Partners. An einer Tür in einer anderen PLZ beginnt er frisch.

**Ergebnis** (zum Vorzeigen): oben in groß „Über 2 Jahre sparen Sie 109,20 €“ mit Tarif und
bisherigen bzw. neuen Gesamtkosten – oder ehrlich „Ihr aktueller Vertrag bleibt am
günstigsten“. Darunter der Zeitraum zum Umschalten (1, 2, 3 Jahre – daran sieht der Kunde,
warum der Bonus nicht alles ist) und alle Tarife samt aktuellem Vertrag nach Gesamtkosten:
Ersparnis, Break-even, 1. Jahr, Folgejahr und Abschlag. Ist ein Tarif nur dank Bonus günstiger,
steht dabei „Im 1. Jahr … günstiger, ab dem 2. Jahr … pro Jahr teurer“. Der Hinweis darunter
nennt die Annahme gleichbleibender Preise und dass der Grundversorger in der Regel keine
Preisgarantie hat.

**Als Skizze zeigen** (Paper Selling): Unter der Ersparnis schreibt die App die Rechnung wie
von Hand auf Karopapier – Spalten „Heute“, „Neu“ und „Ersparnis“, eine Zeile je Jahr, im
1. Jahr der Bonus als eigene Minuszeile, unten die Summe mit durchgestrichenem alten Preis,
eingekreist „Sie sparen 109,20 €“ und zuletzt der Abschlag im Monat. Aufgebaut in vier
Schritten (heute · neu mit Bonus · Ersparnis · Abschlag), damit der Berater Zeile für Zeile
erklärt: ein Tipp aufs Papier oder „Weiter“ schreibt die nächste Zeile, „Alles zeigen“ springt
ans Ende. Jede Zahl lässt sich mit dem Taschenrechner nachrechnen, und die Ersparnis je Jahr
zeigt, was Portale verschweigen: ist ein Tarif nur dank Bonus günstiger, steht das 2. Jahr rot
mit Minus da. Mit mehreren Tarifen wechselt man oben, welcher gezeichnet wird. Am Ende
**Als Bild teilen** (WhatsApp, Nachrichten …; am Rechner wird das Bild gespeichert) – der Kunde
hat die Rechnung danach auf seinem Handy. Die Schrift ist die Handschrift des Geräts
(Noteworthy auf iPhone und iPad), die Spalten richten sich nach deren gemessener Breite.
Inhalt in `src/lib/tariff-sketch.ts`, Zeichnung in `src/components/tariff/PaperSketch.tsx`.

**Bewusst nicht dabei:** Provisionen (der Bildschirm wird dem Kunden gezeigt), Speichern der
Rechnung am Auftrag oder beim Kunden, Preise teamweit teilen. Rechenkern in
`src/lib/tariff-compare.ts`, Gedächtnis des Geräts in `src/lib/tariff-memory.ts`, Daten vom
Server in `src/lib/tariff-options.ts`, Oberfläche in `src/components/tariff/`. Tests mit den
Kontrollwerten oben in `scripts/tests/tariff-compare.test.ts`.

## Kundenliste

An der Tür nimmt die App keine Kundendaten auf – Name, Anschrift und Unterschrift landen im
Tarifrechner des Partners. Damit das Team einen Kunden nach Ende der Vertragslaufzeit
trotzdem wieder anrufen oder besuchen und neu beraten kann, trägt die Geschäftsführung ihn
nachträglich ein: unter **Kunden** (Seitenleiste, auf dem Handy unter Profil) steht jeder
bestätigte Abschluss des Teams mit Adresse, Produkt, Datum und Verkäufer.

Ein Tipp auf einen Auftrag öffnet das Blatt mit den Angaben aus dem Buchungsportal:

- **Kunde** und **Telefon** – die Rufnummer wird so gespeichert, wie sie im Portal steht
- **Kunden- oder Auftragsnummer** (optional) – um den Vertrag im Portal wiederzufinden
- **Lieferbeginn** und **Laufzeit** – daraus rechnet die App das **Vertragsende**
  (1.11.2026 mit 12 Monaten endet am 31.10.2027); es bleibt von Hand änderbar, denn das
  Portal hat das letzte Wort. Bei Strom und Gas zählt das frühere Ende.
- **Notiz** – Tarif, beste Zeit zum Anrufen …

Drei Ansichten:

- **Fällig** – Verträge, die in den nächsten **60 Tagen** enden oder schon ausgelaufen sind
  (die ausgelaufenen rot oben). In der Zeile: anrufen und als **umberaten** abhaken (mit
  „Rückgängig“). Die nächsten drei stehen auch auf der **Übersicht** unter „Umberatung fällig“.
- **Ohne Kunde** – Abschlüsse, denen noch Name und Rufnummer fehlen: die Liste zum Abarbeiten
  nach dem Blick ins Buchungsportal.
- **Alle** – mit Suche nach Name, Rufnummer, Kundennummer, Straße, Ort und Verkäufer.

Wird nach dem Umberaten ein neues Vertragsende eingetragen, beginnt die Wiedervorlage von
vorn. **Export** lädt die ganze Liste als CSV für Excel (Rufnummern bleiben Text, damit die
führende Null nicht verschwindet). Ohne gewählte Ansicht öffnet die Seite dort, wo gerade
etwas zu tun ist: erst „Fällig“, dann „Ohne Kunde“.

Die Liste sieht und pflegt, wer das Recht **„Kundenliste pflegen“** hat – standardmäßig die
Geschäftsführung, unter **Rechte** auch einzeln vergebbar; sie umfasst dann alle Aufträge des
Teams. Kundendaten hängen am Abschluss: wird der Abschluss zurückgenommen, sind sie mit
weg. „Kundendaten entfernen“ löscht sie, ohne den Abschluss anzutasten. Rechenregeln in
`src/lib/contracts.ts`, Abfragen in `src/lib/customers.ts`, Tests in
`scripts/tests/customers.test.ts`.

## Provisionen

Welcher Tarif bringt wie viel? Unter **Provisionen** (Seitenleiste, auf dem Handy unter
Profil) sieht jede Person ihre eigene Liste: je Anbieter die Tarife mit ihrem Betrag in Euro.
Mit dem **Verbrauch des Kunden** („3500 kWh“) zeigt jede Zeile genau die passende Staffel,
Tarife, die dafür nicht gelten, fallen raus; „Höchste zuerst“ sortiert nach Provision. Dazu
Filter für Strom/Gas, Privat/Gewerbe und „Aktion & Bonus“. Ein Tipp auf den Tarif zeigt alle
Staffeln, davon die Aktion, später die Folgeprovision, die Boni und wann ausgezahlt wird.

### Die Liste aus dem Portal

Die Provisionen in der Liste des Portals sind die der **Geschäftsführung** (Admin-Provision).
Unter **Profil › Verwaltung › Provisionsregeln › Liste importieren** wird der Export
„Meine Provisionen“ als Excel-Datei hochgeladen (oder die Tabelle aus Excel eingefügt). Die
App liest Anbieter, Tarif, Verbrauch von/bis, Grund-, Aktions- und Folgeprovision sowie
Abschluss/Anschluss (wann ausgezahlt wird) und zeigt vor dem Speichern, was neu ist, was sich
ändert und was entfällt. Stand und Ende der Aktion kommen aus dem Dateinamen
(„… 05.11.2026 bis 08.11.2026“); danach zählt nur noch die Grundprovision.

- **Sparte und Kundenart** stehen nicht im Export. Die App erkennt sie am Tarifnamen
  („Strom spar24“ von Goldgas ist Strom). Steht weder Strom noch Gas im Namen, ist Strom nur
  geraten – solche Tarife stehen unter „Sparte prüfen“, ein Tipp bestätigt oder ändert.
- **Individuelle Provision**: Zeilen mit Platzhalter (0,001 €) zeigt die App als „individuell“.
- **Erneut importieren** ersetzt die Beträge. Sparte, Hinweis, Ausblenden und Ausnahmen eines
  Tarifs bleiben; was nicht mehr in der Liste steht, wird als „entfallen“ ausgeblendet.

### Regeln

| Regel | Wer | Wirkung |
|---|---|---|
| Standardsatz | Geschäftsführung | der Satz des Rangs **Berater**, z. B. 60 % der Admin-Provision – damit starten alle |
| Ränge | Geschäftsführung | **Senior Berater**, **Junior Teamleiter** und **Teamleiter** bekommen einen höheren Satz, z. B. 65, 70 und 75 %: die ganze Liste verschiebt sich um dieselben Prozentpunkte, auch bei Ausnahmen |
| Ausnahme | Geschäftsführung | je Sparte, Anbieter oder Tarif ein anderer Satz oder ein fester Betrag – die genauere gilt: Tarif vor Anbieter vor Sparte vor Standard |
| Individueller Satz | Geschäftsführung | für eine einzelne Person statt des Satzes ihres Rangs, z. B. 68 % |
| Differenz | automatisch | jede Führungskraft mit Team-Rang bekommt an jedem Vertrag ihrer Leute den Unterschied zum höchsten Betrag unter ihr – über alle Ebenen |

### Ränge und Karriereleiter

Jede Person im Vertrieb hat einen von vier Rängen: **Berater**, **Senior Berater**,
**Junior Teamleiter** und **Teamleiter**. Unter **Profil › Verwaltung › Ränge**
(`/einstellungen/raenge`, Recht „Rollen und Stufen ändern“) stellt die Geschäftsführung je
Rang den **Namen**, den **Satz**, ob er ein **Team** haben darf und die **Ziele** für den
Aufstieg ein. Ohne eigenen Satz bekommt ein Rang so viel wie der darunter, nie weniger. Darf
ein Rang ein Team haben, dürfen es alle darüber auch (ab Werk: Junior Teamleiter und
Teamleiter). Ausführlich festgehalten in [docs/RAENGE.md](docs/RAENGE.md).

**Differenz über alle Ebenen.** Jede Führungskraft mit Team-Rang bekommt an einem Vertrag den
Unterschied zwischen ihrem Betrag und dem höchsten Betrag unter ihr in der Kette. Die Firma
zahlt dem Verkäufer nichts weniger und je Vertrag nie mehr als den Satz der obersten Person.
Gleicher Rang darüber bekommt nichts; wer deaktiviert ist, wird übersprungen.

| 100 € Admin-Provision, Max (Berater 60 %) → Lisa (65 %, mit Team) → Tom (Teamleiter 75 %) | |
|---|---:|
| Max für seinen Vertrag | 60 € |
| Lisa dazu (65 − 60) | 5 € |
| Tom dazu (75 − 65) | 10 € |
| Die Firma zahlt | 75 € |

**Ziele** hängen am Zielrang, alle müssen erfüllt sein: Abschlüsse (Strom + Gas beim selben
Kunden zählt doppelt), Strom- bzw. Gas-Abschlüsse, Zeit im Rang, Teamgröße, Abschlüsse im
Team als Summe oder Durchschnitt je Person (nur direkte Leute). Zeiträume: seit letztem
Aufstieg, letzte X Monate, laufender Monat oder Quartal – in Berliner Zeit. Team-Ziele lassen
sich nur wählen, wo der Rang darunter ein Team haben darf.

**Befördert wird von Hand.** Sind alle Ziele erreicht, sieht die Person „Bereit“, ihr direkter
Chef (sonst die Geschäftsführung) bekommt eine Push-Nachricht – je Rang einmal. Unter
**Team › Karriere** (`/team/stufen`) steht die Leiter mit den Leuten auf ihren Sprossen,
oben „Bereit für den Aufstieg“; die Geschäftsführung befördert dort oder unter Mitglieder,
auf Wunsch mit Beitrag im Feed und ein paar Worten. Die Person sieht beim nächsten Öffnen
einmal einen Vollbild-Moment. Wer auf einen Rang ohne Team zurückgestuft wird, gibt seine
Leute an die eigene Führungskraft ab. Jeder Wechsel steht im Verlauf im Profil.

Fortschritt und Verlauf sehen nur die Person, die Führungskräfte über ihr und die
Geschäftsführung; alle anderen sehen nur den Rang (im Profil, in Rangliste, Feed und
Mitgliederliste). Was höhere Ränge bekommen, sieht im Vertrieb niemand – die Leiter nennt
nur „mehr Provision“. Rechenkern in `src/lib/commissions/model.ts`, Ränge in
`src/lib/tiers.ts`, `src/lib/ranks-model.ts` und `src/lib/ranks.ts`, Tests in
`scripts/tests/commissions.test.ts` und `scripts/tests/ranks.test.ts`.

Die Geschäftsführung entscheidet außerdem, ob **Aktions-** und **Folgeprovision** anteilig
weitergegeben werden. Ein fester Betrag gilt für die Abschlussprovision; die Folgeprovision
wird immer prozentual geteilt. Ein individueller Satz gilt, solange die Person dieselbe
Führungskraft hat – danach wieder sein Rang.

**Beim Update** wird einmalig Teamleiter, wer schon Leute unter sich hat – niemand verliert
sein Team. Der Junior Teamleiter kommt ohne eigenen Satz dazu (bekommt so viel wie Senior
Berater), als Aufstiegsdatum gilt bei allen der Tag, an dem sie in die App kamen.

### Boni

Unter Provisionsregeln › Boni: **Tarif-Bonus** (je Tarif, Anbieter, Sparte oder für alle),
**persönlicher Bonus** (etwa in der Einarbeitung) und **Kombi-Bonus** (Strom und Gas beim
selben Kunden) – je Vertrag, auf Wunsch befristet. Boni bezahlt die Geschäftsführung aus ihrer
Marge, sie gehen an den, der verkauft, und stehen als Plakette am Tarif bzw. oben in der Liste.

### Wer was sieht

- **Vertrieb**: nur die eigenen Euro-Beträge – nie die Admin-Provision, keinen Prozentsatz
  und nichts von den Ebenen darüber.
- **Ränge mit Team**: unter „Meine Leute“ ihre Struktur mit Rang, die Liste jeder dieser
  Personen und die Differenz, die sie selbst an deren Verträgen bekommen. In der eigenen
  Liste steht im Detailblatt eines Tarifs, was sie an einem Vertrag je Rang darunter bekommen.
- **Provisionen verwalten** (Geschäftsführung): Standardliste mit Admin-Provision und dem, was
  bleibt, „Ansicht als …“ für jede Person, Import, Regeln, Sätze der Ränge, individuelle
  Sätze und Boni.

Zugeschnitten wird auf dem Server: was jemand nicht sehen darf, verlässt ihn nicht.
Rechenkern in `src/lib/commissions/model.ts`, Excel-Leser in `xlsx.ts` (ohne zusätzliche
Bibliothek), Tabellen-Import in `table.ts`, Abfragen und Sichtbarkeit in `store.ts`. Tests in
`scripts/tests/commissions.test.ts` und `scripts/tests/commissions-store.test.ts`.

**Als Nächstes geplant:** Tarif beim „Abschluss bestätigen“ und eine Auftragsübersicht, in
der die Geschäftsführung jeden Vertrag prüft (Neu → An Distributor übermittelt → Freigegeben →
Bereit zur Provisionierung → Ausgezahlt, jederzeit „In Klärung“ oder „Storniert/Abgelehnt“);
danach „Mein Verdienst“ je Monat, Staffel-Boni und Stornos nach der Auszahlung.

## Digitale Visitenkarte

An der Haustür zählt Vertrauen: „Wer sind Sie, und für wen kommen Sie?“ Unter **Profil ›
Visitenkarte** schaltet jede Person ihre eigene Karte ein. Danach steht beim Klinken oben
neben den Terminen ein QR-Code-Knopf: der Kunde scannt mit der Kamera und sieht auf der
Adresse der App

- **Bild, Name, „Beratung Strom & Gas“ und das Team**
- **„Aktiv im Team“ mit Datum und Uhrzeit des Abrufs** – ein Bildschirmfoto taugt so
  nicht als Nachweis
- die **Ausweisnummer** (trägt die Geschäftsführung unter Mitglieder ein) und seit wann die
  Person dabei ist
- auf Wunsch die **Rufnummer** zum Anrufen, und **Kontakt speichern** (vCard samt Bild)

Der Link steht auch in jeder [Terminbestätigung](#termin-bestätigen-per-whatsapp-oder-sms);
WhatsApp zeigt darunter Bild und Namen – der Kunde sieht schon im Chat, wer kommt.

Die Adresse (`/k/…`) ist ein Zufallswert, keine laufende Nummer – das Team lässt sich von
außen nicht durchzählen. **Neuer Link** macht den alten und jeden QR-Code dazu sofort
ungültig; wer die Karte ausschaltet oder deaktiviert wird, hat keine mehr – die Seite meldet
dann „nicht gültig“. Suchmaschinen bleiben draußen (`noindex`). Der QR-Code entsteht auf
dem Gerät und steht deshalb auch im Treppenhaus ohne Netz. Regeln in
`src/lib/business-card.ts`, Abfragen in `src/lib/card-queries.ts`, Tests in
`scripts/tests/business-card.test.ts`.

**Alle Karten auf einen Blick:** Unter **Profil › Verwaltung › Visitenkarten**
(`/einstellungen/visitenkarten`, mit dem Recht „Team verwalten“) stehen die Links aller
Personen, die man auch unter Mitglieder verwalten darf – mit Ausweisnummer. Ein Tipp zeigt den
QR-Code groß, **Link kopieren** und **QR-Code herunterladen** (SVG, scharf in jeder Größe –
für gedruckte Ausweise). **Alle Links kopieren** legt Name, Ausweisnummer und Link je Zeile in
die Zwischenablage. Wer die Karte aus hat, steht darunter – mit **Einschalten** je Person
und **Alle einschalten**. Im Blatt einer Karte gibt es außerdem **Neuen Link erzeugen** und
**Visitenkarte ausschalten**. Das geht für jede Person, die man auch unter Mitglieder verwalten
darf, und nur für aktive Konten (`PATCH /api/team/cards`, Regeln in `updateTeamCards`).

Der Name des Teams auf der Karte kommt aus `SEED_TEAM` bei der Ersteinrichtung.

## Erfolge und Abzeichen

Unter **Team › Erfolge** (`/team/erfolge`) stehen die Tagesziele, der eigene Rang und
50 Erfolge in fünf Schwierigkeitsstufen. XP und Level gibt es nicht mehr – den Aufstieg zeigt
die Karriereleiter, wer vorne liegt, die Rangliste. Die Regeln stehen in `src/lib/levels.ts`.
Die Erfolgssammlung ist von **Bronze → Silber → Gold → Platin → Diamant** sortiert.
Erreichte Abzeichen sind Medaillen im Metall ihrer Stufe (Bronze bis Diamant, ab Gold mit
Perlkranz), offene ein leerer Rohling im Fortschrittsring. Kategorie-Symbole unterscheiden
Türen, Gespräche, Termine, Abschlüsse, Strom/Gas und Beständigkeit. Filter zeigen einzelne
Stufen, Bereiche oder offene/freigeschaltete Erfolge. Ein nächster Meilenstein wird
hervorgehoben.

Neu zählen Strom-, Gas- und Kombiabschlüsse, erledigte Termine, aktive Tage,
Tage mit Abschluss und persönliche Tagesbestwerte. `BEIDES` zählt für beide
Produktabzeichen, bleibt aber ein Besuch. Ein Abschluss ohne
Produktangabe zählt nur zum allgemeinen Abschlussfortschritt. Aktive und erfolgreiche
Tage müssen nicht aufeinanderfolgen; beim Wiederöffnen eines Termins sinkt dessen
Erfolgsfortschritt. Tagesbestwerte und Aktivitätstage folgen Europe/Berlin.
Die Schwierigkeit ist eine redaktionelle Zielstaffel, kein Branchenbenchmark.
Quellenvergleich und Grenzen: [Recherche zu Vertriebserfolgen](docs/VERTRIEBSERFOLGE.md).

Tagesziele (Standard: 20 Türen, 5 Gespräche, 1 Abschluss – jeder stellt sie unter
**Einstellungen › Ziele & Erfolge** selbst ein) beginnen um Mitternacht in
**Europe/Berlin** neu, einschließlich Sommerzeitwechsel. Abzeichen und Tagesziele
zählen nur, was wirklich passiert ist.

Abzeichen werden serverseitig aus den bestehenden Besuchen ermittelt: Altbestand zählt
automatisch, gelöschte Besuche ziehen den Fortschritt wieder ab.
Offline-Einträge zählen nach erfolgreicher Synchronisierung, am Tag der Speicherung
auf dem Server. Stabile Anfrage-IDs verhindern doppelte Besuche und Feedbeiträge
bei wiederholtem Senden; auch nach einem Undo bleibt eine Anfrage als erledigt bekannt.
Neue wartende Einträge sind an das erfassende Konto gebunden.

`npm test` prüft unter anderem Levelgrenzen, Teamisolation, Tageswechsel, Stornos,
transaktionale Speicherung und Offline-Wiederholungen mit isolierten Testdatenbanken.

---

## Akademie

Unter **Profil › Akademie** (`/akademie`, ab dem iPad in der Seitenleiste) lernt das Team die
Verhaltensstandards an der Haustür und unseren Pitch – sieben Module mit je einem **Erklärvideo**
und einem Quiz:

| Modul | Worum es geht |
|---|---|
| Auftreten & erster Eindruck | Vorstellen mit Vornamen und Ausweis, Abstand, Wohnung nur auf Einladung, Klingelzeiten, eigenes Gebiet, Papiere |
| Der Haustür-Pitch | Nach dem Leitfaden „Haustür-Pitch Strom“: Ziel, 5 Schritte mit Beispielsätzen, 8 Bausteine, Einwände, rote Linien beim Pitch – dazu die Übung „Bausteine zuordnen“ |
| Ehrlich verkaufen | Keine falsche Identität („von den Stadtwerken“), keine erfundenen Pflichten, ehrliche Zahlen, keine erschlichene Unterschrift |
| Grenzen an der Tür | Nein heißt Nein, Schilder an Tür und Haus, Minderjährige, Überforderte, nur der Vertragspartner unterschreibt |
| Vertrag & Widerruf | Tarif vollständig erklären, 14 Tage Widerrufsrecht mit Formular, Unterlagen, Wechsel, kein Bargeld |
| Datenschutz & Kontakt | Nur nötige Daten, keine privaten Chats, Anrufe und Nachrichten nur mit Einwilligung |
| Sicherheit & Konflikte | Eigene Sicherheit zuerst, ruhig bleiben, Beschwerden und Vorfälle am selben Tag melden |

Jede Regel ist markiert: **Gesetz** mit Fundstelle (etwa „§ 123 StGB“) oder **Hausregel** – unser
eigener Standard. Beispiele zeigen „So nicht“ und „So geht’s“. Auf der Startseite der Akademie
stehen zehn **rote Linien**, die immer gelten.

**Videos statt Lesen:** Jedes Modul beginnt mit einem Erklärvideo von drei bis fünf Minuten (der
Pitch mit rund zehn), die roten Linien haben ein eigenes. Wer die Videos schaut, hat alles Wichtige: Jede Regel,
jedes Beispiel und „Das Wichtigste“ kommen darin vor (ein Test prüft das). Eine Sprecherstimme
erklärt, und zu jeder Regel läuft eine eigene animierte Szene: Lena klingelt, die Tür geht auf,
die Kundschaft reagiert, „So nicht“ wird abgestempelt, „So geht’s“ bekommt den Haken – mit
Geräuschen und genau in dem Moment, in dem das Wort fällt. Die Schrift daneben fasst zusammen,
Untertitel sind an (zum Schauen ohne Ton), Kapitelmarken springen zu den Lektionen. Im Pitch-Video
zeigt Tom den Pitch an der Tür: Seine Sprechblasen laufen Wort für Wort mit, oben zeigt eine Leiste
die fünf Schritte samt Sprechzeit. Darunter stehen das Wichtigste in drei Sätzen, beim Pitch eine
**Übung** (die fünf Schritte in die richtige Reihenfolge tippen, Sätze ihren Bausteinen zuordnen –
zählt nicht zum Bestehen), alles zum Nachlesen (eingeklappt) und das Quiz. Beispielsätze stehen
dort mit Platzhaltern wie `[Name]`. Die Videos entstehen aus denselben Inhalten wie der
Text – wie, steht in [video/akademie/README.md](video/akademie/README.md).

Das Quiz zeigt eine Frage nach der anderen, die Antworten jedes Mal in neuer Reihenfolge. Nach jedem
Tipp kommt die Erklärung vom Server: Der Browser kennt die Lösungen vorher nicht, und gewertet wird
der ganze Durchgang erst dort. Bestanden ist ein Modul ab **80 %** – bei sechs Fragen ist ein Fehler
erlaubt. Wiederholen geht jederzeit; ein schlechterer Durchgang nimmt ein Bestehen nicht zurück.
Das Profil zeigt den Stand („3/7“).

Wer die **Teamauswertung** sehen darf, findet oben rechts den **Stand des Teams**
(`/akademie/team`): je Modul, wie viele es bestanden haben, und je Person, was noch offen ist –
alle aktiven Personen, alphabetisch.

**Inhalte pflegen:** Die Texte stehen in `src/lib/academy/content.ts` – bewusst im Code, nicht in
der Datenbank. Hausregeln wie die Klingelzeiten legt die Geschäftsführung fest. Ändert sich ein
Modul wesentlich (neue Regel, andere Fragen), wird seine `version` hochgezählt: Dann muss es jeder
neu bestehen und sieht „Neu ablegen“. Für Tippfehler braucht es keine neue Version. Nach jeder
Textänderung das Video neu rendern (`npm run akademie:videos -- <modul>`) – `npm test` meldet,
welches veraltet ist.

> **Entwurf, keine Rechtsberatung.** Die Inhalte vor dem Ausrollen rechtlich prüfen lassen
> (Anwältin, Anwalt oder Branchenverband). Fundstellen, Hausregeln und eine Prüfliste:
> [Akademie – Inhalte und Prüfung](docs/AKADEMIE.md).

## Vergleich, Feed und Profil

Der Teil der App, der anspornen soll: Jeder sieht, wo er im Team steht, und jeder
Vertrag wird gefeiert.

### Vergleich

**Vergleich** zeigt die Rangliste des Teams – wählbar nach Abschlüssen, Terminen,
Türen, Abschlussquote und Antreffquote, für heute, 7 Tage, 30 Tage oder gesamt.

- **Dein Platz** oben mit dem Satz, der zählt: „Noch 3 Abschlüsse und du überholst
  Sina (Platz 2).“ – oder, wer vorn liegt, wie groß der Vorsprung ist. Daneben, wie
  viele Plätze man gegenüber dem Zeitraum davor gutgemacht oder verloren hat.
- **Treppchen** für die ersten drei, darunter alle mit Balken im Verhältnis zum Besten.
  Gleiche Werte teilen sich den Platz.
- **Du im Vergleich:** jede Kennzahl als Balken, der Team-Schnitt als Strich darüber.
- **Direktvergleich** mit einer Kollegin oder einem Kollegen, Kennzahl für Kennzahl.
  Voreingestellt ist, wer direkt vor einem steht – der nächste, den man einholen kann.

Fair bleibt es so: Eine **Quote** zählt erst ab 5 Gesprächen (Abschlussquote) bzw.
20 Türen (Antreffquote); darunter steht man in der Liste, aber ohne Platz. Die
**Geschäftsführung** kommt nur in die Wertung, wenn sie im Zeitraum selbst an Türen war.

### Feed

Jeder **Abschluss** erscheint von selbst im Feed – mit Produkt, Gebiet und der wievielte
Vertrag der Person es ist (runde Zahlen bekommen eine Plakette). Adresse und Kunde stehen
dort bewusst nicht. Wird der Eintrag an der Tür rückgängig gemacht, verschwindet auch der
Beitrag. Abschlüsse von vor dem Feed werden beim ersten Start nachgetragen.

Dazu kann jeder **eigene Beiträge** schreiben (bis 500 Zeichen), **kommentieren** und
**„Gefällt mir“** setzen. Unter einem Abschluss stehen Ein-Tipp-Glückwünsche („Glückwunsch!“)
bereit. „Abonniert“ zeigt nur die Beiträge der Leute, denen man folgt. Eigene Beiträge
und Kommentare löscht man selbst, die Geschäftsführung darf alle löschen.

### Abonnieren und Push-Nachrichten

Auf einem Profil (oder rechts im Feed) **„Abonnieren“** tippen – ab dann kommt jeder
Vertrag dieser Person als Push-Nachricht aufs Handy. Ein Tipp darauf öffnet den Beitrag
zum Gratulieren. Außerdem gibt es eine Nachricht, wenn jemand den eigenen Beitrag
kommentiert oder einen abonniert.

- Beim ersten Abonnieren fragt das Gerät nach der Erlaubnis. Ein- und ausschalten lässt
  sich Push unter **Einstellungen › Mitteilungen**; dort gibt es auch eine Probe-Nachricht
  und je Anlass einen eigenen Schalter (Abschlüsse, Kommentare, neue Abonnenten,
  Terminerinnerungen – gilt für alle Geräte der Person, `users.push_off`).
- **iPhone/iPad:** nur in der installierten App (ab iOS 16.4), nicht im Safari-Tab.
- Einrichten muss man nichts: Die Schlüssel (VAPID) erzeugt die App beim ersten Bedarf
  selbst und speichert sie in der Datenbank. Eigene Schlüssel gehen über
  `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY`, der Kontakt für die Push-Dienste über
  `VAPID_SUBJECT` (sonst die E-Mail der Geschäftsführung).
- Versendet wird direkt an die Push-Dienste von Apple, Google, Mozilla und Microsoft –
  ohne Zusatzdienst und ohne weitere Bibliothek (`src/lib/push.ts`). Andere Adressen
  nimmt der Server nicht an. Der Server muss diese Dienste erreichen können.

### Profil

Das Profil ist wie bei Twitter aufgebaut – Titelbild, Profilbild, Name, ein Satz über
sich, „Dabei seit“, Abonnenten und Abonnierte, darunter die Reiter **Beiträge**,
**Abschlüsse** und **Gefällt mir**. Der Unterschied: oben stehen die **Zahlen** der Person.

- Abschlüsse gesamt und der letzten 30 Tage mit **Platz im Team**
- Abschluss- und Antreffquote
- **Serie**: Arbeitstage in Folge mit mindestens einem Abschluss (Tage ohne Türen
  unterbrechen nicht), **bester Tag**, Termine
- **Meilensteine** für 1, 5, 10, 25, 50, 100 … Abschlüsse und ein Balken bis zum nächsten
- Verlauf der letzten 14 Tage

Über „Profil bearbeiten“ ändert jeder sein Bild und den Text über sich selbst; Name,
Rolle und Zugang bleiben bei der Geschäftsführung.

---

## Einstellungen

**Einstellungen** ist der fünfte Bereich, unten in der Seitenleiste – alles an einem Ort, als
Spalte statt Reiter: **Ich** (Profil, Visitenkarte, Einführung, Hilfe), **App** (die Seiten unten)
und **Verwaltung** (je nach Recht: Mitglieder, Einladungen, Provisionen, Gebiete …). Alles
wirkt sofort und gilt für **dieses Gerät** (localStorage `d2d.prefs`, nur was vom Standard
abweicht); nur die Push-Anlässe hängen am Konto.

| Seite | Was sich einstellen lässt |
| --- | --- |
| **Allgemein** | Dieses Gerät (Super-Energiesparmodus, für den Start ohne Netz speichern, als App installieren, alles zurücksetzen) und Konto (Passwort ändern) |
| **Darstellung** | Die Marke zur Ansicht, Textgröße (Standard, Groß, Sehr groß), Glas, Animationen, Kontrast erhöhen, **Info-Symbole (i)** ein oder aus – dazu der Weg zur Hilfe |
| **Arbeitsmodus** | Nur offene Türen beim Öffnen, Straßen nach Nähe oder wie im Gebiet, Tagesziel-Ring, Versorger und Preis, Visitenkarte im Kopf, fällige Termine, „Nächste offene Tür“, Entfernung zur Tür, Terminbestätigung anbieten, Standort automatisch oder nur auf Antippen, vorgewähltes Produkt |
| **Karte** | Karte oder Satellit beim Öffnen, Standort im Gebiet mitverfolgen |
| **Bereiche** | Team ein- oder ausblenden, womit die App startet, jeder Abschnitt der Übersicht bzw. von „Meine Zahlen“ |
| **Ziele & Erfolge** | Tagesziele für Türen, Gespräche und Abschlüsse |
| **Mitteilungen** | Push auf diesem Gerät, Push je Anlass (Konto), Push-Hinweis im Feed, Vibration, wie lange Meldungen stehen |

Die App trägt das Logo von Carlsson Energie, fest die Farben Schwarz, Königsblau, Mandarine und ist nur hell –
Akzentfarben, Dunkelmodus und Handy-Reiterleiste gibt es nicht mehr. Was man sieht, steht als
Merkmal am `<html>` (`data-brand`, `data-theme`, `data-text`, `data-hide` …) und wird **vor dem
ersten Bild** gesetzt (`PREFS_SCRIPT`). Ausgeblendete Bereiche bleiben über die Einstellungen
erreichbar; gezählt wird weiter alles.

Umsetzung: `src/lib/preferences.ts` (Speicher, Merkmale, Skript); Seiten unter
`src/app/(app)/einstellungen/`. Tests: `scripts/tests/preferences.test.ts`,
`themes.test.ts`, `push-kinds.test.ts`, `help.test.ts`.

### Erklärungen (ⓘ) und Hilfe

Die App erklärt sich selbst, ohne zu stören: Neben Begriffen, Zahlen und Schaltern, bei denen man
sich fragen könnte „Wofür ist das?“, steht ein kleines **ⓘ**. Ein Tipp darauf öffnet ein Blatt mit
dem Kern in ein, zwei Sätzen und – wo es etwas zu sagen gibt – Schritten, Begriffen, der Rechnung
(„So wird gerechnet“), einem Tipp aus der Praxis, wer es sieht und „Dazu passt“ (verwandte
Erklärungen). Es geht **nie von selbst auf**; es gibt keine Rundgänge und keine Pop-ups.
Erklärt sind alle Bereiche der App – auch die Karriereleiter, die Provisionen, die Kennzahlen
und jedes einzelne Recht. Ohne ⓘ bleiben die Seiten für Außenstehende (Anmeldung, Einladung,
öffentliche Visitenkarte und Gebietsvorschau).

- **Ausblenden:** Einstellungen › Darstellung › **Info-Symbole (i)** (`hints`, je Gerät). Aus:
  jedes ⓘ ist weg – auf Seiten, Karten und in Blättern – und die Menüpunkte „Was ist …?“ auch
  (`data-hide="hints"` am `<html>`, wie alles andere vor dem ersten Bild gesetzt).
- **Hilfe:** Einstellungen › **Hilfe** (`/hilfe`) – alle Erklärungen an einem Ort, nach
  Bereichen aufgeklappt oder per Suche (ohne Rücksicht auf Groß- und Kleinschreibung und
  Umlautpunkte, Treffer im Titel zuerst). Sie gibt es auch bei ausgeschalteten Symbolen.
  „Verwaltung“ und „Rechte im Einzelnen“ gibt es dort nur, wenn die Einstellungen eine Gruppe
  „Verwaltung“ zeigen.
- **Ohne Netz:** Die Texte stecken im Programm – die Erklärungen gehen auch im Funkloch auf.

Umsetzung: `src/lib/help/` – die Texte, eine Datei je Bereich (`heute`, `gebiete`, `arbeit`,
`kunden`, `team`, `karriere`, `akademie`, `profil`, `einstellungen`, `verwaltung`,
`kennzahlen`); Aufbau und Schreibweise in `types.ts`, Zusammenführung und Gliederung der
Hilfeseite in `index.ts`, Suche in `search.ts`. Die Erklärungen der einzelnen Rechte
(`recht.…`) entstehen aus der Liste der Rechte (`PERMISSIONS`) – ein neues Recht ist damit
gleich erklärt. In der Oberfläche: `<Info id="bereich.thema" />`
(`src/components/Info.tsx`), in Blattköpfen `SheetInfo`, an Bausteinen als `info="…"`
(`PageHeader`, `ListLabel`, `SectionHeader`, `Cell`, `StatItem`, Schalter). Der Schlüssel ist
typisiert (`HelpId`): einen, den es nicht gibt, meldet schon der Build.

Eine neue Erklärung:

1. In die Datei des Bereichs schreiben: `"bereich.thema": { title, lead, … }`. Der Kern (`lead`)
   sagt in ein, zwei Sätzen, wofür etwas da ist; Absätze dürfen `**fett**` enthalten, sonst
   nichts. Zahlen und Regeln aus dem Code übernehmen, nicht aus dem Gedächtnis.
2. Im Bildschirm `<Info id="bereich.thema" />` neben den Begriff setzen – **nicht** in eine
   antippbare Zeile oder einen Verweis (dort erklärt die Seite, zu der er führt) und nicht
   dorthin, wo es dauernd im Weg stünde.
3. `npm test`: `scripts/tests/help.test.ts` prüft, dass jede Erklärung vollständig ist, ihre
   Verweise stimmen und keine verwaist ist (ein ⓘ oder ein Verweis führt zu ihr).

---

## Gebiete und Straßen

### Auf der Karte abstecken (der schnelle Weg)

**Gebiete → Neues Gebiet → „Auf der Karte“:**

1. Ort oder PLZ ins Suchfeld tippen – oder 📍 für den eigenen Standort
2. **Umkreis:** einmal auf die Karte tippen, Größe über den Regler (150 m – 2 km).
   **Fläche zeichnen:** die Ecken nacheinander antippen, Punkte lassen sich nachziehen.
3. **„Straßen im Gebiet laden“** – die App holt aus OpenStreetMap nicht nur die
   Straßennamen, sondern **jede einzelne Hausnummer** (`Bahnhofstraße: 1, 3, 5, 7, 9,
   11, 12a …`) mitsamt Wohneinheiten und Lage. Jedes Haus erscheint als Punkt auf der
   Karte: man sieht vor dem Speichern, wie viel Substanz das Gebiet hat. Ein Tipp auf
   eine Zeile in der Liste springt zur Straße, abgewählte Straßen werden blass.
4. PLZ, Ort und ein Namensvorschlag sind schon ausgefüllt; nur noch zuteilen und speichern.

Schon vergebene Gebiete liegen grau gestrichelt unter der Zeichnung und werden
**automatisch ausgespart**: Man darf großzügig über sie hinweg zeichnen, das neue Gebiet
endet trotzdem an ihrer Grenze (oben auf der Karte steht, wie viele ausgespart wurden).
Auch der Server schneidet beim Speichern und beim Ändern einer Fläche vergebene Gebiete
heraus – zwei Gebiete überschneiden sich also nie. Ein Gebiet ist auf **25 km²**
begrenzt; ein Tagesgebiet sind meist ein bis zwei Quadratkilometer.

Überschneiden sich Gebiete aus älteren Daten, zeigt die Übersichtskarte trotzdem jeden
Fleck nur einmal: das kleinere Gebiet liegt obenauf, das größere bekommt dort ein Loch.
Die Profilbilder stehen immer mitten in der eigenen Fläche; decken sie sich beim aktuellen
Zoom, tritt das kleinere zurück und erscheint beim Hineinzoomen wieder.

### Was mit den Hausnummern passiert

Die geladenen Hausnummern bleiben erhalten und werden an drei Stellen benutzt:

- **Gebietsseite:** hinter jeder Straße steht „8 Nr.“ – aufgeklappt erscheint jedes
  Haus als Plakette: hohl = offen, grau = nochmal, getönt = erfasst, grün mit Haken = Abschluss. Damit sieht die
  Geschäftsführung, was tatsächlich abgearbeitet ist, nicht nur die Summe.
- **An der Tür:** die Häuser der Straße stehen als Liste mit ihrem Stand; „Nr. filtern“
  findet eine Nummer schnell, eine fehlende lässt sich dort von Hand öffnen.
- **Wohneinheiten:** kennt OpenStreetMap die Zahl der Wohnungen im Haus, zählt sie in
  den Fortschritt ein (sonst gilt ein Haus als eine Tür). Der Tooltip einer Plakette
  verrät sie.

Fehlen die Hausnummern in OpenStreetMap, bleibt alles wie vorher – die Straße wird
ohne Liste angelegt und die Nummer an der Tür von Hand eingetippt.

### Häuser und Fläche abgleichen

Die Fläche ist die Wahrheit: Ein Haus gehört zu dem Gebiet, in dessen Fläche es liegt.
**„Häuser abgleichen“** (Menü oben rechts) und **„Fläche ändern“** zeigen vor dem
Speichern, was sich ändert – gespeichert wird genau das:

- **Neue Häuser** aus OpenStreetMap, die in der Fläche liegen und noch niemandem gehören,
  kommen dazu.
- **Häuser außerhalb**, an denen noch niemand war, fallen weg. Liegen sie in einem
  anderen Gebiet, wandern sie dorthin – so repariert sich auch ein Gebiet, das früher
  falsch aufgeteilt wurde.
- **Häuser aus anderen Gebieten**, die in dieser Fläche liegen, deren eigene Fläche sie
  aber gar nicht enthält, kommen hierher (nur unbearbeitete).
- **Besuchte Häuser** außerhalb – mit Besuchen, Klingeln oder einer Sperre – bleiben im
  Gebiet. Ihre Geschichte gehört dorthin, und eine Sperre verschwindet nie still.

Ist OpenStreetMap nicht erreichbar, geht der Abgleich ohne neue Häuser weiter;
aufgeräumt wird trotzdem.

### Ein Gebiet auf mehrere Leute aufteilen

Unter **„In wie viele Teile aufteilen?“** wird aus einer Zeichnung mit einem Tipp ein
Gebiet je Mitarbeiter – **bis zu sechs**:

- Verteilt werden **Häuser, nicht ganze Straßen**: Jedes Haus gehört zu genau der
  Teilfläche, in der es liegt – in der Vorschau, beim Speichern und danach an der Tür.
  Läuft eine Straße über eine Grenze, wird sie dort geteilt (`Hauptstraße 1-39` in
  Teil 1, `41-80` in Teil 2); die Straßenliste zeigt, welche Nummern wohin gehen.
- Die Teilflächen teilen die Zeichnung **lückenlos und ohne Überschneidung** mit geraden
  Grenzen. Gerechnet wird ein Potenzdiagramm mit Kapazitätsausgleich: Die Grenzen werden
  so verschoben, bis jedes Teilgebiet seinen Anteil an **Türen** hat (Wohneinheiten aus
  OpenStreetMap zählen, sonst jede Adresse als eine Tür), und liegen dabei möglichst
  so, dass sie wenige Straßen zerschneiden.
- **Größe je Teilgebiet:** „Normal“, ½×, ¾×, 1¼×, 1½× oder 2× – z. B. 1½× für den
  Erfahrenen und Normal für den Neuen ergibt 60/40. Jede Zeile zeigt Türen und Anteil.
- **„Teilflächen auf der Karte zeigen“** führt zurück zur Karte: Grenzen, Nummern und
  jedes Haus in der Farbe seines Teilgebiets. Ein Tipp auf eine Straße springt dorthin.
- Gespeichert wird in einem Zug: `Innenstadt-Nord – KW 38 (1/3)` bis `(3/3)`.
  Entweder entstehen alle Teilgebiete oder keines. Der Server ordnet dabei jedes Haus
  noch einmal selbst der Fläche zu, in der es liegt – auch wenn eine ältere App-Version
  noch ganze Straßen schickt.

Ganz exakt treffen die Anteile nicht immer – ein Haus mit 50 Wohneinheiten lässt sich
nicht halbieren. Angestrebt sind höchstens 5 % Abweichung je Teilgebiet.

**Teilgebiete bleiben eine Gruppe.** In der Gebietsliste stehen sie eingerückt unter
dem Namen des Ganzen („Teil 1 von 3“) mit gemeinsamem Fortschritt und den Profilbildern
aller Zuständigen. Auf der Gebietsseite zeigt „Teilgebiete von …“ die Geschwister,
wer wo dran ist und wie weit das Ganze ist. **„Teilgebiete zusammenlegen“** holt andere
Teile zurück – etwa wenn jemand krank ist: Straßen, Häuser, Klingeln, Sperren und
Besuche ziehen um, die Flächen werden vereinigt. Sind alle Teile wieder beisammen,
ist es wieder ein normales Gebiet mit dem Namen des Ganzen.

> **Warum höchstens sechs?** Mehr Farben nebeneinander lassen sich auf einer Karte nicht
> mehr sicher unterscheiden, vor allem bei Rot-Grün-Schwäche. Die sechs Farben in
> `brand.css` (`--plot-1` bis `--plot-6`) sind dafür geprüft – simuliert für Rot-, Grün-
> und Blauschwäche, hell und dunkel, jedes Paar gegen jedes. Die Zahl im Kreis ist die
> eigentliche Kennzeichnung, die Farbe nur die Unterstützung.

### Den Überblick behalten

- Die **Gebietsliste** zeigt oben alle Flächen auf einer Karte: grün = in Arbeit,
  dunkel = fertig, grau = offen, gestrichelt = pausiert; das **Profilbild** auf der Fläche
  zeigt, wer dran ist – bei Gebieten ohne Zuteilung, wer dort am meisten geklingelt hat
  („bearbeitet von …“). Ohne Bild stehen die Anfangsbuchstaben im Ton der Person da.
  Über das Auswahlfeld lässt sich die Karte auf eine Person oder auf „nicht zugeteilt“
  filtern; ein Tipp auf eine Fläche öffnet das Gebiet.
- Die **Gebietsseite** zeigt die Fläche und jede Straße als Punkt, eingefärbt nach
  Bearbeitungsstand (offen / in Arbeit / fertig). Die Fläche lässt sich neu ziehen
  („Fläche ändern“), die Häuser lassen sich mit der Fläche abgleichen („Häuser
  abgleichen“) – beides mit Vorschau vor dem Speichern.
- Der Pfeil **➤** neben einer Straße öffnet die Navigation in **Apple Karten** – in der
  Gebietsliste und an der Tür in der Türerfassung (am Rechner die Web-Version).
- Unten rechts auf jeder Karte zwei Glaskapseln: oben Ebene (zwischen Karte und
  **Satellit**, nur mit Apple Karten), eigener Standort und der Rahmen-Knopf, der alle
  Gebiete zurück ins Bild holt; darunter Zoom.

### Gebiet teilen per WhatsApp

Wer morgen wohin geht, steht abends in der WhatsApp-Gruppe. Auf der Gebietsseite oben
steht dafür **Teilen** (Recht „Gebiete teilen“ – standardmäßig ab **Teamleiter** und für die
Geschäftsführung, unter Rechte je Person erlaubbar oder entziehbar). Das Blatt zeigt die
fertige Nachricht, die sich dort und in WhatsApp noch ändern lässt:

```text
*Gebiet: Innenstadt Nord*
44135 Dortmund · bis Fr., 11.12.
Alex B. · 3 Straßen · 50 Häuser
Start: Bahnhofstraße

Hinweis: Treffpunkt 16 Uhr Bahnhofstraße

Übersicht und Karte: https://…/g/kt1i294b45EH
```

(Die Sternchen macht WhatsApp zu Fettschrift.)

**Per WhatsApp teilen** öffnet WhatsApp mit diesem Text – Chat oder Gruppe wählt man dort;
**Kopieren** legt ihn für andere Messenger in die Zwischenablage, **Vorschau** zeigt, was die
Empfänger sehen. Die Zahl nennt die offenen Häuser (bzw. Türen bei Straßenlisten), der
Start ist die erste Straße, die noch nicht fertig ist; die Notiz am Gebiet kommt als Hinweis
dazu.

**Aufgeteilte Gebiete gehen einmal für alle raus:** Auf einem Teilgebiet steht das Blatt
von selbst auf **Alle Teile** – eine Nachricht mit einer Zeile je Teil („Teil 2 von 3 –
Sina K.: 4 Straßen, 70 Häuser, Start Gartenweg“) und **ein Link für alle**. „Nur dieser
Teil“ schickt stattdessen nur den eigenen. Alle Teile teilen kann nur, wer auch jeden Teil
sehen darf.

Der Link (`/g/…`) öffnet **ohne Anmeldung** – auch im Browser von WhatsApp – eine
**Vorschau** des Gebiets fürs Handy: Man sieht, was auf einen zukommt. Gearbeitet wird
weiter in der App.

- **Karte über die ganze Breite** mit der Fläche und jedem Haus als Punkt. In der Seite
  verschiebt man sie mit **zwei Fingern** (mit einem rollt die Seite weiter), **Groß** öffnet
  sie im Vollbild, dort reicht ein Finger.
- **Aufgeteilte Gebiete:** oben die Teile als Chips in ihren Farben („Teil 2 · Sina K.“),
  darunter „Alle“ als Liste. Ein Tipp auf den eigenen Teil (Chip, Liste oder Fläche) zeigt
  nur noch ihn – die Seite merkt sich die Wahl auf diesem Handy.
- **Eckdaten:** wer, bis wann, wie viele Straßen und Häuser, wo es losgeht.
- **Straßen zum Aufklappen** mit allen Hausnummern.
- **Route zum Start** steht unten fest im Daumenbereich – auf dem iPhone in Apple Karten,
  sonst in Google Maps.

Die Vorschau zeigt **keinen** Arbeitsstand, keine Besuche, Kunden, Termine oder Notizen;
Personen stehen nur mit Vornamen und Initial da. Als Karte dient immer die freie Karte
(OpenFreeMap), denn Apple Karten braucht eine Anmeldung.

Die Adresse ist ein Zufallswert wie bei der Visitenkarte. Sie bleibt beim erneuten Teilen
gleich; **Neuen Link erzeugen** macht den bisherigen sofort ungültig (falls er im falschen
Chat gelandet ist). Mit dem Gebiet verschwindet auch sein Link, ebenso der Link eines
aufgeteilten Gebiets, sobald alle Teile wieder zusammengelegt sind. Suchmaschinen bleiben
draußen (`noindex`), der Service Worker speichert die Seite nie. Text und Regeln in
`src/lib/territory-share.ts`, Abfragen in `src/lib/territory-share-queries.ts`, die Seite in
`src/app/g/[token]/`, Tests in `scripts/tests/territory-share.test.ts`.

### Die Arbeitskarte im Gebiet

Die Gebietsseite ist das Werkzeug für unterwegs:

- **Jede Tür als Punkt**, Form vor Farbe: hohl = noch nicht besucht, grau = nochmal
  versuchen, dunkel = Termin, grün = Abschluss, klein und blass = erledigt, klein rot = gesperrt.
  Die Filter über der Karte blenden den Rest aus (Standard: nur offene Türen).
- **Eigener Standort** als Punkt mit Genauigkeitskreis (Pfeil-Knopf auf jeder Karte).
- **Nächste offene Tür** ab dem eigenen Standort, mit „Hier klingeln“ und „Route“.
- **Laufroute planen:** eine günstige Reihenfolge durch alle offenen Türen, ab dem
  eigenen Standort (sonst ab dem Rand des Gebiets), mit Strecke und geschätzter Dauer
  (4,5 km/h plus 1,5 Minuten je Tür). Die Reihenfolge entsteht auf dem Gerät – ohne
  Routing-Dienst, auch ohne Netz.
- **Tipp auf eine Tür:** Stand, Versuche, wer zuletzt da war – „Hier klingeln“ öffnet
  Klinken direkt an diesem Haus, „Route“ die Fußgänger-Navigation in Apple Karten.
- **Wann trifft man hier jemanden an?** Antreffquote nach Tageszeit aus den bisherigen
  Besuchen im Gebiet (ab 15 Besuchen).

### Karten: OpenFreeMap und Apple Karten

Standard ist **OpenFreeMap** – eine Vektorkarte, kostenlos, ohne Konto und ohne Limit.
Es muss nichts eingerichtet werden. Gezeichnet wird sie im **eigenen Stil der App**
(`src/components/map/style.ts`): heller, ruhiger Grund, weiße Straßen mit feinem Rand,
keine Straßenschilder, Namen auf Deutsch, Hausnummern ab Straßenzoom und Orte (Läden,
Cafés, Ärzte, Haltestellen …) als farbige Knöpfe mit Zeichen (`poi.ts`). Gebietsflächen
liegen unter der Beschriftung, im Arbeitsmodus stehen die Gebäude hell in 3D. Einzelheiten:
[docs/DESIGN.md](docs/DESIGN.md#die-karte-srccomponentsmapstylets). Ein fremder Stil
lässt sich über `NEXT_PUBLIC_MAP_STYLE_URL` und `NEXT_PUBLIC_MAP_STYLE_URL_DARK` eintragen.

**Apple Karten (MapKit JS)** übernimmt automatisch, sobald Zugangsdaten aus einem
Apple-Developer-Konto hinterlegt sind (99 €/Jahr, dasselbe Konto wie für den App Store):

1. developer.apple.com → Certificates, IDs & Profiles → **Identifiers** → „Maps IDs“
   anlegen, dann unter **Keys** einen Schlüssel mit „MapKit JS“ erzeugen und die
   `.p8`-Datei herunterladen.
2. In `.env.local` bzw. als Secret beim Hoster eintragen:

   ```bash
   APPLE_MAPKIT_TEAM_ID=ABCDE12345          # Team-ID (oben rechts im Developer-Konto)
   APPLE_MAPKIT_KEY_ID=XYZ9876543           # ID des Schlüssels
   APPLE_MAPKIT_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n…\n-----END PRIVATE KEY-----"
   APPLE_MAPKIT_ORIGIN=https://ep24-vertrieb.fly.dev   # optional: Token nur für diese Adresse
   ```

   Der Server stellt damit stündlich neue, kurzlebige Tokens aus; der Schlüssel verlässt
   den Server nie. Alternativ ein im Developer-Konto erzeugtes Token direkt eintragen:
   `APPLE_MAPKIT_TOKEN=eyJ…`.

Lehnt Apple das Token ab, springt die Karte auf OpenFreeMap zurück; kann ein Gerät keine
Vektorkarten (kein WebGL), auf einfache OpenStreetMap-Kacheln. `MAP_PROVIDER=openfreemap`
(oder `osm`) erzwingt eine Karte.

### Straßenliste einfügen (der klassische Weg)

Unter **„Liste einfügen“** wird die Straßenliste wie bisher eingefügt – eine Straße pro
Zeile. Hausnummern und Wohneinheiten sind optional und werden automatisch erkannt:

```
Bahnhofstraße 1-45; 30 WE
Kampstraße 2-28; 24 WE
Lindenweg
```

Daraus wird: Name / Hausnummernbereich / Anzahl Wohneinheiten. Die Wohneinheiten dienen als
Nenner für den Fortschrittsbalken („18 von 30 Türen bearbeitet“).

### Woher die Straßen kommen

Die Daten stammen aus **OpenStreetMap**: Overpass liefert die Straßen und Hausnummern in
der Fläche, Nominatim die Ortssuche sowie PLZ und Ort. Beides ist kostenfrei und ohne
Zugangsdaten nutzbar – die öffentlichen Server sind aber gedrosselt und für den
Dauerbetrieb nicht gedacht:

```bash
# Mehrere Server mit Komma trennen – ist einer ausgelastet, nimmt die App den nächsten
OVERPASS_URL=https://overpass-api.de/api/interpreter,https://overpass.kumi.systems/api/interpreter
NOMINATIM_URL=https://nominatim.openstreetmap.org
GEO_USER_AGENT=d2d-app (kontakt@deinefirma.de)   # bitte eintragen, sonst drohen Sperren
GEO_COUNTRY_CODES=de,at,ch                       # Länder der Ortssuche
```

**„Die Straßen-Server sind gerade alle ausgelastet"?** Der offizielle Overpass-Server
begrenzt die Abfragen pro IP-Adresse. Bei einem Hoster, dessen Ausgangs-IP sich viele
Kunden teilen (Fly.io, Railway & Co.), ist dieses Kontingent oft schon von anderen
verbraucht. Deshalb fragt zuerst das Gerät selbst bei Overpass an – mit seiner eigenen
IP-Adresse (`src/lib/geo/fetch-streets.ts`). Erst wenn das scheitert, geht die Anfrage
über den App-Server, der mehrere Spiegelserver durchprobiert und sich den merkt, der
geantwortet hat. Bleibt es hartnäckig, hilft eine eigene Overpass-Instanz –
`OVERPASS_URL` darauf zeigen lassen, fertig. Welcher Server gerade genommen wurde, steht
im Serverprotokoll (`[overpass] …`).

**Rückweg über die Kartendaten.** Die öffentlichen Overpass-Server sind oft durch
Bot-Verkehr überlastet. Deshalb laden Gerät und Server von Anfang an zusätzlich die
Vektorkacheln von OpenFreeMap (Zoomstufe 14, dieselben Daten wie die Karte; ohne Limit
und ohne Schlüssel – `src/lib/geo/tile-streets.ts`). Antwortet Overpass nicht binnen
zehn Sekunden oder scheitert es, kommt die Liste aus den Kacheln. Dort stehen
Straßennamen und Hausnummern, aber nicht, zu welcher Straße eine Nummer gehört – jede
Nummer wird der nächsten benannten Straße zugeordnet. Das stimmt fast immer, an Ecken
lohnt ein kurzer Blick; Wohneinheiten kennen die Kacheln nicht (jedes Haus zählt als
eine Tür). Die App zeigt in dem Fall einen Hinweis unter der Straßenliste.

Für ein Team, das täglich Gebiete schneidet, lohnt eine eigene Overpass-Instanz oder ein
kommerzieller Anbieter – einfach die beiden Adressen umbiegen. Die App geht sparsam mit
den Diensten um: Die Ortssuche ist auf einen Aufruf pro Sekunde gebremst, Ergebnisse
werden zwischengespeichert, und dieselbe Fläche wird innerhalb von fünf Minuten nicht
zweimal abgefragt – Zuschneiden und noch einmal Laden kostet also nichts.

**Zu den Zahlen:** Die Wohneinheiten kommen aus den OSM-Angaben zum Gebäude; fehlen sie,
zählt jede Adresse als eine Tür. OpenStreetMap ist nicht überall gleich vollständig –
die Zahlen sind ein guter Startwert und lassen sich in der Straßenliste nachbessern.
Findet die App keine Straßen, hilft der Weg über „Liste einfügen“.

---

## Energiekarte

Die Karte zeigt je Ort die Jahreskosten eines Musterhaushalts beim örtlichen
**Grundversorger** (Strom: 3.500 kWh, Gas: 15.000 kWh), gemessen am Bundesschnitt der
Grundversorgung. Rot = teuer = größtes Wechselargument. Die Liste „Teuerste Orte“ führt
direkt zu den lohnendsten Gebieten.

Es gibt **keine Beispiel- oder Demowerte** mehr: Auf der Karte steht nur, was wirklich
auf einem Preisblatt steht. Ältere Datenbanken werden beim Start automatisch von den
früheren Demowerten bereinigt.

### Preise eintragen – ohne Schnittstelle

Eine kostenlose Schnittstelle mit Grundversorgungstarifen gibt es nicht (Anbieter wie
ene't oder Verivox verkaufen sie als Webservice). Jeder Grundversorger muss seine Preise
aber gut auffindbar im Internet veröffentlichen (§ 36 EnWG). Die App macht das Abtippen
so kurz wie möglich – alles direkt auf der **Energiekarte** (nur Geschäftsführung):

**Einzeln** – „Preis eintragen“, ein grauer Punkt auf der Karte oder „Eintragen“ in der
Liste „Noch ohne Preis“:

- PLZ, Ort und ein Namensvorschlag für den Grundversorger sind bei Orten aus den eigenen
  Gebieten schon ausgefüllt; zwei Links suchen das Preisblatt für Strom und Gas.
- Arbeitspreis (ct/kWh) und Grundpreis abtippen, brutto. Steht der Grundpreis pro Jahr
  auf dem Blatt, auf „Jahr“ umschalten – die App rechnet selbst um.
- Schon beim Tippen erscheint die Bewertung („sehr teuer, +157 € ggü. Bundesschnitt“) –
  ein Tippfehler wie „385“ statt „38,5“ fällt so sofort auf.
- „Gültig ab“ und der Link zum Preisblatt sind optional, aber der Beleg, falls an der Tür
  jemand nachfragt.

**Viele Orte auf einmal** – „Tabelle“:

1. **Vorlage herunterladen** (CSV): enthält alle Orte eurer Gebiete ohne Preis – PLZ, Ort
   und Namensvorschlag stehen schon drin – und alle bereits eingetragenen Orte.
2. In Excel oder Google Tabellen die Preise ergänzen. Zeilen ohne Preis werden
   übersprungen; es muss nicht alles auf einmal gefüllt sein.
3. Alle Zellen kopieren und einfügen (oder die CSV-Datei wählen). Die Vorschau zeigt vor
   dem Speichern, welche Orte neu sind, welche ersetzt werden und welche Zeile einen
   Fehler hat.

Die Tabelle darf auch selbst gebaut sein: Spalten werden am Namen erkannt („PLZ“,
„Arbeitspreis Strom“, „Grundpreis Gas pro Jahr“, `strom_ct_kwh` …), Komma oder Punkt als
Dezimaltrennzeichen, Tabulator, Semikolon oder Komma als Trenner. Ohne Kopfzeile gilt die
Spaltenfolge der Vorlage. Excel-typische Eigenheiten (PLZ `1067` statt `01067`, ANSI-Umlaute)
werden ausgeglichen.

**Gepflegt halten:** Ein Tipp auf einen Ort zeigt alle Werte samt Preisblatt-Link, mit
„Bearbeiten“ und „Löschen“. Nach einem halben Jahr steht „prüfen“ daneben – Grundversorger
ändern ihre Preise meist ein- bis zweimal im Jahr. Die Vorlage taugt zugleich als Sicherung
aller Preise.

Die Lage eines Ortes bestimmt die App selbst: Mitte des eigenen Gebiets mit derselben PLZ,
sonst die mitgelieferte Städteliste (`src/lib/energy/cities.ts`, rund 90 Städte mit
Grundversorger-Vorschlag), sonst die Ortssuche. Ein Ort ohne bekannte Lage gilt trotzdem
für Gebiete mit dieser PLZ, erscheint aber nicht als Punkt auf der Karte.

### Grundversorger je Gebiet

Überall, wo ein Gebiet auftaucht, stehen Name und Preis des Grundversorgers mit einer
**Bewertung in fünf Stufen** (sehr günstig · günstig · mittel · teuer · sehr teuer):

- **Übersicht:** eigener Abschnitt mit dem Gebiet, dessen Grundversorger am teuersten ist
- **Gebietsliste** und **Gebietsseite** (dort mit Strom und Gas, Jahreskosten und
  Abstand zum Bundesschnitt; fehlt der Preis, führt „Preis vom Preisblatt eintragen“
  direkt ins vorausgefüllte Formular auf der Energiekarte)
- **Klinken:** unter der Straßenauswahl, damit das Argument an der Tür parat ist

Zugeordnet wird über die PLZ des Gebiets, sonst über den Ortsnamen, sonst über den nächsten
eingetragenen Ort (bis 30 km) oder die PLZ-Region – dann steht dabei, aus welchem Ort der
Preis stammt.

**Bewertung:** gemessen am Bundesdurchschnitt der Grundversorgung (voreingestellt Stand
September 2026: Strom 37,3 ct/kWh + 13,76 €/Monat, Gas 13,6 ct/kWh; unter Profil › Verwaltung › Energie & Tarif →
Grundversorger-Preise änderbar). Ab 3 % darüber „teuer“, ab 8 % „sehr teuer“,
entsprechend nach unten. Eine Rangfolge der eingetragenen Orte untereinander wäre bei
wenigen Orten nichtssagend – einer wäre immer „sehr teuer“.

### Optional: Tagesquelle

Wer doch eine Quelle mit Preisen hat – einen Export des Tarifdatenanbieters oder eine
**als CSV veröffentlichte Google-Tabelle** (Datei → Freigeben → Im Web veröffentlichen →
CSV) –, kann sie zusätzlich täglich abrufen lassen. Selbst eingetragene Preise gehen ihr
immer vor.

```bash
ENERGY_FEED_MODE=csv                       # csv | json – leer = keine Tagesquelle
ENERGY_FEED_URL=https://…/grundversorger.csv
ENERGY_FEED_TOKEN=…                        # optional, wird als Bearer-Token gesendet
ENERGY_FEED_LABEL=Mein Tarifdatenanbieter  # Anzeigename in der App
```

Erwartete Spalten (deutsche oder englische Namen, Groß-/Kleinschreibung egal, Komma oder
Punkt als Dezimaltrennzeichen):

| Spalte | Pflicht | Beispiel |
|---|---|---|
| `plz` / `postal_code` | ✅ | `44135` |
| `ort` / `city` | – | `Dortmund` |
| `versorger` / `provider` | – | `DEW21` |
| `strom_ct_kwh` | – | `38,45` |
| `strom_grundpreis_eur` (pro Jahr) | – | `142,80` |
| `gas_ct_kwh` | – | `12,10` |
| `gas_grundpreis_eur` (pro Jahr) | – | `178,00` |
| `lat`, `lng` | – | `51.5136`, `7.4653` |
| `gueltig_ab` / `valid_from` | – | `2026-09-17` |

Fehlen `lat`/`lng`, ergänzt die App die Koordinate aus der Städteliste; Zeilen ohne
zuordenbare Koordinate werden übersprungen.

Mit eingerichteter Quelle ruft die App sie beim Start und danach täglich selbst ab.
Alternativ per Cron:

```bash
# 1) Cron auf dem Server (App muss nicht laufen)
0 5 * * *  cd /pfad/zur/app && npm run energy:refresh

# 2) HTTP-Aufruf, z. B. aus einem Cron-Dienst
curl -X POST https://deine-app.de/api/energy/refresh \
     -H "Authorization: Bearer $ENERGY_REFRESH_TOKEN"

# 3) Von Hand: auf der Energiekarte über den Abruf-Knopf oben rechts (nur Geschäftsführung)
```

Jeder Lauf wird protokolliert; Quelle, Zeitpunkt und Ergebnis stehen unter
Profil › Verwaltung › Energie & Tarif.

**Ohne eigenen Anbieter:** Eine wöchentliche Claude-Aufgabe recherchiert die
Preisblätter der Grundversorger und pflegt daraus eine Tabelle, die die App als
Tagesquelle abruft – siehe **`docs/ENERGIE-RECHERCHE.md`**. Vor dem Veröffentlichen
prüft `npm run energy:check` jede Zeile (plausible Preise, Quelle, Prüfdatum).

---

## Design anpassen

Das Gestaltungssystem ist in **`docs/DESIGN.md`** beschrieben – Tokens, gemessene
Kontraste (hell und dunkel), Glas-Material, Schrift, Radien, Bewegung, Bausteine.

- **Markenfarben** stehen in `src/app/brand.css` und im Block `:root[data-brand="neu"]` in
  `src/app/themes.css`: Königsblau als Akzent (`--accent`, `--accent-ink`), Mandarine als
  Hauptaktion und Abschluss (`--primary`, `--result*`), Schwarz für Schrift, zwei Signale (`--danger`,
  `--warn`), die Datenfarben für Diagramme (`--chart-*`), Teilgebiete (`--plot-1…6`)
  und Preisstufen (`--price-0…4`).
- **Neutrales und Material** (Flächen, Schrift, Glas, Radien, Schriftstufen) steht in
  `src/app/globals.css`. Tailwinds eigene Farben und Schriftgrößen sind dort bewusst
  abgeschaltet – es gibt nur die Tokens.
- **Logo:** Bildmarke und Schriftzug in `src/components/Logo.tsx`; dieselbe Geometrie in
  `public/logo.svg`, `public/logo-mark.svg`, `public/icon.svg` und
  `public/icon-maskable.svg`. Nach einer Änderung `npm run icons` – das erzeugt
  `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`,
  `favicon-32.png` und das einfarbige Benachrichtigungs-Symbol `badge-96.png` neu. Danach
  in `public/sw.js` die `VERSION` erhöhen.

- **Akzentfarben** sind nicht mehr wählbar; `src/lib/theme-palette.ts` leitet aber weiter
  die Werte der Marke ab. Nach einer Änderung dort oder an den grünen Werten
  `npm run themes` – das schreibt `src/app/themes.css`; ein Test prüft, dass die Datei
  zum Code passt, und hält jede Farbe auf denselben Kontrasten wie das Grün.

Die Diagrammfarben und die Farben der Teilgebiete (`--plot-1` bis `--plot-6`) sind auf
Farbfehlsichtigkeit geprüft – jedes Paar gegen jedes, hell und dunkel. Wer sie
austauscht, sollte den Abstand der Farben zueinander prüfen; sonst sind auf der Karte
zwei Teilgebiete nicht mehr auseinanderzuhalten.

---

## Auf dem Handy installieren

Die App ist eine installierbare Web-App (PWA). Auf dem iPhone in **Safari** öffnen,
Teilen-Symbol → „Zum Home-Bildschirm“ → „Hinzufügen“. Danach startet sie mit eigenem
Symbol im Vollbild. Die Anleitung dazu zeigt die App beim ersten Öffnen selbst an.

Voraussetzung ist eine erreichbare **HTTPS**-Adresse – ohne HTTPS gibt es weder
Installation noch Service Worker.

**Erfassung ohne Empfang:** Tippt jemand im Treppenhaus ohne Netz ein Ergebnis, landet der
Eintrag im Speicher des Geräts. Ein Banner zeigt, wie viele Einträge warten; sobald wieder
Verbindung besteht, werden sie automatisch nachgesendet – von jeder Seite der App aus (beim
Öffnen, beim Zurückkehren in die App, beim Wechsel auf „online“ und alle 30 Sekunden).
Einträge, die der Server dauerhaft ablehnt – etwa weil das Gebiet gelöscht wurde – werden
verworfen, damit die Schlange nicht blockiert. Hängt eine Anfrage bei schwachem Empfang,
wird sie nach 8 Sekunden gemerkt statt die Knöpfe zu sperren.

**Start ohne Empfang:** Räumt das Handy die App im Funkloch weg, startet sie trotzdem –
mit dem zuletzt gespeicherten Stand von Klinken und Terminen. Ein Hinweis oben nennt die
Uhrzeit dieses Stands; Türen lassen sich wie gewohnt erfassen und werden nachgesendet.
Mit Empfang lädt die Seite sich von selbst neu. Dasselbe gilt, wenn der Server bei
schwachem Netz nicht binnen 6 Sekunden antwortet oder gerade nicht erreichbar ist
(502–504). Seiten, die nie gespeichert wurden, zeigen eine Offline-Seite, die bei
Empfang von selbst weitermacht.

Dafür speichert der Service Worker neben JavaScript, CSS und Icons auch die zuletzt
geöffneten Seiten (höchstens 30, höchstens 7 Tage alt); Klinken und Termine frischt die
App auf Handy und Tablet im Hintergrund auf (höchstens alle 5 Minuten, im
Super-Energiesparmodus alle 30, nicht im Datensparmodus). Gezeigt werden diese Seiten nur ohne Netz. Weil sie Teamdaten enthalten,
werden sie gelöscht, sobald die Anmeldeseite erscheint – beim Abmelden, nach einer
abgelaufenen Sitzung und beim Kontowechsel auf einem geteilten Gerät. Abmelden geht nur
mit Verbindung; ohne Netz sagt die App das, statt nur so zu tun – die Sitzung bliebe
sonst auf dem Server bestehen.

Alles Weitere – Livegang in 15 Minuten, Stolpersteine – steht in [docs/IPHONE-IPAD.md](docs/IPHONE-IPAD.md).

### Akku und Super-Energiesparmodus

Ein Tag an der Tür soll mit einer Ladung auskommen. Darum spart die App **immer**, ohne
dass jemand etwas einstellt:

- **Ortung nur bei Bedienung:** GPS läuft (beim Klinken und auf der Gebietskarte) nur,
  solange die App sichtbar ist und bedient wird. Zwei Minuten ohne Tippen – etwa im
  Gespräch an der Tür – und die Ortung ruht; der nächste Tipp weckt sie wieder.
- **Kein Nachfragen im Hintergrund:** Offene Aufträge fragt die App nur alle 60 Sekunden
  und nur, solange sie zu sehen ist; die Uhr für fällige Termine steht im Hintergrund
  still.
- **Ruhige Grafik:** Der Standort-Punkt auf der Karte pulsiert dreimal je neuer Position
  statt endlos; Vektorkarten zeichnen höchstens in doppelter Auflösung (auf 3×-Displays
  kaum zu sehen, aber weniger als halb so viele Pixel); Profilbilder laden erst, wenn
  sie ins Bild kommen.

Wem das nicht reicht, schaltet unter **Profil › Einstellungen › Dieses Gerät → Super-Energiesparmodus**
alles ab, was Akku kostet und an der Tür nicht gebraucht wird (gilt nur für dieses
Gerät, wirkt sofort):

| Was | Normal | Super-Energiesparmodus |
| --- | --- | --- |
| Oberfläche | hell oder dunkel wie das System | immer dunkel – schwarze Pixel leuchten auf OLED-Displays nicht |
| Glas, weiche Schatten | Unschärfe hinter Leisten und Blättern | feste Flächen, keine Unschärfe |
| Animationen und Übergänge | an | aus |
| Standort beim Klinken | läuft mit (bei Bedienung) | nur beim Tippen auf „In meiner Nähe“; gilt 2 Minuten |
| Standort auf der Karte | verfolgt im Gebiet von selbst | nur einmal je Tipp auf den Standort-Knopf |
| Karten | bis doppelte Auflösung, Satellitenbild wählbar | einfache Auflösung, ohne Überblenden, kein Satellitenbild |
| Offene Aufträge abfragen | alle 60 s, solange die App zu sehen ist | nur beim Öffnen, Zurückkehren und bei Empfang |
| Klinken/Termine für den Start ohne Netz speichern | alle 5 min | alle 30 min |

Unverändert bleibt alles, was die Arbeit an der Tür braucht: Erfassen, Nachsenden ohne
Empfang, Termine, Push-Nachrichten. Ohne frischen Standort speichert ein Eintrag keine
Position (ein zwei Minuten alter Stand gilt noch). Umsetzung: `src/lib/power.ts`, Tests in
`scripts/tests/power.test.ts`.

---

## Livegang

Es liegt ein `Dockerfile` (Next.js im Standalone-Modus) und eine Beispiel-`fly.toml` bei:

```bash
fly apps create d2d-app
fly volumes create d2d_data --region fra --size 1 --yes
fly secrets set \
  SESSION_SECRET="$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")" \
  SEED_LEADER_EMAIL="chef@deinefirma.de" \
  SEED_LEADER_PASSWORD="EinLangesPasswort123"
fly deploy
```

Team, Geschäftsführung und Ablehnungsgründe legt die App beim ersten Start selbst an
(`src/lib/bootstrap.ts`). Ein Einrichtungsschritt über die Kommandozeile entfällt. Die
Preise der Energiekarte trägt die Geschäftsführung danach in der App ein.

Geht genauso bei Railway, Render, Hetzner oder einem eigenen Server – Hauptsache, es gibt
**dauerhaften Dateispeicher** für die SQLite-Datei. **Vercel und Netlify funktionieren
nicht**, weil dort das Dateisystem nach jedem Aufruf verworfen wird.

Mit Volume darf immer nur **eine** Maschine laufen (`min_machines_running = 1`), sonst
entstehen zwei getrennte Datenbestände.

---

## Technik

| | |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS v4 mit eigenen Marken-Tokens |
| Datenbank | SQLite über `better-sqlite3` – kein Datenbankserver nötig |
| Hausnummern | eigene Tabelle je Straße, aus OpenStreetMap übernommen |
| Karte | OpenFreeMap über MapLibre GL im eigenen Stil (`style.ts`); Apple Karten (MapKit JS), wenn eingerichtet; Rückfall Leaflet |
| Gebietszuschnitt | Overpass (Straßen in der Fläche), Rückweg OpenFreeMap-Vektorkacheln, Nominatim (Ortssuche) |
| Aufteilung | hausgenau: Potenzdiagramm mit Kapazitätsausgleich nach Türen (`src/lib/geo/split.ts`) |
| Login | Signiertes Session-Cookie (HMAC), Passwörter als scrypt-Hash |
| App auf dem Handy | PWA mit Manifest, Service Worker und lokaler Erfassungs-Warteschlange |
| Push-Nachrichten | Web Push (VAPID, aes128gcm) direkt mit `node:crypto`, Schlüssel selbst erzeugt |

### Struktur

```
src/
  app/
    (app)/            Bereich nach dem Login (Layout mit Navigation)
      start/          Übersicht (Team) bzw. Meine Zahlen
      tour/           Türerfassung (das Herzstück)
      termine/        Vereinbarte Termine, Bestätigung per WhatsApp/SMS
      tarifvergleich/ Tarifvergleich als eigene Seite (beim Klinken als Blatt)
      akademie/       Akademie: Module mit Quiz, Stand des Teams
      kunden/         Kundenliste: Kunde je Auftrag, Vertragsende, Wiedervorlage
      provisionen/    Provisionsliste je Person, Struktur (Anteile, persönliche Sätze)
      team/           Feed, Beitrag, Rangliste, Erfolge
      profil/         Profil-Übersicht, Profil mit Zahlen, Abonnenten, eigene Visitenkarte
      gebiete/        Gebiete und Straßen
      karte/          Energiepreise auf der Karte
      einstellungen/  Persönliche Einstellungen (Darstellung, Klinken, Karte, Bereiche, Ziele,
                      Mitteilungen); Verwaltung: Mitglieder, Einladungen, Rechte, Gründe, Energie,
                      Provisionsregeln
      hilfe/          Hilfe: alle Erklärungen zum Nachlesen und Suchen
    api/              REST-Endpunkte
    k/[token]/        Öffentliche Visitenkarte, Kontakt (vCard) und Bild
    g/[token]/        Gebietsvorschau fürs Handy: Karte, Teile, Straßen, Start – ohne Anmeldung
    brand.css         Markenfarben (Akzent, Signale, Datenfarben)
    themes.css        Akzentfarben zum Auswählen (erzeugt: npm run themes)
    globals.css       Gestaltungssystem: Tokens, Glas, Schrift, Bausteine
  lib/
    db.ts             Schema und Verbindung
    auth.ts           Login, Rollen, Passwörter
    queries.ts        Datenbankabfragen für Gebiete, Türen, Termine, Zahlen
    community.ts      Datenbankabfragen für Feed, Kommentare, Abos, Profil
    ranking.ts        Rangliste, Abstand zum Nächsten, Serie, Abzeichen
    push.ts           Push-Nachrichten senden (Server)
    push-client.ts    Push ein- und ausschalten (Browser)
    preferences.ts    Einstellungen je Gerät: Speicher, Merkmale am <html>, Skript vor dem ersten Bild
    help/             Erklärungen hinter den kleinen (i): Texte je Bereich, Suche für die Hilfeseite
    theme-palette.ts  Akzentfarben aus dem Grün ableiten (OKLCH, Kontraste); color.ts rechnet
    appointments.ts   Terminzeiten, Vorschläge, Beschriftung
    customers.ts      Kundenliste: Abfragen, Speichern, Wiedervorlage
    tariff-compare.ts Tarifvergleich: Gesamtkosten über N Jahre, Ersparnis, Break-even, Eingaben
    tariff-memory.ts  Tarifvergleich: Preise je Tarif und PLZ und laufender Vergleich im Gerät
    tariff-options.ts Tarifvergleich: Tarife (ohne Beträge) und Grundversorger vom Server
    commissions/      Provisionen: Rechenkern, Excel- und Tabellen-Import, Sichtbarkeit je Rolle
    academy/          Akademie: Inhalte (content.ts), Auswertung des Quiz, Fortschritt je Person
    contracts.ts      Vertragsende, Fälligkeit, Datumsformate
    confirmation.ts   Terminbestätigung: Text, WhatsApp- und SMS-Links
    business-card.ts  Visitenkarte: Link, vCard; Abfragen in card-queries.ts
    doors.ts          Türstatus: neu, nicht da, angetroffen, gesperrt (nur die Sperre schließt)
    energy/           Preise, Bewertung, Tabellen-Import, Städteliste, Tagesquelle
    geo/              Flächenberechnung, Aufteilung, OpenStreetMap-Abfragen
    offline-queue.ts  Puffer für Türeinträge ohne Netz
    offline-pages.ts  Gespeicherte Seiten für den Start ohne Netz (löschen, auffrischen)
  components/         UI-Bausteine, Diagramme, Navigation; Info.tsx und HelpBody.tsx: das kleine (i) und sein Blatt
    map/              Kartenschicht: OpenFreeMap (MapLibre, eigener Stil), Apple Karten, OSM-Rückfall
    academy/          Akademie: Regeln, Beispiele, Quiz
public/
  manifest.webmanifest, sw.js, offline.html, App-Icons
  akademie/           Erklärvideos der Akademie (mp4, Vorschaubild, Untertitel)
docs/
  IPHONE-IPAD.md      Installation auf dem Handy und iPad (Home-Bildschirm)
  AKADEMIE.md         Akademie: Fundstellen, Hausregeln, Prüfliste vor dem Ausrollen
video/
  einfuehrung/        Einführungsvideo als Code (Chromium + ffmpeg)
  akademie/           Erklärvideos der Akademie: Drehbuch aus den Inhalten, Sprecherstimme (Piper)
scripts/
  seed.ts             Ersteinrichtung
  refresh-energy.ts   Abruf der (optionalen) Tagesquelle für Cron
  check-energy-feed.ts  Prüfung der Preistabelle vor dem Veröffentlichen
```

### Befehle

```bash
npm run dev             # Entwicklung
npm run build           # Produktionsbuild
npm run start           # Produktionsserver
npm run typecheck       # TypeScript prüfen
npm run lint            # ESLint (Next.js- und React-Hooks-Regeln)
npm test                # Tests
npm run db:seed         # Datenbank einrichten
npm run themes          # Akzentfarben neu erzeugen (src/app/themes.css)
npm run akademie:videos # Erklärvideos der Akademie neu rendern (video/akademie/README.md)
npm run energy:refresh  # Tagesquelle abrufen (falls eingerichtet)
npm run energy:check    # Preistabelle der Tagesquelle prüfen
```

---

## Betrieb

- **`SESSION_SECRET` in Produktion zwingend setzen** (die App startet sonst nicht):
  `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
- Die Datenbank liegt unter `data/d2d.db` (`DATABASE_PATH`). Für Backups reicht es, diese
  Datei zu sichern – am besten über `sqlite3 data/d2d.db ".backup backup.db"`.
- **Startklar machen** (Verwaltung › System, nur Geschäftsführung): löscht nach der Testphase
  Gebiete, Türbesuche, Termine, Abschlüsse, Kundenliste, offene Aufträge, Feed und
  Arbeitsmodus des Teams. Konten, Provisionen, Ränge, Ablehnungsgründe, Preise und
  Einstellungen bleiben. Vorher legt der Server eine Sicherung neben die Datenbank
  (`/data/d2d-vor-start-<Datum>.db`); zurück geht es, indem man diese Datei bei
  gestopptem Server an die Stelle von `d2d.db` kopiert (und `d2d.db-wal` / `d2d.db-shm` löscht).
- HTTPS verwenden: das Session-Cookie wird in Produktion nur über HTTPS gesetzt.
- Anmelden ist gegen Durchprobieren gebremst: nach 8 Fehlversuchen für dieselbe E-Mail vom
  selben Absender (bzw. 40 von einem Absender insgesamt) wartet die App 15 Minuten. Der
  Absender kommt aus `Fly-Client-IP` oder dem letzten Eintrag von `X-Forwarded-For` – hinter
  einem eigenen Proxy muss der diesen Kopf setzen. Dieselbe Bremse gilt für das bisherige
  Passwort beim Ändern.
- Jede Antwort trägt Grundschutz-Kopfzeilen (kein Einbetten in fremde Seiten, `nosniff`,
  HSTS, Standort nur für die App selbst) – siehe `next.config.ts`.
- Kartenkacheln kommen standardmäßig von OpenStreetMap. Für dauerhaften Betrieb mit
  vielen Nutzern einen eigenen Kachel-Dienst über `NEXT_PUBLIC_MAP_TILE_URL` eintragen
  und die Nutzungsbedingungen des Anbieters beachten. Dasselbe gilt für die Straßensuche
  (`OVERPASS_URL`) und die Ortssuche (`NOMINATIM_URL`).
- Der Server muss `OVERPASS_URL` und `NOMINATIM_URL` erreichen können. Ist das gesperrt,
  funktioniert alles weiter – die Straßen werden dann von Hand eingetragen.
- Bei Plattformen ohne dauerhaften Dateispeicher (z. B. Vercel) ist SQLite nicht die
  richtige Wahl – dort ein Volume einbinden (Fly.io, Railway, eigener Server) oder das
  Schema auf Postgres portieren. Die Abfragen liegen gebündelt in `src/lib/queries.ts`
  und `src/lib/community.ts`.
- Für Push-Nachrichten muss der Server die Push-Dienste der Browser erreichen
  (`web.push.apple.com`, `fcm.googleapis.com`, `updates.push.services.mozilla.com`,
  `*.notify.windows.com`). Die VAPID-Schlüssel liegen in der Datenbank – mit dem
  Backup sind sie also gesichert.

## Datenschutz

Die App speichert **personenbezogene Daten**, sobald an der Tür etwas zustande kommt:

- **Türeinträge** hängen an der Hausnummer bzw. am Namen des Klingelschilds.
- **Termine** speichern Name und Rufnummer des Ansprechpartners.
- Die **Kundenliste** speichert Name, Rufnummer, Kundennummer und Vertragslaufzeit je
  Auftrag – von der Geschäftsführung aus dem Buchungsportal übernommen.

Unterschrift, Widerrufsbelehrung und die übrigen Vertragsdaten entstehen dagegen im
Tarifrechner des Partners – diese App nimmt sie bewusst nicht auf. **Anrufe zum Umberaten
sind Telefonwerbung:** bei Privatkunden nur mit vorheriger ausdrücklicher Einwilligung
(§ 7 UWG), die dokumentiert vorliegen muss (§ 7a UWG) – am besten schon im Auftrag
eingeholt und im Buchungsportal vermerkt. Ohne Einwilligung bleibt der Besuch an der Tür.
Für das, was hier liegt,
braucht es trotzdem eine Rechtsgrundlage, eine Information der Kundschaft und eine
Löschfrist; das gehört mit dem eigenen Datenschutzbeauftragten abgestimmt. Die App gibt
keine Frist vor und löscht nichts von selbst.

**Vergleich, Feed, Stufen und Profil** machen die Leistung jedes Einzelnen im Team sichtbar:
Abschlüsse, Quoten, Platz und Stufe sieht jeder, der angemeldet ist – im Vertrieb also auch die
Zahlen der Kollegen. Das ist eine Leistungsauswertung von Beschäftigten und gehört vor dem
Einsatz mit dem Betriebsrat bzw. den Beschäftigten abgestimmt. Kundendaten tauchen dort
nicht auf: ein Abschluss im Feed nennt Produkt und Gebiet, keine Adresse und keinen Namen.
Für Push-Nachrichten speichert die App je Gerät die Adresse beim Push-Dienst des
Browsers; beim Ausschalten wird sie gelöscht.

Ohne Netz liegen wartende Einträge **auf dem Gerät** im lokalen Speicher des Browsers, bis
sie gesendet sind. Ebenso die zuletzt geöffneten Seiten der App (höchstens 7 Tage, gelöscht
beim Abmelden), damit sie auch im Funkloch startet. Geräte des Außendienstes gehören
deshalb gesperrt und im Verlustfall gelöscht.

Wird beim Erfassen die Standortfreigabe erteilt, wird zusätzlich die Position des
Erfassenden gespeichert – das ist eine Mitarbeiterortung und gehört mit dem Betriebsrat
bzw. den Beschäftigten abgestimmt. Wer das nicht möchte: in
`src/app/(app)/tour/TourClient.tsx` die Konstante `position` auf `null` setzen. „In meiner
Nähe“ bleibt dann erhalten – dafür verlässt der Standort das Gerät nicht.

Die **Visitenkarte** veröffentlicht Bild und Namen der Person. Einschalten kann sie die Person
selbst oder die Leitung (Recht „Team verwalten“) – die Beschäftigten sollten darüber informiert
sein; ausschalten kann jede Person ihre Karte jederzeit selbst. Die Rufnummer erscheint nur auf
ausdrücklichen Wunsch der Person. Die
**Terminbestätigung** geht vom eigenen Handy per WhatsApp oder SMS an eine Nummer, die der
Kunde für genau diesen Termin genannt hat – eine Nachricht zum vereinbarten Termin, keine
Werbung. Ob WhatsApp auf dem Diensthandy genutzt werden darf, regelt der Betrieb; die SMS
ist der Weg ohne Messenger.

Ein **geteiltes Gebiet** (`/g/…`) ist für jeden lesbar, der den Link hat: Fläche, Straßen,
Stand und Vorname mit Initial der Zuständigen – keine Kundendaten, Besuche, Termine oder
Notizen. Wer den Link nicht mehr im Umlauf haben will, erzeugt einen neuen.

Ein erkennbares Verbot („Keine Werbung“, „Für Vertreter verboten“) und ein ausdrückliches
„kein Interesse“ sind bindend: dafür gibt es die Sperre, die serverseitig auch beim
Nachsenden greift.

### Einladungen und Vertriebsstruktur

Unter **Mehr → Einladungen** können alle aktiven Mitglieder persönliche Links
anlegen, kopieren und widerrufen. Jeder Link gilt sieben Tage für eine Registrierung.
Die eingeladene Person legt Name, E-Mail und Passwort selbst fest. Ihr Konto wird
erst bei Freigabe angelegt; vorher ist kein Login möglich.

Die Freigabe oder Ablehnung erfolgt ausschließlich durch die **direkte Führungskraft
des Einladenden**, ebenfalls unter **Einladungen**. Neue Mitglieder erhalten die Rolle
Vertrieb und die Stufe Berater. **Ins eigene Team kommen sie nur bei Teamleitern und der
Geschäftsführung** – wer Berater oder Senior Berater ist, bringt die Person zu seiner
eigenen Führungskraft (ist die deaktiviert, zur nächsten darüber). Wer sie mitgebracht
hat, bleibt an der Einladung vermerkt, etwa für eine Werberprämie. Die Geschäftsführung
an der Strukturspitze (ohne eigene Führungskraft) bearbeitet ihre eigenen
Einladungen. Bei einer Strukturänderung ist die aktuelle direkte Führungskraft
zuständig. Bereits eingereichte Anfragen bleiben nach Ablauf des Links bearbeitbar.

Unter **Team → Struktur** zeigt ein Organigramm die vorhandenen Zuordnungen mit
Profilbildern und Verbindungslinien; an jeder Person steht ihre Stufe bzw.
„Geschäftsführung“. Einzelne Zweige oder die
gesamte Struktur lassen sich ein- und ausklappen; auf dem Handy steht der Baum
untereinander. Die Ansicht enthält nur die bereits freigegebenen Personen,
einschließlich deaktivierter Mitglieder. Nicht zugeordnete Personen stehen separat.

Unter **Team → Mitglieder → Direkte Führungskraft** kann die Geschäftsführung die Zuordnung ändern.
Zur Wahl stehen die Geschäftsführung und Teamleiter; Kreise und Zuordnungen zu anderen
Teams werden verhindert. Bestehende Mitglieder werden bei der Migration nur dann
automatisch zugeordnet, wenn ihr Team genau eine Person in der Geschäftsführung hat.
Andernfalls muss die Struktur zunächst manuell zugeordnet werden. Manuell angelegte
Mitglieder werden der anlegenden Person zugeordnet, wenn sie ein Team haben darf – sonst
deren Führungskraft.

Der Status steht beim Einladenden; es werden keine Einladungs- oder Freigabe-E-Mails
verschickt. Die neuen Tabellen und die Strukturspalte werden beim Serverstart
angelegt. Einen bereits laufenden Server nach dem Update neu starten.

Tests: `node --import tsx --test scripts/tests/invitations.test.ts scripts/tests/tiers.test.ts`
