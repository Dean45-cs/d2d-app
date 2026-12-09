import { PERMISSIONS, type Permission } from "../permission-definitions";
import type { HelpTopic } from "./types";

/*
 * Verwaltung (Einstellungen > Verwaltung): Mitglieder, Einladungen, Rechte,
 * Visitenkarten, Ablehnungsgruende, Energie, Raenge, Provisionsregeln und
 * "Startklar machen". Sichtbar je nach Recht - die Texte sagen jeweils, wer
 * etwas darf.
 *
 * Die Erklaerung je Recht ("recht.<schluessel>") entsteht aus dem Katalog der
 * Rechte (permission-definitions.ts): Dort steht die Beschreibung schon, hier
 * wird sie nur zum Blatt - so laufen beide nie auseinander.
 */

/** Je Recht eine Erklaerung: Titel und Kern aus dem Katalog. */
export const RECHTE = Object.fromEntries(
  PERMISSIONS.map((item) => [
    `recht.${item.key}`,
    {
      title: item.label,
      lead: item.description,
      related: ["verw.rechte"],
    } satisfies HelpTopic,
  ]),
) as Record<`recht.${Permission}`, HelpTopic>;

export const VERWALTUNG = {
  /* ------------------------------- Mitglieder ------------------------------ */

  "verw.mitglieder": {
    title: "Mitglieder",
    lead: "Alle Personen deines Teams an einem Ort: anlegen, Rolle und Rang festlegen, einer Führungskraft zuordnen, Passwort setzen oder deaktivieren.",
    body: [
      "Tippe auf eine Person, um ihr Blatt zu öffnen – dort steht alles, was du an ihr ändern darfst. Jede Änderung gilt sofort; bei vielen bietet die Meldung „Rückgängig“ an.",
    ],
    points: [
      ["Liste", "Aktive Personen, darunter die deaktivierten – mit Rang und Gebieten und, wenn du die Teamauswertung sehen darfst, mit Türen und Abschlüssen. Auf dem Rechner steht eine Tabelle zum Vergleichen."],
      ["Struktur", "Wer wem zugeordnet ist, als eingerückter Baum: Unter jeder Führungskraft stehen ihre direkten Leute. Das ⓘ dort erklärt die Hinweise an den Zeilen."],
      ["Anlegen", "Legt ein Konto direkt an – die Person meldet sich mit E-Mail und Startpasswort an. Wer lieber selbst Daten eintragen soll, bekommt stattdessen einen Einladungslink."],
    ],
    who: "Die Geschäftsführung sieht und verwaltet alle. Wer „Mitglieder verwalten“ oder „Struktur ändern“ darf, aber nicht zur Geschäftsführung gehört, sieht nur sich selbst und die eigene Struktur.",
    related: ["verw.struktur", "verw.mitglied", "verw.anlegen", "verw.einladungen", "verw.rechte"],
  },

  "verw.struktur": {
    title: "Die Struktur lesen",
    lead: "Wer wem zugeordnet ist – jede Zeile eine Person, darunter ihre direkten Leute.",
    points: [
      ["Einrückung", "Wer unter jemandem arbeitet, steht eingerückt darunter. Ab der sechsten Ebene rückt nichts mehr weiter ein. Der Pfeil rechts klappt einen Zweig ein, „Alle einklappen“ alle auf einmal."],
      ["„3 direkt · 7 gesamt“", "**Direkt** sind die Leute, die der Person unmittelbar zugeordnet sind. **Gesamt** zählt alle darunter, über alle Ebenen."],
      ["Ohne Führungskraft", "Die Person im Vertrieb ist noch niemandem zugeordnet. Solange das so ist, kann sie niemanden einladen. Ordne sie im Blatt der Person unter „Struktur“ zu."],
      ["Führungskraft nicht sichtbar", "Die Führungskraft gehört nicht zu den Personen, die du verwalten darfst – darum steht die Person bei dir ganz oben."],
      ["Zuordnung prüfen", "Die Zuordnungen laufen im Kreis (A führt B, B führt A). Setze bei einer der Personen eine andere Führungskraft."],
    ],
    body: ["„deaktiviert“ hinter dem Rang kennzeichnet Personen, die sich nicht mehr anmelden können; sie bleiben in der Struktur."],
    related: ["verw.mitglieder", "verw.mitglied"],
  },

  "verw.mitglied": {
    title: "Das Blatt einer Person",
    lead: "Alles zu einer Person an einer Stelle – was du davon ändern kannst, hängt von deinen Rechten ab.",
    points: [
      ["Rolle", "**Geschäftsführung** verwaltet das ganze Team und hat alle Rechte. **Vertrieb** arbeitet an der Tür und hat die Rechte seines Rangs. Die Rolle ändert nur die Geschäftsführung, und nicht bei sich selbst."],
      ["Rang", "Berater, Senior Berater, Junior Teamleiter, Teamleiter – so heißen sie ab Werk. Der Rang bestimmt den Provisionssatz und ob die Person ein eigenes Team haben darf. Ein Tipp auf die Zeile öffnet die Beförderung."],
      ["Führungskraft", "Wem die Person zugeordnet ist. Zur Wahl stehen die Geschäftsführung und Ränge mit Team. „Strukturspitze“ gibt es nur bei der Geschäftsführung; im Vertrieb steht „Bitte zuordnen“, bis jemand gewählt ist."],
      ["Direkt darunter", "Wie viele Leute der Person unmittelbar zugeordnet sind."],
      ["Ausweis-Nr.", "Steht auf der Visitenkarte, sobald die Person sie im Profil einschaltet."],
      ["Gebiete", "Die Gebiete, an denen die Person gerade arbeitet (ohne abgeschlossene)."],
      ["Konto", "Das Profil der Person, ihre Rechte und – falls du es darfst – „Passwort neu setzen“."],
      ["Deaktivieren", "Sperrt die Anmeldung. Türen und Zahlen bleiben erhalten, aber die Person zählt nicht mehr als aktives Mitglied (zum Beispiel bei der Teamgröße für Karriereziele) und wird bei der Provision übersprungen. „Wieder aktivieren“ holt sie zurück."],
    ],
    related: ["verw.passwort-setzen", "verw.rechte", "karriere.befoerdern", "verw.struktur"],
  },

  "verw.anlegen": {
    title: "Mitglied anlegen",
    lead: "Ein Konto direkt erstellen – die Person meldet sich danach mit E-Mail und Startpasswort an.",
    body: [
      "Du trägst **Name**, **E-Mail** (damit meldet sich die Person an), optional **Telefon** und ein **Passwort** mit mindestens 8 Zeichen ein. Das Passwort siehst du im Klartext, damit du es der Person weitergeben kannst; sie ändert es danach selbst unter Einstellungen › Allgemein.",
      "Die neue Person kommt in dein Team, wenn dein Rang ein Team haben darf. Sonst landet sie bei deiner nächsten Führungskraft, die eines haben darf. Im Blatt der Person kannst du das später ändern.",
    ],
    who: "Die Rolle „Geschäftsführung“ kann nur die Geschäftsführung vergeben.",
    related: ["verw.einladungen", "verw.mitglied"],
  },

  "verw.passwort-setzen": {
    title: "Passwort neu setzen",
    lead: "Vergib ein neues Passwort – zum Beispiel, wenn jemand es vergessen hat.",
    body: [
      "Das Passwort braucht mindestens 8 Zeichen und ist im Klartext sichtbar, damit du es der Person weitergeben kannst. Es gilt sofort. Die Person ändert es danach selbst unter Einstellungen › Allgemein › Passwort ändern.",
      "Wer nicht zur Geschäftsführung gehört, darf nur das Passwort von Personen setzen, die nicht mehr Rechte haben als er selbst – sonst könnte man sich so Rechte beschaffen. Das Passwort einer solchen Person setzt nur die Geschäftsführung.",
    ],
    related: ["einst.passwort", "verw.mitglied"],
  },

  /* ------------------------------- Einladungen ----------------------------- */

  "verw.einladungen": {
    title: "Einladungen",
    lead: "Neue Leute per Link ins Team holen: Du erstellst den Link, die Person registriert sich selbst, die Führungskraft gibt frei.",
    steps: [
      "**Einladen** erzeugt einen persönlichen Link. Er gilt 7 Tage und lässt sich nur einmal benutzen; offen darfst du bis zu 20 Links haben.",
      "Schicke den Link der Person – über **Teilen** (zum Beispiel WhatsApp) oder **Link kopieren**.",
      "Die Person öffnet ihn und trägt Name, E-Mail, Telefon und ein Passwort ein. Damit entsteht eine **Anfrage**, noch kein Konto.",
      "Die **direkte Führungskraft** des Einladenden gibt die Anfrage frei oder lehnt sie ab. Erst mit der Freigabe entsteht das Konto – im Vertrieb, mit dem Einstiegsrang.",
    ],
    body: [
      "Darunter siehst du den Weg deiner Einladungen: **Offene Links** (noch nicht benutzt), **Wartet auf Freigabe**, **Freigegeben** und **Beendet** (abgelehnt, widerrufen oder abgelaufen). **Widerrufen** macht einen offenen Link sofort unbrauchbar.",
    ],
    who: "Einladen darf ab Werk jede Person. Freigeben darf die direkte Führungskraft des Einladenden – an der Spitze der Struktur gibt die Geschäftsführung ihre Einladungen selbst frei.",
    related: ["verw.freigabe", "verw.mitbringen", "verw.anlegen"],
  },

  "verw.freigabe": {
    title: "Freigabe",
    lead: "Erst wenn die Führungskraft zustimmt, entsteht aus einer Anfrage ein Konto.",
    body: [
      "Bei **Zur Freigabe** stehen die Anfragen, die du entscheiden darfst – mit Name, E-Mail und dem Einladenden. **Freigeben** legt das Konto mit den angegebenen Daten an, **Ablehnen** (im Menü daneben) schließt die Anfrage, ohne dass ein Konto entsteht.",
      "Im Kasten **Freigabe** steht, wer deine eigenen Einladungen freigibt: deine direkte Führungskraft, an der Spitze der Struktur du selbst. Ist diese Person nicht mehr aktiv, entscheidet die Geschäftsführung, damit keine Anfrage hängen bleibt.",
    ],
    related: ["verw.einladungen", "verw.mitbringen"],
  },

  "verw.mitbringen": {
    title: "Wer du mitbringst",
    lead: "Wo Leute landen, die du einlädst – ein eigenes Team baust du erst mit einem Rang mit Team auf.",
    body: [
      "Hat dein Rang kein Team (zum Beispiel Berater), kommt die neue Person zu deiner Führungskraft – der nächsten Person über dir, die ein Team haben darf. Dass du sie mitgebracht hast, bleibt bei der Einladung vermerkt.",
      "Hast du einen Rang, der ein Team haben darf (ab Werk Junior Teamleiter und Teamleiter), oder gehörst du zur Geschäftsführung, kommen die Leute direkt zu dir.",
    ],
    related: ["verw.einladungen", "verw.raenge"],
  },

  /* ------------------------------ Visitenkarten ---------------------------- */

  "verw.visitenkarten": {
    title: "Visitenkarten des Teams",
    lead: "Die Karten aller Personen auf einen Blick – Link und QR-Code je Person, zum Verteilen oder Drucken auf Ausweise.",
    body: [
      "Jede Person hat eine öffentliche Seite mit Bild, Name und Team – ihre Visitenkarte. Normalerweise schaltet sie jede Person im Profil selbst ein oder aus. Hier siehst du, **wer sie an hat**, und kannst sie für andere einschalten.",
    ],
    points: [
      ["Karte an", "Ein Tipp auf die Person zeigt QR-Code und Link: Link kopieren, den QR-Code als Datei für Drucksachen speichern, einen **neuen Link** erzeugen (der alte QR-Code und schon verschickte Links gelten dann nicht mehr) oder die Karte ausschalten."],
      ["Karte aus", "Einschalten einzeln oder **alle auf einmal**. Danach ist die Seite für alle mit dem Link sichtbar; die Person kann sie selbst wieder ausschalten."],
      ["Alle Links kopieren", "Eine Zeile je Person: Name, Ausweisnummer und Link – praktisch zum Weiterreichen an die Druckerei."],
      ["Ausweis-Nr.", "Pflegst du im Blatt der Person unter „Mitglieder“; sie steht auf der Karte."],
    ],
    who: "Sichtbar ist, wen du auch unter Mitglieder verwalten darfst – und du selbst.",
    related: ["profil.visitenkarte", "profil.visitenkarte-zeigen", "verw.mitglied"],
  },

  /* ---------------------------------- Rechte ------------------------------- */

  "verw.rechte": {
    title: "Rechte",
    lead: "Wer was darf – je Person, unabhängig vom Rang. Meistens genügt der Standard.",
    body: [
      "Links stehen die Personen, die du verwalten darfst (auf dem Handy erst die Liste, nach dem Antippen die Rechte der Person). Jedes Recht hat drei Stellungen:",
    ],
    points: [
      ["Standard", "Es gilt, was zur Rolle und zum Rang gehört. Darunter steht, ob das Recht dann erlaubt ist. Die Geschäftsführung hat ab Werk alle Rechte, im Vertrieb gibt es nur wenige von selbst – etwa Personen einladen oder Gebiete verwalten, sobald jemand in der eigenen Struktur arbeitet."],
      ["An", "Erlaubt das Recht dieser Person ausdrücklich, egal was der Standard sagt."],
      ["Aus", "Entzieht das Recht ausdrücklich."],
    ],
    tip: "Jedes Recht hat ein eigenes ⓘ, das erklärt, was es genau erlaubt.",
    who: "Nur wer „Berechtigungen vergeben“ darf. Du kannst nur Rechte vergeben, die du selbst hast – sonst steht dort „Nicht vergebbar“ –, und nicht deine eigenen ändern; das macht jemand über dir. „Rollen und Stufen ändern“ gibt es nur für die Geschäftsführung.",
    related: ["verw.mitglieder"],
  },

  /* ----------------------------- Ablehnungsgruende ------------------------- */

  "verw.gruende": {
    title: "Ablehnungsgründe",
    lead: "Die Antworten, die dein Team an der Tür antippt, wenn jemand „nein“ sagt – du bestimmst, welche es gibt und in welcher Reihenfolge.",
    body: [
      "Jeder Grund erscheint in der Ergebnisleiste, sobald jemand „angetroffen – kein Abschluss“ wählt. **Die Reihenfolge hier ist die Reihenfolge an der Tür**: Mit **Sortieren** verschiebst du die Gründe mit den Pfeilen, die häufigsten gehören nach oben.",
      "Ein Tipp auf einen Grund öffnet ihn: **Zeichen** und **Bezeichnung** ändern, oder mit „An der Tür zeigen“ aus- und wieder einschalten. **Ausgeblendet** heißt: an der Tür nicht mehr wählbar. Bisherige Besuche behalten ihren Grund. Mit **Neu** legst du einen eigenen Grund an.",
      "Aus den Gründen entstehen die Auswertungen unter „Ablehnungsgründe“ in der Übersicht – darum lohnen kurze, eindeutige Bezeichnungen.",
    ],
    tip: "Änderungen am Grund lassen sich mit „Rückgängig“ in der Meldung zurücknehmen.",
    who: "Für alle mit dem Recht „Ablehnungsgründe pflegen“ – ab Werk die Geschäftsführung.",
    related: ["start.gruende", "arbeit.nicht-da"],
  },

  /* ------------------------------ Energie & Tarif -------------------------- */

  "verw.energie": {
    title: "Energie & Tarif",
    lead: "Woran die App Energiepreise misst, woher sie täglich kommen und wohin ein Abschluss führt.",
    points: [
      ["Bundesschnitt", "Der Vergleichswert für die Preisbewertung auf der Karte: Arbeits- und Grundpreis der Grundversorgung im Bundesdurchschnitt. Du änderst ihn mit einem Tipp auf die Zeilen."],
      ["Tagesquelle", "Eine gemeinsame Datenquelle, die der Server täglich abruft. Hier siehst du, wann zuletzt erfolgreich abgerufen wurde, und kannst sofort neu abrufen. Eigene Preise gehen ihr vor."],
      ["Werkzeuge", "Die Preise auf der Karte (mit Hinweis, wie viele Gebietsorte noch keinen Preis haben und wie viele Preise älter als ein halbes Jahr sind – „prüfen“) und der Tarifrechner des Partners."],
    ],
    who: "Sichtbar für alle, die Vergleichswerte ändern, Preise pflegen oder die Tagesquelle aktualisieren dürfen – jeweils nur mit dem passenden Teil.",
    related: ["preise.seite", "preise.bundesschnitt", "preise.quellen", "verw.vergleichswerte"],
  },

  "verw.vergleichswerte": {
    title: "Bundesschnitt einstellen",
    lead: "Die vier Zahlen, an denen jeder Ort auf der Energiekarte gemessen wird.",
    body: [
      "Eingetragen werden **Arbeitspreis** (ct/kWh) und **Grundpreis** (€ pro Monat) für Strom und Gas. Daraus rechnet die App die Jahreskosten des Musterhaushalts (3.500 kWh Strom, 15.000 kWh Gas) beim durchschnittlichen Grundversorger. Jeder Ort wird daran gemessen: ab 3 % darüber „teuer“, ab 8 % „sehr teuer“, entsprechend nach unten.",
      "Ändern sich die Werte, färben sich alle Orte neu. **Zurücksetzen** holt die Werte ab Werk zurück; „Rückgängig“ in der Meldung die vorherigen.",
    ],
    tip: "Gemeint ist der Durchschnitt der Grundversorgung in ganz Deutschland, nicht die Preise deiner Region – die stehen als Preise der einzelnen Orte auf der Karte.",
    who: "Für alle mit dem Recht „Vergleichswerte ändern“.",
    related: ["preise.bundesschnitt", "preise.bewertung"],
  },

  /* ---------------------------------- Raenge ------------------------------- */

  "verw.raenge": {
    title: "Ränge einstellen",
    lead: "Die vier Stufen der Karriereleiter: Name, Satz, ob sie ein Team haben dürfen und welche Ziele zum Aufstieg gehören.",
    body: [
      "Die Liste steht von oben nach unten wie die Leiter. Ein Tipp auf einen Rang öffnet sein Blatt. Rechts steht, wie viele Personen gerade dort sind; „Ziele fehlen“ heißt, dass für diesen Rang noch keine Aufstiegsziele festgelegt sind.",
      "**Für den Aufstieg müssen alle Ziele eines Rangs erfüllt sein.** Befördert wird trotzdem von dir: Die Person sieht dann „Bereit“, ihr Chef bekommt eine Mitteilung. Ein Rang mit Team bekommt an jedem Vertrag seiner Leute die Differenz zum höchsten Satz darunter, über alle Ebenen.",
    ],
    who: "Nur die Geschäftsführung mit dem Recht „Rollen und Stufen ändern“. Den Satz ändert nur, wer auch Provisionen verwalten darf.",
    related: ["verw.rang", "verw.rang-ziel", "karriere.seite", "provisionen.team"],
  },

  "verw.rang": {
    title: "Einen Rang einstellen",
    lead: "Name, Satz, Team-Schalter und Aufstiegsziele eines Rangs.",
    points: [
      ["Name", "So heißt der Rang in der App – auf der Karriereleiter, im Profil und bei den Mitgliedern."],
      ["Satz in Prozent der Admin-Provision", "Wie viel von der Provision, die du vom Portal bekommst, an diesen Rang geht. Beim Berater ist das der **Standardsatz**, mit dem alle starten. Bei den anderen mindestens so viel wie der Rang darunter; leer heißt: gleich viel."],
      ["Darf ein Team haben", "Ein Rang mit Team darf Leute unter sich haben und bekommt an deren Verträgen die Differenz. Schaltest du ihn an, dürfen alle Ränge darüber auch ein Team haben; schaltest du ihn aus, haben alle darunter keines."],
      ["Ziele für den Aufstieg", "Was jemand erreicht haben muss, um **in diesen Rang** aufzusteigen. Beim Berater gibt es keine – er ist der Einstieg. Bis zu 8 Ziele je Rang."],
    ],
    body: ["Die Leute sehen bei höheren Rängen „mehr Provision“, aber keine Beträge."],
    related: ["verw.rang-ziel", "verw.raenge", "verw.standardsatz"],
  },

  "verw.rang-ziel": {
    title: "Ziel für den Aufstieg",
    lead: "Eine Bedingung, die jemand erfüllen muss, um in diesen Rang aufzusteigen. Alle Ziele eines Rangs zusammen entscheiden.",
    points: [
      ["Abschlüsse", "Eigene Abschlüsse. Strom und Gas beim selben Kunden zählen doppelt."],
      ["Strom- / Gas-Abschlüsse", "Eigene Abschlüsse mit Strom bzw. Gas, auch Kombi."],
      ["Zeit im Rang", "Volle Monate seit dem letzten Rangwechsel."],
      ["Teamgröße", "Aktive Leute direkt unter der Person."],
      ["Abschlüsse im Team", "Alle Abschlüsse der direkten Leute zusammen."],
      ["Ø Abschlüsse je Person im Team", "Abschlüsse der direkten Leute geteilt durch ihre Anzahl."],
      ["Zeitraum", "Seit dem letzten Aufstieg, die letzten 1 bis 36 Monate, der laufende Monat oder das laufende Quartal. Zeit im Rang und Teamgröße sind ein Stand und haben keinen Zeitraum."],
    ],
    body: [
      "Die Zahlen zu Team (Teamgröße, Abschlüsse und Durchschnitt im Team) gibt es nur, wenn der Rang darunter ein Team haben darf; sonst steht dort „Rang darunter ohne Team“.",
    ],
    related: ["karriere.ziele", "verw.rang"],
  },

  /* ------------------------------- Provisionsregeln ------------------------ */

  "verw.provisionsregeln": {
    title: "Provisionsregeln",
    lead: "Wie aus der Provisionsliste des Portals die Beträge werden, die dein Team sieht.",
    body: [
      "Das Portal zahlt dir die **Admin-Provision**. Davon bekommt jeder Rang einen **Satz in Prozent**. Dein Team sieht nur die daraus berechneten **Euro-Beträge** – nie Sätze, deine Admin-Provision oder was die Ebenen darüber bekommen.",
      "Von allgemein zu genau:",
    ],
    points: [
      ["Liste vom Portal", "Die Tarife mit ihren Provisionen. Du importierst sie, wenn das Portal eine neue Liste herausgibt."],
      ["Standardsatz", "Der Anteil für den Einstiegsrang. Ohne Standardsatz gibt es noch keine Beträge."],
      ["Ränge", "Höhere Ränge bekommen mehr; Ränge mit Team bekommen die Differenz an den Verträgen ihrer Leute. Das zahlst du aus deiner Marge, den Leuten wird nichts abgezogen."],
      ["Ausnahmen", "Ein anderer Satz oder fester Betrag für eine Sparte, einen Anbieter oder einen Tarif."],
      ["Boni", "Extra-Beträge je Vertrag für bestimmte Tarife, Kombis oder einzelne Personen."],
    ],
    who: "Nur mit dem Recht „Provisionen verwalten“ – ab Werk die Geschäftsführung.",
    related: ["verw.import", "verw.standardsatz", "verw.ausnahmen", "verw.boni", "verw.raenge", "provisionen.seite"],
  },

  "verw.import": {
    title: "Provisionsliste importieren",
    lead: "Die Liste „Meine Provisionen“ aus dem Portal übernehmen – danach sehen alle ihre Beträge.",
    steps: [
      "Im Portal unter „Meine Provisionen“ die Excel-Datei exportieren.",
      "Hier die **Datei wählen** oder die Tabelle aus Excel kopieren und einfügen. Dann **Liste lesen**.",
      "In der **Vorschau** prüfen, was neu ist, was sich ändert und was entfällt. Noch ist nichts gespeichert.",
      "**Stand** und „Aktion gilt bis“ eintragen und **Übernehmen**.",
    ],
    points: [
      ["Neu / Geändert / Unverändert", "Tarife, die es bisher nicht gab, die sich in der neuen Liste geändert haben oder gleich geblieben sind."],
      ["Entfällt", "Tarife, die in der neuen Liste nicht mehr stehen. Sie bleiben gespeichert, sind aber für den Vertrieb ausgeblendet."],
      ["Sparte prüfen", "Weder „Strom“ noch „Gas“ im Namen – die App ordnet den Tarif vorerst als Strom ein. Prüfe ihn danach unter „Sparte prüfen“."],
      ["Individuelle Provision", "Nur ein Platzhalter in der Liste – der Vertrieb sieht „individuell“, weil der Betrag je Vertrag vereinbart wird."],
      ["Zeilen übersprungen", "Zeilen, die die App nicht lesen konnte, mit Zeilennummer und Grund."],
      ["Stand", "Das Datum, ab dem die Liste gilt."],
      ["Aktion gilt bis", "Bis zu diesem Tag zählt die Aktionsprovision, danach nur noch die Grundprovision. Leer lassen, wenn sie bis zur nächsten Liste gilt."],
    ],
    who: "Für alle mit dem Recht „Provisionen verwalten“.",
    related: ["verw.provisionsregeln", "provisionen.betrag"],
  },

  "verw.standardsatz": {
    title: "Standardsatz und Weitergabe",
    lead: "Wie viel Prozent der Admin-Provision der Einstiegsrang bekommt – die Grundlage für alle Beträge.",
    body: [
      "Beispiel mit ausgedachten Zahlen: Zahlt das Portal dir 100 € für einen Vertrag und der Standardsatz beträgt 60 %, bekommt ein Berater bei diesem Tarif 60 €. Höhere Ränge bekommen mehr, Ausnahmen ändern den Satz für einzelne Tarife.",
      "Solange kein Standardsatz festgelegt ist, gibt es für niemanden Beträge.",
      "**Aktion weitergeben**: An heißt, der Satz gilt auch für die Aktionsprovision (die befristete Zusatzprovision des Portals); aus heißt, du behältst sie. **Folgeprovision weitergeben**: An heißt, die Folgeprovision geht anteilig weiter, sobald du sie bekommst; aus heißt, du behältst sie.",
    ],
    related: ["verw.provisionsregeln", "verw.raenge", "provisionen.betrag"],
  },

  "verw.ausnahmen": {
    title: "Ausnahmen",
    lead: "Ein anderer Satz oder ein fester Betrag für einen Teil der Liste – statt des Standardsatzes.",
    body: [
      "Eine Ausnahme gilt für eine **Sparte** (Strom, Gas oder Sonstiges), einen **Anbieter** oder einen einzelnen **Tarif**. Die genauere Regel gewinnt: Tarif vor Anbieter vor Sparte vor Standard.",
    ],
    points: [
      ["Satz", "Prozent der Admin-Provision, statt des Standardsatzes. Höhere Ränge und individuelle Sätze verschieben sich mit."],
      ["Fester Betrag", "Ein Euro-Betrag je Vertrag für die Abschlussprovision – egal wie hoch die Admin-Provision ist. Die Folgeprovision wird weiter prozentual geteilt."],
    ],
    tip: "Eine Ausnahme für einen einzelnen Tarif legst du auch direkt in der Provisionsliste an. Entfernst du eine Ausnahme, gilt wieder die nächstallgemeine Regel.",
    related: ["verw.provisionsregeln", "verw.standardsatz"],
  },

  "verw.boni": {
    title: "Boni",
    lead: "Extra-Beträge je Vertrag, die du aus deiner Marge zahlst – für bestimmte Tarife, für Kombis oder nur für eine Person.",
    points: [
      ["Tarif", "Gilt für alle Verträge, die der Bonus nennt: alle Tarife, eine Sparte, einen Anbieter oder einen einzelnen Tarif."],
      ["Persönlich", "Nur für eine bestimmte Person – zum Beispiel zur Einarbeitung."],
      ["Kombi", "Je Kunde, der Strom und Gas zusammen abschließt."],
      ["Ab / Bis", "Der Zeitraum, in dem der Bonus gilt. Leer heißt unbefristet; nach dem Ende steht „Abgelaufen“ dabei."],
      ["Aktiv", "Mit „Aus“ pausierst du einen Bonus, ohne ihn zu löschen."],
    ],
    body: ["Boni kommen zur Provision dazu und gehen an den, der verkauft. Dein Team sieht sie als „+ Betrag“ an den Tarifen."],
    related: ["provisionen.boni", "verw.provisionsregeln"],
  },

  /* --------------------------------- Startklar ----------------------------- */

  "verw.neustart": {
    title: "Startklar machen",
    lead: "Löscht die Testdaten vor dem ersten echten Arbeitstag – Konten und Einstellungen bleiben.",
    body: [
      "Gedacht für den Übergang vom Ausprobieren zum Echtbetrieb: Wer die App mit Testgebieten, Probe-Besuchen und Beispiel-Beiträgen ausprobiert hat, räumt hier alles auf einmal weg. Die Seite zeigt vorher, wie viel gelöscht wird und was bleibt.",
      "Vor dem Löschen sichert der Server die ganze Datenbank; wo die Sicherung liegt, steht danach auf der Seite. In der App sind die Daten weg – darum musst du zur Bestätigung das Wort „LÖSCHEN“ eintippen. Rückgängig machen lässt sich das in der App nicht.",
    ],
    points: [
      ["Wird gelöscht", "Gebiete (mit Straßen, Hausnummern, Klingeln und Sperren), Türbesuche samt Abschlüssen und Terminen, die Kundenliste, offene Aufträge, Feed-Beiträge (mit Kommentaren und Likes), Schichten im Arbeitsmodus und Funk-Nachrichten."],
      ["Bleibt", "Konten (Login, Rang, Struktur, Bild, Ausweisnummer), Provisionen, Team-Einstellungen (Ablehnungsgründe, Ränge, Karriereziele, Rechte), Preise, Visitenkarten, Einladungen, Abos und Akademie."],
    ],
    who: "Nur die Geschäftsführung mit dem Recht „Rollen und Stufen ändern“.",
    related: ["verw.mitglieder"],
  },
} satisfies Record<string, HelpTopic>;
