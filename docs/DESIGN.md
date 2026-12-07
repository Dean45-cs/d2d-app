# CarlssonSales · Gestaltungssystem

Dieses Dokument ist die Quelle der Wahrheit für das Aussehen der App. Tokens
stehen in `src/app/brand.css` (Marke: Akzent, Signale, Datenfarben) und
`src/app/globals.css` (Neutrales, Material, Schrift, Radien, Bausteine). Was
dort nicht steht, gibt es nicht – Tailwinds eigene Farben, Schriftgrößen,
Radien und Schatten sind per `@theme { --color-*: initial; … }` gelöscht.

Leitbild: **eine App aus einer Hand – fürs iPad und den Mac.** Eine feste Marke
(die offene Tür: Schwarz, Königsblau, Mandarine), nur hell, kein Handy-Layout.
Jede Seite ist gleich gebaut: links die Seitenleiste mit fünf Bereichen, oben im
Bereich die Bereichsleiste mit seinen Seiten, darunter ein kompakter Kopf (Titel,
was gerade gilt, Aktionen rechts) und der Inhalt auf ruhigen weißen Flächen. Was in
der Bereichsleiste steht, steht nicht noch einmal auf der Seite – keine zweite
Reiterleiste, kein „Zurück“ zu einer Seite, die links schon zu sehen ist. Die
**Hauptaktion ist die einzige volle Farbfläche** (Mandarine) je Bildschirm.
Kompakt, ohne Erklärtexte.

## Aufbau: fünf Bereiche

Alle Rollen sehen dieselben fünf Bereiche, der Inhalt richtet sich nach Rolle und
Rechten (`navigation()` in `src/lib/nav.ts`):

| Bereich | Seiten |
| --- | --- |
| **Heute** | Übersicht (Leitung: „Meine Zahlen“), Termine |
| **Gebiete** | Gebiete (mit Karte), Arbeitsmodus |
| **Kunden** | Kundenliste (mit Recht), Tarifvergleich, Energiepreise |
| **Team** | Feed, Rangliste, Erfolge, Karriere, Provisionen, Akademie – ausblendbar |
| **Einstellungen** | Spalte statt Reiter: Ich (Profil, Visitenkarte, Einführung), App (Allgemein, Darstellung, Arbeitsmodus, Karte, Bereiche, Ziele, Mitteilungen), Verwaltung (je nach Recht) |

- **Seitenleiste** (`Sidebar`): Logo, darunter „Arbeitsmodus“ als Mandarine-Knopf, die
  vier Bereiche, unten Einstellungen und die Person. Ab 1024 px offen (232 px), darunter
  als Leiste mit Zeichen (64 px); per Knopf umschaltbar (`data-sidebar`).
- **Bereichsleiste** (`AreaFrame`, `.areabar`): Glas, klebt oben, Titel des Bereichs und
  seine Seiten als Reiter (`.areabar-tab`, gewählt in Schwarz).
- **Einstellungsspalte** (`.settings-frame`): links die Gruppen (`.settings-nav`),
  rechts die Seite – Verwaltung ist kein eigener Bereich mehr.
- **Arbeitsmodus** (`/arbeit`): eigenes Vollbild ohne Seitenleiste, oben die Leiste mit
  „‹ App“, Abschlüssen samt Ring, Team und „⋯“. Die Schicht beginnt mit dem ersten
  Eintrag von selbst und endet mit der Bilanz.

---

## 1. Farbe

### Neutral (globals.css)

| Token | Hell | Dunkel | Rolle |
| --- | --- | --- | --- |
| `--bg` | `#f2f2f7` | `#000000` | Seitengrund (gruppiert) |
| `--surface` | `#ffffff` | `#1c1c1e` | Inhaltsfläche: Listen, Kennzahlen, Beiträge |
| `--surface-2` | `#f2f2f7` | `#2c2c2e` | Fläche auf Fläche (selten) |
| `--map-ground` | `#e5e5ea` | `#2c2c2e` | Kartengrund, solange Kacheln laden (hebt sich vom Seitengrund ab) |
| `--fill` / `--fill-strong` | `#787880` 12 % / 20 % | `#787880` 24 % / 36 % | Felder, Segmentleisten, Ringe-Spur, aktiver Reiter |
| `--zebra` | `#787880` 6 % | `#787880` 10 % | Jede zweite Zeile der Klinken-Tabelle |
| `--ink` | `#1d1d1f` | `#f5f5f7` | Text; als Fläche der gewählte Chip |
| `--ink-2` | `#3a3a3c` | `#d1d1d6` | Beschriftung von Kennzahlen |
| `--muted` | `#6a6a6f` | `#a1a1a6` | Untertitel, Zeitangaben, Gruppenüberschriften |
| `--separator` | `#3c3c43` 14 % | `#545458` 55 % | Haarlinien (eingerückt bis zur Schrift) |
| `--sheet-bg`, `--sheet-surface` | Grund 90 % / Weiß | Fläche 90 % / `#2c2c2e` | Blatt: der gruppierte Grund als Glas, Listen darin eine Stufe heller |
| `--elev-card` | keine | keine | Inhaltsflächen haben weder Kante noch Schatten (`.surface`, `.list`, `.tile-grid`, `StatGrid`); nur bei „Kontrast erhöhen“ eine volle Kante |

Die Neutralen sind die Systemgraus von iOS – mit deren kaum sichtbarem kühlen
Hauch, nicht in der Farbe der Marke. Tiefe entsteht aus Helligkeit: Weiß auf
`#f2f2f7`, im Dunkeln zwei Stufen Grau auf Schwarz (OLED). Schatten hat nur, was
schwebt (Glas, Blätter, Menüs, Toasts).

### Marke (brand.css)

