# Die App auf iPhone und iPad

Die App ist eine Web-App und wird auf dem iPhone oder iPad **vom Home-Bildschirm** aus
genutzt: eigenes Symbol, Vollbild ohne Browserleiste, Erfassung auch ohne Netz,
Push-Nachrichten (ab iOS 16.4, nur in der installierten App). Es gibt dafür weder
Apple-Entwicklerkonto noch App Store – das Team bekommt nur einen Link.

---

## Auf den Home-Bildschirm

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

### Auf einem Android-Tablet (z. B. Samsung Galaxy Tab A)

Auch dort läuft die App als Web-App vom Startbildschirm – im Vollbild, ohne
Netz und mit Push-Nachrichten (auf Android auch ohne Installation).

1. Die Adresse **in Chrome** öffnen und anmelden
2. **Profil › Einstellungen › Allgemein › „Als App installieren“** – Chrome zeigt
   seinen eigenen Dialog, „Installieren“ antippen.
   Ohne Dialog: oben rechts das Menü **⋮** › **„App installieren“** bzw.
   **„Zum Startbildschirm hinzufügen“**.
3. Im vorinstallierten **Samsung Internet**: unten rechts **☰** ›
   **„Seite hinzufügen zu“** › **„Startbildschirm“**. Chrome ist auf alten
   Tablets aber die bessere Wahl – er bekommt länger Updates.

Für ältere Tablets ist die App eigens vorbereitet:

- **Leichte Darstellung** – erkennt die App ein schwaches Gerät (wenig
  Arbeitsspeicher, einfaches Android-Tablet, älterer Browser), lässt sie Glas,
  große Schatten und Animationen weg und zeichnet Karten einfacher. So ruckelt
  nichts beim Rollen durch die Häuser. Ein- und ausschalten unter
  Einstellungen › Allgemein › „Leichte Darstellung“.
- **Ältere Browser** (Chrome bzw. Samsung Internet ab Version 90, also auch
  ein Android 7 ohne aktuelle Updates) zeigen die App vollständig: Das
  Stylesheet wird beim Bauen entsprechend aufbereitet (`postcss-legacy.mjs`),
  den Rest erledigt ein kleines Skript im Browser (`src/lib/legacy.ts`). Ist
  der Browser noch älter, bittet die App per Hinweis, Chrome zu aktualisieren.
- Hochkant wie quer passt das Layout – vom 8-Zoll- bis zum 10-Zoll-Tab-A;
  quer auf kleinen Tablets stehen die vier Ergebnisknöpfe in einer flachen Reihe.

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
