/**
 * Sprechtext fuer Videos, die erklaeren statt vorlesen.
 *
 * Ohne Eintrag hier liest ein Video jede Regel so vor, wie sie im Bild steht.
 * Mit Eintrag zeigt das Bild je Regel nur die Kernaussage (show), und die
 * Stimme erklaert in ganzen, einfachen Saetzen, worauf es ankommt (say) - mit
 * Ueberleitungen, damit es sich wie ein Gespraech anhoert und nicht wie eine
 * Liste. Den vollen Text gibt es in der App unter dem Video ("Alles zum
 * Nachlesen").
 *
 * Regeln stehen unter ihrem Bild (art), Lektionen in ihrer Reihenfolge. Woerter,
 * auf die eine Animation wartet (S.cue in js/arts), sollen im Sprechtext
 * vorkommen - sonst kommt die Bewegung zu einem geschaetzten Zeitpunkt.
 * Beispielsaetze (quote) und die Beispiele an der Tuer spricht das Video
 * weiter vollstaendig: Das ist der Pitch selbst, den Tom vormacht.
 */
export interface Line {
  /** Was im Bild steht: die Kernaussage, kurz. */
  show: string;
  /** Was die Stimme sagt: einfach erklaert, in ganzen Saetzen. */
  say: string;
}

export interface Narration {
  /** Tempo der Stimme fuer dieses Video (1 = normal). */
  lengthScale?: number;
  /** Titel: zwei Takte (Titel, dann ein Satz zum Untertitel im Bild). */
  intro: [string, string];
  /** Je Lektion: zwei Takte (Titel, worum es geht) und die Kernaussage im Bild. */
  lessons: Array<{ say: [string, string]; show: string }>;
  /** Je Regel (nach art). */
  rules: Record<string, Line>;
  /** Vor dem Beispiel an der Tuer, statt die Situation vorzulesen. */
  example?: Record<string, string>;
  /** Die Kurzfassung am Ende - je Punkt ein kurzer Satz (Bild und Stimme). */
  keyPoints: string[];
}