| Token | Hell | Dunkel | Rolle |
| --- | --- | --- | --- |
| `--accent` | `#15904a` | `#30d158` | Füllung: Ringe, Fortschritt, Schalter, Abschluss-Zeichen |
| `--accent-ink` | `#0c6a34` | `#34d66b` | Grüne **Schrift** und kleine Zeichen |
| `--accent-tint` | Grün 16 % | Grün 20 % | Getönte Zweitaktion (`icon-btn-accent`), Auswahl in Listen |
| `--accent-soft` | Akzent 12 % | Akzent 18 % | Leise Tönung im Akzent (selten) |
| `--primary` (= `--primary-top`; `-bottom` als tiefe Stufe) | `#16884a` (`#0d6634`) | `#16884a` (`#0e6b37`) | **Hauptaktion**: `.btn-primary`, `.tray-btn-primary`, gewählte Tür in der Klinken-Liste |
| `--on-primary` | `#ffffff` | `#ffffff` | Schrift und Zeichen auf `--primary` |
| `--elev-primary` | Lichtkante + grüner Schatten | Lichtkante + Schatten | Tiefe der Hauptaktion |
| `--brand-deep` → `--brand-deeper` | `#0f4d2a` → `#0a361e` | `#0e4426` → `#062414` | Tiefe Markenstufe – in der App nicht mehr als Fläche im Einsatz, bleibt Teil jeder Akzentpalette |
| `--brand-glow`, `--backdrop-glow(-2)` | Grün 35 % / 20 % / 8 % | Grün 35 % / 16 % / 6 % | Licht der Marke – ebenfalls nur noch Palette, keine Seite leuchtet |
| `--on-accent` | `#ffffff` | `#062611` | Zeichen auf voller Akzentfläche – **nur Zeichen, keine Schrift** |
| `--danger` / `--danger-tint` | `#c9182a` | `#ff6b6b` | Fehler, Löschen – nur klein, immer mit Wort oder Zeichen |
| `--warn` / `--warn-tint` | `#a35a00` | `#ffb547` | Warnung (veraltet, prüfen) |
| `--chart-doors` / `--chart-met` / `--chart-sales` | grüngrau / dunkel / Akzent | grüngrau / hell / Akzent | Diagramme, Fitness-Ringe |
| `--chart-doors-soft` | `#c9d2cd` | `#36403b` | Tür-Säule im Verlauf – nur Spur für die Abschlüsse darin, Werte je Tag zusätzlich als Text |
| `--plot-1…6` | unverändert | dunkel angepasst | Teilgebiete (CVD-geprüfter Satz) |
| `--price-0…4`, `--price-none` | grau → tiefgrün | dunkel → hellgrün | Preisstufen der Energiekarte (sequenziell, Helligkeit steigt) |
| `--tone-{blue,indigo,purple,magenta,teal,slate,brown}-{hi,lo}` | hell / satt | gleich | Symbolkacheln (`ReasonTile`, `ToneTile`) und Kürzel-Avatare – flach in der satten Stufe |

**Regeln**

- Die **Hauptaktion ist kräftig**: flaches Grün `--primary` mit weißer
  Schrift, ohne Glanz und Schatten (`.btn-primary`, `.tray-btn-primary`), eine je
  Bildschirm. Zweitaktionen sind grau (`.btn-secondary`) oder getönt
  (`icon-btn-accent`).
- **Auswahl ist neutral, nicht grün.** Ein gewählter Chip trägt die Schriftfarbe
  als Fläche (hell fast schwarz, dunkel fast weiß), der aktive Reiter und der
  aktive Eintrag der Seitenleiste eine graue Kapsel (`--fill`) – dort ist nur
  das Zeichen bzw. Zeichen und Wort im Akzent. So bleibt das Grün der
  Hauptaktion und dem Abschluss vorbehalten.
- Der **grüne Kreis mit Haken** (`.glyph-result`) bedeutet ausschließlich
  **Abschluss** – im Toast, in Kontakten, im Feed.
- **Kein Schmuck:** keine Verläufe auf Flächen, keine Lichter hinter Seiten,
  keine Glanzkugeln, keine Wasserzeichen. Verläufe gibt es nur, wo sie ein Bild
  sind (Logo, Medaillen); Kürzel-Avatare stehen flach im Symbolton. Das Logo
  leuchtet nicht – kein Lichthof um den Punkt.
- Rot und Bernstein sind Signale, nie Dekoration, nie allein (immer Wort/Zeichen).
- **Keine Emojis.** Ablehnungsgründe tragen ein Zeichen aus `ReasonIcon.tsx`
  (Schlüssel in `src/lib/reason-icons.ts`). Wo Gründe gewählt, gepflegt oder
  ausgewertet werden, steht es auf seiner Kachel im Symbolton; in Verläufen
  (`OutcomeGlyph`) neutral im `.glyph`, damit der grüne Abschluss das einzige
  Farbsignal der Liste bleibt.
- Symboltöne haben kein Grün, Rot oder Bernstein und sind keine Bedienfarben.
  Weißes Zeichen auf dem hellen Ende des Verlaufs ≥ 3 : 1. Sie färben
  Ablehnungsgründe, die Einträge der Menüs (Profil: `ToneTile`) und Kürzel ohne
  Profilbild – jede Person hat über `personTone(name)` überall denselben Ton.
- Medaillen der Abzeichen (`levels/Medal.tsx`) sind Bildfarben wie das Logo:
  Bronze, Silber, Gold, Platin (Lavendel), Diamant (Eisblau); ab Gold mit
  Perlkranz. Das Zeichen sitzt eingraviert in der dunkelsten Metallfarbe.
- Schrift auf voller `--accent`-Fläche ist verboten (hell nur 4,1 : 1) – dafür
  `--primary` (≥ 4,5 : 1 schon am hellen Ende) oder die Tönung.

### Gemessene Kontraste (WCAG 2.x)

| Paar | Vordergrund | Hintergrund | Kontrast |
| --- | --- | --- | --- |
| `--ink` (hell) | `#1d1d1f` | Fläche `#ffffff` | 16.83 |
| `--ink-2` (hell) | `#3a3a3c` | Fläche `#ffffff` | 11.35 |
| `--muted` (hell) | `#6a6a6f` | Fläche `#ffffff` | 5.38 |
| `--muted` (hell) | `#6a6a6f` | Grund `#f2f2f7` | 4.82 |
| `--muted` auf `--fill` (hell) | `#6a6a6f` | Feld auf Weiß | 4.68 |
| `--accent-ink` (hell) | `#0c6a34` | Fläche `#ffffff` | 6.72 |
| `--accent-ink` (hell) | `#0c6a34` | Grund `#f2f2f7` | 6.02 |
| `--accent-ink` auf Tönung (hell) | `#0c6a34` | Tönung auf Weiß | 5.97 |
| `--on-primary` (hell + dunkel) | `#ffffff` | `--primary` `#16884a` | 4.51 |
| `--on-primary` (hell) | `#ffffff` | `--primary-bottom` `#0d6634` | 7.08 |
| `--on-primary` (dunkel) | `#ffffff` | `--primary-bottom` `#0e6b37` | 6.61 |
| gewählter Chip (hell) | Grund `#f2f2f7` | `--ink` `#1d1d1f` | 15.08 |
| gewählter Chip (dunkel) | Grund `#000000` | `--ink` `#f5f5f7` | 19.29 |
| `--accent` Bedienelement (hell) | `#15904a` | Fläche `#ffffff` | 4.10 (≥ 3 : 1 Grafik) |
| `--accent` Bedienelement (hell) | `#15904a` | Grund `#f2f2f7` | 3.68 (≥ 3 : 1 Grafik) |
| `--chart-doors` (hell) | `#8e8e93` | Fläche `#ffffff` | 3.26 (≥ 3 : 1 Grafik) |
| `--danger` (hell) | `#c9182a` | Fläche `#ffffff` | 5.76 |
| `--warn` (hell) | `#a35a00` | Grund `#f2f2f7` | 4.68 |
| `--ink` (dunkel) | `#f5f5f7` | Fläche `#1c1c1e` | 15.63 |
| `--ink-2` (dunkel) | `#d1d1d6` | Fläche `#1c1c1e` | 11.18 |
| `--muted` (dunkel) | `#a1a1a6` | Fläche `#1c1c1e` | 6.61 |
| `--muted` (dunkel) | `#a1a1a6` | Fläche 2 `#2c2c2e` | 5.42 |
| `--accent-ink` (dunkel) | `#34d66b` | Fläche `#1c1c1e` | 8.89 |
| `--accent-ink` (dunkel) | `#34d66b` | Fläche 2 `#2c2c2e` | 7.28 |
| `--on-accent` Zeichen (dunkel) | `#062611` | `--accent` | 8.03 |
| `--danger` (dunkel) | `#ff6b6b` | Fläche `#1c1c1e` | 6.13 |
| `--warn` (dunkel) | `#ffb547` | Fläche `#1c1c1e` | 9.68 |

