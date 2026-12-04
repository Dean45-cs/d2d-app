# Akademie-Videos

Acht Erklärvideos für die Akademie (`/akademie`): die **roten Linien** und je eins pro
**Modul**. Wer sie schaut, hat alles Wichtige. Jedes Video enthält jede Regel, jedes Beispiel
und das Wichtigste in Kürze. Ein Test prüft das bei jedem `npm test`.

**Erklären statt vorlesen** (`narration.ts`): Für ein Modul mit Eintrag dort (bisher der
Pitch) zeigt das Bild je Regel nur die Kernaussage (`show`), und die Stimme erklärt in ganzen,
einfachen Sätzen mit Überleitungen (`say`). Beispielsätze und die Beispiele an der Tür spricht
Tom weiter ganz. Den vollen Text gibt es in der App unter dem Video („Alles zum Nachlesen“).
Der Takt (`pace: "brisk"`, `BRISK` in `render.ts`) hält die Pausen in der Szene knapp, lässt
aber jeder Szene mindestens 5 s. Der Test prüft: Jede Regel hat Kernaussage und Erklärung, die
Kernaussage ist kürzer als der Text, keine Erklärung liest ihn nur vor. Am Ende steht eine kurze
Kurzfassung (`compact`, mittig) und dann der Abspann mit Logo (`kind: "logo"`): Das Zeichen
aus `public/logo.svg` springt aus einem Lichtpunkt auf, der Schriftzug gleitet heraus, dann
kommt der letzte Satz Wort für Wort und eine Abblende (`animateLogo` in `js/stage.js`).
Format: 1920 × 1080, 30 fps, deutsche Sprecherstimme, Untertitel (WebVTT, im Player
standardmäßig an) und Kapitelmarken. Fertig liegen sie unter `public/akademie/`; Länge,
Kapitel und Fingerabdruck stehen in `src/lib/academy/videos.json`.

Alles entsteht aus den Inhalten in `src/lib/academy/content.ts`. Kein Schnittprogramm,
keine Fremdbilder, keine Aufnahme. Jede Regel, jedes Beispiel und jede rote Linie hat eine
eigene **animierte Szene**: Lena (unsere Vertrieblerin) klingelt, die Tür geht auf, Kundinnen
und Kunden reagieren, Stempel knallen, Haken zeichnen sich, Handys vibrieren. Die Bewegung
passiert genau dann, wenn das passende Wort fällt.

