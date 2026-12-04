/**
 * Sprechtext fuer Videos, die erklaeren statt vorlesen.
 *
 * Ohne Eintrag hier liest ein Video jede Regel so vor, wie sie im Bild steht.
 * Mit Eintrag bleibt der Text im Bild (wer mag, liest ihn dort oder pausiert),
 * die Stimme sagt nur, worauf es ankommt - kurz, in eigenen Worten. So wird
 * das Video eine Hilfe zum Verstehen und kein Vorlesen.
 *
 * Regeln stehen unter ihrem Bild (art), Lektionen unter ihrer Nummer. Woerter,
 * auf die eine Animation wartet (S.cue in js/arts), sollen im Sprechtext
 * vorkommen - sonst kommt die Bewegung zu einem geschaetzten Zeitpunkt.
 * Beispielsaetze (quote) und die Beispiele an der Tuer spricht das Video
 * weiter vollstaendig: Das ist der Pitch selbst, den Tom vormacht.
 */
export interface Narration {
  /** Tempo der Stimme fuer dieses Video (1 = normal). */
  lengthScale?: number;
  /** Titel: zwei Takte (Titel, dann ein Satz zum Untertitel im Bild). */
  intro: [string, string];
  /** Je Lektion zwei Takte: Titel, dann worum es geht. */
  lessons: Array<[string, string]>;
  /** Je Regel (nach art) ein kurzer Satz statt des Regeltexts. */
  rules: Record<string, string>;
  /** Vor dem Beispiel an der Tuer, statt die Situation vorzulesen. */
  example?: Record<string, string>;
  /** Die Kurzfassung - je Punkt ein kurzer Satz. */
  keyPoints: string[];
}

export const NARRATION: Record<string, Narration> = {
  pitch: {
    lengthScale: 0.96,
    intro: ["Der Haustür-Pitch.", "5 Schritte, 8 Bausteine, eine Minute – und keine einzige Frage."],
    lessons: [
      ["Ziel und Haltung.", "Du verkaufst noch nichts. Du willst an den Tisch."],
      ["Der Pitch in 5 Schritten.", "Tom macht es vor."],
      ["Die 8 Bausteine.", "Jeder Satz hat seinen Job. Und: nur Aussagen, keine Fragen."],
      ["Einwände.", "Antworte erst, wenn sie kommen."],
      ["Rote Linien beim Pitch.", "Gelten für alle. Ohne Ausnahme."],
    ],
    rules: {
      // Ziel und Haltung
      "pitch-ziel": "Klingeln, Jahresbericht holen, reinkommen, hinsetzen. Verkauft wird erst am Tisch.",
      "pitch-leitfaden": "Die Bausteine sind fest – die Wortwahl ist deine.",
      "pitch-auswendig": "Auswendig aufsagen merkt jeder. Dein eigener Style wirkt.",
      "pitch-keine-namen": "Keine Anbieternamen, kein Wechsel, keine Kündigung – das klingt nach Risiko.",
      // Der Pitch in 5 Schritten - beim Einstieg laeuft Tom erst zur Tuer und klingelt.
      "pitch-einstieg": "Schritt eins, der Einstieg: wer du bist, wo ihr seid, worum es geht.",
      "pitch-thema": "Schritt zwei: das Thema.",
      "pitch-vorteil": "Schritt drei: ein Vorteil.",
      "pitch-vorwegnahme": "Schritt vier: ein Einwand, vorweggenommen.",
      "pitch-aufforderung": "Schritt fünf: die Aufforderung.",
      "pitch-hinsetzen": "Kommt er mit dem Brief zurück: hinsetzen. Rein nur, wenn er dich hereinbittet.",
      "pitch-bericht": "Fragt er „Welcher Bericht?“:",
      "pitch-keine-frage": "Nie: „Entschuldigung“ oder „Hätten Sie kurz Zeit?“ Das lädt zum Nein ein.",
      // Die 8 Bausteine
      "pitch-b-social": "Social Proof: Nicht nur dieser Kunde – die ganze Nachbarschaft.",
      "pitch-b-thema": "Ein Thema, das jedes Jahr wiederkommt. Nichts Neues.",
      "pitch-b-begriffe": "Begriffe mit gutem Ruf: Ökostrom, kostenlos.",
      "pitch-b-normal": "Selbstverständlich klingen: Betrifft jeden hier.",
      "pitch-freiwillig": "Aber: Mitmachen bleibt freiwillig. Das ist Gesetz.",
      "pitch-b-vorteil": "Genau ein Vorteil: Nur der Preis zählt.",
      "pitch-b-einwand": "Nur der häufigste Einwand – höchstens einer.",
      "pitch-b-zeit": "Konkrete Zeit: keine fünf Minuten.",
      "pitch-b-aufforderung": "Der Kunde tut etwas – und ist beteiligt.",
      "pitch-faustregel": "Grund für ein Ja: Vorteil. Ein Grund weniger für ein Nein: Vorwegnahme. Davon genau eine.",
      "pitch-nur-eine": "Mehrere wirken zu perfekt. Wer überzeugt ist, widerruft nicht.",
      // Einwaende: Die Stimme nennt den Einwand, Tom antwortet.
      "pitch-warum": "Nie „Warum?“ fragen. Und ein klares Nein ist ein Nein.",
      "pitch-e-tuer": "„Ich mach nix an der Tür.“",
      "pitch-e-zufrieden": "„Ich bin zufrieden.“",
      "pitch-e-lohnt": "„Lohnt sich doch eh nicht.“",
      "pitch-e-pleite": "„Und wenn der Anbieter pleitegeht?“",
      "pitch-e-unterlagen": "„Meine Unterlagen zeig ich nicht.“",
      "pitch-e-stadtwerke": "„Sind Sie von den Stadtwerken?“ Immer ein klares Nein:",
      // Rote Linien
      "pitch-wer": "Sag, wer ihr seid: Vorname, Ausweis, Reisegewerbekarte.",
      "pitch-maske": "Nie als Stadtwerke, Netzbetreiber oder „wegen des Zählers“ – eine bekannte Masche.",
      "pitch-erkennbar": "Erkennbar bleiben, dass ihr etwas anbietet. Keine neutrale Beratung spielen.",
      "pitch-nachbarn": "Nie erzählen, wer schon umgestellt hat. Kundendaten bleiben bei uns.",
      "pitch-stimmt": "Nur, was stimmt: Postleitzahl, fünf Minuten. Lohnt es sich nicht, geht ihr.",
      "pitch-oeko": "Ökostrom nur konkret: aus 100 Prozent erneuerbaren Energien.",
      "pitch-druck": "Kein Druck, kein „nur heute“. Wer euch bittet zu gehen – bei dem geht ihr.",
      "pitch-laestern": "Nicht herziehen, keine erfundenen Prozente.",
      "pitch-tisch": "Am Tisch: Anbieter nennen, Widerrufsrecht, Textform. Fotos nur mit Einwilligung.",
    },
    example: { "dialog-pitch": "Im Vergleich:" },
    keyPoints: [
      "Der Pitch bringt dich an den Tisch.",
      "Fünf Schritte, nur Aussagen, deine Worte.",
      "Rote Linien gelten immer.",
    ],
  },
};