Alle Textpaare ≥ 4,5 : 1, alle Bedien-/Grafikpaare ≥ 3 : 1 – bis auf die
Tür-Säule im Verlauf (`--chart-doors-soft`), die nur Spur ist; ihre Werte stehen
je Tag als Text (`title`, für Bildschirmleser `sr-only`). Bei
`prefers-contrast: more` wird Glas fest, Flächen bekommen eine volle Kante,
Haarlinien und `--muted` werden dunkler.

### Akzentfarben (themes.css)

> **Nicht mehr wählbar.** Die App trägt fest die neue Marke (unten); `PREFS_SCRIPT`
> löscht `data-accent` und `data-tint`. Die Regeln bleiben in `themes.css` stehen, weil
> die neue Marke auf ihnen aufbaut.

Früher wählte jeder unter Einstellungen › Darstellung eine von zehn Akzentfarben – Grün
(Standard), Petrol, Blau, Indigo, Violett, Pink, Rot, Orange, Gold, Graphit. Jede soll
aussehen, als wäre die App in ihr erschienen, darum wechseln **alle Rollen** mit:
Akzent, Akzentschrift, Hauptaktion, Logo (`--logo-*`), Diagramme, Preisstufen und der
Hauch Farbe in den Neutralen (Grund, Linien, Glas, Schatten). Beim Grün sind die
Neutralen genau die Systemgraus; die anderen Farben drehen nur deren Ton – bei so
wenig Buntheit ist das ein Hauch, keine Färbung.

- **Ein Token, zwei Quellen:** jedes themenfähige Token liest zuerst sein
  `--t-`Gegenstück – hell `--t-name`, dunkel `--t-name-d` –, dahinter steht der grüne
  Wert: `--accent: var(--t-accent, #15904a)`. Ein Thema setzt nur `--t-`Werte in
  **einer** Regel (`:root[data-accent="rot"]`) und konkurriert so nie mit Hell/Dunkel,
  Energiesparmodus oder Kontrast. Werte mit eigener Deckkraft stehen als Tripel da
  (`rgb(var(--t-tint, 70 90 80) / 0.1)`).
- **Abgeleitet, nicht gemalt:** `src/lib/theme-palette.ts` nimmt jedes grüne Token in
  OKLCH, behält die Helligkeit, setzt Ton und Buntheit der neuen Farbe (tiefe Stufen mit
  eigenem Ton: Gold wird zur Bronze, Blau zum Marineblau) und begrenzt auf den
  Bildschirmumfang. Danach wird jede Rolle auf die Regeln oben nachgezogen.
  `npm run themes` schreibt `src/app/themes.css`.
- **Gleiche Regeln wie das Grün** (Test `scripts/tests/themes.test.ts`, je Farbe hell
  und dunkel): Akzent ≥ 3 : 1 auf Weiß und Grund, Akzentschrift ≥ 4,5 : 1 auch auf der
  Tönung, weiße Schrift auf der Hauptaktion ≥ 4,5 : 1, auf der Markenfläche ≥ 9 : 1,
  Zeichen auf dem Akzent (dunkel) ≥ 4,5 : 1, Preisstufen stetig dunkler.
- **Flächen tönen aus** (`data-tint="off"`): Neutrale in reinem Grau, die Marke bleibt.
- Signale (`--danger`, `--warn`), Teilgebiete (`--plot-*`), Symboltöne und Medaillen
  wechseln **nicht** – sie bedeuten etwas, unabhängig von der Marke. Bei Rot, Orange und
  Gold gilt umso mehr: Signale nie allein, immer mit Wort oder Zeichen.
- Das App-Symbol auf dem Home-Bildschirm (`public/icon*.png`) bleibt grün.

### Die Marke (themes.css)

Fest: `data-brand="neu"` und `data-theme="light"` stehen schon im ausgelieferten
`<html>` und werden von `PREFS_SCRIPT` noch einmal gesetzt – es gibt keinen Schalter
mehr und kein Dunkel. Drei Farben, genau wie auf den Farbkarten
(`BRAND_COLORS` in `src/lib/accents.ts`), und ein eigenes Zeichen (§ 7). Die Regel steht
in `themes.css` **nach** allen Akzentfarben und nach „Flächen tönen aus“ – sie geht
beiden vor.

| Farbe | Wert | Rolle |
| --- | --- | --- |
| Königsblau | `#105BFF` | **bedient:** Akzent, Ringe, Schalter, Auswahl, Links; „Sales“ im Schriftzug |
| Mandarinenorange | `#FE8500` | **ist das Ziel:** Hauptaktion und Abschluss (Kreis mit Haken, Balken in der Klinken-Liste, Tür auf der Karte, Abschlüsse in Diagrammen) |
| Schwarz | `#21232E` | **trägt:** Schrift, Markenfläche, im Dunkeln die Flächen (`--surface`) |