| Datei | Inhalt |
| --- | --- |
| `script.ts` | Drehbuch: aus den Inhalten werden Szenen (Titel, Lektion, Regel, Beispiel, In Kürze, Abspann) mit Sprechtext |
| `speech.ts` | Aussprache: Abkürzungen und Zeichen ausgeschrieben, Fremdwörter in Lautschrift, Sätze und Untertitel |
| `tts.py` | Sprachausgabe mit [Piper](https://github.com/OHF-Voice/piper1-gpl), offline, je Satz eine Aufnahme (zwischengespeichert) |
| `stage.html`, `stage.css`, `js/stage.js` | Die Bühne: Bildfläche links, Text rechts, Kapitel, Abspann. `V.seek(t)` stellt jedes Bild als reine Funktion der Zeit |
| `js/engine.js` | Bewegung: Akteure mit Schlüsselbildern, Wort-Cues (`S.cue("Klingel")`), Effekte (Stempel, Wackeln, Pulsieren), Ambiente |
| `js/kit.js`, `js/kit-things.js` | Zeichenkasten in SVG: Figuren mit Mimik, Haus mit Tür und Klingel, Straße, Sprechblasen, Stempel, Handy, Vertrag, Ausweis, Uhr, Kalender, Karte |
| `js/arts/*.js` | Die Szenen, je Modul eine Datei (`common.js`: Comic für die Beispiele, Verbotsreihe, Quiz) |
| `sound.ts` | Geräusche zu den Animationen und eine leise Klangfläche – alles synthetisch |
| `render.ts` | Ablauf: Sprache → Zeitleiste → Bilder (Chromium) → Tonspur → ffmpeg → Video, Vorschaubild, Untertitel, Manifest |

## Einrichten (einmal)

Voraussetzungen: Node 20+, ffmpeg, Python 3, Playwright mit Chromium und die Schriften
**Inter** und **Inter Display** (rsms.me/inter).

```bash
cd video/akademie
python3 -m venv .venv
.venv/bin/pip install piper-tts
mkdir -p .cache/voices
curl -L -o .cache/voices/de_DE-thorsten-high.onnx \
  https://huggingface.co/rhasspy/piper-voices/resolve/main/de/de_DE/thorsten/high/de_DE-thorsten-high.onnx
curl -L -o .cache/voices/de_DE-thorsten-high.onnx.json \
  https://huggingface.co/rhasspy/piper-voices/resolve/main/de/de_DE/thorsten/high/de_DE-thorsten-high.onnx.json
```

`.venv/`, `.cache/` und `out/` gehören nicht ins Repository.

## Rendern

Aus dem Hauptordner des Projekts:

```bash
npm run akademie:videos                        # alle acht (rund 25 Minuten)
npm run akademie:videos -- vertrag grenzen     # nur diese
npm run akademie:videos -- vertrag --stills    # je Szene ein Standbild -> video/akademie/out/vertrag/stills
```

Danach `public/akademie/*` und `src/lib/academy/videos.json` mit einchecken.

**Inhalt geändert?** Dann meldet `npm test` „Video veraltet“ mit dem Befehl, der es neu
rendert. Der Fingerabdruck umfasst Drehbuch, Aussprache und Stimme. Ändert sich nur das
Aussehen (`stage.*`, `js/`, `sound.ts`), `RENDER_VERSION` in `script.ts` hochzählen.

## Szenen bauen

Jede Regel, jedes Beispiel und jede rote Linie in `content.ts` nennt ihre Szene mit `art`
(etwa `art: "auftreten-abstand"`). Die Szene ist eine Funktion in `js/arts/<modul>.js`, hier
gekürzt:

```js
/** Klingeln, dann einen Schritt zurück: eine Armlänge Abstand. */
ARTS["auftreten-abstand"] = function (S, L) {
  K.backdrop(S, L.bg, "street");                           // Himmel, Wolken, Vögel, Gehweg
  var house = K.house(S, L.mid, { x: 780 });
  var lena = K.person(S, L.chars, "lena", { x: 420, y: 606, face: 1 });
  lena.walk(house.bell.x - 76, S.t(0.1), 1.1);             // hingehen, mit Schritten
  var ring = Math.max(S.t(1.3), S.cue("Klingeln", 0.1));   // wenn das Wort fällt
  lena.arm("R", -168, ring - 0.35, 0.35);                  // Arm zur Klingel
  house.ring(ring);                                        // Knopf leuchtet, Ding-Dong
  var back = Math.max(ring + 0.8, S.cue("zurücktreten", 0.4));
  lena.root.to("x", house.bell.x - 250, back, 0.7, "inOut");
  var lbl = K.label(S, L.top, "1 Armlänge", { x: 600, y: 430, tone: "ink", size: 22 });
  S.show(lbl, S.cue("Armlänge", 0.75), "pop");
  house.open(S.cue("Armlänge", 0.75) + 0.5);               // Tür geht auf, mit Ton
};
```

- **Ebenen** `L`: `bg` (Himmel, Straße), `mid` (Haus, Dinge), `chars` (Figuren), `front`
  (Sprechblasen, Zettel), `top` (Stempel, Haken, Kreuze). Bildfläche 960 × 640, Boden bei 560.
- **Zeit:** `S.t(s)` Sekunden ab Szenenbeginn, `S.f(0.5)` Mitte der Szene, `S.cue(wort, f)` der
  Moment, in dem das Wort gesprochen wird (aus der Länge der Sätze geschätzt; fehlt das Wort, der
  Anteil `f` der Szene), `S.beat(i)` Beginn des i-ten Absatzes.
- **Figuren** (`lena`, `weber`, `mueller`, `kundin`, `teen`, `angry`, `officer`, `boss`, `tom`):
  `walk`, `arm`, `mood` (`happy`, `sad`, `angry`, `surprised`, `worried`), `talk`, `look`,
  `turn`, `nod`. Atmen und Blinzeln kommen von selbst.
- **Ton:** `S.sound("bell", t)` – Klingel, Tür, Schritte, Stempel, Haken, Handy, Kamera,
  Unterschrift, Papier, Hund und mehr (`sound.ts`). Viele Bausteine (`house.ring`, `S.stamp`,
  `K.check`, `walk`) bringen ihren Ton schon mit.
- `ctx.red` ist gesetzt, wenn die Szene im Video der roten Linien läuft (roter Hintergrund).
- **Beispielsätze:** Eine Regel kann einen Beispielsatz in „…“ haben (`quote` in `content.ts`). Das
  Video spricht ihn als eigenen Absatz nach der Regel („Zum Beispiel: …“). Platzhalter wie `[Name]`
  und `[PLZ]` füllt `PLACEHOLDERS` in `script.ts` (Tom, 24116), die App zeigt sie als Plakette. Im
  Bild sagt ihn eine Figur: `A.pitch.speech(S, layer, { x, y, who })` in `js/arts/pitch.js` zeigt
  den Absatz in Sprechblasen, deren Wörter mitlaufen, sobald sie gesprochen sind.
- **Pitch-Video** (`js/arts/pitch.js`, `pitch-regeln.js`): Tom zeigt den Pitch, weil die
  Sprecherstimme männlich ist. `A.pitch.steps` zeichnet oben die Leiste der fünf Schritte,
  `A.pitch.objection` baut einen Einwand als kurzen Wortwechsel an der Tür.

Prüfen: `npm run akademie:videos -- <modul> --stills` legt je Szene ein Standbild ab.
`npm test` meldet Szenen ohne Bild oder mit einem Namen, den es nicht gibt.

## Wie es klingt und aussieht

- **Takt:** Die Sprache bestimmt die Zeitleiste. Jeder Satz wird einzeln aufgenommen. Die
  Pausen zwischen Sätzen, Absätzen und Szenen stehen oben in `render.ts`. Bild und Wort
  laufen dadurch immer zusammen.
- **Aussprache:** Was die Stimme falsch sagt, kommt in `LEXICON` in `speech.ts`. Das geht
  entweder als andere Schreibweise („Flaier“) oder als Lautschrift in doppelten eckigen
  Klammern (`[[vˈɔtsɛp]]` für „WhatsApp“). Die Laute zeigt Piper so an:
  `.venv/bin/python -c "from piper import PiperVoice; v = PiperVoice.load('.cache/voices/de_DE-thorsten-high.onnx'); print(v.phonemize('WhatsApp'))"`
- **Tempo:** `VOICE.lengthScale` in `script.ts` (1,08 = etwas langsamer als normal).
- **Klang:** Zu den Bewegungen gibt es leise Geräusche, darunter eine weiche Klangfläche
  (vier Akkorde), die zurückgeht, sobald die Stimme spricht. Am Anfang klingt ein Gong. Alles
  ist synthetisch erzeugt (`sound.ts`) – keine Aufnahmen, keine Lizenzen.
- **Lautstärke:** auf −16 LUFS normiert, wie für Handys üblich.
- **Lebendig, aber ruhig:** Atmen, Blinzeln, Wolken und Vögel laufen mit 15 Bildern pro
  Sekunde, Handlung mit vollen 30. Steht alles still, nimmt der Renderer das letzte Bild noch
  einmal.

## Stimme und Lizenz

Die Stimme ist **Thorsten** (`de_DE-thorsten-high`) aus den Piper-Stimmen. Die Sprachdaten
von Thorsten Müller stehen unter **CC0**. Laut Modellkarte ist das Modell von einem
englischen Basismodell (lessac) aus weitertrainiert. Vor einem kommerziellen Einsatz sollte
man die Lizenzlage kurz prüfen. Eine andere Stimme ist eine Zeile (`VOICE.model`). Eine echte
Sprecheraufnahme ginge auch: Je Satz liegt eine WAV-Datei in `.cache/tts/`, die sich ersetzen
lässt.