export const NARRATION: Record<string, Narration> = {
  pitch: {
    lengthScale: 1,
    intro: [
      "Der Haustür-Pitch.",
      "In knapp einer Minute an der Tür überzeugen: 5 Schritte, 8 Bausteine – und keine einzige Frage.",
    ],
    lessons: [
      {
        say: ["Ziel und Haltung.", "An der Tür verkaufst du noch nichts. Du willst nur, dass ihr euch zusammen hinsetzt."],
        show: "An der Tür verkaufst du noch nichts. Das Ziel: zusammen am Tisch sitzen.",
      },
      {
        say: ["Der Pitch in 5 Schritten.", "Tom zeigt dir den Pitch, Schritt für Schritt."],
        show: "Knapp eine Minute, ruhig und ohne Frage. Die Reihenfolge bleibt, die Worte sind deine.",
      },
      {
        say: ["Die 8 Bausteine.", "Warum funktioniert das? Weil jeder Satz eine Aufgabe hat."],
        show: "Jeder Satz erfüllt einen Baustein. Alles wird als Aussage gesagt – nie als Frage.",
      },
      {
        say: ["Einwände.", "Bedenken sind normal. Du antwortest erst, wenn sie kommen – ruhig und als Aussage."],
        show: "Erst antworten, wenn der Kunde den Einwand bringt. Immer als Aussage.",
      },
      {
        say: ["Rote Linien beim Pitch.", "Hier gibt es keinen Spielraum – für niemanden."],
        show: "Hier gibt es keinen eigenen Style. Diese Regeln gelten für alle – ohne Ausnahme.",
      },
    ],
    rules: {
      // Ziel und Haltung
      "pitch-ziel": {
        show: "Klingeln → Jahresbericht holen lassen → reinkommen → hinsetzen. Verkauft wird am Tisch.",
        say: "Der Weg ist immer gleich: klingeln, Jahresbericht holen lassen, reinkommen, hinsetzen.",
      },
      "pitch-leitfaden": {
        show: "Die 8 Bausteine sind fest. Die Worte sind deine.",
        say: "Die Bausteine sind fest, die Wortwahl ist deine.",
      },
      "pitch-auswendig": {
        show: "Auswendig klingt nach Skript. Dein eigener Style klingt echt.",
        say: "Denn auswendig Gelerntes hört man sofort. Dein eigener Style wirkt echt.",
      },
      "pitch-keine-namen": {
        show: "Keine Anbieternamen. Kein Wort von Wechsel oder Kündigung.",
        say: "Keine Anbieternamen, und Wörter wie Wechsel oder Kündigung lässt du weg – das klingt nach Risiko.",
      },
      // Der Pitch in 5 Schritten - die Stimme leitet ein, Tom spricht den Pitch.
      "pitch-einstieg": {
        show: "Schritt 1 · Einstieg: Vorname, CarlssonSales, Postleitzahl, Thema Strom.",
        say: "Schritt eins, der Einstieg: wer du bist, wo ihr unterwegs seid, worum es geht.",
      },
      "pitch-thema": {
        show: "Schritt 2 · Thema: Strompreise, Grundtarif – günstigerer Ökostrom für alle.",
        say: "Schritt zwei, das Thema:",
      },
      "pitch-vorteil": {
        show: "Schritt 3 · Vorteil: gleicher Strom, nur der Preis ist anders.",
        say: "Schritt drei, genau ein Vorteil:",
      },
      "pitch-vorwegnahme": {
        show: "Schritt 4 · Vorwegnahme: „null kompliziert“ – mit einem Zeitrahmen, der hält.",
        say: "Schritt vier räumt den häufigsten Einwand aus dem Weg:",
      },
      "pitch-aufforderung": {
        show: "Schritt 5 · Aufforderung: Der Kunde holt seinen Jahresbericht.",
        say: "Und Schritt fünf: Der Kunde holt seinen Jahresbericht.",
      },
      "pitch-hinsetzen": {
        show: "Mit dem Bericht zurück? Hinsetzen vorschlagen. Rein nur auf Einladung.",
        say: "Kommt er zurück, schlägst du vor, euch hinzusetzen – rein nur, wenn er dich hereinbittet.",
      },
      "pitch-bericht": {
        show: "„Welcher Bericht?“ – der Brief mit dem Jahresverbrauch.",
        say: "Fragt er: „Welcher Bericht?“",
      },
      "pitch-keine-frage": {
        show: "Kein „Entschuldigung, dass ich störe“. Kein „Hätten Sie kurz Zeit?“",
        say: "Nie mit „Entschuldigung“ oder „Hätten Sie kurz Zeit?“ anfangen – das lädt zum Nein ein.",
      },
      // Die 8 Bausteine - mit Ueberleitungen, damit es fliesst.
      "pitch-b-social": {
        show: "Social Proof: die ganze Nachbarschaft – nicht nur dieser Kunde.",
        say: "Erster Baustein, Social Proof: Nicht nur dieser Kunde ist gemeint, sondern die ganze Nachbarschaft.",
      },
      "pitch-b-thema": {
        show: "Wiederholtes Thema: „jedes Jahr wieder Thema“ – nichts Neues.",
        say: "Dazu ein Thema, das jedes Jahr wiederkommt – nichts Neues.",
      },
      "pitch-b-begriffe": {
        show: "Positive Begriffe: Ökostrom aus 100 % erneuerbaren Energien, kostenlos.",
        say: "Dann Wörter, die man aus den Medien mag: Ökostrom, kostenlos.",
      },
      "pitch-b-normal": {
        show: "Selbstverständlich klingen: „Betrifft jeden hier.“",
        say: "Je normaler es klingt, desto eher macht der Kunde mit: Betrifft jeden hier.",
      },
      "pitch-freiwillig": {
        show: "Aber: Mitmachen ist freiwillig. Nie nach Pflicht klingen.",
        say: "Aber normal heißt nicht Pflicht: Mitmachen ist freiwillig, und das muss klar bleiben.",
      },
      "pitch-b-vorteil": {
        show: "Hauptvorteil: genau einer – gleicher Strom, nur der Preis zählt.",
        say: "Beim Vorteil genau einen: gleicher Strom, nur der Preis ist anders.",
      },
      "pitch-b-einwand": {
        show: "Vorwegnahme: nur der häufigste Einwand – höchstens einer.",
        say: "Vorweg nimmst du nur den häufigsten Einwand, höchstens einer.",
      },
      "pitch-b-zeit": {
        show: "Zeitrahmen: konkret und realistisch – „keine fünf Minuten“.",
        say: "Ein konkreter Zeitrahmen macht den Schritt klein: keine fünf Minuten.",
      },
      "pitch-b-aufforderung": {
        show: "Aufforderung: Der Kunde tut etwas – und ist beteiligt.",
        say: "Und am Ende tut der Kunde etwas – damit ist er beteiligt.",
      },
      "pitch-faustregel": {
        show: "Grund für ein Ja = Vorteil. Grund weniger für ein Nein = Vorwegnahme. Davon genau eine.",
        say: "Die Faustregel: Ein Grund für ein Ja ist ein Vorteil, ein Grund weniger für ein Nein eine Vorwegnahme – davon genau eine.",
      },
      "pitch-nur-eine": {
        show: "Mehrere wirken zu perfekt. Wer überzeugt ist, widerruft nicht.",
        say: "Mehrere wirken zu perfekt. Und wer überzeugt ist, widerruft nicht.",
      },
      // Einwaende: Die Stimme erklaert, was du tust - Tom macht es vor.
      "pitch-warum": {
        show: "Nie mit „Warum?“ nachhaken. Ein klares Nein beendet das Gespräch.",
        say: "Frag nie: „Warum?“ – dann sucht der Kunde Gründe. Und ein klares Nein ist ein Nein.",
      },
      "pitch-e-tuer": {
        show: "„Ich mach nix an der Tür.“ → recht geben, nur kurz zeigen.",
        say: "„Ich mach nix an der Tür“? Gib ihm einfach recht:",
      },
      "pitch-e-zufrieden": {
        show: "„Ich bin zufrieden.“ → glauben – und Zufriedenheit vom Preis trennen.",
        say: "„Ich bin zufrieden“? Glaub es ihm – und trenn das vom Preis:",
      },
      "pitch-e-lohnt": {
        show: "„Lohnt sich doch eh nicht.“ → auf die Zahlen verweisen.",
        say: "„Lohnt sich doch eh nicht“? Dann zählen die Zahlen:",
      },
      "pitch-e-pleite": {
        show: "„Und wenn der Anbieter pleitegeht?“ → Das Licht bleibt an.",
        say: "Und wenn der Anbieter pleitegeht? Dann beruhigst du:",
      },
      "pitch-e-unterlagen": {
        show: "„Meine Unterlagen zeig ich nicht.“ → Der Bericht bleibt in seiner Hand.",
        say: "Keine Unterlagen zeigen? Kein Problem:",
      },
      "pitch-e-stadtwerke": {
        show: "„Sind Sie von den Stadtwerken?“ → immer ein klares Nein.",
        say: "Und „Sind Sie von den Stadtwerken?“ – darauf immer ein klares Nein:",
      },
      // Rote Linien - durchgezaehlt, damit man folgen kann.
      "pitch-wer": {
        show: "Sagen, wer ihr seid: Vorname, CarlssonSales, Ausweis, Reisegewerbekarte.",
        say: "Erstens: Sag, wer ihr seid – Vorname, Ausweis, Reisegewerbekarte.",
      },
      "pitch-maske": {
        show: "Nie als Stadtwerke, Netzbetreiber, Verbraucherzentrale oder „wegen des Zählers“.",
        say: "Zweitens: Nie als Stadtwerke, Netzbetreiber oder „wegen des Zählers“ auftreten – eine bekannte Masche.",
      },
      "pitch-erkennbar": {
        show: "Erkennbar bleiben: Ihr bietet etwas an – keine neutrale Beratung.",
        say: "Drittens: Man muss merken, dass ihr etwas anbietet – keine neutrale Beratung spielen.",
      },
      "pitch-nachbarn": {
        show: "Keine Namen von Nachbarn. Kundendaten bleiben bei uns.",
        say: "Viertens: Nie erzählen, wer schon umgestellt hat. Kundendaten bleiben bei uns.",
      },
      "pitch-stimmt": {
        show: "Nur sagen, was stimmt. Lohnt es sich nicht: ehrlich sagen und gehen.",
        say: "Fünftens: Nur sagen, was stimmt. Lohnt es sich nicht, geht ihr ehrlich weiter.",
      },
      "pitch-oeko": {
        show: "Ökostrom nur konkret: „aus 100 % erneuerbaren Energien“.",
        say: "Sechstens: Ökostrom nur konkret – aus 100 Prozent erneuerbaren Energien, wenn der Tarif das ist.",
      },
      "pitch-druck": {
        show: "Kein Druck, kein „nur heute“. Wer gehen soll, geht.",
        say: "Siebtens: kein Druck, kein „nur heute“ – und wer euch bittet zu gehen, bei dem geht ihr.",
      },
      "pitch-laestern": {
        show: "Nicht lästern, nichts erfinden.",
        say: "Achtens: nicht herziehen, keine erfundenen Prozente.",
      },
      "pitch-tisch": {
        show: "Am Tisch: Anbieter nennen, über den Widerruf belehren, Vertrag in Textform.",
        say: "Und neuntens, am Tisch: Anbieter nennen, Widerrufsrecht erklären, Fotos nur mit Einwilligung.",
      },
    },
    example: { "dialog-pitch": "Beides im Vergleich:" },
    keyPoints: [
      "Der Pitch bringt dich an den Tisch – verkauft wird erst dort.",
      "Fünf Schritte, acht Bausteine: alles als Aussage und in deinen Worten.",
      "Die roten Linien gelten immer, ohne Ausnahme.",
    ],
  },
};