- **Auf Mandarine steht Schwarz, nie Weiß:** Weiß hätte 2,45 : 1, Schwarz hat 6,37 : 1
  (gedrückt, `#E06A00`: 4,63 : 1). Dafür gibt es `--on-primary` und die Abschluss-Tokens
  `--result`, `--on-result`, `--result-label`, `--result-tint`, `--result-ink`,
  `--result-edge` sowie `--chart-sales` (brand.css). Ohne neue Marke fallen sie auf das
  Bisherige zurück – weiße Schrift, Abschluss im Akzent.
- **Gemessen** (Test `scripts/tests/themes.test.ts`): Königsblau 5,30 : 1 auf Weiß und
  4,75 : 1 auf dem Grund `#F1F2F9`; Akzentschrift `#0043DD` 7,38 : 1; Schwarz auf Weiß
  15,62 : 1; leise Schrift `#696A71` 5,38 : 1; Abschlüsse im Diagramm `#E37600`
  3,06 : 1. Dunkel auf `#21232E`: Akzent `#70A0FF` 6,07 : 1, Akzentschrift `#9EBFFF`
  8,44 : 1, Zeichen auf dem Akzent 7,00 : 1, Schrift 14,35 : 1, leise Schrift 6,07 : 1,
  Mandarine 6,37 : 1.
- Alles Übrige (Preisstufen, Linien, Glas, Schatten) entsteht wie bei jeder Akzentfarbe
  – abgeleitet im Ton des Königsblaus, die Neutralen im Ton des Schwarz
  (`buildBrandPalette` in `theme-palette.ts`). Signale bleiben, was sie sind.
- Umgestellt sind auch Home-Bildschirm-Symbol, Favicon, Manifest (Grund `#F1F2F9`,
  Ausrichtung beliebig) – aus `public/marke-neu/` (§ 7).
- Die dunklen Werte stehen noch in `themes.css`, werden aber nicht mehr benutzt.

### Die Karte (src/components/map/style.ts)

Die Karte im Browser und in der installierten Web-App (OpenFreeMap über MapLibre)
zeichnet die App in einem **eigenen Stil** – ruhig wie eine moderne Karten-App, damit
Gebiete und Türen vorn stehen:

- **Grund und Flächen:** heller, leicht warmer Grund `#F4F3EF`, Wohngebiete kaum
  dunkler, Grün `#D5EBC9`/Wald `#C8E3BC`, Wasser `#A7D3F5`, Gebäude flach `#E8E6E1`
  mit feiner Kante.
- **3D (gekippt):** Gebäude fast weiß (`#FDFCFA`), voll deckend. Weiches Licht von links
  unten, eher von oben: Dächer heller als der Boden, Wände zum Licht hell, abgewandte
  eine Stufe dunkler, unten ein Hauch dunkler. Ein weicher Kontaktschatten rings um den
  Fuß stellt die Häuser auf den Boden. Gekippt treten kleine Orte und Haltestellen
  zurück (`poi-2`, `poi-3`) – Wichtiges bleibt.
- **Straßen:** weiß mit feinem grauen Rand, Autobahn hellgelb `#FFD48C`, Bundesstraße
  heller `#FFE5AA`; Wege gestrichelt. Keine Straßenschilder (B 54, K 16), keine Schraffuren.
- **Schrift:** Noto Sans von OpenFreeMap, Namen auf Deutsch (`name:de`, sonst vor Ort),
  Ortsteile in Versalien mit Sperrung, Gewässer kursiv in Blau. Hausnummern ab
  Straßenzoom – nur flach; gekippt trägt das Haus seine Nummer selbst.
- **Orte** (Läden, Cafés, Ärzte …): runder Knopf in der Farbe der Gruppe mit einem
  Zeichen in der Strichsprache der App (`poi.ts`), der Name daneben eine Stufe dunkler.
  Die Gruppenfarben meiden Königsblau und Mandarine – die gehören den Türen. Gezeigt
  nach Rang: wichtige ab Straßenzoom, der Rest und Bushaltestellen erst nah dran.
- **Eigene Ebenen:** Gebietsflächen und -ränder liegen **unter** der Beschriftung,
  jeder Rand mit hellem Saum; Punkte und Marker liegen oben.
- **Arbeitsmodus – die Karte als Werkzeug an der Tür:** Jedes Haus der Straße steht in
  der Farbe seines Stands auf (für große Flächen eine Stufe weicher: Offen Hellblau
  `#8FB1FF`, Nochmal Grau `#BABCC6`, Termin Schiefer `#3C3F52`, Abschluss Mandarine,
  Gesperrt Rosé, Erledigt Hellgrau), mit farbiger Kante und weichem Schein am Boden.
  Die Nummer sitzt als **Schild auf dem Dach** – Kapsel in Form und Farbe des
  Türkreises, das zuletzt betretene mit Ring im Akzent. Ab Nahzoom steht darunter
  eine helle Zeile mit dem, was man vor dem Klingeln wissen will (`door-info.ts`):
  „Termin Heute 18:00“, „3 von 8 Klingeln offen“, „2× nicht da · vor 3 Tagen“, der Grund
  („Kein Interesse“), „Abschluss · gestern“, „Gesperrt · Hund“; offene Häuser nur
  „8 Wohnungen“ oder nichts. Türen ohne Gebäude zeigen dieselbe Zeile unter dem
  Kreis. Die Legende zählt je Stand mit.
- **Knöpfe:** zwei Glaskapseln unten rechts (Ansicht: Ebene, Standort, alles zeigen –
  darunter Zoom), Haarlinien zwischen den Knöpfen; die Quellenangabe klein und leise
  in einer Glaskapsel. Der Ladegrund blendet weich aus, statt zu springen.
- Ein fremder Stil per `NEXT_PUBLIC_MAP_STYLE_URL` ersetzt den eigenen. Apple Karten
  (per MapKit JS) zeigt Apples eigenes Aussehen.

### Einstellungen am `<html>`

Was man sieht, setzt `PREFS_SCRIPT` (`src/lib/preferences.ts`) vor dem ersten Bild als
Merkmal: fest `data-brand="neu"` und `data-theme="light"` (Statusleiste `#F1F2F9`), `data-text="l|xl"` (Schriftgröße 106 % bzw. 112 % –
alles in rem wächst mit), `data-glass="off"`, `data-motion="off"`, `data-contrast="more"`
(wie `prefers-contrast: more`), `data-map-dark="off"` und `data-hide` mit je einem Wort
pro ausgeblendetem Bereich (`area-team`, `start-radar`, `tour-provider` …). Die Seite
markiert, was sich ausblenden lässt (`data-area`, `data-start`, `data-tour`); die Regeln
dazu stehen gesammelt in `globals.css` – der Server rendert alles, nichts blitzt auf.

---

## 2. Material „Liquid Glass“

