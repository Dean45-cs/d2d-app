/**
 * Inhalte der Akademie: Verhaltensstandards fuer den Vertrieb an der Haustuer.
 *
 * Bewusst als Daten im Code statt in der Datenbank - die Texte sind
 * redaktionell (und rechtlich) gepflegt, nicht von jedem aenderbar. Jede
 * Regel sagt, woher sie kommt: aus dem Gesetz ("law", mit Fundstelle) oder
 * aus unseren eigenen Standards ("house"). Hausregeln legt die
 * Geschaeftsfuehrung fest und darf sie hier anpassen.
 *
 * ENTWURF: Die Texte ersetzen keine Rechtsberatung. Vor dem Ausrollen
 * rechtlich pruefen lassen (docs/AKADEMIE.md).
 *
 * Aendert sich ein Modul wesentlich (neue Regel, andere Fragen), wird seine
 * version hochgezaehlt - dann muss es jeder neu bestehen. Tippfehler
 * korrigieren braucht keine neue Version.
 *
 * Die Loesungen (answer, explanation) bleiben auf dem Server: an den Browser
 * geht nur publicQuiz() aus score.ts.
 */

/** Woher eine Regel kommt. */
export type RuleBasis = "law" | "house";

export type Rule =
  | {
      /** do: so machen wir es. dont: das passiert nie. */
      kind: "do" | "dont";
      text: string;
      basis: RuleBasis;
      /** Fundstelle, nur bei Gesetz - etwa "§ 312g BGB". */
      ref?: string;
      /**
       * Beispielsatz dazu, in „…“. Platzhalter in eckigen Klammern ([Name],
       * [PLZ]) zeigt die App als Plakette; das Video setzt Beispiele ein.
       */
      quote?: string;
      /** Bild im Erklaervideo (video/akademie/js/arts). */
      art?: string;
    }
  | {
      /** Gut zu wissen - eine Tatsache, keine Verhaltensregel. */
      kind: "info";
      text: string;
      basis?: RuleBasis;
      ref?: string;
      quote?: string;
      art?: string;
    };

/** Ein Satz an der Tuer: so nicht - so geht's. */
export interface Example {
  situation: string;
  wrong: string;
  right: string;
  /** Comic im Erklaervideo (video/akademie/js/arts). */
  art?: string;
}

export interface Lesson {
  title: string;
  text: string;
  rules: Rule[];
  example?: Example;
}

export interface Question {
  /** Fest, damit Auswertungen ueber Textkorrekturen hinweg stimmen. */
  id: string;
  text: string;
  options: string[];
  /** Index der richtigen Antwort in options. */
  answer: number;
  /** Warum - steht nach der Antwort, richtig oder falsch. */
  explanation: string;
}

/** Zeichen je Modul (MODULE_ICONS in src/components/academy/parts.tsx). */
export type ModuleIcon = "person" | "door" | "chat" | "ban" | "pencil" | "key" | "shield";

/**
 * Uebung "Bausteine zuordnen" (Pitch): die Schritte in die richtige
 * Reihenfolge bringen und Saetze ihrem Baustein zuordnen. Reine Uebung im
 * Browser - sie zaehlt nicht zum Bestehen, das tut nur das Quiz.
 */
export interface Practice {
  /** Die Schritte in ihrer Reihenfolge, je mit einer Zeile aus dem Beispiel. */
  steps: Array<{ name: string; seconds: number; line: string }>;
  /** Die Bausteine mit ihrer Bedeutung. */
  blocks: Array<{ name: string; meaning: string }>;
  /** Saetze aus dem Pitch: welcher Baustein (Index in blocks) und warum. */
  snippets: Array<{ text: string; block: number; why: string }>;
}

/** Die Symboltoene aus brand.css (wie SymbolTone in components/ui.tsx). */
export type ModuleTone = "blue" | "indigo" | "purple" | "magenta" | "teal" | "slate" | "brown";

export interface AcademyModule {
  /** Teil der Adresse: /akademie/<id>. */
  id: string;
  version: number;
  title: string;
  summary: string;
  /** Lesezeit samt Quiz, grob. */
  minutes: number;
  icon: ModuleIcon;
  tone: ModuleTone;
  /** Das Wichtigste in drei Saetzen - unter dem Video und am Ende des Videos. */
  keyPoints: string[];
  lessons: Lesson[];
  quiz: Question[];
  /** Uebung unter dem Video (nur einzelne Module). */
  practice?: Practice;
}

/** Ab so viel Prozent richtiger Antworten ist ein Modul bestanden. */
export const PASS_PERCENT = 80;

/** Was immer gilt - auf der Startseite der Akademie. */
export const RED_LINES: Array<{ text: string; basis: RuleBasis; ref?: string; art?: string }> = [
  {
    art: "ehrlich-identitaet",
    text: "Nie als Stadtwerke, Grundversorger, Netzbetreiber, Verbraucherzentrale oder Behörde auftreten.",
    basis: "law",
    ref: "§ 5 UWG",
  },
  { art: "auftreten-gehen", text: "Wer gehen soll, geht sofort. Ein Nein ist ein Nein.", basis: "law", ref: "§ 123 StGB" },
  {
    art: "grenzen-ueberfordert",
    text: "Keine Verträge mit Minderjährigen oder Menschen, die nicht verstehen, was sie unterschreiben.",
    basis: "law",
    ref: "§§ 106 ff. BGB, § 4a UWG",
  },
  { art: "grenzen-faelschung", text: "Nie für jemand anderen unterschreiben, nie Daten erfinden.", basis: "law", ref: "§ 267 StGB" },
  { art: "grenzen-fristen", text: "Kein Druck, keine erfundenen Fristen, keine falschen Versprechen.", basis: "law", ref: "§§ 4a, 5 UWG" },
  { art: "vertrag-belehrung", text: "Immer über das Widerrufsrecht belehren – mit Formular.", basis: "law", ref: "§§ 312g, 355 BGB" },
  { art: "auftreten-sonntag", text: "Kein Klingeln an Sonn- und Feiertagen.", basis: "law", ref: "§ 55e GewO" },
  { art: "daten-anruf", text: "Keine Werbeanrufe ohne ausdrückliche Einwilligung.", basis: "law", ref: "§ 7 UWG" },
  { art: "daten-chats", text: "Kundendaten nie in private Chats oder Screenshots.", basis: "law", ref: "DSGVO" },
  { art: "vertrag-bargeld", text: "Kein Bargeld, keine Bankkarten, keine PINs oder TANs annehmen.", basis: "house" },
];

