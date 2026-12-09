import type { HelpTopic } from "./types";

/*
 * Bereich "Akademie": Module mit Video und Quiz, die roten Linien und der
 * Stand des Teams. Inhalte und Regeln stehen in src/lib/academy (content.ts,
 * score.ts, store.ts).
 */
export const AKADEMIE = {
  "akademie.seite": {
    title: "Akademie",
    lead: "Sieben kurze Module dazu, wie man an der Haustür auftritt, verkauft und rechtlich sicher bleibt – jedes mit Video und Quiz.",
    body: [
      "Zuerst kommen die **roten Linien** – das, was an der Tür immer gilt. Danach die **Module**: Auftreten und erster Eindruck, Haustür-Pitch, Ehrlich verkaufen, Grenzen an der Tür, Vertrag und Widerruf, Datenschutz und Kontakt, Sicherheit und Konflikte.",
      "Der **Ring** oben zählt, wie viele Module du bestanden hast; der Knopf daneben führt zum nächsten offenen. Die Reihenfolge ist nur ein Vorschlag – jedes Modul lässt sich jederzeit öffnen. Bestanden ist ein Modul ab **80 %** richtiger Antworten im Quiz.",
      "Wird ein Modul inhaltlich **überarbeitet**, steht dort „Neu ablegen“: Das alte Bestehen zählt dann nicht mehr, und das Quiz muss einmal neu bestanden werden. Kleine Korrekturen setzen nichts zurück.",
    ],
    tip: "Die Akademie ersetzt keine Rechtsberatung. Bei Fragen hilft die Leitung.",
    related: ["akademie.rotelinien", "akademie.modul", "akademie.quiz"],
  },

  "akademie.rotelinien": {
    title: "Die roten Linien",
    lead: "Die Regeln, die an der Tür nie verhandelbar sind – egal wie gut das Gespräch läuft.",
    body: [
      "Dazu gehört zum Beispiel: nie als Stadtwerke oder Behörde auftreten, bei einem Nein sofort gehen, nichts für andere unterschreiben, immer über das Widerrufsrecht belehren und kein Bargeld annehmen. Ein **Video** erklärt sie mit Beispielen; unter „Alle Linien zum Nachlesen“ stehen sie als Liste.",
      "Jede Regel sagt, woher sie kommt: **Gesetz** (mit Fundstelle, etwa § 123 StGB) oder **Hausregel** – das sind eigene Standards, die die Geschäftsführung festlegt.",
    ],
    related: ["akademie.seite", "akademie.modul"],
  },

  "akademie.modul": {
    title: "Ein Modul",
    lead: "Erst das Video, dann das Wichtigste in Kürze – und am Ende das Quiz.",
    body: [
      "Das **Video** enthält alles Wichtige. Untertitel sind standardmäßig an, weil man an der Tür oder im Auto oft ohne Ton schaut; die **Kapitel** darunter springen an die Stelle.",
      "**Das Wichtigste** fasst das Modul in wenigen Sätzen zusammen. Bei manchen Modulen gibt es eine **Übung**. Unter **Alles zum Nachlesen** stehen alle Lektionen mit Regeln und Beispielen – eingeklappt, das Video reicht zum Bestehen.",
      "In den Lektionen bedeutet der **Haken** „so machen wir es“, das **Kreuz** „niemals“ und das **i** „gut zu wissen“. Ein Beispiel dazu ist als Satz in Anführungszeichen ausgeschrieben.",
    ],
    related: ["akademie.uebung", "akademie.quiz", "akademie.rotelinien"],
  },

  "akademie.uebung": {
    title: "Übung: Bausteine zuordnen",
    lead: "Zwei kurze Runden, in denen du den Pitch aufbaust – zum Üben, so oft du magst.",
    body: [
      "**Runde 1:** Die Sätze des Pitches stehen durcheinander – tippe sie in der richtigen Reihenfolge an. Greifst du daneben, wird der Satz rot und ein Hinweis sagt, welcher Schritt gerade gesucht ist. Am Ende zeigt eine Leiste, wie lange jeder Schritt dauert und wie lang der ganze Pitch ist.",
      "**Runde 2:** Zu jedem Satz wählst du den passenden Baustein. Danach erfährst du, ob es stimmt – mit einer kurzen Begründung, was der Baustein bedeutet – und tippst auf „Weiter“.",
    ],
    tip: "Die Übung läuft nur auf deinem Gerät und zählt nicht fürs Bestehen.",
    related: ["akademie.modul", "akademie.quiz"],
  },

  "akademie.quiz": {
    title: "Quiz",
    lead: "Eine Frage nach der anderen – und nach jeder Antwort die Erklärung, warum sie stimmt oder nicht.",
    body: [
      "Bestanden ist das Modul ab **80 %** richtiger Antworten. Die Antworten stehen bei jeder Frage in neuer Reihenfolge, damit die Position nichts verrät. Ob eine Antwort stimmt, sagt der Server; die Lösungen kennt dein Gerät vorher nicht.",
      "**Bestanden bleibt bestanden:** Ein schlechterer Durchgang später nimmt das Bestehen nicht zurück, er zählt nur mit. Wiederholen kannst du jederzeit – das beste Ergebnis steht in der Liste.",
    ],
    related: ["akademie.modul", "akademie.seite"],
  },

  "akademie.team": {
    title: "Stand des Teams",
    lead: "Wer im Team welches Modul bestanden hat – damit die Leitung sieht, wo noch etwas fehlt.",
    body: [
      "Oben steht je **Modul**, wie viele aus dem Team es geschafft haben; ein Tipp öffnet das Modul. Darunter steht jede aktive **Person** mit ihrem Stand („3/7“) und dem, was noch offen ist. „Noch nicht angefangen“ heißt: kein Quiz begonnen.",
    ],
    who: "Alle mit dem Recht „Teamauswertung sehen“ – dasselbe Recht wie für die Übersicht. Ohne das Recht gibt es diese Seite nicht; man bleibt in der eigenen Akademie.",
    related: ["akademie.seite"],
  },
} satisfies Record<string, HelpTopic>;