`.glass` / `.glass-strong` und alle Glas-Bausteine (`.tabbar`, `.sidebar`,
`.toolbar[data-stuck]`, `.seg-glass`, `.sheet`, `.menu`, `.toast`, `.map-ctrl-group`,
`.map-chip`, `.tray`) teilen dieselben Tokens:

- `--glass-bg` (72 % deckend) bzw. `--glass-strong` (88 %), darüber `--glass-sheen`
  (Glanzverlauf von oben), Rand `--glass-edge` (0,5 px Lichtkante innen),
  Schatten `--elev-glass` / `--elev-float` – neutral, weich, ohne Farbstich.
- Unschärfe `--glass-blur: blur(24px) saturate(180%)`.
- **Blätter** (`.sheet`) sind der gruppierte Grund als Glas (`--sheet-bg`); darin
  gilt `--surface: var(--sheet-surface)` – Listen stehen im Hellen weiß auf Grau,
  im Dunkeln im zweiten Grau auf dem ersten. Wie die Blätter des Systems.
- **Rückfälle:** ohne `backdrop-filter`, bei `prefers-reduced-transparency`, bei
  `prefers-contrast: more`, im Super-Energiesparmodus (`data-power="save"`) und mit
  „Glas“ bzw. „Kontrast erhöhen“ aus den Einstellungen (`data-glass="off"`,
  `data-contrast="more"`) wird Glas zur festen Fläche `--glass-solid`.
- Glas nur für Dinge, die **über** Inhalt schweben. Inhalt selbst liegt auf
  `--surface`, ohne Kante und Schatten – immer über die Klasse `.surface` (bzw.
  `.list`, `.tile-grid`), nie `rounded-xl bg-surface` von Hand. Nie Glas auf
  Glas, nie Karte in Karte.

---

## 3. Schrift

Systemschrift (`-apple-system` → SF Pro; Rückfall Segoe UI/Roboto/Inter).
Große Zahlen (`.kpi`) in SF Pro Rounded, leicht enger gesetzt. **Alle Zahlen
tabellarisch** (`html` setzt `font-variant-numeric: tabular-nums`). Die
Systemschrift richtet ihre Laufweite je Größe selbst aus – Schrift unter 16 px
bekommt darum nichts dazu (kleine Schrift wird nie enger gesetzt, sonst leidet
die Lesbarkeit in der Sonne), nur Titel laufen spürbar enger (−1,2 % bis
−3 %), damit sie gesetzt statt voreingestellt wirken. **Keine Versalien**:
Gruppenüberschriften (`.list-label`) und Tabellenköpfe stehen in normaler
Schreibweise, leise und halbfett. Gewicht sparsam: 700 nur für Titel und
Kennzahlen, 600 für Hervorgehobenes und die gewählte Möglichkeit, 500 für
ungewählte Segmente, Chips und Verweise.

| Klasse | Größe / Zeile | Gewicht | Verwendung |
| --- | --- | --- | --- |
| `text-display` | 48 / 52 | 700 | Große Einzelzahl (Kopf der Übersicht) |
| `text-large-title` | 32 / 38 | 700 | Seitentitel, Haupt-Kennzahl |
| `text-title-1` | 24 / 30 | 700 | Kennzahlen im Raster |
| `text-title-2` | 20 / 25 | 700 | Abschnittstitel (`.section-title`) |
| `text-title-3` | 17 / 22 | 600 | Blatt-Titel, Hausnummer in der Klinken-Liste (700) |
| `text-headline` | 15 / 20 | 600 | Hervorgehobene Zeile |
| `text-body` | 15 / 20 | 400 | Fließtext, Zeilentitel, Eingaben |
| `text-callout` | 14 / 19 | 400 | – |
| `text-subhead` | 13 / 18 | 400 | Knöpfe, Werte rechts, Gruppenüberschrift (600) |
| `text-footnote` | 12 / 16 | 400 | Untertitel, Beschriftungen |
| `text-caption` | 11 / 14 | 400 | Zeitangaben |
| `text-caption-2` | 10 / 12 | 600 | Reiterbeschriftung, Legende |

Eingabefelder haben immer mindestens 16 px – unter 16 px zoomt iOS.

---

## 4. Raster, Radien, Abstände

- **4-pt-Raster.** Abstände nur aus Tailwinds 4er-Schritten (`1` = 4 px …).
- **iPad ab 744 pt** (`md`, so schmal ist das iPad mini hochkant): Seitenleiste
  statt Reiterleiste, Blätter als mittiger Dialog. Dieselbe Grenze steht in
  `@theme` (`--breakpoint-md`), in den Medienabfragen und in `Sheet.tsx`.
- Seitenrand `--gutter`: 16 / 24 / 32 px (Handy / Tablet / Rechner).
- Seitenbreiten: `.page` 1200 px, `.page-medium` 960 px, `.page-narrow` 680 px.
- **Radien konzentrisch** (innen = außen − Abstand): `xs 5` · `sm 7` · `md 10`
  · `lg 14` · `xl 18` · `2xl 26` · `full`. Listen und Flächen `xl`, Leisten aus
  Glas `2xl`, Blätter 34, Felder `md`, Suchfelder, Knöpfe und Plaketten `full`.
- Tippflächen ≥ 44 pt (`.btn` 40, `.btn-sm` 32 mit unsichtbar erweiterter
  Fläche, `.btn-lg` 48, Ergebnisknöpfe beim Klinken 60, auf dem iPad 76,
  Zeilen der Klinken-Liste 60, auf dem iPad 64).
- Sichere Bereiche: Reiterleiste, Blätter, Werkzeugleiste und Ergebnisleiste
  berücksichtigen `env(safe-area-inset-*)`.

---

## 5. Bewegung

| Token | Wert | Verwendung |
| --- | --- | --- |
| `--dur-1` | 150 ms | Druck, Hover |
| `--dur-2` | 250 ms | Segment, Toast |
| `--dur-3` | 350 ms | Blatt, Reiterleiste |
| `--ease-spring` | `cubic-bezier(.32,.72,0,1)` | Blätter, Fortschritt |
| `--ease-out` | `cubic-bezier(.22,1,.36,1)` | Ein- und Ausblenden |
| `--ease-pop` | `cubic-bezier(.34,1.4,.64,1)` | Haken beim Abschluss |

- Gedrückt: `scale(.97)` (Knöpfe), `.cell-tap` tönt.
- Blätter lassen sich am Griff nach unten wegziehen; die Reiterleiste wird beim
  Scrollen kleiner; Rückmeldungen sind Toasts (kurz, nicht blockierend, mit
  „Rückgängig“ statt Rückfragen).