export const ACADEMY_MODULES: AcademyModule[] = [
  {
    id: "auftreten",
    // 2: Vorstellung mit Vornamen wie im Leitfaden „Haustür-Pitch Strom“.
    version: 2,
    title: "Auftreten & erster Eindruck",
    summary: "Wie du dich vorstellst, wann du klingelst und wo die Tür zur Grenze wird.",
    minutes: 6,
    icon: "person",
    tone: "blue",
    keyPoints: [
      "Ausweis zeigen, Vornamen und CarlssonSales nennen, das Anliegen sagen.",
      "Abstand halten: hinein nur auf Einladung, hinaus sofort, wenn du gehen sollst.",
      "Geklingelt wird Mo–Sa von 10 bis 20 Uhr, nie an Sonn- und Feiertagen – und nur im eigenen Gebiet.",
    ],
    lessons: [
      {
        title: "Die ersten zehn Sekunden",
        text: "An der Tür entscheidet sich in wenigen Sekunden, ob dir jemand zuhört. Ein gepflegtes Auftreten und eine klare Vorstellung schaffen Vertrauen – und schützen dich und die Firma vor Missverständnissen.",
        rules: [
          { kind: "do", art: "auftreten-badge", basis: "house", text: "Trag den Firmenausweis sichtbar und zeig ihn, ohne dass jemand danach fragen muss." },
          {
            kind: "do", art: "auftreten-vorstellen",
            basis: "house",
            text: "Stell dich mit deinem Vornamen und CarlssonSales vor und sag gleich, worum es geht – etwa „wegen Strom“. Den vollen Namen zeigt dein Ausweis.",
          },
          { kind: "do", art: "auftreten-outfit", basis: "house", text: "Ordentliche Kleidung. Sonnenbrille ab, Kopfhörer raus, Handy in die Tasche." },
          { kind: "dont", art: "auftreten-nogo-food", basis: "house", text: "Nicht rauchen, nicht essen, kein Kaugummi an der Tür." },
          { kind: "dont", art: "auftreten-nogo-alcohol", basis: "house", text: "Kein Alkohol und keine Drogen vor oder während der Arbeit – null Toleranz." },
        ],
        example: {
          art: "dialog-auftreten",
          situation: "Die Tür geht auf.",
          wrong: "„Hi, haben Sie kurz Zeit? Geht ganz schnell.“",
          right:
            "„Moin! Lena von CarlssonSales – hier ist mein Ausweis. Wir sind gerade einmal in der ganzen Postleitzahl 24116 unterwegs, wegen Strom.“",
        },
      },
      {
        title: "Abstand und Wohnung",
        text: "Die Haustür ist die Grenze zur Privatsphäre. Wer drängelt, verliert – und riskiert mehr als den Abschluss.",
        rules: [
          { kind: "do", art: "auftreten-abstand", basis: "house", text: "Nach dem Klingeln einen Schritt zurücktreten und eine Armlänge Abstand halten." },
          {
            kind: "do", art: "auftreten-einladung",
            basis: "house",
            text: "Die Wohnung nur betreten, wenn du ausdrücklich hereingebeten wirst – und nur, wenn du dich dabei sicher fühlst.",
          },
          { kind: "dont", art: "auftreten-fuss", basis: "house", text: "Nie den Fuß in die Tür stellen, nie ungefragt eintreten." },
          {
            kind: "dont", art: "auftreten-gehen",
            basis: "law",
            ref: "§ 123 StGB",
            text: "Wirst du gebeten zu gehen, gehst du sofort – auch aus dem Treppenhaus oder vom Grundstück. Wer bleibt, begeht Hausfriedensbruch.",
          },
        ],
      },
      {
        title: "Wann und wo du klingelst",
        text: "Wer zur falschen Zeit oder am falschen Ort klingelt, stört – und sorgt für Beschwerden, die das ganze Team treffen.",
        rules: [
          { kind: "do", art: "auftreten-zeiten", basis: "house", text: "Geklingelt wird Montag bis Samstag zwischen 10 und 20 Uhr." },
          {
            kind: "dont", art: "auftreten-sonntag",
            basis: "law",
            ref: "§ 55e GewO",
            text: "An Sonn- und Feiertagen wird nicht an der Haustür geworben.",
          },
          { kind: "do", art: "auftreten-gebiet", basis: "house", text: "Arbeite nur in deinem zugeteilten Gebiet – fremde Gebiete gehören Kollegen." },
          {
            kind: "do", art: "auftreten-app",
            basis: "house",
            text: "Trag jede Tür in der App ein. So klingelt niemand doppelt, und Sperren gelten fürs ganze Team.",
          },
          {
            kind: "do", art: "auftreten-papiere",
            basis: "law",
            ref: "§§ 55, 60c GewO",
            text: "Führe deine Reisegewerbekarte oder die Zweitschrift der Firma mit und zeig sie Polizei oder Ordnungsamt auf Verlangen. Was für dich gilt, sagt dir die Leitung – ohne gültige Papiere gehst du nicht los.",
          },
        ],
      },
    ],
    quiz: [
      {
        id: "auftreten-vorstellen",
        text: "Wie stellst du dich an der Tür richtig vor?",
        options: [
          "Mit „Entschuldigung, dass ich störe – hätten Sie kurz Zeit?“ – das wirkt höflich.",
          "Mit Vornamen und CarlssonSales, dazu gleich das Anliegen – den Ausweis in der Hand.",
          "Gar nicht – erst einmal fragen, wie hoch die Stromrechnung ist.",
        ],
        answer: 1,
        explanation:
          "Vorname, Firma und Anliegen gleich zu Beginn schaffen Vertrauen, den vollen Namen zeigt dein Ausweis. Wer verschweigt, wer er ist, wirkt unseriös. „Entschuldigung“ und „Hätten Sie kurz Zeit?“ machen den Besuch zur großen Sache und laden zum Nein ein.",
      },
      {
        id: "auftreten-sonntag",
        text: "Sonntag, 14 Uhr, die Sonne scheint, viele sind zu Hause. Was gilt?",
        options: [
          "Perfekte Zeit – sonntags trifft man die meisten.",
          "Klingeln ist okay, solange du nicht länger als fünf Minuten bleibst.",
          "Kein Türgeschäft an Sonn- und Feiertagen.",
        ],
        answer: 2,
        explanation:
          "Sonn- und Feiertage sind tabu. Das ist nicht nur unsere Hausregel: An diesen Tagen ist das Werben an der Haustür gesetzlich verboten.",
      },
      {
        id: "auftreten-wohnung",
        text: "Die Kundin sagt: „Kommen Sie doch kurz rein, ich hole die Rechnung.“ Du fühlst dich unwohl. Was tust du?",
        options: [
          "Reingehen – sonst ist der Abschluss weg.",
          "Freundlich sagen, dass du gern an der Tür wartest.",
          "Reingehen, aber die Tür offen lassen.",
        ],
        answer: 1,
        explanation:
          "Hinein gehst du nur auf Einladung – und nur, wenn du dich sicher fühlst. An der Tür zu warten ist immer in Ordnung und wird fast nie übel genommen.",
      },
      {
        id: "auftreten-gehen",
        text: "Ein Mann ruft: „Verschwinden Sie von meinem Grundstück!“ Du stehst noch im Vorgarten. Was ist richtig?",
        options: [
          "Noch kurz das Angebot erklären – vielleicht hört er dann zu.",
          "Sofort freundlich verabschieden und gehen.",
          "Fragen, ob du nächste Woche wiederkommen darfst, und dann gehen.",
        ],
        answer: 1,
        explanation:
          "Wer zum Gehen aufgefordert wird, geht – sofort. Wer bleibt, begeht Hausfriedensbruch. Sperr die Tür danach in der App, damit auch kein Kollege mehr klingelt.",
      },
      {
        id: "auftreten-gebiet",
        text: "Im Gebiet einer Kollegin sind heute viele zu Hause. Darfst du dort klingeln?",
        options: [
          "Ja, wer zuerst kommt, mahlt zuerst.",
          "Nein – nur im eigenen, zugeteilten Gebiet. Brauchst du mehr Türen, fragst du die Leitung.",
          "Ja, solange du die Türen nicht in der App einträgst.",
        ],
        answer: 1,
        explanation:
          "Gebiete sind zugeteilt, damit niemand doppelt klingelt und Kunden nicht genervt werden. Brauchst du mehr Türen, sprich mit der Leitung.",
      },
      {
        id: "auftreten-papiere",
        text: "Das Ordnungsamt spricht dich an und möchte deine Papiere sehen. Was tust du?",
        options: [
          "Ruhig bleiben, Ausweis und Reisegewerbekarte (oder Zweitschrift) zeigen und die Leitung informieren.",
          "Sagen, dass du nur Flyer verteilst.",
          "Weitergehen – du musst nichts zeigen.",
        ],
        answer: 0,
        explanation:
          "Die Behörde darf die Papiere sehen, und du musst sie dabeihaben. Bleib freundlich, zeig alles vor und gib der Leitung Bescheid.",
      },
    ],
  },
  {
    /*
     * Nach dem Schulungsleitfaden „Haustür-Pitch Strom“ (CarlssonSales UG,
     * Version 1.0 vom 29.11.2026, verantwortlich Kevin Carlsson). Beispielsätze
     * wörtlich aus dem Leitfaden; „Mitmachen ist freiwillig“ ist ergänzt.
     */
    id: "pitch",
    version: 1,
    title: "Der Haustür-Pitch",
    summary: "Dein Einstieg an der Tür: 5 Schritte, 8 Bausteine, knapp eine Minute – und keine einzige Frage.",
    minutes: 12,
    icon: "door",
    tone: "slate",
    keyPoints: [
      "Der Pitch verkauft noch nichts: Der Kunde holt seinen Jahresbericht, und ihr setzt euch zusammen hin.",
      "Einstieg, Thema, Vorteil, eine Vorwegnahme, Aufforderung – als Aussagen und in deinen eigenen Worten.",
      "Die roten Linien gelten ohne Ausnahme: sagen, wer ihr seid, nur was stimmt, kein Druck – Anbieter und Widerruf am Tisch.",
    ],
    lessons: [
      {
        title: "Ziel und Haltung",
        text: "Der Pitch verkauft noch nichts. Er soll dich reinbringen und den Kunden dazu bringen, seinen Jahresbericht vom Grundversorger zu holen. Präsentation und Abschluss kommen danach – am Tisch.",
        rules: [
          {
            kind: "info", art: "pitch-ziel",
            text: "Der Weg: klingeln und pitchen, den Jahresbericht holen lassen, reinkommen und hinsetzen. Für die Präsentation am Tisch und den Abschluss mit Belehrung gibt es einen eigenen Leitfaden.",
          },
          {
            kind: "do", art: "pitch-leitfaden",
            basis: "house",
            text: "Leitfaden, kein Skript: Die 8 Bausteine und ihre Reihenfolge sind für alle fest. Wortwahl, Ton, Tempo und Humor sind deine – übernimm die Bausteine, nicht die Wörter.",
          },
          {
            kind: "info", art: "pitch-auswendig",
            text: "Kunden merken sofort, ob jemand etwas auswendig aufsagt oder wirklich mit ihnen spricht. Darum ist dein eigener Style so wichtig.",
          },
          {
            kind: "dont", art: "pitch-keine-namen",
            basis: "house",
            text: "An der Tür fallen keine Anbieternamen, auch nicht die Stadtwerke. Und du redest nicht offen über Wechsel oder Kündigung – das klingt an der Tür nach Vertrag und Risiko.",
          },
        ],
      },
      {
        title: "Der Pitch in 5 Schritten",
        text: "So kann der Pitch klingen: knapp eine Minute, ruhig, selbstverständlich und ohne eine einzige Frage. Sag es in deinen eigenen Worten – Reihenfolge und Bausteine bleiben, die Formulierungen sind deine.",
        rules: [
          {
            kind: "do", art: "pitch-einstieg",
            basis: "house",
            text: "Schritt 1, Einstieg, rund 10 Sekunden: dein Vorname, CarlssonSales, die Postleitzahl, in der ihr gerade wirklich unterwegs seid, und das Thema Strom.",
            quote: "„Moin! [Name] von CarlssonSales. Wir sind gerade einmal in der ganzen Postleitzahl [PLZ] unterwegs, wegen Strom. Betrifft jeden hier, der noch im Grundtarif ist.“",
          },
          {
            kind: "do", art: "pitch-thema",
            basis: "house",
            text: "Schritt 2, Thema, rund 20 Sekunden: Strompreise sind jedes Jahr Thema, viele bleiben einfach im Grundtarif – und ihr bietet hier allen gemeinsam günstigeren Ökostrom an.",
            quote: "„Sie sehen das ja überall in den Nachrichten, Strompreise sind jedes Jahr wieder Thema. Und wer nach Kiel zieht, landet automatisch im Grundtarif, und da bleiben viele halt einfach drin. So, und wir stellen hier einmal alle kostenlos und gemeinschaftlich auf günstigeren Ökostrom um, aus 100 Prozent erneuerbaren Energien.“",
          },
          {
            kind: "do", art: "pitch-vorteil",
            basis: "house",
            text: "Schritt 3, Vorteil, rund 12 Sekunden: genau ein Hauptvorteil. Gleicher Strom, gleiche Steckdose – es geht nur darum, wie viel man dafür zahlt.",
            quote: "„Und das Geile an Strom ist ja: Der leuchtet nicht döller, nur weil er mehr kostet. Gleicher Strom, gleiche Steckdose, die Frage ist halt nur, wie viel man dafür zahlt.“",
          },
          {
            kind: "do", art: "pitch-vorwegnahme",
            basis: "house",
            text: "Schritt 4, Vorwegnahme, rund 6 Sekunden: Du nimmst genau einen Einwand vorweg – dass es kompliziert ist –, mit einem Zeitrahmen, der hält.",
            quote: "„Und das ist auch null kompliziert: Dauert keine fünf Minuten, und Papierkram haben Sie gar keinen.“",
          },
          {
            kind: "do", art: "pitch-aufforderung",
            basis: "house",
            text: "Schritt 5, Handlungsaufforderung, rund 8 Sekunden: Der Kunde holt seinen letzten Jahresbericht vom Grundversorger.",
            quote: "„Wenn Sie einmal kurz den letzten Jahresbericht vom Grundversorger holen, dann gucken wir da zusammen drüber, und ich zeig Ihnen das.“",
          },
          {
            kind: "do", art: "pitch-hinsetzen",
            basis: "house",
            text: "Kommt der Kunde mit dem Papier zurück, schlägst du vor, euch hinzusetzen. Hinein gehst du nur, wenn er dich hereinbittet.",
            quote: "„Am besten setzen wir uns kurz hin, dann sieht man's besser.“",
          },
          {
            kind: "info", art: "pitch-bericht",
            text: "Fragt der Kunde „Welcher Bericht?“, meinst du den Brief, auf dem sein Jahresverbrauch steht. So bringt er nicht den Abschlagsplan.",
            quote: "„Der Brief, wo Ihr Jahresverbrauch draufsteht.“",
          },
          {
            kind: "dont", art: "pitch-keine-frage",
            basis: "house",
            text: "Kein „Entschuldigung, dass ich störe“ und kein „Hätten Sie kurz Zeit?“. Beides macht den Besuch zur großen Sache und lädt zum Nein ein.",
          },
        ],
        example: {
          art: "dialog-pitch",
          situation: "Die Tür geht auf.",
          wrong: "„Entschuldigung, dass ich störe – hätten Sie kurz Zeit?“",
          right:
            "„Moin! [Name] von CarlssonSales. Wir sind gerade einmal in der ganzen Postleitzahl [PLZ] unterwegs, wegen Strom. Betrifft jeden hier, der noch im Grundtarif ist.“",
        },
      },
      {
        title: "Die 8 Bausteine",
        text: "Jeder Satz im Pitch erfüllt einen der 8 Bausteine. Sie gehören in jeden Pitch, egal wie du ihn formulierst. Alles wird als Aussage gesagt: An der Haustür hat niemand von sich aus Interesse, und wer Fragen stellt, lässt den Kunden Gründe dagegen finden.",
        rules: [
          {
            kind: "info", art: "pitch-b-social",
            text: "Social Proof: Nicht nur dieser Kunde ist gemeint, sondern die ganze Nachbarschaft – „in der ganzen Postleitzahl“, „einmal alle … gemeinschaftlich“.",
          },
          {
            kind: "info", art: "pitch-b-thema",
            text: "Wiederholtes Thema: Es klingt nach etwas, das schon öfter Thema war, nicht nach etwas Neuem – „jedes Jahr wieder Thema“.",
          },
          {
            kind: "info", art: "pitch-b-begriffe",
            text: "Positiv geprägte Begriffe: Wörter, die die Medien positiv besetzt haben – „Ökostrom aus 100 Prozent erneuerbaren Energien“, „kostenlos“.",
          },
          {
            kind: "info", art: "pitch-b-normal",
            text: "Selbstverständlich: Je normaler es wirkt, desto eher macht der Kunde mit – „Betrifft jeden hier“, „So, und wir stellen hier einmal alle … um“.",
          },
          {
            kind: "do", art: "pitch-freiwillig",
            basis: "law",
            ref: "§ 5 UWG",
            text: "Selbstverständlich heißt nicht Pflicht: Mitmachen ist freiwillig, und das muss immer klar bleiben. Nie so klingen, als müsse der Kunde umstellen.",
          },
          {
            kind: "info", art: "pitch-b-vorteil",
            text: "Hauptvorteil: genau ein Vorteil, der am wahrscheinlichsten trifft – gleicher Strom, nur der Preis zählt.",
          },
          {
            kind: "info", art: "pitch-b-einwand",
            text: "Einwandvorwegnahme: nur der häufigste Einwand, höchstens einer – „null kompliziert“.",
          },
          {
            kind: "info", art: "pitch-b-zeit",
            text: "Zeitrahmen: konkret und realistisch, damit der Schritt klein wirkt – „keine fünf Minuten“.",
          },
          {
            kind: "info", art: "pitch-b-aufforderung",
            text: "Handlungsaufforderung: Der Kunde tut etwas für uns, ist dadurch beteiligt und steigt ungern wieder aus – „den letzten Jahresbericht vom Grundversorger holen“.",
          },
          {
            kind: "do", art: "pitch-faustregel",
            basis: "house",
            text: "Faustregel: Gibt ein Satz dem Kunden einen Grund für ein Ja, ist er ein Vorteil. Nimmt er ihm einen Grund für ein Nein, ist er eine Vorwegnahme – und davon steht im Pitch genau eine.",
          },
          {
            kind: "info", art: "pitch-nur-eine",
            text: "Warum nur eine: Mehrere wirken zu perfekt, und der Kunde braucht Raum für Einwände. Wer überzeugt statt überredet wird, widerruft später nicht – und jeder Widerruf ist ein Storno.",
          },
        ],
      },
      {
        title: "Einwände",
        text: "Alle anderen Einwände beantwortest du erst, wenn der Kunde sie selbst bringt – immer als Aussage. Die Antworten sind Beispiele: Sag sie so, wie du redest.",
        rules: [
          {
            kind: "dont", art: "pitch-warum",
            basis: "house",
            text: "Nie mit „Warum?“ nachhaken – damit lässt du den Kunden Gründe dagegen suchen. Und ein klares Nein beendet das Gespräch.",
          },
          {
            kind: "do", art: "pitch-e-tuer",
            basis: "house",
            text: "Sagt der Kunde „Ich mach nix an der Tür“, gibst du ihm recht und zeigst nur kurz, ob er zu viel zahlt.",
            quote: "„Völlig okay, müssen Sie auch nicht. Ich zeig Ihnen nur kurz, ob Sie zu viel zahlen. Holen Sie einmal den Jahresbericht vom Grundversorger, das dauert keine fünf Minuten.“",
          },
          {
            kind: "do", art: "pitch-e-zufrieden",
            basis: "house",
            text: "Sagt der Kunde „Ich bin zufrieden“, glaubst du ihm – und trennst die Zufriedenheit vom Preis.",
            quote: "„Glaub ich Ihnen, der Strom kommt ja auch. Aber zufrieden sein und zu viel zahlen, das geht halt beides gleichzeitig.“",
          },
          {
            kind: "do", art: "pitch-e-lohnt",
            basis: "house",
            text: "Sagt der Kunde „Lohnt sich doch eh nicht“, verweist du auf die Zahlen, die ihr gleich gemeinsam seht.",
            quote: "„Je nach Verbrauch kommt da im Grundtarif richtig was zusammen. Das sehen wir gleich schwarz auf weiß.“",
          },
          {
            kind: "do", art: "pitch-e-pleite",
            basis: "house",
            text: "Fragt der Kunde „Und wenn der Anbieter pleitegeht?“, beruhigst du ihn: Das Licht bleibt an.",
            quote: "„Das Licht bleibt an: Selbst dann springt automatisch der Grundversorger ein. Im Dunkeln sitzt hier keiner.“",
          },
          {
            kind: "do", art: "pitch-e-unterlagen",
            basis: "house",
            text: "Sagt der Kunde „Meine Unterlagen zeig ich nicht“, bleibt der Bericht in seiner Hand – ohne sein Okay passiert nichts.",
            quote: "„Der Bericht bleibt natürlich bei Ihnen in der Hand, ich guck nur kurz mit drauf. Ohne Ihr Okay passiert da gar nix.“",
          },
          {
            kind: "do", art: "pitch-e-stadtwerke",
            basis: "law",
            ref: "§ 5 UWG",
            text: "Fragt der Kunde „Sind Sie von den Stadtwerken?“, gibt es immer ein klares Nein.",
            quote: "„Nein, wir sind Vertriebspartner und vergleichen Tarife.“",
          },
        ],
      },
      {
        title: "Rote Linien beim Pitch",
        text: "Hier gibt es keinen eigenen Style. Diese Regeln gelten für alle und ohne Ausnahme, denn Verstöße können abgemahnt werden und kommen als Storno zurück.",
        rules: [
          {
            kind: "do", art: "pitch-wer",
            basis: "law",
            ref: "§ 5a UWG, § 60c GewO",
            text: "Immer sagen, wer ihr seid: Vorname und CarlssonSales nennen, Ausweis zeigen, Reisegewerbekarte dabeihaben.",
          },
          {
            kind: "dont", art: "pitch-maske",
            basis: "law",
            ref: "§ 5 UWG",
            text: "Nie als jemand anderes auftreten: nicht als Stadtwerke, Netzbetreiber, Verbraucherzentrale oder „wegen des Zählers“. Genau diese Masche beschreibt die Verbraucherzentrale.",
          },
          {
            kind: "do", art: "pitch-erkennbar",
            basis: "law",
            ref: "§ 5a UWG",
            text: "Erkennbar bleiben, dass ihr etwas anbietet: „Wechsel“ nicht auszusprechen ist okay, euch als neutrale Beratung auszugeben nicht.",
          },
          {
            kind: "dont", art: "pitch-nachbarn",
            basis: "law",
            ref: "DSGVO",
            text: "Keine Namen von Nachbarn: Nie erzählen, wer im Haus schon umgestellt hat. Das sind Kundendaten, und die bleiben bei uns.",
          },
          {
            kind: "do", art: "pitch-stimmt",
            basis: "law",
            ref: "§ 5 UWG",
            text: "Nur sagen, was stimmt: die Postleitzahl nur, wo ihr wirklich seid. „Keine fünf Minuten“ muss halten. Lohnt es sich nicht, sagt ihr das ehrlich und geht.",
          },
          {
            kind: "do", art: "pitch-oeko",
            basis: "law",
            ref: "UWG, Umweltaussagen",
            text: "Ökostrom nur mit Konkretisierung: Seit dem 27. September 2026 sind allgemeine Umweltaussagen nur noch konkretisiert zulässig. Darum immer „aus 100 Prozent erneuerbaren Energien“ – und nur, wenn der Tarif das ist.",
          },
          {
            kind: "dont", art: "pitch-druck",
            basis: "law",
            ref: "UWG, Anhang",
            text: "Kein Druck, keine falsche Eile: kein „nur heute“. Wer euch bittet zu gehen, bei dem geht ihr. Beides steht auf der Schwarzen Liste des UWG.",
          },
          {
            kind: "dont", art: "pitch-laestern",
            basis: "law",
            ref: "§§ 4, 5 UWG",
            text: "Nie lästern, nichts erfinden: nicht über die Stadtwerke herziehen. Keine ausgedachten Prozente, keine Ersparnis aus angenommenen Preiserhöhungen.",
          },
          {
            kind: "do", art: "pitch-tisch",
            basis: "law",
            ref: "§§ 312d, 312g BGB, § 41b EnWG",
            text: "Am Tisch, vor der Unterschrift: Anbieter nennen, über die 14 Tage Widerrufsrecht belehren, Vertrag in Textform. Fotos vom Jahresbericht nur mit Einwilligung – und nie auf dem privaten Handy speichern.",
          },
        ],
      },
    ],
    quiz: [
      {
        id: "pitch-ziel",
        text: "Was soll der Pitch an der Tür erreichen?",
        options: [
          "Dass der Kunde gleich an der Tür unterschreibt.",
          "Dass der Kunde seinen Jahresbericht holt und ihr euch zusammen hinsetzt.",
          "Dass der Kunde dir möglichst viel über seinen Haushalt erzählt.",
        ],
        answer: 1,
        explanation:
          "Der Pitch verkauft noch nichts. Er bringt dich rein: Der Kunde holt seinen Jahresbericht vom Grundversorger, ihr setzt euch hin – Präsentation und Abschluss kommen am Tisch.",
      },
      {
        id: "pitch-einstieg",
        text: "Die Tür geht auf. Welcher Einstieg passt zum Pitch?",
        options: [
          "„Entschuldigung, dass ich störe – hätten Sie kurz Zeit?“",
          "„Moin! Tom von CarlssonSales. Wir sind gerade einmal in der ganzen Postleitzahl unterwegs, wegen Strom.“",
          "„Guten Tag! Wie viel zahlen Sie eigentlich für Ihren Strom?“",
        ],
        answer: 1,
        explanation:
          "Der Pitch kommt ohne eine einzige Frage aus. „Entschuldigung“ und „Hätten Sie kurz Zeit?“ machen den Besuch zur großen Sache und laden zum Nein ein. Wer fragt, lässt den Kunden Gründe dagegen finden.",
      },
      {
        id: "pitch-reihenfolge",
        text: "In welcher Reihenfolge läuft der Pitch?",
        options: [
          "Einstieg, Thema, Vorteil, Vorwegnahme, Handlungsaufforderung",
          "Einstieg, Vorteil, Handlungsaufforderung, Thema, Vorwegnahme",
          "Thema, Einstieg, Vorwegnahme, Vorteil, Handlungsaufforderung",
        ],
        answer: 0,
        explanation:
          "Die Bausteine und ihre Reihenfolge sind für alle fest, nur die Worte sind deine. Am Ende steht immer die Handlungsaufforderung: den Jahresbericht holen.",
      },
      {
        id: "pitch-vorwegnahme",
        text: "Wie viele Einwände nimmst du im Pitch vorweg?",
        options: [
          "Keinen – Einwände kommen von allein.",
          "Genau einen, den häufigsten – etwa „null kompliziert“.",
          "Alle, die dir einfallen – dann bleibt nichts offen.",
        ],
        answer: 1,
        explanation:
          "Im Pitch steht genau eine Vorwegnahme. Mehrere wirken zu perfekt, und der Kunde braucht Raum für Einwände. Wer überzeugt statt überredet wird, widerruft später nicht.",
      },
      {
        id: "pitch-zeitrahmen",
        text: "„Dauert keine fünf Minuten“ – welcher Baustein ist das?",
        options: ["Social Proof", "Zeitrahmen", "Hauptvorteil"],
        answer: 1,
        explanation:
          "Ein konkreter, realistischer Zeitrahmen lässt den Schritt klein wirken. Er muss aber halten – dauert es länger, war die Angabe falsch.",
      },
      {
        id: "pitch-zufrieden",
        text: "Der Kunde sagt: „Ich bin zufrieden.“ Was passt?",
        options: [
          "„Warum? Wissen Sie denn, was Sie zahlen?“",
          "„Glaub ich Ihnen, der Strom kommt ja auch. Aber zufrieden sein und zu viel zahlen, das geht halt beides gleichzeitig.“",
          "„Das sagen alle – Sie zahlen bestimmt zu viel.“",
        ],
        answer: 1,
        explanation:
          "Einwände beantwortest du als Aussage, nie mit „Warum?“ – sonst sucht der Kunde Gründe dagegen. Gib ihm recht und trenn die Zufriedenheit vom Preis.",
      },
      {
        id: "pitch-anbieter",
        text: "Wann nennst du den Anbieter des Tarifs?",
        options: [
          "Gleich an der Tür, im ersten Satz.",
          "Am Tisch, vor der Unterschrift – an der Tür fallen keine Anbieternamen.",
          "Gar nicht – das steht ja im Vertrag.",
        ],
        answer: 1,
        explanation:
          "An der Tür klingen Anbieternamen nach Vertrag und Risiko. Am Tisch, vor der Unterschrift, nennst du den Anbieter, belehrst über die 14 Tage Widerrufsrecht und gibst den Vertrag in Textform.",
      },
      {
        id: "pitch-oeko",
        text: "Der Tarif kommt nicht zu 100 Prozent aus erneuerbaren Energien. Was gilt für das Wort „Ökostrom“?",
        options: [
          "Trotzdem „Ökostrom“ sagen – das stimmt ja ungefähr.",
          "Weglassen: Ökostrom nur konkret – „aus 100 Prozent erneuerbaren Energien“ – und nur, wenn der Tarif das ist.",
          "Einfach „grüner Strom“ sagen statt „Ökostrom“.",
        ],
        answer: 1,
        explanation:
          "Seit dem 27. September 2026 sind allgemeine Umweltaussagen nur noch konkretisiert zulässig. „Aus 100 Prozent erneuerbaren Energien“ sagst du nur, wenn der Tarif genau das ist.",
      },
      {
        id: "pitch-nachbarn",
        text: "Die Kundin fragt: „Wer im Haus hat denn schon umgestellt?“ Was tust du?",
        options: [
          "Ein, zwei Namen nennen – das schafft Vertrauen.",
          "Keine Namen nennen: Das sind Kundendaten, und die bleiben bei uns.",
          "Nur sagen, in welchem Stock jemand umgestellt hat.",
        ],
        answer: 1,
        explanation:
          "Wer im Haus Kunde ist, sind Kundendaten – die verrätst du nie, auch nicht als Andeutung. Social Proof heißt „die ganze Postleitzahl“, nicht „Frau Yilmaz von oben“.",
      },
    ],
    practice: {
      steps: [
        { name: "Einstieg", seconds: 10, line: "„Moin! [Name] von CarlssonSales. Wir sind gerade einmal in der ganzen Postleitzahl [PLZ] unterwegs, wegen Strom …“" },
        { name: "Thema", seconds: 20, line: "„… Strompreise sind jedes Jahr wieder Thema. … So, und wir stellen hier einmal alle … auf günstigeren Ökostrom um …“" },
        { name: "Vorteil", seconds: 12, line: "„… Der leuchtet nicht döller, nur weil er mehr kostet. Gleicher Strom, gleiche Steckdose …“" },
        { name: "Vorwegnahme", seconds: 6, line: "„Und das ist auch null kompliziert: Dauert keine fünf Minuten …“" },
        { name: "Handlungsaufforderung", seconds: 8, line: "„Wenn Sie einmal kurz den letzten Jahresbericht vom Grundversorger holen …“" },
      ],
      blocks: [
        { name: "Social Proof", meaning: "Nicht nur dieser Kunde ist gemeint, sondern die ganze Nachbarschaft." },
        { name: "Wiederholtes Thema", meaning: "Klingt nach etwas, das schon öfter Thema war, nicht nach etwas Neuem." },
        { name: "Positiv geprägte Begriffe", meaning: "Wörter, die die Medien positiv besetzt haben." },
        { name: "Selbstverständlich", meaning: "Je normaler es wirkt, desto eher macht der Kunde mit." },
        { name: "Hauptvorteil", meaning: "Genau ein Vorteil, der am wahrscheinlichsten trifft." },
        { name: "Einwandvorwegnahme", meaning: "Nur der häufigste Einwand, höchstens einer." },
        { name: "Zeitrahmen", meaning: "Konkret und realistisch, damit der Schritt klein wirkt." },
        { name: "Handlungsaufforderung", meaning: "Der Kunde tut etwas für uns und ist dadurch beteiligt." },
      ],
      snippets: [
        { text: "„in der ganzen Postleitzahl“", block: 0, why: "Gemeint ist die ganze Nachbarschaft, nicht nur dieser eine Kunde." },
        { text: "„einmal alle … gemeinschaftlich“", block: 0, why: "Alle machen gemeinsam mit – das ist Social Proof." },
        { text: "„jedes Jahr wieder Thema“", block: 1, why: "Klingt nach etwas Bekanntem, nicht nach etwas Neuem." },
        { text: "„Ökostrom aus 100 Prozent erneuerbaren Energien“", block: 2, why: "Ein Begriff, den die Medien positiv besetzt haben – und konkret, wie es seit dem 27. September 2026 sein muss." },
        { text: "„kostenlos“", block: 2, why: "Ein Wort mit gutem Klang – und es muss stimmen." },
        { text: "„Betrifft jeden hier“", block: 3, why: "Klingt ganz normal – je normaler, desto eher macht der Kunde mit. Freiwillig bleibt es trotzdem." },
        { text: "„So, und wir stellen hier einmal alle … um“", block: 3, why: "Selbstverständlich gesagt, ohne große Sache daraus zu machen." },
        { text: "„Der leuchtet nicht döller, nur weil er mehr kostet.“", block: 4, why: "Der eine Vorteil: gleicher Strom, nur der Preis zählt." },
        { text: "„null kompliziert“", block: 5, why: "Nimmt den häufigsten Einwand vorweg – genau einen." },
        { text: "„keine fünf Minuten“", block: 6, why: "Ein konkreter Zeitrahmen, der den Schritt klein wirken lässt – und halten muss." },
        { text: "„den letzten Jahresbericht vom Grundversorger holen“", block: 7, why: "Der Kunde tut etwas und ist damit beteiligt." },
      ],
    },
  },
  {
    id: "ehrlichkeit",
    // 2: Anbieter erst am Tisch, Verbraucherzentrale - wie im Leitfaden „Haustür-Pitch Strom“.
    version: 2,
    title: "Ehrlich verkaufen",
    summary: "Was du sagen darfst und was nie: keine falsche Identität, keine erfundenen Pflichten, keine leeren Versprechen.",
    minutes: 7,
    icon: "chat",
    tone: "teal",
    keyPoints: [
      "Sag immer klar, wer du bist – nie „von den Stadtwerken“.",
      "Keine erfundenen Pflichten, Fristen oder Ersparnisse: Bonus und Bedingungen immer dazusagen.",
      "Ein Auftrag heißt Auftrag – nie eine getarnte Unterschrift.",
    ],
    lessons: [
      {
        title: "Wer du bist",
        text: "Die häufigste Beschwerde über Haustürvertrieb: Jemand gibt sich als Stadtwerke oder Netzbetreiber aus. Das zerstört Vertrauen, ist verboten – und der Kunde kann einen so erschlichenen Vertrag anfechten.",
        rules: [
          {
            kind: "dont", art: "ehrlich-identitaet",
            basis: "law",
            ref: "§ 5 UWG",
            text: "Gib dich nie als Stadtwerke, Grundversorger, Netzbetreiber, Zählerableser, Verbraucherzentrale oder Behörde aus – auch nicht durch Andeutungen wie „Ich komme wegen Ihres Zählers“.",
          },
          {
            kind: "do", art: "ehrlich-partner",
            basis: "law",
            ref: "UWG, § 312d BGB",
            text: "Sag klar, für wen du unterwegs bist: CarlssonSales, Vertriebspartner für Strom und Gas. Von welchem Anbieter der Tarif ist, sagst du am Tisch vor der Unterschrift – an der Tür fallen keine Anbieternamen.",
          },
          {
            kind: "dont", art: "ehrlich-pflicht",
            basis: "law",
            ref: "§ 5 UWG",
            text: "Nie behaupten, ein Wechsel sei Pflicht, der alte Vertrag laufe automatisch aus oder der Kunde müsse unterschreiben, um seinen Strom zu behalten.",
          },
        ],
        example: {
          art: "dialog-ehrlichkeit",
          situation: "Die Kundin fragt: „Sind Sie von den Stadtwerken?“",
          wrong: "„So ähnlich – wir arbeiten mit denen zusammen.“",
          right:
            "„Nein, ich bin von CarlssonSales, einem Vertriebspartner für Strom und Gas. Ich zeige Ihnen gern, was Sie im Vergleich zu Ihrem jetzigen Tarif zahlen würden.“",
        },
      },
      {
        title: "Was du versprichst",
        text: "Ein Abschluss, der auf schöngerechneten Zahlen beruht, kommt als Widerruf, Beschwerde oder Storno zurück – und kostet am Ende Provision und Ruf.",
        rules: [
          {
            kind: "do", art: "ehrlich-verbrauch",
            basis: "house",
            text: "Rechne mit dem echten Jahresverbrauch aus der letzten Abrechnung – im Tarifvergleich der App.",
          },
          {
            kind: "dont", art: "ehrlich-bonus",
            basis: "law",
            ref: "§ 5 UWG",
            text: "Keine Ersparnis versprechen, die nicht sicher ist. Bonus und Preisgarantie immer mit ihren Bedingungen nennen.",
          },
          {
            kind: "dont", art: "ehrlich-konkurrenz",
            basis: "law",
            ref: "§ 4 UWG",
            text: "Nichts Unwahres oder Abwertendes über andere Anbieter erzählen.",
          },
          {
            kind: "dont", art: "ehrlich-geschenke",
            basis: "house",
            text: "Keine Geschenke, Gutscheine oder Prämien versprechen, die es nicht gibt – und keine, die du selbst bezahlen willst.",
          },
        ],
      },
      {
        title: "Fragen ehrlich beantworten",
        text: "Du musst nicht alles wissen. Aber du darfst nichts erfinden.",
        rules: [
          {
            kind: "do", art: "ehrlich-klaeren",
            basis: "house",
            text: "Weißt du etwas nicht, sag: „Das kläre ich und melde mich“ – und tu es.",
          },
          {
            kind: "do", art: "ehrlich-nachteile",
            basis: "house",
            text: "Nenne Nachteile genauso offen wie Vorteile – etwa eine lange Laufzeit oder einen Bonus, der erst nach einem Jahr kommt.",
          },
          {
            kind: "dont", art: "ehrlich-unterschrift",
            basis: "law",
            ref: "§ 5 UWG",
            text: "Nie eine Unterschrift als „Besuchsbestätigung“, „Infoanforderung“ oder „Umfrage“ ausgeben. Eine Unterschrift unter einen Auftrag ist ein Auftrag – und wird auch so genannt.",
          },
        ],
      },
    ],
    quiz: [
      {
        id: "ehrlich-stadtwerke",
        text: "Ein Kunde fragt: „Kommen Sie von den Stadtwerken?“ Du bist von CarlssonSales. Was sagst du?",
        options: [
          "„So in der Art.“",
          "„Nein, ich bin von CarlssonSales, einem Vertriebspartner für Strom und Gas.“",
          "Nichts dazu sagen und das Thema wechseln.",
        ],
        answer: 1,
        explanation:
          "Ausweichen oder Andeuten zählt wie eine falsche Angabe. Sag klar, wer du bist – Kunden schätzen Ehrlichkeit, und nur so hält der Vertrag.",
      },
      {
        id: "ehrlich-einstieg",
        text: "Welcher Einstieg ist erlaubt?",
        options: [
          "„Ich komme wegen Ihres Stromzählers.“",
          "„Ihr Stromvertrag muss dieses Jahr umgestellt werden.“",
          "„Moin! Lena von CarlssonSales. Wir sind gerade einmal in der ganzen Postleitzahl unterwegs, wegen Strom.“",
        ],
        answer: 2,
        explanation:
          "Die ersten beiden Sätze erwecken den Eindruck, es gehe um eine Pflicht oder eine Ablesung. Das ist irreführend und verboten. Ein ehrlicher Einstieg nennt den wahren Grund.",
      },
      {
        id: "ehrlich-bonus",
        text: "Der Vergleich zeigt 140 € Ersparnis im ersten Jahr, davon 100 € Neukundenbonus. Wie sagst du es richtig?",
        options: [
          "„Sie sparen jedes Jahr 140 €.“",
          "„Im ersten Jahr sparen Sie rund 140 € – 100 € davon sind ein einmaliger Bonus. Danach sind es etwa 40 € im Jahr.“",
          "„Sie sparen garantiert mindestens 140 €.“",
        ],
        answer: 1,
        explanation:
          "Einen Bonus gibt es meist nur einmal. Wer ihn als jährliche Ersparnis verkauft, führt in die Irre – und der Kunde fühlt sich spätestens bei der zweiten Abrechnung betrogen.",
      },
      {
        id: "ehrlich-unterschrift",
        text: "Ein Kollege rät, die Unterschrift als „Bestätigung, dass ich hier war“ auszugeben. Was stimmt?",
        options: [
          "Das ist erlaubt, der Kunde kann ja widerrufen.",
          "Das ist Täuschung. Ein Auftrag wird auch Auftrag genannt.",
          "Das ist in Ordnung, wenn die Leitung zustimmt.",
        ],
        answer: 1,
        explanation:
          "Ein Auftrag muss als Auftrag erkennbar sein. Wer eine Unterschrift erschleicht, täuscht den Kunden – das Widerrufsrecht macht das nicht wieder gut. Solche Tipps gehören zur Leitung.",
      },
      {
        id: "ehrlich-konkurrenz",
        text: "Die Kundin ist bei einem anderen Anbieter. Was darfst du sagen?",
        options: [
          "„Der Anbieter geht bald pleite, wechseln Sie lieber schnell.“",
          "„Bei Ihrem Verbrauch zahlen Sie dort etwa 1.180 € im Jahr, bei diesem Tarif etwa 1.050 € – hier ist die Rechnung.“",
          "„Bei denen gibt es ständig Ärger mit den Abrechnungen.“",
        ],
        answer: 1,
        explanation:
          "Vergleiche mit echten Zahlen sind erlaubt und überzeugen. Gerüchte und Abwertungen über andere Anbieter sind unlauter – und fallen auf dich zurück.",
      },
      {
        id: "ehrlich-wissen",
        text: "Ein Kunde fragt nach einer Vertragsklausel, die du nicht genau kennst. Was tust du?",
        options: [
          "Irgendetwas Plausibles sagen – Hauptsache, das Gespräch läuft weiter.",
          "Ehrlich sagen, dass du es klärst, und dich wie versprochen melden.",
          "Die Frage überhören.",
        ],
        answer: 1,
        explanation:
          "Du musst nicht alles wissen – aber du darfst nichts erfinden. Eine ehrliche Rückmeldung wirkt kompetenter als eine falsche Antwort.",
      },
    ],
  },
  {
    id: "grenzen",
    version: 1,
    title: "Grenzen an der Tür",
    summary: "Wann du nicht klingelst, mit wem du keinen Vertrag machst und warum Nein Nein heißt.",
    minutes: 7,
    icon: "ban",
    tone: "magenta",
    keyPoints: [
      "Ein klares Nein beendet das Gespräch.",
      "Schilder wie „Keine Vertreter“ und gesperrte Türen gelten für alle.",
      "Kein Vertrag mit Minderjährigen oder Überforderten – und nie eine Unterschrift für andere.",
    ],
    lessons: [
      {
        title: "Nein heißt Nein",
        text: "Ein klares Nein beendet das Gespräch. Einen Einwand darfst du einmal freundlich aufgreifen – Druck, Überreden und Wiederkommen gegen den Willen des Kunden nicht.",
        rules: [
          {
            kind: "do", art: "grenzen-einwand",
            basis: "house",
            text: "Einen Einwand wie „Ich habe gerade keine Zeit“ darfst du einmal aufgreifen. Ein klares Nein – „Ich will nicht“, „Bitte gehen Sie“ – beendest du freundlich.",
          },
          {
            kind: "dont", art: "grenzen-druck",
            basis: "law",
            ref: "§ 4a UWG",
            text: "Kein Druck: nicht bedrängen, nicht laut werden, nicht nachbohren, wenn der Kunde abgelehnt hat.",
          },
          {
            kind: "dont", art: "grenzen-fristen",
            basis: "law",
            ref: "UWG, Anhang",
            text: "Keine erfundenen Fristen wie „Das Angebot gilt nur heute“ oder „Morgen steigen die Preise“.",
          },
          {
            kind: "do", art: "grenzen-sperren",
            basis: "house",
            text: "Wer sagt „Kommen Sie nicht wieder“, wird in der App gesperrt – dann klingelt auch kein Kollege mehr.",
          },
        ],
      },
      {
        title: "Wo du nicht klingelst",
        text: "Manche Türen sind tabu, bevor jemand aufmacht.",
        rules: [
          {
            kind: "dont", art: "grenzen-schild",
            basis: "law",
            ref: "§ 7 UWG",
            text: "Steht „Keine Vertreter“, „Betteln und Hausieren verboten“ oder Ähnliches an Tür, Klingel oder Tor, klingelst du nicht.",
          },
          {
            kind: "dont", art: "grenzen-werbung",
            basis: "house",
            text: "Auch bei „Bitte keine Werbung“ am Briefkasten klingeln wir nicht – das ist der sichere Weg.",
          },
          {
            kind: "dont", art: "grenzen-mfh",
            basis: "law",
            ref: "§ 123 StGB",
            text: "Verbietet ein Schild am Eingang eines Mehrfamilienhauses Vertretern den Zutritt, gehst du nicht ins Treppenhaus.",
          },
          { kind: "dont", art: "grenzen-gesperrt", basis: "house", text: "Gesperrte Türen in der App bleiben zu – für alle." },
        ],
      },
      {
        title: "Mit wem du keinen Vertrag machst",
        text: "Ein Vertrag braucht jemanden, der ihn schließen darf und versteht, was er unterschreibt.",
        rules: [
          {
            kind: "dont", art: "grenzen-minderjaehrig",
            basis: "law",
            ref: "§§ 106 ff. BGB",
            text: "Keine Verträge mit Minderjährigen. Bei jungen Leuten fragst du nach dem Alter – im Zweifel nach dem Ausweis.",
          },
          {
            kind: "dont", art: "grenzen-ueberfordert",
            basis: "law",
            ref: "§ 4a UWG",
            text: "Keine Verträge mit Menschen, die erkennbar verwirrt, krank, betrunken oder überfordert sind – auch wenn sie unterschreiben würden.",
          },
          {
            kind: "dont", art: "grenzen-sprache",
            basis: "house",
            text: "Versteht jemand nicht genug Deutsch, um den Vertrag zu verstehen, schließt du nicht ab. Biete an wiederzukommen, wenn jemand übersetzen kann.",
          },
          {
            kind: "do", art: "grenzen-vertragspartner",
            basis: "house",
            text: "Unterschreiben darf nur, wer Vertragspartner wird – in der Regel die Person, auf die Strom oder Gas laufen soll.",
          },
          {
            kind: "dont", art: "grenzen-faelschung",
            basis: "law",
            ref: "§ 267 StGB",
            text: "Nie für einen Kunden unterschreiben, nie Daten erfinden oder ergänzen, die der Kunde nicht selbst angegeben hat.",
          },
        ],
        example: {
          art: "dialog-grenzen",
          situation: "Ein Jugendlicher öffnet: „Meine Eltern sind nicht da, aber ich kann das unterschreiben.“",
          wrong: "„Super, dann machen wir das schnell.“",
          right: "„Danke, das ist nett – aber das entscheiden deine Eltern selbst. Wann sind sie denn zu Hause?“",
        },
      },
    ],
    quiz: [
      {
        id: "grenzen-schild",
        text: "An der Haustür hängt „Keine Vertreter“. Was tust du?",
        options: [
          "Trotzdem klingeln – das Schild ist bestimmt alt.",
          "Nicht klingeln und die Tür in der App sperren.",
          "Klingeln, aber nur einen Flyer übergeben.",
        ],
        answer: 1,
        explanation:
          "Ein solches Schild zeigt, dass Werbung an der Tür unerwünscht ist. Wer trotzdem klingelt, handelt unlauter. Mit der Sperre in der App wissen auch die Kollegen Bescheid.",
      },
      {
        id: "grenzen-minderjaehrig",
        text: "Eine 16-Jährige möchte den Vertrag für die Familie unterschreiben. Was gilt?",
        options: [
          "Geht, wenn sie verspricht, es den Eltern zu sagen.",
          "Kein Vertrag – ohne die Eltern kommt mit Minderjährigen kein wirksamer Vertrag zustande.",
          "Geht, wenn sie ihren Schülerausweis zeigt.",
        ],
        answer: 1,
        explanation:
          "Minderjährige können einen Energievertrag nicht wirksam allein schließen. Komm wieder, wenn die Eltern da sind.",
      },
      {
        id: "grenzen-verwirrt",
        text: "Ein älterer Herr wirkt verwirrt und fragt mehrfach, wer du bist, ist aber sofort bereit zu unterschreiben. Was tust du?",
        options: [
          "Schnell abschließen, bevor er es sich anders überlegt.",
          "Nicht abschließen. Freundlich verabschieden – gern mit dem Angebot wiederzukommen, wenn Angehörige dabei sind.",
          "Abschließen und das Widerrufsrecht besonders betonen.",
        ],
        answer: 1,
        explanation:
          "Wer nicht versteht, was er unterschreibt, kann keinen fairen Vertrag schließen. Solche Situationen auszunutzen ist unlauter, der Vertrag womöglich unwirksam – und es ist schlicht nicht unser Stil.",
      },
      {
        id: "grenzen-frist",
        text: "Welcher Satz ist in Ordnung?",
        options: [
          "„Das Angebot gilt nur noch heute“ – obwohl es nächste Woche genauso gilt.",
          "„Der Bonus gilt bis Ende März“ – genau so steht es im Angebot des Anbieters.",
          "„Ohne neuen Vertrag bekommen Sie bald keinen Strom mehr.“",
        ],
        answer: 1,
        explanation:
          "Echte Fristen darfst du nennen. Erfundene Fristen und Drohungen setzen den Kunden unter Druck – das ist verboten.",
      },
      {
        id: "grenzen-nein",
        text: "Die Kundin sagt deutlich: „Nein, ich möchte das nicht. Bitte gehen Sie.“ Was jetzt?",
        options: [
          "Noch drei Gründe nennen, warum sie wechseln sollte.",
          "Freundlich verabschieden, die Tür eintragen und weitergehen.",
          "Ankündigen, dass du morgen noch einmal vorbeikommst.",
        ],
        answer: 1,
        explanation:
          "Ein klares Nein beendest du freundlich. Wer nachbohrt oder ungefragt wiederkommt, belästigt – und hinterlässt einen schlechten Eindruck für das ganze Team.",
      },
      {
        id: "grenzen-unterschrift",
        text: "Der Kunde sagt: „Meine Frau ist nicht da, unterschreiben Sie doch einfach für sie.“ Was tust du?",
        options: [
          "Für sie unterschreiben – er ist ja einverstanden.",
          "Nicht unterschreiben. Du kommst wieder, wenn sie da ist – oder er schließt den Vertrag auf seinen eigenen Namen ab.",
          "Mit ihrem Namen unterschreiben und es ihr später sagen lassen.",
        ],
        answer: 1,
        explanation:
          "Du unterschreibst nie für jemand anderen – das ist Urkundenfälschung. Vertragspartner ist, wer selbst unterschreibt.",
      },
    ],
  },
  {
    id: "vertrag",
    version: 1,
    title: "Vertrag & Widerruf",
    summary: "Was der Kunde wissen und bekommen muss: Preise, Laufzeit, Widerrufsrecht, Unterlagen.",
    minutes: 8,
    icon: "pencil",
    tone: "indigo",
    keyPoints: [
      "Arbeitspreis, Grundpreis, Laufzeit, Preisgarantie und Bonus vollständig erklären.",
      "Vor der Unterschrift: Widerrufsbelehrung mit Formular. Der Kunde hat 14 Tage Widerrufsrecht.",
      "Kein Bargeld, keine Bankkarten, keine PINs oder TANs.",
    ],
    lessons: [
      {
        title: "Den Tarif vollständig erklären",
        text: "Der Kunde soll wissen, was er unterschreibt. Erkläre den Tarif so, dass er ihn seinem Nachbarn erklären könnte.",
        rules: [
          {
            kind: "do", art: "vertrag-preise",
            basis: "house",
            text: "Arbeitspreis (Cent pro kWh) und Grundpreis (Euro pro Monat oder Jahr) nennen – nicht nur den Abschlag.",
          },
          {
            kind: "do", art: "vertrag-garantie",
            basis: "house",
            text: "Laufzeit, Kündigungsfrist und Preisgarantie erklären – auch, was die Garantie umfasst. Steuern und Abgaben sind oft ausgenommen.",
          },
          { kind: "do", art: "vertrag-bonus", basis: "house", text: "Den Bonus mit seinen Bedingungen nennen, etwa „erst nach zwölf Monaten Belieferung“." },
          {
            kind: "do", art: "vertrag-vergleich",
            basis: "house",
            text: "Mit dem Tarifvergleich der App rechnen – und mit dem Verbrauch aus der letzten Abrechnung.",
          },
        ],
      },
      {
        title: "Das Widerrufsrecht",
        text: "Verträge an der Haustür kann der Kunde ohne Begründung widerrufen. Das ist sein gutes Recht – und kein Grund zur Sorge, wenn du ehrlich beraten hast.",
        rules: [
          {
            kind: "info", art: "vertrag-widerruf",
            basis: "law",
            ref: "§§ 312g, 355 BGB",
            text: "Der Kunde kann innerhalb von 14 Tagen ohne Angabe von Gründen widerrufen.",
          },
          {
            kind: "do", art: "vertrag-belehrung",
            basis: "law",
            ref: "Art. 246a EGBGB",
            text: "Vor der Unterschrift über das Widerrufsrecht belehren und Belehrung samt Widerrufsformular aushändigen – auf Papier oder, wenn der Kunde zustimmt, per E-Mail.",
          },
          {
            kind: "info", art: "vertrag-frist",
            basis: "law",
            ref: "§ 356 BGB",
            text: "Fehlt die Belehrung oder ist sie falsch, kann der Kunde bis zu zwölf Monate und 14 Tage widerrufen.",
          },
          {
            kind: "dont", art: "vertrag-kleinreden",
            basis: "house",
            text: "Das Widerrufsrecht nie kleinreden („nur Formsache“) und dem Kunden nie davon abraten.",
          },
        ],
        example: {
          art: "dialog-vertrag",
          situation: "Die Kundin fragt: „Und wenn ich es mir anders überlege?“",
          wrong: "„Das geht dann leider nicht mehr – unterschrieben ist unterschrieben.“",
          right:
            "„Dann können Sie innerhalb von 14 Tagen ohne Begründung widerrufen. Das Formular dafür bekommen Sie gleich von mir.“",
        },
      },
      {
        title: "Unterlagen und Wechsel",
        text: "Nach der Unterschrift hat der Kunde etwas in der Hand – und weiß, wie es weitergeht.",
        rules: [
          {
            kind: "do", art: "vertrag-abschrift",
            basis: "law",
            ref: "§ 312f BGB",
            text: "Der Kunde bekommt zeitnah eine Abschrift oder Bestätigung des Vertrags – auf Papier oder, wenn er zustimmt, per E-Mail.",
          },
          {
            kind: "info", art: "vertrag-textform",
            basis: "law",
            ref: "§ 41b EnWG",
            text: "Energieverträge mit Haushaltskunden außerhalb der Grundversorgung brauchen die Textform – eine mündliche Zusage reicht nicht.",
          },
          {
            kind: "info", art: "vertrag-kuendigung",
            text: "Die Kündigung beim bisherigen Anbieter übernimmt in der Regel der neue Anbieter. Achte auf Laufzeit und Kündigungsfrist des alten Vertrags – davon hängt der Lieferbeginn ab.",
          },
          {
            kind: "info", art: "vertrag-versorgung",
            basis: "law",
            ref: "§ 38 EnWG",
            text: "Strom und Gas fallen beim Wechsel nicht aus: Klappt etwas nicht, liefert vorübergehend der Grundversorger.",
          },
          {
            kind: "dont", art: "vertrag-bargeld",
            basis: "house",
            text: "Kein Bargeld, keine Anzahlungen, keine Bankkarten, PINs oder TANs annehmen – bezahlt wird nur über den Anbieter.",
          },
        ],
      },
    ],
    quiz: [
      {
        id: "vertrag-frist",
        text: "Wie lange kann ein Kunde einen Vertrag von der Haustür widerrufen, wenn er richtig belehrt wurde?",
        options: [
          "Gar nicht – unterschrieben ist unterschrieben.",
          "14 Tage, ohne Begründung.",
          "7 Tage, nur mit Begründung.",
        ],
        answer: 1,
        explanation: "Bei Verträgen außerhalb von Geschäftsräumen hat der Kunde 14 Tage Widerrufsrecht – ohne Begründung.",
      },
      {
        id: "vertrag-belehrung",
        text: "Was passiert, wenn die Widerrufsbelehrung fehlt?",
        options: [
          "Dann gibt es kein Widerrufsrecht.",
          "Die Frist verlängert sich auf bis zu zwölf Monate und 14 Tage.",
          "Der Vertrag gilt sofort und endgültig.",
        ],
        answer: 1,
        explanation:
          "Ohne ordnungsgemäße Belehrung läuft die Frist nicht an – der Kunde kann dann über ein Jahr lang widerrufen. Belehrung und Formular gehören deshalb immer dazu.",
      },
      {
        id: "vertrag-preis",
        text: "Was gehört zu einer vollständigen Preiserklärung?",
        options: [
          "Der monatliche Abschlag – den versteht jeder.",
          "Arbeitspreis, Grundpreis, Laufzeit, Preisgarantie und Bonusbedingungen.",
          "Die Ersparnis im ersten Jahr.",
        ],
        answer: 1,
        explanation:
          "Der Abschlag allein sagt wenig – er hängt vom geschätzten Verbrauch ab. Erst Arbeits- und Grundpreis, Laufzeit, Garantie und Bonusbedingungen ergeben ein ehrliches Bild.",
      },
      {
        id: "vertrag-unterlagen",
        text: "Der Kunde hat unterschrieben. Was gilt für die Unterlagen?",
        options: [
          "Er bekommt nichts – der Anbieter meldet sich irgendwann.",
          "Er bekommt zeitnah eine Abschrift oder Bestätigung des Vertrags. Belehrung und Widerrufsformular hatte er schon vor der Unterschrift.",
          "Er bekommt deine Telefonnummer, das reicht.",
        ],
        answer: 1,
        explanation:
          "Vor der Unterschrift: Widerrufsbelehrung und Formular. Danach: eine Abschrift oder Bestätigung des Vertrags – auf Papier oder, wenn der Kunde zustimmt, per E-Mail.",
      },
      {
        id: "vertrag-kuendigung",
        text: "Die Kundin fragt: „Muss ich meinen alten Vertrag selbst kündigen?“ Was stimmt in der Regel?",
        options: [
          "Ja, sonst zahlt sie doppelt.",
          "Nein, das übernimmt der neue Anbieter für sie.",
          "Ja, und zwar sofort per Einschreiben.",
        ],
        answer: 1,
        explanation:
          "Beim Wechsel kündigt in der Regel der neue Anbieter den alten Vertrag. Achte aber auf Laufzeit und Kündigungsfrist des alten Vertrags – davon hängt ab, wann die Belieferung beginnt.",
      },
      {
        id: "vertrag-bargeld",
        text: "Ein Kunde möchte dir den ersten Abschlag gleich bar mitgeben. Was tust du?",
        options: [
          "Annehmen und eine Quittung schreiben.",
          "Ablehnen – bezahlt wird nur über den Anbieter, nie bar an dich.",
          "Annehmen und an die Leitung weitergeben.",
        ],
        answer: 1,
        explanation:
          "Wir nehmen kein Bargeld, keine Bankkarten und keine PINs oder TANs an. Das schützt den Kunden vor Betrug – und dich vor jedem Verdacht.",
      },
    ],
  },
  {
    id: "datenschutz",
    version: 1,
    title: "Datenschutz & Kontakt",
    summary: "Wie du mit Kundendaten umgehst und wann du Kunden später anrufen oder anschreiben darfst.",
    minutes: 6,
    icon: "key",
    tone: "purple",
    keyPoints: [
      "Nur die Daten aufnehmen, die der Vertrag braucht.",
      "Kundendaten nie in private Chats oder Screenshots.",
      "Anrufe und Werbung per Nachricht nur mit ausdrücklicher Einwilligung.",
    ],
    lessons: [
      {
        title: "Nur was nötig ist",
        text: "Kundendaten sind anvertraut, nicht geschenkt. Du nimmst nur auf, was der Vertrag braucht, und schützt es wie dein eigenes Konto.",
        rules: [
          {
            kind: "do", art: "daten-noetig",
            basis: "law",
            ref: "Art. 5 DSGVO",
            text: "Nur die Daten aufnehmen, die der Vertrag braucht – etwa Name, Anschrift, Zählernummer, Verbrauch und Bankverbindung.",
          },
          {
            kind: "dont", art: "daten-chats",
            basis: "law",
            ref: "Art. 5, 32 DSGVO",
            text: "Kundendaten nie in private Chats, WhatsApp-Gruppen oder private Notiz-Apps – und nie als Screenshot.",
          },
          { kind: "do", art: "daten-sperren", basis: "house", text: "Handy und Tablet mit Code sperren. Papierunterlagen nie im Auto liegen lassen." },
          {
            kind: "dont", art: "daten-fotos",
            basis: "house",
            text: "Keine Fotos von Ausweisen, Rechnungen oder Bankkarten auf dem privaten Handy speichern.",
          },
        ],
      },
      {
        title: "Kontakt nach dem Besuch",
        text: "Ein Gespräch an der Tür ist keine Erlaubnis für Anrufe oder Werbung per Nachricht. Dafür brauchst du ein ausdrückliches Ja.",
        rules: [
          {
            kind: "dont", art: "daten-anruf",
            basis: "law",
            ref: "§ 7 UWG",
            text: "Kein Werbeanruf ohne vorherige ausdrückliche Einwilligung des Kunden.",
          },
          {
            kind: "do", art: "daten-einwilligung",
            basis: "law",
            ref: "§ 7a UWG",
            text: "Eine Einwilligung in Telefonwerbung wird dokumentiert und aufbewahrt. Wie das bei uns läuft, sagt dir die Leitung.",
          },
          { kind: "dont", art: "daten-werbung", basis: "law", ref: "§ 7 UWG", text: "Keine Werbung per E-Mail, SMS oder WhatsApp ohne Einwilligung." },
          {
            kind: "do", art: "daten-whatsapp",
            basis: "house",
            text: "Vor einer Terminbestätigung per WhatsApp oder SMS fragen: „Darf ich Ihnen den Termin per WhatsApp schicken?“",
          },
          {
            kind: "do", art: "daten-loeschen",
            basis: "law",
            ref: "Art. 17, 21 DSGVO",
            text: "Will jemand keinen Kontakt mehr oder seine Daten gelöscht haben, gibst du das sofort an die Leitung weiter.",
          },
        ],
        example: {
          art: "dialog-datenschutz",
          situation: "Du hast für einen Termin die Handynummer bekommen.",
          wrong: "Drei Wochen später ungefragt anrufen, um ein neues Angebot zu machen.",
          right: "„Darf ich Sie anrufen, falls sich der Termin verschiebt?“ – und die Nummer nur dafür nutzen.",
        },
      },
    ],
    quiz: [
      {
        id: "daten-chat",
        text: "Ein Kollege bittet dich, ihm die Vertragsdaten eines Kunden schnell per WhatsApp zu schicken. Was tust du?",
        options: [
          "Schicken – er ist ja aus dem Team.",
          "Nicht über einen privaten Chat. Kundendaten bleiben in den dafür vorgesehenen Systemen.",
          "Als Screenshot schicken und danach löschen.",
        ],
        answer: 1,
        explanation:
          "Private Chats und Screenshots sind kein sicherer Ort für Kundendaten. Was der Kollege braucht, sieht er in der App oder bekommt es über die Leitung.",
      },
      {
        id: "daten-anruf",
        text: "Darfst du einen Kunden, mit dem du an der Tür gesprochen hast, später anrufen, um ihm ein Angebot zu machen?",
        options: [
          "Ja, er kennt dich ja schon.",
          "Nur, wenn er vorher ausdrücklich eingewilligt hat und das dokumentiert ist.",
          "Ja, wenn die Nummer im Telefonbuch steht.",
        ],
        answer: 1,
        explanation:
          "Werbeanrufe bei Verbrauchern brauchen eine vorherige ausdrückliche Einwilligung. Ein nettes Gespräch an der Tür ersetzt sie nicht.",
      },
      {
        id: "daten-termin",
        text: "Du willst einen vereinbarten Termin per WhatsApp bestätigen. Was ist der richtige Weg?",
        options: [
          "Einfach schicken – Termin ist Termin.",
          "Kurz fragen, ob der Kunde die Bestätigung per WhatsApp oder SMS möchte.",
          "Die Nummer an alle Kollegen weitergeben, falls jemand einspringen muss.",
        ],
        answer: 1,
        explanation:
          "Mit einem kurzen „Darf ich Ihnen das per WhatsApp schicken?“ bist du auf der sicheren Seite – und der Kunde weiß, von wem die Nachricht kommt.",
      },
      {
        id: "daten-auto",
        text: "Du lässt dein Handy mit der App kurz im Auto. Was muss sein?",
        options: [
          "Nichts – das Auto ist ja abgeschlossen.",
          "Das Handy ist mit Code gesperrt, und keine Unterlagen liegen offen herum.",
          "Abmelden reicht, Papiere sind egal.",
        ],
        answer: 1,
        explanation:
          "Ein ungesperrtes Handy oder offen liegende Verträge sind ein Datenleck. Code-Sperre an – und Unterlagen am besten gar nicht im Auto lassen.",
      },
      {
        id: "daten-loeschen",
        text: "Ein Kunde sagt: „Ich will nicht mehr kontaktiert werden, löschen Sie meine Daten.“ Was tust du?",
        options: [
          "Sagen, dass das nicht geht.",
          "Den Wunsch aufnehmen und sofort an die Leitung weitergeben.",
          "Nichts tun – er vergisst das bestimmt.",
        ],
        answer: 1,
        explanation:
          "Kunden können der Werbung widersprechen und die Löschung ihrer Daten verlangen. Gib den Wunsch sofort weiter, damit er umgesetzt wird.",
      },
      {
        id: "daten-noetig",
        text: "Welche Daten nimmst du für einen Stromvertrag auf?",
        options: [
          "So viele wie möglich – man weiß nie, wofür man sie braucht.",
          "Nur, was der Vertrag braucht – etwa Name, Anschrift, Zählernummer, Verbrauch und Bankverbindung.",
          "Zusätzlich Geburtsdaten und Ausweisnummern aller im Haushalt.",
        ],
        answer: 1,
        explanation:
          "Datensparsamkeit ist Pflicht: nur, was der Vertrag braucht. Alles andere ist ein Risiko für den Kunden und für uns.",
      },
    ],
  },
  {
    id: "sicherheit",
    version: 1,
    title: "Sicherheit & Konflikte",
    summary: "Wie du dich schützt, ruhig bleibst und Beschwerden und Vorfälle richtig weitergibst.",
    minutes: 6,
    icon: "shield",
    tone: "brown",
    keyPoints: [
      "Deine Sicherheit geht vor jedem Abschluss.",
      "Ruhig bleiben, nicht diskutieren, freundlich gehen.",
      "Beschwerden und Vorfälle noch am selben Tag der Leitung melden.",
    ],
    lessons: [
      {
        title: "Deine Sicherheit geht vor",
        text: "Kein Abschluss ist es wert, dass du dich in Gefahr bringst. Wer sich unwohl fühlt, geht – ohne sich rechtfertigen zu müssen.",
        rules: [
          {
            kind: "do", art: "sicher-unwohl",
            basis: "house",
            text: "Fühlst du dich unwohl, verabschiede dich freundlich und geh – auch mitten im Gespräch.",
          },
          {
            kind: "dont", art: "sicher-hund",
            basis: "house",
            text: "Kein Grundstück betreten, auf dem ein Hund frei läuft – und keine Wohnung, in der du dich nicht sicher fühlst.",
          },
          {
            kind: "do", art: "sicher-akku",
            basis: "house",
            text: "Halte dein Handy geladen und die Leitung erreichbar. Der Energiesparmodus der App hilft über den Tag.",
          },
          { kind: "info", art: "sicher-notfall", text: "Im Notfall: 112 für Rettungsdienst und Feuerwehr, 110 für die Polizei." },
        ],
      },
      {
        title: "Schwierige Gespräche",
        text: "Manche Menschen sind wütend, bevor du ein Wort gesagt hast. Das ist selten persönlich – aber nie ein Grund, selbst laut zu werden.",
        rules: [
          {
            kind: "do", art: "sicher-ruhig",
            basis: "house",
            text: "Ruhig bleiben, nicht diskutieren, nicht provozieren lassen. Ein freundliches „Schönen Tag noch“ beendet fast jedes Gespräch.",
          },
          { kind: "dont", art: "sicher-laut", basis: "house", text: "Nie beleidigen, drohen oder laut werden – auch nicht, wenn das Gegenüber es tut." },
          {
            kind: "dont", art: "sicher-fotos",
            basis: "house",
            text: "Keine Fotos oder Videos von Kunden, Häusern oder Streit – und nichts davon in sozialen Medien.",
          },
          {
            kind: "do", art: "sicher-polizei",
            basis: "house",
            text: "Bei Polizei oder Ordnungsamt: freundlich bleiben, Papiere zeigen, sachlich antworten und die Leitung informieren.",
          },
        ],
        example: {
          art: "dialog-sicherheit",
          situation: "Ein Mann ruft dir hinterher: „Ihr Vertreter seid doch alle Betrüger!“",
          wrong: "„Was fällt Ihnen ein? Ich arbeite hier ehrlich!“",
          right: "„Das tut mir leid, wenn Sie schlechte Erfahrungen gemacht haben. Einen schönen Tag noch.“ – und weitergehen.",
        },
      },
      {
        title: "Beschwerden und Vorfälle",
        text: "Eine Beschwerde ist eine Chance, Vertrauen zurückzugewinnen – wenn sie schnell bei der richtigen Person landet.",
        rules: [
          {
            kind: "do", art: "sicher-beschwerde",
            basis: "house",
            text: "Zuhören, die Beschwerde ernst nehmen und den Kontakt zur Leitung weitergeben. Nichts versprechen, was du nicht halten kannst.",
          },
          {
            kind: "do", art: "sicher-melden",
            basis: "house",
            text: "Jeden Vorfall noch am selben Tag der Leitung melden: Streit, Drohungen, Unfälle, Polizeikontakt, Beschwerden.",
          },
          {
            kind: "do", art: "sicher-kollege",
            basis: "house",
            text: "Erzählt ein Kunde, ein Kollege habe ihn getäuscht oder bedrängt: nicht verteidigen, aufnehmen und an die Leitung geben.",
          },
          { kind: "dont", art: "sicher-vertuschen", basis: "house", text: "Probleme nie vertuschen. Fehler passieren – Verschweigen macht sie schlimmer." },
        ],
      },
    ],
    quiz: [
      {
        id: "sicher-aggressiv",
        text: "Ein Kunde wird mitten im Gespräch aggressiv und kommt dir zu nahe. Was tust du?",
        options: [
          "Weiterreden – du bist fast beim Abschluss.",
          "Das Gespräch freundlich beenden, Abstand gewinnen und gehen. Danach der Leitung Bescheid geben.",
          "Laut werden, damit er merkt, dass du dich nicht einschüchtern lässt.",
        ],
        answer: 1,
        explanation:
          "Deine Sicherheit geht vor jedem Abschluss. Geh, sobald es kippt, und melde den Vorfall – so sind auch Kollegen gewarnt.",
      },
      {
        id: "sicher-hund",
        text: "Hinter dem Gartentor läuft ein großer Hund frei herum. Was tust du?",
        options: [
          "Schnell zur Tür gehen, bevor er dich bemerkt.",
          "Nicht aufs Grundstück gehen – höchstens am Tor klingeln, wenn es dort eine Klingel gibt.",
          "Den Hund mit einem Leckerli ablenken.",
        ],
        answer: 1,
        explanation:
          "Ein frei laufender Hund ist ein klares Stoppsignal. Gibt es am Tor eine Klingel, kannst du dort klingeln – sonst geht es zum nächsten Haus.",
      },
      {
        id: "sicher-beschwerde",
        text: "Eine Kundin beschwert sich, ein Kollege habe ihr letzte Woche erzählt, er sei von den Stadtwerken. Was tust du?",
        options: [
          "Den Kollegen verteidigen – das war bestimmt ein Missverständnis.",
          "Zuhören, dich entschuldigen, die Angaben aufnehmen und an die Leitung weitergeben.",
          "Sagen, dass du damit nichts zu tun hast.",
        ],
        answer: 1,
        explanation:
          "Solche Beschwerden gehören zur Leitung – nur so lässt sich das klären und abstellen. Verteidigen oder Abwimmeln macht es schlimmer.",
      },
      {
        id: "sicher-beschimpft",
        text: "Jemand beschimpft dich an der Tür als Betrüger. Was ist die beste Reaktion?",
        options: [
          "Zurückschimpfen.",
          "Ruhig bleiben, freundlich verabschieden und weitergehen.",
          "Mit dem Handy filmen, um es später zu zeigen.",
        ],
        answer: 1,
        explanation:
          "Ruhe beendet fast jeden Konflikt. Zurückschimpfen oder Filmen heizt die Lage an – und kann selbst rechtliche Folgen haben.",
      },
      {
        id: "sicher-melden",
        text: "Du hattest einen Streit an der Tür, passiert ist aber nichts. Musst du das melden?",
        options: [
          "Nein, es ist ja nichts passiert.",
          "Ja, noch am selben Tag der Leitung – damit sie Bescheid weiß, falls sich jemand beschwert.",
          "Nur, wenn die Polizei kommt.",
        ],
        answer: 1,
        explanation: "Die Leitung muss Bescheid wissen, bevor eine Beschwerde kommt. Ein kurzer Hinweis reicht – und schützt dich.",
      },
      {
        id: "sicher-notfall",
        text: "An einer Tür merkst du, dass jemand gestürzt ist und dringend Hilfe braucht. Was tust du?",
        options: [
          "Die Leitung anrufen – sie entscheidet dann.",
          "Sofort 112 anrufen. Erst helfen, danach der Leitung Bescheid geben.",
          "Weitergehen – das ist nicht deine Aufgabe.",
        ],
        answer: 1,
        explanation:
          "Im Notfall zählt jede Minute: 112 für Rettungsdienst und Feuerwehr, 110 für die Polizei. Danach informierst du die Leitung.",
      },
    ],
  },
];

/** Ein Modul nach seiner Adresse - undefined, wenn es keines gibt. */
export function findModule(id: string): AcademyModule | undefined {
  return ACADEMY_MODULES.find((mod) => mod.id === id);
}

/** Das Modul nach diesem - fuer "Weiter" nach dem Bestehen. */
export function nextModule(id: string): AcademyModule | undefined {
  const index = ACADEMY_MODULES.findIndex((mod) => mod.id === id);
  return index >= 0 ? ACADEMY_MODULES[index + 1] : undefined;
}
