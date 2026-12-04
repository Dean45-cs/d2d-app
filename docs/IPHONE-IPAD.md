# Die App auf iPhone und iPad

Es gibt zwei Wege. Beide zeigen dieselbe App – die native App lädt die Live-Adresse,
jede Änderung an der Web-App ist also sofort auch dort, ohne neues Update.

| | Home-Bildschirm (PWA) | Native iPad-App |
|---|---|---|
| Dauer bis einsatzbereit | **heute** | heute zum Ausprobieren, sonst Tage bis Wochen |
| Apple-Entwicklerkonto nötig | nein | für den Dauerbetrieb ja, 99 $/Jahr – zum Ausprobieren reicht die eigene Apple-ID ([kostenlos, 7 Tage](#kostenlos-aufs-eigene-ipad--mit-der-eigenen-apple-id)) |
| Mac nötig | nein | nein – baut GitHub (`.github/workflows/ios.yml`) |
| Eigenes Symbol, Vollbild | ja | ja |
| Offline-Erfassung und Start im Funkloch | ja | ja |
| Push-Benachrichtigungen | ja (ab iOS 16.4, nur installiert) | **noch nicht** (braucht Apple-Push, eigener Schritt) |
| Steht im App-Menü / in „Einstellungen“ als App | nein | ja |
| Verteilung | Link verschicken | siehe [Verteilwege](#verteilwege-der-nativen-app) |

---

## Weg 1 – Heute: auf den Home-Bildschirm

### Schritt 1: App ins Netz stellen

Sie braucht eine erreichbare HTTPS-Adresse. Ohne HTTPS gibt es kein
App-Verhalten auf dem iPhone – Apple verlangt es.

Beispiel mit [Fly.io](https://fly.io) (Kreditkarte nötig, kleine App kostet
ein paar Euro im Monat):

```bash
# 1) Fly-Kommandozeile installieren und Konto anlegen
curl -L https://fly.io/install.sh | sh
fly auth signup            # bestehendes Konto: fly auth login

cd d2d-app

# 2) App anlegen - "d2d-app" durch einen freien Namen ersetzen
#    und denselben Namen oben in fly.toml eintragen
fly apps create d2d-app

# 3) Dauerhaften Speicher fuer die Datenbank (1 GB reicht fuer Jahre)
fly volumes create d2d_data --region fra --size 1 --yes

# 4) Geheimnisse setzen - daraus wird beim ersten Start die Geschaeftsfuehrung angelegt
fly secrets set \
  SESSION_SECRET="$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")" \
  SEED_LEADER_EMAIL="chef@deinefirma.de" \
  SEED_LEADER_PASSWORD="EinLangesPasswort123"

# 5) Starten
fly deploy
```

Beim ersten Start legt die App Team, Geschaeftsfuehrung und Ablehnungsgruende selbst an -
ein Einrichtungsschritt ueber die Kommandozeile ist nicht noetig. Im Protokoll
(`fly logs`) steht dann:

```
[Start] Team „Door2Door Team“ und Geschäftsführung chef@deinefirma.de angelegt.
```

Die Preise der Energiekarte traegt die Geschaeftsfuehrung danach in der App ein
(Energiekarte → Preis eintragen oder Tabelle).

Ein spaeterer Neustart aendert daran nichts mehr: Sobald ein Nutzer existiert,
laesst die App die Zugangsdaten unberuehrt. Das Passwort wird danach nur noch
in der App selbst geaendert.

Danach läuft die App unter `https://d2d-app.fly.dev`.

> **Wichtig:** Die Datenbank ist SQLite und verträgt nur **eine** laufende
> Maschine. `min_machines_running = 1` in `fly.toml` bitte so lassen und nicht
> mit `fly scale count 2` hochskalieren – sonst gibt es zwei getrennte
> Datenbestände.

Andere Anbieter gehen genauso, solange sie dauerhaften Dateispeicher bieten:
Railway, Render, Hetzner mit Docker, ein eigener Server. **Vercel und Netlify
funktionieren nicht**, weil dort das Dateisystem nach jedem Aufruf verworfen
wird und die SQLite-Datei damit verschwindet.

### Schritt 2: Auf dem iPhone installieren

1. Die Adresse **in Safari** öffnen (nicht Chrome – nur Safari darf auf iOS
   installieren)
2. Anmelden
3. Unten auf das **Teilen-Symbol** tippen (Quadrat mit Pfeil nach oben)
4. In der Liste nach unten scrollen zu **„Zum Home-Bildschirm“**
5. Oben rechts auf **„Hinzufügen“**

Auf dem iPad liegt das Teilen-Symbol oben rechts, sonst identisch.

Die App zeigt diese Anleitung beim ersten Öffnen selbst an, du musst sie dem
Team also nicht erklären – nur den Link schicken.

### Was das Team danach hat

- Eigenes Symbol auf dem Bildschirm, kein Safari drumherum
- Start direkt in der Türerfassung
- **Erfassung ohne Netz**: Im Treppenhaus oder Keller wird jeder Tap auf dem
  Gerät gespeichert und automatisch nachgesendet, sobald wieder Empfang da ist.
  Ein Banner zeigt, wie viele Einträge warten. Auch ein Neustart im Funkloch
  klappt: Klinken und Termine kommen dann mit dem zuletzt gespeicherten Stand.
- Kein Zoom beim Doppeltippen, kein Gummiband-Scrollen – fühlt sich an wie eine App
- **Push-Nachrichten** (ab iOS 16.4): Wer Kollegen abonniert, bekommt eine
  Nachricht, sobald sie einen Vertrag machen. Eingeschaltet wird im eigenen
  Profil unter „Push-Nachrichten“ – oder direkt beim ersten „Abonnieren“.
  Das geht **nur in der installierten App**, nicht im Safari-Tab; die App sagt
  das an der Stelle auch selbst.

---

## Weg 2 – Die native iPad-App

Die App-Hülle liegt fertig im Projekt (`ios/`, gebaut mit [Capacitor](https://capacitorjs.com)).
Sie ist eine echte iOS-App mit eigenem Symbol und Startbildschirm, die die Live-Adresse aus
`capacitor.config.json` lädt (`server.url`). Was sie anders macht als Safari:

- **Kein Hinweis „Zum Home-Bildschirm“** – die App erkennt sich an der Kennung
  `CarlssonSalesApp` (`src/lib/native-app.ts`).
- **Offline wie die PWA:** Die Live-Adresse ist als *App-Bound Domain* eingetragen
  (`ios/App/App/Info.plist`, `WKAppBoundDomains`) – nur dann lässt iOS den Service Worker in
  einer App laufen. Ist beim allerersten Start kein Netz da, zeigt die App
  `native/www/offline.html` und macht bei Empfang selbst weiter.
- **Ortung direkt über iOS** (`Native/AppLocationPlugin.swift`, Web-Seite: `src/lib/geolocation.ts`):
  iOS fragt einmal mit dem Text aus `NSLocationWhenInUseUsageDescription` – nicht wie die
  Web-Ansicht bei jedem Start erneut. Neue Standorte kommen erst nach 3 m Bewegung und
  mit dem Profil „zu Fuß“; an der Tür steht die Seite also still statt jede Sekunde zu rechnen.
- **Fremde Adressen** (Tarifrechner, Wegbeschreibung) öffnen in Safari, die App bleibt im Hintergrund.
- **Echte Apple-Karte** (`Native/AppMapPlugin.swift`, Web-Seite: `src/components/map/native-engine.ts`):
  MapKit liegt unter der Seite, die dort durchsichtig wird; Knöpfe und Blätter der Seite
  bleiben darüber bedienbar. Im Arbeitsmodus gekippt mit 3D-Gelände und -Gebäuden, flach
  im Energiesparmodus. Marker zeichnet die App selbst (Beschreibung aus `markers.ts`),
  sich deckende Schilder blendet MapKit beim Zoomen aus. Nur die Gebietsauswahl
  (`AreaPicker`, in verschiebbaren Blättern) bleibt bei der Web-Karte.
- **Energiesparmodus von selbst** (`Native/AppPowerPlugin.swift`, `src/lib/native-power.ts`):
  an bei Stromsparmodus von iOS, Akku unter 20 % ohne Ladekabel und wenn das Gerät heiß
  wird. Wer ihn dann ausschaltet, hat Ruhe, bis der Anlass vorbei ist.
- **Nachsenden im Hintergrund** (`Native/Outbox.swift`, `src/lib/native-outbox.ts`): Die
  Seite spiegelt ihre Warteschlange an die App. Wechselt man die App, sendet iOS noch
  weiter; was liegen bleibt, schickt ein Hintergrund-Auftrag, sobald wieder Netz da ist
  (iOS entscheidet, wann – meist innerhalb von Minuten bis Stunden). Regeln wie
  `flush()` in `src/lib/offline-queue.ts`; doppelte Zustellung schadet nicht.
- **Push:** Web-Push gibt es in Apps nicht. Das Profil sagt das ehrlich; wer Push braucht,
  nutzt bis zum nächsten Schritt zusätzlich die PWA. Nächster Schritt dafür:
  `@capacitor/push-notifications` plus Versand über Apple-Push (APNs) in `src/lib/push.ts`.

> **Adresse ändern:** Wer `server.url` ändert, trägt dieselbe Adresse auch in
> `native/www/offline.html` (`data-server`) und in `ios/App/App/Info.plist`
> (`WKAppBoundDomains`, nur der Hostname) ein. `npm test` prüft, dass alle drei
> zusammenpassen.

### Bauen – ohne eigenen Mac

GitHub baut die App auf einem Mac in der Cloud (`.github/workflows/ios.yml`):

- **Bei jedem Pull Request**, der `ios/`, `native/` oder `capacitor.config.json` ändert,
  baut GitHub eine **unsignierte `.ipa`** (kein Apple-Konto nötig) – zum kostenlosen
  Selbst-Signieren, siehe nächster Abschnitt. Von Hand: *Run workflow* mit `unsigniert`.
- **Von Hand** unter *Actions → „iPad-App bauen“ → Run workflow* entsteht die signierte App:
  - `release-testing` – eine `.ipa` für registrierte Geräte (liegt danach 30 Tage unter
    dem Lauf zum Herunterladen),
  - `app-store-connect` – lädt die App zu App Store Connect hoch; von dort geht es weiter
    zum EU-Web-Download, zu TestFlight oder als Custom App.

Bei öffentlichen Repositories sind die Mac-Minuten kostenlos, bei privaten zählen sie
zehnfach – deshalb baut GitHub nicht bei jedem Push.

Für die signierten Varianten einmal im Apple-Entwicklerkonto einen **API-Schlüssel** anlegen
(App Store Connect → Benutzer und Zugriff → Integrationen → App Store Connect API,
Rolle **Admin**, damit Xcode Zertifikate und Profile selbst anlegen darf) und im
GitHub-Repository unter *Settings → Secrets and variables → Actions* hinterlegen:

| Geheimnis | Inhalt |
|---|---|
| `ASC_KEY_P8` | Inhalt der heruntergeladenen Datei `AuthKey_XXXX.p8` |
| `ASC_KEY_ID` | Schlüssel-ID (steht neben dem Schlüssel) |
| `ASC_ISSUER_ID` | Issuer-ID (steht über der Liste der Schlüssel) |
| `APPLE_TEAM_ID` | Team-ID (developer.apple.com → Account → Membership) |

Außerdem einmal im Entwicklerkonto die App-ID `de.carlssonsales.vertrieb` anlegen
(Certificates, IDs & Profiles → Identifiers) und in App Store Connect eine App mit
dieser ID.

Wer doch einen Mac hat: `npm ci`, `npx cap sync ios`, `npx cap open ios`, in Xcode das Team
wählen und **Product → Archive**.

Neue Symbole oder Startbildschirm: `npm run icons` schreibt sie auch nach `ios/`.

### Kostenlos aufs eigene iPad – mit der eigenen Apple-ID

Ohne Entwicklerkonto lässt sich die App mit einer ganz normalen Apple-ID selbst
signieren und installieren. Gedacht ist das von Apple zum Ausprobieren auf eigenen Geräten.

1. **App holen:** auf GitHub unter *Actions → „iPad-App bauen“* den letzten grünen Lauf
   öffnen, unten unter *Artifacts* `CarlssonSales-unsigniert` herunterladen und
   entpacken – darin liegt `CarlssonSales-unsigniert.ipa`.
2. **Installieren:** auf einem Windows-PC oder Mac [Sideloadly](https://sideloadly.io)
   installieren, das iPad per Kabel anschließen, die `.ipa` hineinziehen, eine Apple-ID
   eintragen, *Start*. Am besten eine eigene Apple-ID nur dafür – das Programm bekommt
   ihr Passwort.
3. **Entwicklermodus:** auf dem iPad *Einstellungen → Datenschutz & Sicherheit →
   Entwicklermodus* einschalten (der Eintrag erscheint erst nach der ersten
   Installation), das iPad startet neu, danach bestätigen.
4. **Vertrauen:** *Einstellungen → Allgemein → VPN und Geräteverwaltung* → die Apple-ID →
   *Vertrauen*. Jetzt startet die App.

Die Grenzen:

- Die Signatur hält **7 Tage**. Danach startet die App nicht mehr, bis sie erneut über
  Sideloadly installiert wird – die Daten auf dem Gerät bleiben dabei erhalten.
  Sideloadly kann das selbst erneuern, solange der Rechner läuft und das iPad im selben
  WLAN ist.
- Höchstens **3** so installierte Apps je Gerät und 10 neue App-IDs pro Woche je Apple-ID.
- Meldet Sideloadly, die App-ID sei vergeben (passiert, wenn mehrere Apple-IDs sie
  nutzen): in den erweiterten Optionen eine eigene Bundle-ID eintragen, z. B.
  `de.carlssonsales.vertrieb.anna`.
- Fürs ganze Team ist das zu wackelig – dafür sind die Verteilwege unten da.
  **Kostenlos und dauerhaft** gibt es dieselbe App schon heute vom Home-Bildschirm
  (Weg 1), dort sogar mit Push.

### Verteilwege der nativen App

Seit iPadOS 18 lassen sich Apps in der EU auch **an Apple vorbei über die eigene Webseite**
installieren („Web Distribution“, Folge des Digital Markets Act). Das ist der Weg
„herunterladen über einen Link“. Ehrlich dazu:

**1. EU-Web-Download (Web Distribution)** – App von der eigenen Seite installieren

- Apple gibt den Weg **nur auf Antrag** frei
  ([Bedingungen](https://developer.apple.com/support/web-distribution-eu/)). Neben einem
  Entwicklerkonto muss das Unternehmen **eines** davon erfüllen: D&B-Risikobewertung
  „Low Risk“ oder „Below Average Risk“, ein uneingeschränktes Prüfungstestat
  (Jahresabschlussprüfung) aus den letzten drei Jahren, Börsennotierung, Wagniskapital
  von einem gelisteten Geldgeber, eine Bankbürgschaft (Stand-by Letter of Credit) über
  1 Mio. US-$, oder eine App mit über einer Million Erstinstallationen im Vorjahr.
  **Für eine kleine Firma sind realistisch: die D&B-Bewertung oder das Prüfungstestat.**
- Dazu: eine eigene Domain, in App Store Connect als Verteil-Domain eingetragen; Daten­schutz­erklärung;
  Support für die Nutzer.
- Jede Version geht zur **Beglaubigung (Notarization)** an Apple – eine Prüfung auf
  Sicherheit und Funktion, nicht die volle App-Store-Prüfung. Danach stellt App Store
  Connect ein signiertes Paket bereit, das auf der eigenen Seite liegt.
- Installieren: iPad ab **iPadOS 18**, Apple-Konto in der EU. Beim ersten Mal muss man
  den Anbieter in den Einstellungen des iPads einmal erlauben, danach zeigt iOS ein
  Installationsfenster mit Name, Beschreibung und Screenshots.
- Kosten: Für Verkäufe in der App fallen 5 % Provision an; eine kostenlose Firmen-App ohne
  Käufe sollte nichts kosten – das in den aktuellen Bedingungen (Anhang 14 der
  Entwickler-Lizenz, gültig seit 1. Oktober 2026) bitte vor dem Antrag nachlesen.
- **Noch offen im Projekt:** die Download-Seite, die die Installation über Apples
  MarketplaceKit anstößt. Die bauen wir, sobald Apple den Antrag freigegeben hat –
  vorher lässt sie sich nicht testen.

**2. Registrierte Geräte (release-testing, früher „Ad Hoc“)** – sofort, ohne Antrag

- Jedes iPad wird mit seiner Geräte-ID im Entwicklerkonto eingetragen (bis zu 100 iPads
  je Mitgliedsjahr), danach baut GitHub die `.ipa` mit `release-testing`.
- Installieren per Kabel mit dem Finder bzw. Apple Configurator oder über einen
  Installationslink auf der eigenen Seite.
- Für ein festes Team mit eigenen Geräten der schnellste Weg. Ein neues Gerät braucht
  einen neuen Build; das Profil läuft nach einem Jahr ab.

**3. Custom App über Apple Business Manager** – der offizielle Firmenweg

- Kostenlos, braucht eine D-U-N-S-Nummer. Die App wird nicht öffentlich gelistet, nur
  die eigene Firma bekommt sie (über den App Store oder eine Geräteverwaltung).
- Durchläuft die App-Prüfung. Apple lehnt reine „Webseiten in einer Hülle“
  (Richtlinie 4.2) ab; bei Firmen-Apps wird das lockerer gehandhabt, ein Risiko bleibt.

**4. TestFlight** – zum Ausprobieren

- Bis zu 10.000 Tester per Einladungslink, jeder Build läuft 90 Tage. Externe Tester
  brauchen eine kurze Beta-Prüfung. Gut für den ersten Test im Team, nicht als Dauerlösung.

**Empfehlung:** Jetzt Weg 2 (registrierte Geräte) für die Team-iPads, parallel den
Antrag für den EU-Web-Download stellen. Wird er freigegeben, wechseln alle auf die
Download-Seite.

### Was Apple für jeden Weg außer 2 zusätzlich verlangt

- Datenschutzerklärung unter einer öffentlich erreichbaren Adresse
- Angaben zum Datenschutz („App Privacy“) – die App erhebt Standortdaten der
  Mitarbeitenden, das muss dort stehen
- Beschreibung, Screenshots und Altersfreigabe (werden auch beim Web-Download angezeigt)
- Einen Testzugang für die Prüfer, sonst kommen sie nicht an der Anmeldung vorbei

---

## Häufige Stolpersteine

**„Zum Home-Bildschirm“ fehlt im Menü**
Die Seite wurde nicht in Safari geöffnet. In Chrome oder Firefox auf iOS gibt es
den Eintrag nicht.

**Die App startet trotzdem mit Adressleiste**
Meist wurde das Symbol angelegt, bevor die Seite fertig geladen war. Symbol
löschen, Seite neu laden, noch einmal hinzufügen.

**Nach dem Abmelden ist man wieder drin**
Das Sitzungs-Cookie hält 30 Tage – gewollt, damit sich niemand täglich neu
anmelden muss. Wer das anders will, ändert `MAX_AGE_SECONDS` in
`src/lib/auth.ts`.

**Gepufferte Einträge verschwinden**
Sie liegen im Speicher des Browsers. Wird der Safari-Verlauf samt Websitedaten
gelöscht, sind sie weg. Deshalb: bei schlechtem Empfang das Team bitten, die App
kurz zu öffnen, sobald wieder Netz da ist – dann wird sofort nachgesendet. Die App
bittet den Browser außerdem, wartende Einträge nicht bei Platzmangel wegzuräumen.

**„Abmelden braucht Verbindung“**
Ohne Netz kann die Sitzung auf dem Server nicht beendet werden – die App bleibt
deshalb angemeldet, statt nur so zu tun. Bei Empfang erneut tippen.

**Push kommt nicht an**
Drei Dinge prüfen: Die App ist über „Zum Home-Bildschirm“ installiert (im
Safari-Tab gibt es auf dem iPhone kein Push), in den iPhone-Einstellungen →
Mitteilungen → CarlssonSales ist „Mitteilungen erlauben“ an, und im eigenen
Profil steht der Schalter „Push-Nachrichten“ auf an. Mit „Probe-Nachricht
senden“ lässt sich das in Sekunden testen. Fokus-Modi („Nicht stören“)
halten Nachrichten zurück.

**Der Tarifrechner öffnet sich nicht**
In der installierten App öffnet der Link in Safari. Ist das unerwünscht,
lässt sich in `src/app/(app)/tour/TourClient.tsx` in `handleSale` auf
`window.location.href` umstellen – dann bleibt alles in der App, der Rückweg
ist dann aber nur über das Zurückwischen.