- `prefers-reduced-motion`, Super-Energiesparmodus und „Animationen“ aus den
  Einstellungen (`data-motion="off"`): alle Animationen ≈ 0 ms.
- **Laden:** Jede Seite hat ihr `loading.tsx` – nur dann lädt Next.js sie vorab, und
  das Skelett steht beim Tippen sofort da. Was feststeht (Titel, Zurück,
  Segmentleiste, Abschnittstitel), steht echt da; grau ist nur, was vom Server kommt.
  Der Lichtstreif läuft über `transform` (ruckelt nicht, während die Seite aufgebaut
  wird); das Grau blendet erst nach 80 ms ein, damit bei schneller Antwort nichts
  aufblitzt. Hat ein Bereich Unterseiten (`team`, `gebiete`, `profil`), liegt seine
  Startseite in einer Route-Gruppe (`(feed)`, `(liste)`, `(hub)`) – sonst sähe man auf
  dem Weg zur Unterseite erst das Skelett der Startseite.
- Nichts läuft endlos, solange es nicht lädt: der Standort-Punkt pulsiert dreimal je
  neuer Position, dann ruht er (eine Dauerschleife hält die Grafik den ganzen Tag wach).
- **Super-Energiesparmodus** (`data-power="save"` am `<html>`, Schalter in den Einstellungen):
  setzt zugleich `data-theme="dark"` und eine schwarze Statusleiste. Schon vor React
  gesetzt (`POWER_SCRIPT` in `src/lib/power.ts`), damit nichts hell aufblitzt.

---

## 6. Bausteine

Alle in `src/components/`. Stil per Klassen aus `globals.css` (`@layer components`).

| Baustein | Datei | Zweck |
| --- | --- | --- |
| `PageHeader` | `PageHeader.tsx` | Kompakter Kopf jeder Seite (`.page-head`): Titel (`text-title-2`) mit dem, was gerade gilt, daneben; Aktionen rechts. Zurück nur in die Tiefe (z. B. ein Gebiet → Gebiete), nie zu einer Seite der Bereichsleiste |
| `Cell` | `ui.tsx` | Zeile einer gruppierten Liste (`ul.list`, `ul.list list-icons`) – Link, Knopf oder statisch; `wrap` lässt den Untertitel zweizeilig umbrechen statt ihn abzuschneiden |
| `ListLabel`, `SectionHeader` | `ui.tsx` | Gruppenüberschrift (Versalien, klein) bzw. Abschnittstitel mit „Alle“ |
| `HeroStats`, `SkeletonHero` | `HeroStats.tsx` | Kopf der Übersicht auf einer ruhigen weißen Fläche: „Abschlüsse“ im Akzent, die Zahl groß (`text-display`) mit der Quote daneben als leiser Text, darunter hinter einer Haarlinie Türen, Gespräche, Termine |
| `StatGrid` | `ui.tsx` | Kennzahlen auf einer Fläche, Haarlinien dazwischen |
| `ProgressRing`, `ProgressBar` | `ui.tsx` | Fortschritt im Akzent |
| `Pill`, `StatusBadge` | `ui.tsx` | Plaketten (neutral, accent, danger, warn, ink) |
| `Avatar` | `ui.tsx` | Bild oder Kürzel; das Kürzel im festen Symbolton der Person (`personTone`) |
| `ToneTile` | `ui.tsx` | Zeichen auf einer Kachel im Symbolton – Einträge der Menüs wie in den iOS-Einstellungen |
| `EmptyState`, `InlineError`, `Notice` | `ui.tsx` | Leer, Fehler, ruhiger Hinweis |
| `Skeleton*` | `ui.tsx` | Ladeplatzhalter: `SkeletonHeader` (echter `PageHeader`, fester Titel steht schon da), `SkeletonText` (Balken in der Zeile seiner Schrift), `SkeletonList`, `SkeletonStats`, `SkeletonPost`, `SkeletonChips`, `SkeletonSegmented` |
| `OutcomeGlyph` | `ui.tsx` | Ergebnis eines Besuchs als Zeichen (bei Ablehnung das Zeichen des Grundes, neutral) |
| `DoorTable`, `DoorFilter` | `tour/DoorTable.tsx` | Klinken: Türen als Tabelle (Nummer, Stand, Zeichen; Zebra, grüner Balken = Abschluss) und die Leiste darüber („Nr. filtern“, In meiner Nähe, Nur offene) |
| `ReasonIcon`, `ReasonTile` | `ReasonIcon.tsx` | Zeichen eines Ablehnungsgrunds; als Kachel im Symbolton (`sm` 24, `md` 32, `lg` 48) |
| `Medal` | `levels/Medal.tsx` | Medaille eines erreichten Abzeichens im Metall der Stufe |
| `Segmented`, `SegmentedLinks` | `ui.tsx` | Wahl aus wenigen (auch Glas-Variante über Karten) |
| `Switch` | `ui.tsx` | Kippschalter |
| `PrefSwitch`, `PrefChoice`, `ChoiceRows`, `GoalStepper` | `settings/controls.tsx` | Zeilen der Einstellungen: Schalter, Auswahl mit Haken (eine Zeile je Möglichkeit), Regler für Tagesziele – je an eine Einstellung gebunden, ohne Toast (die Wirkung ist zu sehen) |
| `Sheet` | `Sheet.tsx` | Mittiger Dialog; sperrt das Scrollen der Seite mit einem Zähler (`lockPageScroll`) – auch wenn zwei Blätter übereinander liegen, ist die Seite danach wieder frei; rückt bei offener Bildschirmtastatur in den sichtbaren Teil darüber (`visualViewport`), damit der Hauptknopf zu sehen bleibt |
| `Menu`, `MenuItem` | `Menu.tsx` | Glas-Menü hinter „…“ |
| `ToastProvider`, `useToast` | `Toast.tsx` | Eine Rückmeldung zur Zeit, optional mit Aktion („Rückgängig“) |
| `useConfirm` | `useConfirm.tsx` | Rückfrage nur für Unumkehrbares (Löschen) |
| `Sidebar`, `AreaFrame` | `AppNav.tsx` | Seitenleiste mit den fünf Bereichen / Bereichsleiste bzw. Einstellungsspalte um die Seite |
| `DailyBars`, `ReasonBars`, `HourBars` | `charts.tsx` | Diagramme |
| `ProfileRadar` | `ProfileRadar.tsx` | Netzdiagramm der Übersicht: sechs Achsen gegen den Zeitraum davor (gestrichelt = wie vorher, Rand = doppelt so viel), Achse antippen zeigt die Zahlen dahinter |
| `ActivityRings`, `LevelSummary`, `LevelBadge` | `levels/LevelCard.tsx` | Fitness-Ringe, Level |
| `ProviderSummary`, `PriceBadge` | `ProviderRating.tsx` | Grundversorger und Preisstufe |
| `TariffComparison` | `tariff/TariffComparison.tsx` | Tarifvergleich als Blatt (Klinken) oder Seite: Eingabe für den Berater, Ergebnis zum Vorzeigen. Je Vertrag eine `.surface` mit Namensfeld (Vorschläge aus der Provisionsliste als `.menu`) und drei Feldern; die Einheit des Grundpreises („€/Jahr ⇄“) ist ein Knopf in der Beschriftung. Ergebnis: `.hero` mit der Ersparnis in `hero-value`, Zeitraum als `Segmented`, darunter `ol.list` nach Gesamtkosten – „spart …“ als `badge`, getönt nur beim Günstigsten, „ab dem 2. Jahr teurer“ in `--warn` mit Worten |
| `SketchView`, `PaperSketch` | `tariff/SketchView.tsx`, `tariff/PaperSketch.tsx` | Paper Selling: die Rechnung als Skizze im Vollbild (`.sketch-stage`, über dem Blatt), in vier Schritten geschrieben (`.sketch-in`: Schrift blendet ein, Linien ziehen sich), unten „Zurück/Weiter“ bzw. „Als Bild teilen“. Das Papier ist ein **Bild** wie Logo und Medaillen: eigene, feste Farben (Karopapier, blauer Stift, Rot fürs Durchstreichen und Minus, Grün für die Ersparnis), Handschrift des Systems (Noteworthy); wechselt nicht mit Akzent oder Hell/Dunkel – auch nicht im geteilten PNG |
| `Logo`, `LogoMark` | `Logo.tsx` | Marke |
| Zeichen | `icons.tsx` | Eine Familie (SF-Symbols-artig, 1,75 px Strich), gefüllte Variante für aktive Reiter |

