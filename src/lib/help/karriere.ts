import type { HelpTopic } from "./types";

/*
 * Bereich "Karriere und Provisionen": die Leiter, die Ziele fuer den Aufstieg,
 * Befoerdern, die Provisionsliste mit Differenz und Boni. Regeln stehen in
 * src/lib/tiers.ts, ranks-model.ts, ranks.ts und commissions/model.ts.
 */
export const KARRIERE = {
  "karriere.seite": {
    title: "Karriere",
    lead: "Vier Stufen vom Einstieg bis zum Teamleiter – wer die Ziele einer Stufe erreicht, steigt auf und bekommt mehr Provision.",
    body: [
      "Die Leiter zeigt unten den **Berater**, oben den **Teamleiter**. Auf jeder Sprosse stehen die Leute, die gerade dort sind. Deine Sprosse trägt „Du“ und seit wann du dort bist; die nächste heißt „Nächster Rang“ und zeigt deine **Ziele mit Balken**. Höhere Sprossen sagen nur „Mehr Provision“ – bewusst ohne Beträge.",
      "Wann du aufsteigst, entscheidet am Ende ein Mensch: Sind **alle** Ziele erreicht, bist du **bereit** – die Geschäftsführung prüft das und befördert von Hand. Die neue Provision gilt sofort.",
      "Die Namen der Stufen und ob eine Stufe ein eigenes Team haben darf, legt die Geschäftsführung fest. So sind sie ab Werk gedacht:",
    ],
    points: [
      ["Berater", "Der Einstieg: Du verkaufst selbst und bekommst den Standardsatz. Diese Stufe ist der Startpunkt, deshalb gibt es dafür keine Ziele."],
      ["Senior Berater", "Dieselbe Arbeit wie als Berater, aber mit höherem Satz. Ab Werk noch ohne eigenes Team."],
      ["Junior Teamleiter", "Die erste Führungsstufe: Ab hier darfst du **Leute unter dir** haben und bekommst an ihren Verträgen die **Differenz** obendrauf – ohne dass ihnen etwas abgezogen wird."],
      ["Teamleiter", "Die oberste Stufe: der höchste Satz und ein eigenes Team."],
    ],
    tip: "Tippe auf ein Foto auf der Leiter, um das Profil der Person zu sehen. Das Foto mit dem kleinen Punkt gehört jemandem, der bereit für den Aufstieg ist.",
    who: "Den Fortschritt einer Person sehen sie selbst, ihre Führungskräfte darüber und die Geschäftsführung. Alle anderen sehen nur den Rang.",
    related: ["karriere.ziele", "karriere.bereit", "karriere.befoerdern", "provisionen.team"],
  },
  "karriere.ziele": {
    title: "Ziele für den Aufstieg",
    lead: "Was du erreichen musst, um in die nächste Stufe zu kommen – jedes Ziel mit eigenem Balken.",
    body: [
      "Die Ziele hängen an der Stufe, **in die du aufsteigst** („Um Senior Berater zu werden …“). **Alle** Ziele einer Stufe müssen erfüllt sein, ein einzelnes reicht nicht. Der Balken zeigt, wie weit du bist („38 / 50“); ein Haken heißt: erreicht.",
      "Gezählt wird aus deinen echten Abschlüssen in der App – du musst nichts melden. Die Geschäftsführung kann die Ziele jederzeit ändern; die Balken springen dann mit.",
    ],
    points: [
      ["Abschlüsse", "Deine eigenen Abschlüsse. Strom **und** Gas beim selben Kunden zählen doppelt."],
      ["Strom- / Gas-Abschlüsse", "Deine Abschlüsse mit Strom bzw. mit Gas – eine Kombi zählt für beide."],
      ["Zeit im Rang", "Volle Monate seit deinem letzten Rangwechsel – oder seit du in der App bist."],
      ["Teamgröße", "Aktive Leute, die direkt unter dir arbeiten."],
      ["Abschlüsse im Team", "Alle Abschlüsse deiner direkten Leute zusammen."],
      ["Ø Abschlüsse je Person im Team", "Die Abschlüsse deiner direkten Leute, geteilt durch ihre Anzahl – ein Maß dafür, wie gut du dein Team trägst."],
      ["Zeitraum", "„seit letztem Aufstieg“, „letzte 3 Monate“ (frei wählbar), „laufender Monat“ oder „laufendes Quartal“. Monate und Quartale beginnen am Ersten um Mitternacht (deutsche Zeit). Zeit im Rang und Teamgröße sind ein Stand und haben keinen Zeitraum."],
    ],
    tip: "Ein Abschluss mit Strom und Gas bringt bei „Abschlüsse“ also zwei Punkte – lohnt sich, beides anzusprechen.",
    related: ["karriere.bereit", "karriere.seite"],
  },
  "karriere.bereit": {
    title: "Bereit für den Aufstieg",
    lead: "Alle Ziele der nächsten Stufe sind erreicht – jetzt ist die Führungskraft am Zug.",
    body: [
      "Nach jedem Abschluss prüft die App, ob die Person – und wegen der Team-Ziele auch ihre Führungskraft – jetzt **alle** Ziele erfüllt. Ist das neu so, bekommt die **direkte Führungskraft** eine Mitteilung, ohne Führungskraft die Geschäftsführung. Das passiert **einmal je Stufe**.",
      "In der Liste „Bereit für den Aufstieg“ stehen alle, bei denen du den Fortschritt sehen darfst. Die Geschäftsführung tippt auf eine Person und befördert sie gleich; alle anderen öffnen das Profil. „Bereit“ heißt nicht „befördert“: Es bleibt eine Entscheidung von Hand.",
    ],
    related: ["karriere.befoerdern", "karriere.ziele"],
  },
  "karriere.befoerdern": {
    title: "Befördern und zurückstufen",
    lead: "Den Rang einer Person ändern – hoch mit Glückwunsch, runter ohne Aufsehen.",
    body: [
      "Gewählt wird die neue Stufe aus der Liste der Stufen; kommst du aus „Bereit für den Aufstieg“, schlägt die App die nächste vor. Die **neue Provision gilt sofort**. Jeder Wechsel kommt in den **Verlauf** der Person.",
      "Bei einer **Beförderung** kannst du sie im **Feed teilen**: Das ganze Team sieht sie und kann gratulieren, ein paar eigene Worte (bis 300 Zeichen) sind möglich. Die Person sieht beim nächsten Öffnen der App einmal eine Feier mit der Leiter.",
      "Bei einer **Rückstufung** auf eine Stufe ohne Team wechseln die Leute der Person zu deren Führungskraft. Hat sie keine, geht es nicht – dann musst du die Leute vorher jemand anderem zuordnen.",
    ],
    who: "Nur die Geschäftsführung mit dem Recht „Rollen und Stufen ändern“.",
    related: ["karriere.bereit", "karriere.verlauf"],
  },
  "karriere.verlauf": {
    title: "Rang-Verlauf",
    lead: "Wann jemand welche Stufe erreicht hat – oben die aktuelle.",
    body: [
      "Jede Zeile nennt die Stufe und ob es der **Einstieg**, ein **Aufstieg** oder eine **Rückstufung** war, dazu den Monat. Bei der aktuellen steht „seit“, bei den früheren „ab“. Auch „Zeit im Rang“ bei den Zielen rechnet ab dem letzten Eintrag.",
    ],
    who: "Sichtbar für die Person selbst, ihre Führungskräfte und die Geschäftsführung.",
    related: ["karriere.ziele"],
  },

  /* ---------------------------- Provisionen ---------------------------- */

  "provisionen.seite": {
    title: "Provisionen",
    lead: "Was dir jeder Tarif pro Vertrag einbringt – damit du vor dem Gespräch weißt, was sich lohnt.",
    body: [
      "Die Geschäftsführung lädt die **Provisionsliste des Portals** hoch und legt fest, welchen Anteil davon jede Stufe bekommt. Du siehst hier **nur deine eigenen Beträge in Euro** – keine Prozentsätze und nichts von den Ebenen über dir. Ein Tarif zeigt rechts den Betrag **je Vertrag**; bei mehreren Staffeln den Bereich von–bis.",
      "Oben steht der **Stand** der Liste und, solange eine Aktion läuft, „Aktion bis …“. Die Tarife sind nach Anbieter gruppiert. Ein Tipp öffnet den Tarif mit allen Staffeln, Boni und der Auszahlung.",
      "Mit dem **Verbrauch des Kunden** zeigt die Liste die passende Staffel und die besten Tarife zuerst; Tarife, die dafür nicht gelten, fallen weg. Dazu gibt es Filter für Strom/Gas, Privat/Gewerbe, **Aktion & Bonus** und **Höchste zuerst** sowie die Suche nach Tarif oder Anbieter.",
      "Solange kein Standardsatz festgelegt ist, gibt es noch keine Beträge („Die Beträge gibt die Geschäftsführung bald frei“). Die Beträge gelten bis zur Freigabe ohne Gewähr.",
    ],
    who: "Führungskräfte können über „Ansicht“ die Liste ihrer Leute ansehen. Die Geschäftsführung mit dem Recht „Provisionen verwalten“ sieht zusätzlich die Standardliste mit den Admin-Provisionen.",
    related: ["provisionen.verbrauch", "provisionen.betrag", "provisionen.boni", "provisionen.team"],
  },
  "provisionen.verbrauch": {
    title: "Verbrauch und Staffel",
    lead: "Je mehr der Kunde verbraucht, desto passender die Zeile – die Provision hängt an der Verbrauchsstaffel.",
    body: [
      "Das Portal zahlt je Tarif **nach Jahresverbrauch** gestaffelt: etwa „bis 2.500 kWh“, „2.500–4.999 kWh“, „ab 5.000 kWh“. Trägst du den Verbrauch des Kunden ein, zeigt die Liste genau die passende Staffel und sortiert die **besten Tarife nach oben** – danach suchst du an der Tür.",
      "Gilt ein Tarif für den eingetragenen Verbrauch gar nicht, taucht er nicht auf; unter der Liste steht, wie viele deshalb fehlen. „Individuell“ heißt: Die Provision wird für diesen Vertrag einzeln vereinbart, es gibt keinen festen Betrag.",
    ],
    tip: "Den Jahresverbrauch findest du auf der Jahresabrechnung des Kunden.",
    related: ["provisionen.betrag"],
  },
  "provisionen.betrag": {
    title: "Betrag, Aktion und Folgeprovision",
    lead: "Was auf einer Zeile steht, und wann das Geld kommt.",
    points: [
      ["Betrag", "Das, was **du** für diesen Vertrag bekommst – in Euro. Er ist ein Anteil der Provision, die das Portal der Geschäftsführung zahlt, und hängt an deiner Stufe."],
      ["Aktion", "Ein Teil des Betrags kommt aus einer **befristeten Aktion** des Portals („davon 20 € Aktion bis 31.12.“). Nach dem Stichtag entfällt er."],
      ["Folgeprovision", "Ein zusätzlicher Betrag, der **später** kommt („später +15 €“) – erst, wenn das Portal ihn der Geschäftsführung zahlt."],
      ["Mit Bonus", "Der Betrag plus die Boni, die für diesen Tarif gelten."],
      ["Auszahlung", "Wann das Geld kommt: **bei Abschluss**, **bei Lieferbeginn** oder aufgeteilt („50 % bei Abschluss, 50 % bei Lieferbeginn“)."],
    ],
    body: [
      "Die hervorgehobene Zeile ist die Staffel, die zum eingetragenen Verbrauch passt. Eine Notiz unter „Gut zu wissen“ stammt von der Geschäftsführung (etwa „nur Neukunden“).",
    ],
    related: ["provisionen.verbrauch", "provisionen.boni"],
  },
  "provisionen.boni": {
    title: "Boni",
    lead: "Extra-Beträge obendrauf – für bestimmte Tarife, für Kombis oder nur für dich.",
    points: [
      ["Tarif-Bonus", "Gilt für alle Verträge, die der Bonus nennt: alle Tarife, eine Sparte, einen Anbieter oder einen einzelnen Tarif."],
      ["Kombi-Bonus", "Gibt es, wenn **Strom und Gas beim selben Kunden** abgeschlossen werden."],
      ["Persönlicher Bonus", "Gilt nur für eine bestimmte Person; bei dir steht „nur für dich“ daran."],
    ],
    body: [
      "Boni kommen **zur Provision dazu** und gehen an den, der verkauft; bezahlt werden sie von der Geschäftsführung. Sie können befristet sein („bis 31.12.“). Boni für alle Tarife stehen **einmal oben** in der Liste, damit sie nicht an jeder Zeile wiederholt werden; die für bestimmte Tarife als „+ Betrag“ an der Zeile.",
    ],
    related: ["provisionen.betrag"],
  },
  "provisionen.team": {
    title: "Differenz an Verträgen deines Teams",
    lead: "Wer Leute führt, bekommt an deren Verträgen den Unterschied zwischen seinem und ihrem Betrag – ihnen wird nichts abgezogen.",
    body: [
      "Jede Stufe bekommt einen eigenen Anteil an der Provision des Portals; je höher die Stufe, desto größer. Verkauft jemand aus deinem Team, bekommt er **seinen** Betrag. Du bekommst zusätzlich den **Unterschied** zwischen deinem Betrag und seinem – obendrauf, ihm wird nichts abgezogen.",
      "Das geht über **alle Ebenen** nach oben: Jede Führungskraft mit Team bekommt die Differenz zum höchsten Betrag darunter in der Kette. So zahlt die Firma **nie mehr als den Satz der obersten Person**. Haben Verkäufer und Führungskraft denselben Betrag, gibt es keinen Unterschied – dann bleibt es bei null. Wer keinen Team-Rang hat oder deaktiviert ist, wird übersprungen; die Person darüber rechnet dann ab dem höchsten Betrag darunter weiter.",
      "Beispiel mit ausgedachten Zahlen: Von 100 € Provision des Portals bekommt ein Berater 60 €, du als Teamleiter 75 €. An jedem seiner Verträge bekommst du **15 €** – er behält seine 60 €.",
    ],
    tip: "Die Zeilen im Tarif zeigen, was du je Rang direkt unter dir bekommst – je nach Staffel von–bis.",
    who: "Nur Stufen mit Team (und die Geschäftsführung) sehen diesen Abschnitt.",
    related: ["provisionen.struktur", "karriere.seite"],
  },
  "provisionen.struktur": {
    title: "Personen und Sätze",
    lead: "Wer in deinem Bereich welche Stufe hat – und wie die Differenz verteilt wird.",
    body: [
      "Jede Zeile zeigt eine Person, ihre Stufe und ihren Satz. Die **Einrückung** zeigt die Ebene: Wer unter jemandem arbeitet, steht eingerückt darunter. Unter dem Namen steht, wer an den Verträgen der Person mitverdient („Du bekommst die Differenz“ oder „Differenz an …“).",
      "Jede Person bekommt den Satz **ihrer Stufe**. Ein **individueller Satz** ersetzt ihn – er gilt aber nur, solange die Person dieselbe Führungskraft hat wie beim Festlegen; wechselt sie, gilt wieder die Stufe. „Deaktiviert“ markiert Personen, die nicht mehr mitrechnen.",
      "Den Rang selbst ändert die Geschäftsführung unter Mitglieder oder auf der Karriereleiter.",
    ],
    who: "Führungskräfte sehen ihre Leute („Meine Leute“) – die Sätze nur die Geschäftsführung mit dem Recht „Provisionen verwalten“.",
    related: ["provisionen.team", "karriere.befoerdern"],
  },
} satisfies Record<string, HelpTopic>;