### Muster

- **Übersicht** beginnt mit dem Kopf (`HeroStats`) – keine Markenfläche: die
  größte Zahl der Seite trägt sie, wie die Zusammenfassungen in Health und
  Fitness. Andere Seiten bleiben bei `StatGrid`.
- **Abschnitte**: Titel in `title-2` bündig mit der Fläche darunter, rechts
  höchstens ein Verweis in normalem Gewicht („Alle ›“). Zwischen Abschnitten
  32 px, zwischen Titel und Fläche 10 px.
- **Gruppierte Liste statt Karten.** Überschrift `ListLabel`, darunter
  `ul.list` mit `Cell`s. Kein Erklärtext – höchstens eine `list-footer`-Zeile.
- **Seitentitel nennen den Ort, nicht den Menschen**: „Übersicht“ statt
  „Guten Abend, Jonas“ – das Datum steht darunter.
- **Eine Hauptaktion je Bildschirm** – oben rechts in der Werkzeugleiste als
  `btn-primary btn-sm` mit Zeichen und kurzem Wort („+ Neu“, „+ Preis“,
  „Einladen“), oder als Fuß im Blatt. `icon-btn-accent` nur für Aktionen in
  einer Zeile (Abhaken, Senden). Wiederholt sich eine Aktion in jeder Zeile
  einer Liste (etwa „Abonnieren“ im Feed), ist sie grau (`btn-secondary`) –
  drei grüne Knöpfe untereinander wären drei Hauptaktionen.
- **Raster aus Kacheln** (Abzeichen) als `.tile-grid`: Haarlinien je Kachel,
  eine unvollständige letzte Reihe bleibt Fläche statt graue Lücke.
- **Untertitel immer** auf Seiten, die als Reiter nebeneinanderstehen (Feed,
  Rangliste, Erfolge, Stufen) – sonst springt die Segmentleiste beim Wechsel. Vier
  Reiter bekommen `seg-tight` (schmalerer Rand), damit auf dem Handy kein Wort
  abgeschnitten wird.
- **Pyramide** (`.pyramid`, Team › Stufen): je Stufe eine `.surface`, zentriert und nach
  unten breiter (46 % bis 100 %, höchstens 720 px), 4 px Abstand – gestuft statt schräg,
  damit die Flächen ihre Radien behalten und Profilbilder nie beschnitten werden. Darin
  der Name der Stufe mit leiser Anzahl und die Leute als `Avatar` (48 px) mit Vornamen.
  Farbe trägt nur man selbst: ein Ring im Akzent und das Wort „Du“.
- **Selten Gebrauchtes** hinter `Menu` („…“).
- **Nichts steht doppelt.** Das Profil ist kurz: man selbst, die eigenen Listen, für
  die Leitung die Verwaltung, dann „Einstellungen“. Was Gerät und Konto betrifft
  (Energiesparmodus, Installieren, Zurücksetzen, Passwort), steht nur in den
  Einstellungen; die Verwaltung nur im Profil und in der Seitenleiste. Eine Gruppe
  bekommt nur dann eine Überschrift, wenn ihre Zeilen sich nicht selbst erklären.
- **Bearbeiten im Blatt** (`Sheet`), Hauptknopf im Fuß als `btn-primary btn-lg btn-block`.
- **Löschen**: `useConfirm` mit `danger`. Alles andere: Toast mit „Rückgängig“.
- **Leere Zustände**: ein Zeichen, ein Satz, höchstens eine Aktion.
- **Klinken** (nach dem Vorbild der Glasfaser-Vertriebs-App der Telekom): die
  Häuser der Straße als **Tabelle** (`DoorTable`, `.door-table`) – eine Zeile je
  Hausnummer, links fett die Nummer in fester Spalte, daneben der Stand in Worten
  („Nicht angetroffen · 2×“, der Ablehnungsgrund, „Termin vereinbart“, „Abschluss am
  12.03.2026“), darunter wer und wann, rechts das Zeichen des Ergebnisses. Jede zweite
  Zeile ist getönt (`--zebra`), damit die Zeile auch in der Sonne hält. Ein **grüner
  Balken links** heißt „hier gab es einen Abschluss“ – als Form, nicht nur als Farbe,
  und ohne die Tür zu sperren. Darüber „Nr. filtern“ (filtern statt blättern; eine
  fehlende Nummer lässt sich dort öffnen), „In meiner Nähe“ und „Nur offene“. Ein
  Mehrfamilienhaus öffnet sich wie ein Ordner (Chevron): drinnen stehen nur seine
  Klingeln (`BuildingHeader` mit „‹ Straße“), keine Hausnummern. Gewählt ist, was man
  antippt – die Nummer wird zur grünen Plakette, die Zeile getönt, und die
  Ergebnisleiste nennt darüber dieselbe Tür (`TrayTarget`). **Nichts springt von
  selbst**: nach dem Speichern bleibt die Tür gewählt und zeigt sofort ihren neuen
  Stand (auch ohne Netz). Wird eine gewählte Zeile von der gewachsenen Leiste
  verdeckt, rollt die Liste genau so weit, dass sie darüber steht.
  Termine erscheinen als kompakte Zusammenfassung; ein Tipp öffnet
  die Liste mit Adresse, Anruf und Sprung zur Tür. Die Aktionsleiste bietet zuerst
  die fehlende Haus- oder Klingelauswahl, danach „Nicht da“, „Ohne Abschluss“,
  „Termin“ und „Auftrag starten“. **Zwei Tipps je Tür** – Zeile, Ergebnis: nach dem
  Haustyp fragt die Leiste nur, wo die Karte mehrere Wohnungen kennt; sonst macht
  „MFH“ neben der Adresse (`TrayTarget.onBuilding`) aus der Tür ein Mehrfamilienhaus. Inhalt und Toasts halten Abstand zur gemessenen
  Höhe der Leiste. Strom und Gas haben jeweils eine beschriftete Preiszeile mit
  Versorger und eigener Preisstufe. Der Standort meldet sich nur, wenn er etwas
  sagt: der Hinweis „Nächste offene Tür“ erst, wenn die gewählte Tür weit weg ist
  (nicht bei jedem Schritt die Straße hinauf), keine Entfernung, wenn man davorsteht,
  „ca.“ statt falscher Genauigkeit. Listen, die nach Nähe geordnet sind, springen
  nicht, solange das Blatt offen ist – nur die Zahlen laufen mit.
- **Klinken auf dem iPad** (Aufbau in `globals.css`, Abschnitt „Klinken“): eine
  Spalte (bis 760 px breit) – Kopf, Liste, unten die Ergebnisleiste. Sie klebt unten
  an der Liste (`position: sticky`) – immer an derselben Stelle, egal wie viele
  Termine oder Hinweise darüber stehen, und hochkant in derselben Anordnung wie am
  Handy (zwei mal zwei, „Auftrag starten“ unten rechts). Quer (ab 800 px
  Inhaltsbreite, Containerabfrage auf `.tour`) stehen die vier Knöpfe nebeneinander,
  Zeichen über dem Wort – so bleibt über der Leiste Platz für die Liste. Der Toast
  „Rückgängig“ steht mittig über der Leiste. In niedrigen Fenstern (≤ 600 px hoch)
  wird die Leiste ebenfalls einzeilig. Im Auto-Modus bleibt die Seitenleiste beim
  Klinken bis 1279 px schmal.
- **Rechner/iPad**: zweispaltig (`lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)]`),
  Tabellen (`table.table`) erlaubt, wo Spalten vergleichen. Containerabfragen nur
  ab `md` und nie auf Vorfahren fest positionierter Elemente – ältere Browser
  machten den Container zu deren Bezugsrahmen.

---

## 7. Marke

„CarlssonSales“: Zeichen = offener Ring (das „C“, als Fortschrittsring) mit
Punkt – Tür/Ziel. Der Ring wächst von 3 Uhr bis 12 Uhr von schmal zu breit und
läuft so auf den Punkt zu. App-Symbol: Energie-Grün mit Licht von oben links,
feiner Lichtkante, heller Marke mit weichem Schatten und leicht leuchtendem
Punkt. Wortmarke „CarlssonSales“ in einem Wort, in der Systemschrift: „Carlsson“ fett, „Sales“ normal.
Seiten vor der App (Anmelden, Einladung, Nicht gefunden) liegen auf
`.brand-backdrop` – dem ruhigen Grund, ohne Licht und Verlauf; die Bildmarke ist
dort die einzige Farbe und wirft einen weichen, neutralen Schatten wie ein
App-Symbol (`.brand-mark`).
Dateien: `public/logo.svg`, `public/logo-mark.svg`, `public/icon.svg`,
`public/icon-maskable.svg`; PNGs (inkl. Benachrichtigungs-Symbol
`badge-96.png`) erzeugt `scripts/build-icons.mjs`.

### Die offene Tür (die Marke der App)

Das bisherige Zeichen (Ring mit Punkt, Energie-Grün) oben ist abgelöst; die Dateien in
`public/` sind jetzt die der offenen Tür.

Ein Türrahmen, das Blatt in Schwarz nach innen aufgeschwungen – rechts angeschlagen, die
freie Kante steht hinten und wirkt darum kürzer. Durch den Spalt fällt Licht in
Mandarine, und was vom Rahmen frei bleibt, formt ein **„C“**. Das ist die Arbeit an der
Tür: Sie geht auf, und dahinter liegt der Abschluss – Mandarine ist in der App die Farbe
des Abschlusses. Der Knauf in Mandarine ist die Stelle, an der man anfasst.

- App-Symbol: Königsblau mit Licht von oben (`#2B70FF` → `#0A4AE0`, in der Mitte
  `#105BFF`), feine Lichtkante, das Licht glüht zur Mitte hin auf (`#FF9E2C` →
  `#FE8500`), das Blatt wird zum Anschlag hin heller (`#191B24` → `#2A2D3B`), die freie
  Kante trägt eine Lichtkante, der Türrahmen wirft einen weichen Schatten.
- Einfarbig (`LogoGlyph`, `logo-mark.svg`, Benachrichtigungs-Symbol): Licht und Blatt
  mit einer Fuge dazwischen, der Knauf als Loch.
- Raster: 100er-Quadrat, Rahmen x 31–69, y 18–82, links Radius 9, am Anschlag 4,5; die
  freie Kante bei x 47,5, oben und unten um 13 kürzer. Bleibt bis 16 px lesbar.
- Schriftzug wie bisher, „Carlsson“ in Schwarz, „Sales“ in Königsblau (dunkel
  `#70A0FF`).
- In der App zeigen `LogoMark`, `LogoGlyph` und `Logo` (`src/components/Logo.tsx`) beide
  Zeichen; welches zu sehen ist, entscheidet `data-brand` (`.mark-classic`,
  `.mark-neu` in `globals.css`) – ohne Flackern. `variant="neu"` zeigt es fest, etwa als
  Vorschau in den Einstellungen.
- Dateien: `public/marke-neu/` – `icon.svg`, `icon-maskable.svg`, `logo.svg`,
  `logo-mark.svg` und die PNGs daraus (`npm run icons -- neu`). Test: `scripts/tests/brand-logo.test.ts`.
